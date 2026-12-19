import './billingStore.scss';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_STORE_SETTINGS,
  MOCK_CUSTOMERS,
  MOCK_INVOICES,
  MOCK_PRODUCTS,
  MOCK_STOCK_MOVEMENTS,
  addMinor,
  calculateInvoiceTotals,
  calculateLineTax,
  subMinor,
} from '@peakybiller/core';
import type {
  CartLine,
  Customer,
  GstSupplyType,
  Invoice,
  InvoiceItem,
  PaymentMethod,
  Product,
  StockMovement,
  StockMovementType,
  StoreSettings,
  SyncQueueItem,
} from '@/features/billing/types';
import {
  clearAllOfflineStores,
  isIndexedDbAvailable,
  readCollection,
  readLocalStorage,
  writeCollection,
  writeLocalStorage,
} from './idbService';

interface CreateInvoiceInput {
  cart: CartLine[];
  customerId: string;
  supplyType: GstSupplyType;
  invoiceDiscountMinor: number;
  paymentMethod: PaymentMethod;
  amountTenderedMinor: number;
  paymentReference?: string;
  notes?: string;
}

interface BillingStoreContextValue {
  isHydrated: boolean;
  products: Product[];
  customers: Customer[];
  invoices: Invoice[];
  stockMovements: StockMovement[];
  settings: StoreSettings;
  syncQueue: SyncQueueItem[];
  isBrowserOnline: boolean;
  simulatedOffline: boolean;
  effectiveOnline: boolean;
  storageEngine: 'IndexedDB + localStorage' | 'localStorage';
  lastSyncedAt: string | null;
  setSimulatedOffline: (val: boolean) => void;
  createInvoice: (input: CreateInvoiceInput) => Promise<Invoice>;
  voidInvoice: (invoiceId: string) => Promise<void>;
  markInvoicePaid: (invoiceId: string) => Promise<void>;
  upsertProduct: (product: Product) => Promise<void>;
  adjustStock: (
    productId: string,
    delta: number,
    type: StockMovementType,
    reason: string
  ) => Promise<void>;
  upsertCustomer: (customer: Customer) => Promise<void>;
  updateSettings: (next: StoreSettings) => Promise<void>;
  syncPendingQueue: () => Promise<number>;
  resetDemoData: () => Promise<void>;
}

const BillingStoreContext = createContext<BillingStoreContextValue | null>(null);

function nextInvoiceNumber(prefix: string, existing: Invoice[]): string {
  let maxSeq = 1000;
  for (const inv of existing) {
    const match = inv.invoiceNumber.match(/(\d+)$/);
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (n > maxSeq) maxSeq = n;
    }
  }
  return `${prefix}${maxSeq + 1}`;
}

export const BillingStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [invoices, setInvoices] = useState<Invoice[]>(MOCK_INVOICES);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(MOCK_STOCK_MOVEMENTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(false);
  const [storageEngine, setStorageEngine] = useState<'IndexedDB + localStorage' | 'localStorage'>(
    'localStorage'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() =>
    readLocalStorage<string | null>('lastSyncedAt', new Date().toISOString())
  );

  const effectiveOnline = isBrowserOnline && !simulatedOffline;

  useEffect(() => {
    const onOnline = () => setIsBrowserOnline(true);
    const onOffline = () => setIsBrowserOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      const hasIdb = await isIndexedDbAvailable();
      if (!active) return;
      setStorageEngine(hasIdb ? 'IndexedDB + localStorage' : 'localStorage');

      const [loadedProducts, loadedCustomers, loadedInvoices, loadedMovements, loadedSettings, loadedQueue] =
        await Promise.all([
          readCollection<Product>('products', MOCK_PRODUCTS),
          readCollection<Customer>('customers', MOCK_CUSTOMERS),
          readCollection<Invoice>('invoices', MOCK_INVOICES),
          readCollection<StockMovement>('stockMovements', MOCK_STOCK_MOVEMENTS),
          readCollection<StoreSettings & { id: string }>('settings', [
            { ...DEFAULT_STORE_SETTINGS, id: 'store-settings' },
          ]),
          readCollection<SyncQueueItem>('syncQueue', []),
        ]);

      if (!active) return;
      setProducts(loadedProducts);
      setCustomers(loadedCustomers);
      setInvoices(loadedInvoices);
      setStockMovements(loadedMovements);
      if (loadedSettings.length > 0) {
        const { id: _id, ...rest } = loadedSettings[0];
        setSettings(rest);
      }
      setSyncQueue(loadedQueue);
      setIsHydrated(true);
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const enqueueSync = useCallback(
    async (item: Omit<SyncQueueItem, 'id' | 'createdAt' | 'attempts'>) => {
      const nextItem: SyncQueueItem = {
        ...item,
        id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        attempts: 0,
      };
      setSyncQueue((prev) => {
        const updated = [nextItem, ...prev];
        void writeCollection('syncQueue', updated);
        return updated;
      });
    },
    []
  );

  const syncPendingQueue = useCallback(async (): Promise<number> => {
    if (!effectiveOnline) return 0;
    const count = syncQueue.length;
    if (count === 0) {
      const now = new Date().toISOString();
      setLastSyncedAt(now);
      writeLocalStorage('lastSyncedAt', now);
      return 0;
    }

    const syncedInvoices = invoices.map((inv) => (inv.synced ? inv : { ...inv, synced: true }));
    setInvoices(syncedInvoices);
    await writeCollection('invoices', syncedInvoices);

    setSyncQueue([]);
    await writeCollection('syncQueue', []);

    const now = new Date().toISOString();
    setLastSyncedAt(now);
    writeLocalStorage('lastSyncedAt', now);
    return count;
  }, [effectiveOnline, invoices, syncQueue.length]);

  // Auto-sync when returning online
  useEffect(() => {
    if (effectiveOnline && isHydrated && syncQueue.length > 0) {
      const timer = window.setTimeout(() => {
        void syncPendingQueue();
      }, 600);
      return () => window.clearTimeout(timer);
    }
  }, [effectiveOnline, isHydrated, syncQueue.length, syncPendingQueue]);

  const createInvoice = useCallback(
    async (input: CreateInvoiceInput): Promise<Invoice> => {
      const now = new Date().toISOString();
      const customer =
        customers.find((c) => c.id === input.customerId) ??
        customers[0] ?? {
          id: 'cust-walkin',
          name: 'Walk-in Customer',
          phone: '',
          stateCode: settings.stateCode,
          creditBalanceMinor: 0,
          totalSpentMinor: 0,
          invoiceCount: 0,
          createdAt: now,
        };

      const invoiceItems: InvoiceItem[] = input.cart.map((line, idx) => {
        const breakdown = calculateLineTax({
          unitPriceMinor: line.product.unitPriceMinor,
          quantity: line.quantity,
          discountMinor: line.discountMinor,
          taxRateBps: line.product.taxRateBps,
          taxInclusive: line.product.taxInclusive,
          taxRegime: settings.taxRegime,
          supplyType: input.supplyType,
        });

        return {
          id: `item-${Date.now()}-${idx}`,
          productId: line.product.id,
          sku: line.product.sku,
          name: line.product.name,
          hsnSacCode: line.product.hsnSacCode,
          quantity: line.quantity,
          unit: line.product.unit,
          unitPriceMinor: line.product.unitPriceMinor,
          discountMinor: line.discountMinor,
          taxRateBps: line.product.taxRateBps,
          taxInclusive: line.product.taxInclusive,
          ...breakdown,
        };
      });

      const totals = calculateInvoiceTotals(invoiceItems, input.invoiceDiscountMinor);
      const changeDueMinor =
        input.paymentMethod === 'CASH'
          ? Math.max(0, subMinor(input.amountTenderedMinor, totals.grandTotalMinor))
          : 0;

      const invoiceNumber = nextInvoiceNumber(settings.invoicePrefix, invoices);
      const invoice: Invoice = {
        id: `inv-${Date.now()}`,
        invoiceNumber,
        tenantId: settings.tenantId,
        customerId: customer.id,
        customerName: customer.name,
        customerGstin: customer.gstin,
        currency: settings.currency,
        taxRegime: settings.taxRegime,
        supplyType: input.supplyType,
        items: invoiceItems,
        ...totals,
        paymentMethod: input.paymentMethod,
        amountTenderedMinor:
          input.paymentMethod === 'CREDIT' ? 0 : Math.max(input.amountTenderedMinor, totals.grandTotalMinor),
        changeDueMinor,
        paymentReference: input.paymentReference,
        status: input.paymentMethod === 'CREDIT' ? 'PENDING' : 'PAID',
        notes: input.notes,
        createdAt: now,
        synced: effectiveOnline,
      };

      const nextInvoices = [invoice, ...invoices];
      setInvoices(nextInvoices);
      await writeCollection('invoices', nextInvoices);

      // Decrement product stock and record stock movements
      const newMovements: StockMovement[] = [];
      const nextProducts = products.map((prod) => {
        const soldQty = input.cart
          .filter((c) => c.product.id === prod.id)
          .reduce((acc, c) => acc + c.quantity, 0);
        if (soldQty === 0) return prod;

        const prevStock = prod.stockQty;
        const newStock = Math.max(0, prevStock - soldQty);
        newMovements.push({
          id: `sm-${Date.now()}-${prod.id}`,
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          type: 'SALE',
          quantityDelta: -soldQty,
          previousStock: prevStock,
          newStock,
          referenceId: invoiceNumber,
          reason: `POS Sale ${invoiceNumber}`,
          createdAt: now,
        });
        return { ...prod, stockQty: newStock, updatedAt: now };
      });
      setProducts(nextProducts);
      await writeCollection('products', nextProducts);

      const nextMovements = [...newMovements, ...stockMovements];
      setStockMovements(nextMovements);
      await writeCollection('stockMovements', nextMovements);

      // Update customer lifetime spend / credit balance
      const nextCustomers = customers.map((c) => {
        if (c.id !== customer.id) return c;
        return {
          ...c,
          totalSpentMinor: addMinor(c.totalSpentMinor, totals.grandTotalMinor),
          invoiceCount: c.invoiceCount + 1,
          creditBalanceMinor:
            input.paymentMethod === 'CREDIT'
              ? addMinor(c.creditBalanceMinor, totals.grandTotalMinor)
              : c.creditBalanceMinor,
        };
      });
      setCustomers(nextCustomers);
      await writeCollection('customers', nextCustomers);

      if (effectiveOnline) {
        setLastSyncedAt(now);
        writeLocalStorage('lastSyncedAt', now);
      } else {
        await enqueueSync({
          entityType: 'INVOICE',
          entityId: invoice.id,
          action: 'CREATE',
          payloadJson: JSON.stringify(invoice),
        });
      }

      return invoice;
    },
    [customers, effectiveOnline, enqueueSync, invoices, products, settings, stockMovements]
  );

  const voidInvoice = useCallback(
    async (invoiceId: string) => {
      const target = invoices.find((inv) => inv.id === invoiceId);
      if (!target || target.status === 'VOID') return;

      const now = new Date().toISOString();
      const nextInvoices = invoices.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: 'VOID' as const, synced: effectiveOnline } : inv
      );
      setInvoices(nextInvoices);
      await writeCollection('invoices', nextInvoices);

      // Restore stock on void
      const restockMovements: StockMovement[] = [];
      const nextProducts = products.map((prod) => {
        const lineQty = target.items
          .filter((item) => item.productId === prod.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (lineQty === 0) return prod;
        const prevStock = prod.stockQty;
        const newStock = prevStock + lineQty;
        restockMovements.push({
          id: `sm-void-${Date.now()}-${prod.id}`,
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          type: 'RETURN',
          quantityDelta: lineQty,
          previousStock: prevStock,
          newStock,
          referenceId: target.invoiceNumber,
          reason: `Voided invoice ${target.invoiceNumber}`,
          createdAt: now,
        });
        return { ...prod, stockQty: newStock, updatedAt: now };
      });
      setProducts(nextProducts);
      await writeCollection('products', nextProducts);

      const nextMovements = [...restockMovements, ...stockMovements];
      setStockMovements(nextMovements);
      await writeCollection('stockMovements', nextMovements);

      if (!effectiveOnline) {
        await enqueueSync({
          entityType: 'INVOICE',
          entityId: invoiceId,
          action: 'VOID',
          payloadJson: JSON.stringify({ invoiceId }),
        });
      }
    },
    [effectiveOnline, enqueueSync, invoices, products, stockMovements]
  );

  const markInvoicePaid = useCallback(
    async (invoiceId: string) => {
      const target = invoices.find((inv) => inv.id === invoiceId);
      if (!target || target.status === 'PAID') return;

      const nextInvoices = invoices.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: 'PAID' as const,
              amountTenderedMinor: inv.grandTotalMinor,
              synced: effectiveOnline,
            }
          : inv
      );
      setInvoices(nextInvoices);
      await writeCollection('invoices', nextInvoices);

      if (target.paymentMethod === 'CREDIT') {
        const nextCustomers = customers.map((c) =>
          c.id === target.customerId
            ? {
                ...c,
                creditBalanceMinor: Math.max(
                  0,
                  subMinor(c.creditBalanceMinor, target.grandTotalMinor)
                ),
              }
            : c
        );
        setCustomers(nextCustomers);
        await writeCollection('customers', nextCustomers);
      }
    },
    [customers, effectiveOnline, invoices]
  );

  const upsertProduct = useCallback(
    async (product: Product) => {
      const exists = products.some((p) => p.id === product.id);
      const next = exists
        ? products.map((p) => (p.id === product.id ? product : p))
        : [product, ...products];
      setProducts(next);
      await writeCollection('products', next);

      if (!effectiveOnline) {
        await enqueueSync({
          entityType: 'PRODUCT',
          entityId: product.id,
          action: exists ? 'UPDATE' : 'CREATE',
          payloadJson: JSON.stringify(product),
        });
      }
    },
    [effectiveOnline, enqueueSync, products]
  );

  const adjustStock = useCallback(
    async (productId: string, delta: number, type: StockMovementType, reason: string) => {
      const target = products.find((p) => p.id === productId);
      if (!target || delta === 0) return;

      const now = new Date().toISOString();
      const prevStock = target.stockQty;
      const newStock = Math.max(0, prevStock + delta);

      const nextProducts = products.map((p) =>
        p.id === productId ? { ...p, stockQty: newStock, updatedAt: now } : p
      );
      setProducts(nextProducts);
      await writeCollection('products', nextProducts);

      const movement: StockMovement = {
        id: `sm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: target.id,
        productName: target.name,
        sku: target.sku,
        type,
        quantityDelta: newStock - prevStock,
        previousStock: prevStock,
        newStock,
        reason,
        createdAt: now,
      };
      const nextMovements = [movement, ...stockMovements];
      setStockMovements(nextMovements);
      await writeCollection('stockMovements', nextMovements);
    },
    [products, stockMovements]
  );

  const upsertCustomer = useCallback(
    async (customer: Customer) => {
      const exists = customers.some((c) => c.id === customer.id);
      const next = exists
        ? customers.map((c) => (c.id === customer.id ? customer : c))
        : [customer, ...customers];
      setCustomers(next);
      await writeCollection('customers', next);

      if (!effectiveOnline) {
        await enqueueSync({
          entityType: 'CUSTOMER',
          entityId: customer.id,
          action: exists ? 'UPDATE' : 'CREATE',
          payloadJson: JSON.stringify(customer),
        });
      }
    },
    [customers, effectiveOnline, enqueueSync]
  );

  const updateSettings = useCallback(async (next: StoreSettings) => {
    setSettings(next);
    await writeCollection('settings', [{ ...next, id: 'store-settings' }]);
  }, []);

  const resetDemoData = useCallback(async () => {
    await clearAllOfflineStores();
    setProducts(MOCK_PRODUCTS);
    setCustomers(MOCK_CUSTOMERS);
    setInvoices(MOCK_INVOICES);
    setStockMovements(MOCK_STOCK_MOVEMENTS);
    setSettings(DEFAULT_STORE_SETTINGS);
    setSyncQueue([]);
    const now = new Date().toISOString();
    setLastSyncedAt(now);
    writeLocalStorage('lastSyncedAt', now);
  }, []);

  const value = useMemo<BillingStoreContextValue>(
    () => ({
      isHydrated,
      products,
      customers,
      invoices,
      stockMovements,
      settings,
      syncQueue,
      isBrowserOnline,
      simulatedOffline,
      effectiveOnline,
      storageEngine,
      lastSyncedAt,
      setSimulatedOffline,
      createInvoice,
      voidInvoice,
      markInvoicePaid,
      upsertProduct,
      adjustStock,
      upsertCustomer,
      updateSettings,
      syncPendingQueue,
      resetDemoData,
    }),
    [
      adjustStock,
      createInvoice,
      customers,
      effectiveOnline,
      invoices,
      isBrowserOnline,
      isHydrated,
      lastSyncedAt,
      markInvoicePaid,
      products,
      resetDemoData,
      settings,
      simulatedOffline,
      stockMovements,
      storageEngine,
      syncPendingQueue,
      syncQueue,
      updateSettings,
      upsertCustomer,
      upsertProduct,
      voidInvoice,
    ]
  );

  return <BillingStoreContext.Provider value={value}>{children}</BillingStoreContext.Provider>;
};

export function useBillingStore(): BillingStoreContextValue {
  const ctx = useContext(BillingStoreContext);
  if (!ctx) {
    throw new Error('useBillingStore must be used inside BillingStoreProvider');
  }
  return ctx;
}
