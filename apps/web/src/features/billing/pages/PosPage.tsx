import './PosPage.scss';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Barcode,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  User,
  Zap,
} from 'lucide-react';
import {
  calculateInvoiceTotals,
  calculateLineTax,
  formatMinorUnits,
  formatTaxRateBps,
  parseToMinorUnits,
} from '@peakybiller/core';
import { InvoiceReceiptModal } from '@/features/billing/components/InvoiceReceiptModal';
import { PaymentModal } from '@/features/billing/components/PaymentModal';
import { useBillingStore } from '@/features/billing/services/billingStore';
import type {
  CartLine,
  GstSupplyType,
  Invoice,
  InvoiceItem,
  PaymentMethod,
  Product,
} from '@/features/billing/types';

export const PosPage: React.FC = () => {
  const { products, customers, settings, createInvoice } = useBillingStore();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerId, setCustomerId] = useState<string>(customers[0]?.id ?? 'cust-walkin');
  const [supplyType, setSupplyType] = useState<GstSupplyType>(settings.defaultSupplyType);
  const [discountInput, setDiscountInput] = useState<string>('');
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [lastInvoice, setLastInvoice] = useState<Invoice | null>(null);
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const p of products) {
      if (p.isActive) set.add(p.category);
    }
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.isActive) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q)
      );
    });
  }, [products, query, selectedCategory]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { product, quantity: 1, discountMinor: 0 }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.product.id === productId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.product.id !== productId));
  };

  // Keyboard shortcuts for 3-second billing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2' || (e.key === '/' && document.activeElement?.tagName !== 'INPUT')) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'F8' && cart.length > 0 && !paymentOpen) {
        e.preventDefault();
        setPaymentOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cart.length, paymentOpen]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return;

    const exactMatch = products.find(
      (p) =>
        p.isActive &&
        (p.barcode.toLowerCase() === trimmed || p.sku.toLowerCase() === trimmed)
    );
    const target = exactMatch ?? (filteredProducts.length === 1 ? filteredProducts[0] : null);
    if (target) {
      e.preventDefault();
      addToCart(target);
      setQuery('');
      setScanFeedback(`Added ${target.name}`);
      window.setTimeout(() => setScanFeedback(null), 1500);
    }
  };

  let invoiceDiscountMinor = 0;
  try {
    invoiceDiscountMinor = discountInput.trim()
      ? Math.max(0, parseToMinorUnits(discountInput, settings.currency))
      : 0;
  } catch {
    invoiceDiscountMinor = 0;
  }

  const computedItems: InvoiceItem[] = useMemo(() => {
    return cart.map((line, idx) => {
      const breakdown = calculateLineTax({
        unitPriceMinor: line.product.unitPriceMinor,
        quantity: line.quantity,
        discountMinor: line.discountMinor,
        taxRateBps: line.product.taxRateBps,
        taxInclusive: line.product.taxInclusive,
        taxRegime: settings.taxRegime,
        supplyType,
      });
      return {
        id: `preview-${idx}`,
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
  }, [cart, settings.taxRegime, supplyType]);

  const totals = useMemo(
    () => calculateInvoiceTotals(computedItems, invoiceDiscountMinor),
    [computedItems, invoiceDiscountMinor]
  );

  const selectedCustomer =
    customers.find((c) => c.id === customerId) ?? customers[0];

  const handleConfirmPayment = async (payload: {
    paymentMethod: PaymentMethod;
    amountTenderedMinor: number;
    paymentReference?: string;
  }) => {
    if (cart.length === 0) return;
    const created = await createInvoice({
      cart,
      customerId: selectedCustomer?.id ?? 'cust-walkin',
      supplyType,
      invoiceDiscountMinor,
      paymentMethod: payload.paymentMethod,
      amountTenderedMinor: payload.amountTenderedMinor,
      paymentReference: payload.paymentReference,
    });
    setPaymentOpen(false);
    setCart([]);
    setDiscountInput('');
    setLastInvoice(created);
    searchInputRef.current?.focus();
  };

  const fmt = (minor: number) => formatMinorUnits(minor, settings.currency);

  return (
    <div className="flex h-[calc(100vh-7.5rem)] flex-col gap-4 lg:flex-row">
      {/* Left: Barcode Search & Product Grid */}
      <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-hidden">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Barcode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#00A859]" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Scan barcode, enter SKU, or search item (F2)..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 focus:border-[#00A859] focus:bg-white focus:outline-none"
                autoFocus
              />
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
            {scanFeedback && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#00A859]">
                <Zap className="h-3.5 w-3.5" />
                {scanFeedback}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#0A0F0D] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => {
              const inCart = cart.find((c) => c.product.id === product.id);
              const lowStock = product.stockQty <= product.lowStockThreshold;
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => addToCart(product)}
                  className={`flex flex-col justify-between rounded-xl border bg-white p-4 text-left transition-all hover:border-[#00A859] hover:shadow-sm ${
                    inCart ? 'border-[#00A859] ring-1 ring-[#00A859]/30' : 'border-slate-200'
                  }`}
                >
                  <div className="pb-product-card-top">
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                        {product.category}
                      </span>
                      <span
                        className={`font-mono-num text-[11px] font-semibold ${
                          lowStock ? 'text-amber-600' : 'text-slate-500'
                        }`}
                      >
                        {product.stockQty} {product.unit}
                      </span>
                    </div>
                    <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-slate-900">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {product.sku} | GST {formatTaxRateBps(product.taxRateBps)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-mono-num text-base font-bold text-slate-900">
                      {formatMinorUnits(product.unitPriceMinor, product.currency)}
                    </span>
                    {inCart ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#00A859] px-2.5 py-0.5 text-xs font-bold text-white">
                        {inCart.quantity} in cart
                      </span>
                    ) : (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-[#00A859]">
                        <Plus className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Cart & GST Calculation */}
      <div className="flex w-full shrink-0 flex-col rounded-2xl border border-slate-200 bg-white shadow-xs lg:w-96">
        <div className="border-b border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-[#00A859]" />
              <h2 className="text-sm font-bold text-slate-900">Current Bill</h2>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs font-medium text-rose-600 hover:text-rose-700"
              >
                Clear
              </button>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="relative">
              <User className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2 text-xs font-medium text-slate-800 focus:border-[#00A859] focus:outline-none"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <select
              value={supplyType}
              onChange={(e) => setSupplyType(e.target.value as GstSupplyType)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#00A859] focus:outline-none"
            >
              <option value="INTRA_STATE">Intra-State (CGST+SGST)</option>
              <option value="INTER_STATE">Inter-State (IGST)</option>
            </select>
          </div>
        </div>

        {/* Cart Lines */}
        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <ShoppingCart className="h-10 w-10 text-slate-200" />
              <p className="mt-2 text-sm font-medium text-slate-500">Cart is empty</p>
              <p className="mt-1 text-xs text-slate-400">
                Scan a barcode or tap any item to start billing.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((line, idx) => {
                const itemPreview = computedItems[idx];
                return (
                  <div key={line.product.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {line.product.name}
                        </p>
                        <p className="font-mono-num text-[11px] text-slate-500">
                          {fmt(line.product.unitPriceMinor)} x {line.quantity} (
                          {formatTaxRateBps(line.product.taxRateBps)})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(line.product.id)}
                        className="text-slate-400 hover:text-rose-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                        <button
                          type="button"
                          onClick={() => updateQty(line.product.id, -1)}
                          className="p-1.5 text-slate-600 hover:text-slate-900"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono-num px-2.5 text-xs font-bold text-slate-900">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(line.product.id, 1)}
                          className="p-1.5 text-slate-600 hover:text-slate-900"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono-num text-sm font-bold text-slate-900">
                        {fmt(itemPreview?.lineTotalMinor ?? 0)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Totals & Checkout */}
        <div className="border-t border-slate-200 bg-slate-50/70 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-600">
              Bill Discount ({settings.currency})
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={discountInput}
              onChange={(e) => setDiscountInput(e.target.value)}
              placeholder="0.00"
              className="font-mono-num w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-right text-xs font-semibold text-slate-900 focus:border-[#00A859] focus:outline-none"
            />
          </div>

          <div className="space-y-1 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Taxable Value</span>
              <span className="font-mono-num">{fmt(totals.taxableTotalMinor)}</span>
            </div>
            {totals.cgstTotalMinor > 0 && (
              <div className="flex justify-between">
                <span>CGST + SGST</span>
                <span className="font-mono-num">
                  {fmt(totals.cgstTotalMinor + totals.sgstTotalMinor)}
                </span>
              </div>
            )}
            {totals.igstTotalMinor > 0 && (
              <div className="flex justify-between">
                <span>IGST</span>
                <span className="font-mono-num">{fmt(totals.igstTotalMinor)}</span>
              </div>
            )}
            {totals.vatTotalMinor > 0 && (
              <div className="flex justify-between">
                <span>VAT</span>
                <span className="font-mono-num">{fmt(totals.vatTotalMinor)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span className="font-mono-num text-[#00A859]">{fmt(totals.grandTotalMinor)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => setPaymentOpen(true)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00A859] py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#059669] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Zap className="h-4 w-4" />
            <span>Pay & Issue Bill (F8)</span>
          </button>
        </div>
      </div>

      <PaymentModal
        open={paymentOpen}
        totalMinor={totals.grandTotalMinor}
        currency={settings.currency}
        customerName={selectedCustomer?.name ?? 'Walk-in Customer'}
        onClose={() => setPaymentOpen(false)}
        onConfirm={handleConfirmPayment}
      />

      <InvoiceReceiptModal
        invoice={lastInvoice}
        settings={settings}
        onClose={() => setLastInvoice(null)}
      />
    </div>
  );
};
