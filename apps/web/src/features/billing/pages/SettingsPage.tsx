import './SettingsPage.scss';
import React, { useState } from 'react';
import { CheckCircle2, Database, RefreshCw, RotateCcw, Save } from 'lucide-react';
import { CURRENCY_META } from '@peakybiller/core';
import { useBillingStore } from '@/features/billing/services/billingStore';
import type { CurrencyCode, GstSupplyType, StoreSettings, TaxRegime } from '@/features/billing/types';

export const SettingsPage: React.FC = () => {
  const {
    settings,
    storageEngine,
    syncQueue,
    lastSyncedAt,
    effectiveOnline,
    updateSettings,
    syncPendingQueue,
    resetDemoData,
  } = useBillingStore();

  const [form, setForm] = useState<StoreSettings>(settings);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings(form);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="pb-settings-header">
            <h2 className="text-base font-bold text-slate-900">Store & Tax Configuration</h2>
            <p className="text-xs text-slate-500">
              Applies to all new POS bills and GST tax receipts.
            </p>
          </div>
          {savedBanner && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#00A859]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
          <div className="pb-field">
            <label className="mb-1 block font-medium text-slate-600">Store Display Name</label>
            <input
              required
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="pb-field">
            <label className="mb-1 block font-medium text-slate-600">Legal Entity Name</label>
            <input
              required
              value={form.legalName}
              onChange={(e) => setForm({ ...form, legalName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="pb-field">
            <label className="mb-1 block font-medium text-slate-600">GSTIN</label>
            <input
              required
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="pb-field">
            <label className="mb-1 block font-medium text-slate-600">Invoice Prefix</label>
            <input
              required
              value={form.invoicePrefix}
              onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
              className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="pb-field">
            <label className="mb-1 block font-medium text-slate-600">ISO 4217 Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value as CurrencyCode })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            >
              {Object.values(CURRENCY_META).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol.trim()}) — {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="pb-field">
            <label className="mb-1 block font-medium text-slate-600">Tax Regime</label>
            <select
              value={form.taxRegime}
              onChange={(e) => setForm({ ...form, taxRegime: e.target.value as TaxRegime })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            >
              <option value="GST_INDIA">GST India (CGST+SGST / IGST)</option>
              <option value="VAT">VAT / Sales Tax</option>
              <option value="NONE">Tax Exempt (0%)</option>
            </select>
          </div>
          <div className="pb-field">
            <label className="mb-1 block font-medium text-slate-600">Default Supply Type</label>
            <select
              value={form.defaultSupplyType}
              onChange={(e) =>
                setForm({ ...form, defaultSupplyType: e.target.value as GstSupplyType })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            >
              <option value="INTRA_STATE">Intra-State (CGST + SGST)</option>
              <option value="INTER_STATE">Inter-State (IGST)</option>
            </select>
          </div>
          <div className="pb-field">
            <label className="mb-1 block font-medium text-slate-600">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-medium text-slate-600">Store Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-medium text-slate-600">Receipt Footer</label>
            <textarea
              rows={2}
              value={form.receiptFooter}
              onChange={(e) => setForm({ ...form, receiptFooter: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#00A859] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#059669]"
          >
            <Save className="h-4 w-4" />
            Save Settings
          </button>
        </div>
      </form>

      {/* Offline-First Storage & Sync Panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-[#00A859]">
              <Database className="h-5 w-5" />
            </div>
            <div className="pb-sync-summary">
              <h3 className="text-sm font-bold text-slate-900">Offline-First Persistence</h3>
              <p className="text-xs text-slate-500">
                Engine: <strong className="text-slate-700">{storageEngine}</strong> | Pending Queue:{' '}
                <strong className="font-mono-num text-slate-700">{syncQueue.length}</strong> | Last
                Synced:{' '}
                <span className="text-slate-700">
                  {lastSyncedAt ? new Date(lastSyncedAt).toLocaleString() : 'Never'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!effectiveOnline}
              onClick={() => void syncPendingQueue()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Sync Now
            </button>
            <button
              type="button"
              onClick={() => void resetDemoData()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
