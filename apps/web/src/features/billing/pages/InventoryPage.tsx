import './InventoryPage.scss';
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Edit3,
  History,
  Package,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  formatMinorUnits,
  formatTaxRateBps,
  minorUnitsToDecimalString,
  parseToMinorUnits,
} from '@peakybiller/core';
import { useBillingStore } from '@/features/billing/services/billingStore';
import type { Product, StockMovementType } from '@/features/billing/types';

export const InventoryPage: React.FC = () => {
  const { products, stockMovements, settings, upsertProduct, adjustStock } = useBillingStore();
  const [tab, setTab] = useState<'catalog' | 'movements'>('catalog');
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);

  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [adjustDelta, setAdjustDelta] = useState('10');
  const [adjustType, setAdjustType] = useState<StockMovementType>('PURCHASE');
  const [adjustReason, setAdjustReason] = useState('Supplier restock');

  const [formState, setFormState] = useState({
    name: '',
    sku: '',
    barcode: '',
    category: 'Groceries',
    hsnSacCode: '0902',
    priceDecimal: '0.00',
    taxRateBps: 500,
    taxInclusive: true,
    stockQty: 0,
    lowStockThreshold: 10,
    unit: 'pcs',
  });

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (lowStockOnly && p.stockQty > p.lowStockThreshold) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, lowStockOnly]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormState({
      name: '',
      sku: `PB-NEW-${products.length + 1}`,
      barcode: `890103089${1100 + products.length}`,
      category: 'Groceries',
      hsnSacCode: '0902',
      priceDecimal: '100.00',
      taxRateBps: 500,
      taxInclusive: true,
      stockQty: 20,
      lowStockThreshold: 10,
      unit: 'pcs',
    });
    setProductModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormState({
      name: product.name,
      sku: product.sku,
      barcode: product.barcode,
      category: product.category,
      hsnSacCode: product.hsnSacCode,
      priceDecimal: minorUnitsToDecimalString(product.unitPriceMinor, product.currency),
      taxRateBps: product.taxRateBps,
      taxInclusive: product.taxInclusive,
      stockQty: product.stockQty,
      lowStockThreshold: product.lowStockThreshold,
      unit: product.unit,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const currency = editingProduct?.currency ?? settings.currency;
    const unitPriceMinor = parseToMinorUnits(formState.priceDecimal, currency);
    const product: Product = {
      id: editingProduct?.id ?? `prod-${Date.now()}`,
      sku: formState.sku.trim(),
      barcode: formState.barcode.trim(),
      name: formState.name.trim(),
      category: formState.category.trim(),
      hsnSacCode: formState.hsnSacCode.trim(),
      unitPriceMinor,
      currency,
      taxRateBps: Number(formState.taxRateBps),
      taxInclusive: formState.taxInclusive,
      stockQty: Number(formState.stockQty),
      lowStockThreshold: Number(formState.lowStockThreshold),
      unit: formState.unit.trim() || 'pcs',
      isActive: true,
      updatedAt: new Date().toISOString(),
    };
    await upsertProduct(product);
    setProductModalOpen(false);
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    const delta = Number.parseInt(adjustDelta, 10);
    if (!Number.isFinite(delta) || delta === 0) return;
    await adjustStock(adjustTarget.id, delta, adjustType, adjustReason.trim() || 'Manual adjustment');
    setAdjustTarget(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'catalog'
                ? 'bg-[#0A0F0D] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Product Catalog ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('movements')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'movements'
                ? 'bg-[#0A0F0D] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Stock Movements ({stockMovements.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab === 'catalog' && (
            <>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SKU, barcode, name..."
                  className="rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs text-slate-900 focus:border-[#00A859] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setLowStockOnly(!lowStockOnly)}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  lowStockOnly
                    ? 'border-amber-300 bg-amber-50 text-amber-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Low Stock
              </button>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#00A859] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#059669]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Product
              </button>
            </>
          )}
        </div>
      </div>

      {tab === 'catalog' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">SKU / Barcode</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">GST</th>
                  <th className="px-4 py-3 text-right font-semibold">Price</th>
                  <th className="px-4 py-3 text-right font-semibold">Stock</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((p) => {
                  const low = p.stockQty <= p.lowStockThreshold;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{p.name}</p>
                        <p className="text-[11px] text-slate-400">HSN {p.hsnSacCode}</p>
                      </td>
                      <td className="font-mono-num px-4 py-3 text-slate-600">
                        <p>{p.sku}</p>
                        <p className="text-[11px] text-slate-400">{p.barcode}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{p.category}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatTaxRateBps(p.taxRateBps)} ({p.taxInclusive ? 'Incl.' : 'Excl.'})
                      </td>
                      <td className="font-mono-num px-4 py-3 text-right font-bold text-slate-900">
                        {formatMinorUnits(p.unitPriceMinor, p.currency)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`font-mono-num inline-flex rounded-full px-2 py-0.5 font-semibold ${
                            low
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-[#00A859]'
                          }`}
                        >
                          {p.stockQty} {p.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setAdjustTarget(p);
                              setAdjustDelta('10');
                              setAdjustType('PURCHASE');
                              setAdjustReason('Supplier restock');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <ArrowUpDown className="h-3.5 w-3.5" />
                            Stock
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Timestamp</th>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 text-right font-semibold">Delta</th>
                  <th className="px-4 py-3 text-right font-semibold">New Stock</th>
                  <th className="px-4 py-3 font-semibold">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stockMovements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(m.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{m.productName}</p>
                      <p className="font-mono-num text-[11px] text-slate-400">{m.sku}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {m.type}
                      </span>
                    </td>
                    <td
                      className={`font-mono-num px-4 py-3 text-right font-bold ${
                        m.quantityDelta >= 0 ? 'text-[#00A859]' : 'text-rose-600'
                      }`}
                    >
                      {m.quantityDelta >= 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right font-semibold text-slate-900">
                      {m.newStock}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{m.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-base font-bold text-slate-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 p-6 text-xs">
              <div className="col-span-2">
                <label className="mb-1 block font-medium text-slate-600">Product Name</label>
                <input
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#00A859] focus:outline-none"
                />
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">SKU</label>
                <input
                  required
                  value={formState.sku}
                  onChange={(e) => setFormState({ ...formState, sku: e.target.value })}
                  className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#00A859] focus:outline-none"
                />
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">Barcode</label>
                <input
                  required
                  value={formState.barcode}
                  onChange={(e) => setFormState({ ...formState, barcode: e.target.value })}
                  className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#00A859] focus:outline-none"
                />
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">Category</label>
                <input
                  required
                  value={formState.category}
                  onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#00A859] focus:outline-none"
                />
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">HSN / SAC Code</label>
                <input
                  required
                  value={formState.hsnSacCode}
                  onChange={(e) => setFormState({ ...formState, hsnSacCode: e.target.value })}
                  className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#00A859] focus:outline-none"
                />
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">
                  Price ({settings.currency})
                </label>
                <input
                  required
                  inputMode="decimal"
                  value={formState.priceDecimal}
                  onChange={(e) => setFormState({ ...formState, priceDecimal: e.target.value })}
                  className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#00A859] focus:outline-none"
                />
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">GST Slab</label>
                <select
                  value={formState.taxRateBps}
                  onChange={(e) =>
                    setFormState({ ...formState, taxRateBps: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#00A859] focus:outline-none"
                >
                  <option value={0}>0% (Exempt)</option>
                  <option value={500}>5% GST</option>
                  <option value={1200}>12% GST</option>
                  <option value={1800}>18% GST</option>
                  <option value={2800}>28% GST</option>
                </select>
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">Stock Qty</label>
                <input
                  type="number"
                  min={0}
                  value={formState.stockQty}
                  onChange={(e) =>
                    setFormState({ ...formState, stockQty: Number(e.target.value) })
                  }
                  className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#00A859] focus:outline-none"
                />
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">Unit</label>
                <input
                  value={formState.unit}
                  onChange={(e) => setFormState({ ...formState, unit: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#00A859] focus:outline-none"
                />
              </div>
              <div className="col-span-2 flex items-center gap-2 pt-1">
                <input
                  id="taxInclusive"
                  type="checkbox"
                  checked={formState.taxInclusive}
                  onChange={(e) =>
                    setFormState({ ...formState, taxInclusive: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#00A859]"
                />
                <label htmlFor="taxInclusive" className="text-xs font-medium text-slate-700">
                  Price is inclusive of GST/VAT
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#00A859] px-5 py-2 text-xs font-semibold text-white hover:bg-[#059669]"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveAdjustment}
            className="w-full max-w-sm rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-sm font-bold text-slate-900">
                Adjust Stock: {adjustTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-6 text-xs">
              <p className="text-slate-500">
                Current stock:{' '}
                <strong className="font-mono-num text-slate-900">
                  {adjustTarget.stockQty} {adjustTarget.unit}
                </strong>
              </p>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">Movement Type</label>
                <select
                  value={adjustType}
                  onChange={(e) => setAdjustType(e.target.value as StockMovementType)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                >
                  <option value="PURCHASE">PURCHASE (Restock)</option>
                  <option value="ADJUSTMENT">ADJUSTMENT (+/-)</option>
                  <option value="RETURN">RETURN (+)</option>
                </select>
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">
                  Quantity Delta (e.g. 15 or -3)
                </label>
                <input
                  type="number"
                  required
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(e.target.value)}
                  className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">Reason</label>
                <input
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#00A859] px-5 py-2 text-xs font-semibold text-white hover:bg-[#059669]"
              >
                Apply Stock Update
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
