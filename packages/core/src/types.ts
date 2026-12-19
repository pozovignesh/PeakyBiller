export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'JPY';

export type TaxRegime = 'GST_INDIA' | 'VAT' | 'NONE';

export type GstSupplyType = 'INTRA_STATE' | 'INTER_STATE';

export type PaymentMethod = 'CASH' | 'UPI' | 'CARD' | 'CREDIT' | 'SPLIT';

export type InvoiceStatus = 'PAID' | 'PENDING' | 'VOID';

export type StockMovementType = 'SALE' | 'PURCHASE' | 'ADJUSTMENT' | 'RETURN';

export interface CurrencyMetadata {
  code: CurrencyCode;
  symbol: string;
  name: string;
  minorUnitDigits: number;
  defaultLocale: string;
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  hsnSacCode: string;
  /** Unit price in integer minor units (e.g. paise or cents). Never a float. */
  unitPriceMinor: number;
  currency: CurrencyCode;
  /** Tax rate in basis points (e.g. 1800 = 18.00%, 500 = 5.00%, 0 = 0%). */
  taxRateBps: number;
  taxInclusive: boolean;
  stockQty: number;
  lowStockThreshold: number;
  unit: string;
  isActive: boolean;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  gstin?: string;
  stateCode: string;
  address?: string;
  /** Outstanding credit balance in integer minor units. */
  creditBalanceMinor: number;
  /** Lifetime spend in integer minor units. */
  totalSpentMinor: number;
  invoiceCount: number;
  createdAt: string;
}

export interface LineTaxBreakdown {
  taxableAmountMinor: number;
  cgstMinor: number;
  sgstMinor: number;
  igstMinor: number;
  vatMinor: number;
  totalTaxMinor: number;
  lineTotalMinor: number;
}

export interface InvoiceItem {
  id: string;
  productId: string;
  sku: string;
  name: string;
  hsnSacCode: string;
  quantity: number;
  unit: string;
  unitPriceMinor: number;
  /** Line discount in integer minor units. */
  discountMinor: number;
  taxRateBps: number;
  taxInclusive: boolean;
  taxableAmountMinor: number;
  cgstMinor: number;
  sgstMinor: number;
  igstMinor: number;
  vatMinor: number;
  totalTaxMinor: number;
  lineTotalMinor: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  tenantId: string;
  customerId: string;
  customerName: string;
  customerGstin?: string;
  currency: CurrencyCode;
  taxRegime: TaxRegime;
  supplyType: GstSupplyType;
  items: InvoiceItem[];
  subtotalMinor: number;
  discountMinor: number;
  taxableTotalMinor: number;
  cgstTotalMinor: number;
  sgstTotalMinor: number;
  igstTotalMinor: number;
  vatTotalMinor: number;
  taxTotalMinor: number;
  grandTotalMinor: number;
  paymentMethod: PaymentMethod;
  amountTenderedMinor: number;
  changeDueMinor: number;
  paymentReference?: string;
  status: InvoiceStatus;
  notes?: string;
  createdAt: string;
  synced: boolean;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: StockMovementType;
  quantityDelta: number;
  previousStock: number;
  newStock: number;
  referenceId?: string;
  reason: string;
  createdAt: string;
}

export interface StoreSettings {
  tenantId: string;
  storeName: string;
  legalName: string;
  gstin: string;
  stateCode: string;
  stateName: string;
  address: string;
  phone: string;
  email: string;
  currency: CurrencyCode;
  taxRegime: TaxRegime;
  defaultSupplyType: GstSupplyType;
  invoicePrefix: string;
  receiptFooter: string;
}

export interface SyncQueueItem {
  id: string;
  entityType: 'INVOICE' | 'PRODUCT' | 'CUSTOMER' | 'STOCK_MOVEMENT' | 'SETTINGS';
  entityId: string;
  action: 'CREATE' | 'UPDATE' | 'VOID';
  payloadJson: string;
  createdAt: string;
  attempts: number;
}
