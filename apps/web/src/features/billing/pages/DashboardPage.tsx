import './DashboardPage.scss';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  FileText,
  Package,
  Receipt,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { formatMinorUnits, sumMinor } from '@peakybiller/core';
import { InvoiceReceiptModal } from '@/features/billing/components/InvoiceReceiptModal';
import { StatCard } from '@/features/billing/components/StatCard';
import { useBillingStore } from '@/features/billing/services/billingStore';
import type { Invoice, PaymentMethod } from '@/features/billing/types';

export const DashboardPage: React.FC = () => {
  const { invoices, products, settings } = useBillingStore();
  const navigate = useNavigate();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const activeInvoices = invoices.filter((inv) => inv.status !== 'VOID');
  const totalRevenueMinor = sumMinor(activeInvoices.map((inv) => inv.grandTotalMinor));
  const totalTaxMinor = sumMinor(activeInvoices.map((inv) => inv.taxTotalMinor));
  const avgBillMinor =
    activeInvoices.length > 0 ? Math.round(totalRevenueMinor / activeInvoices.length) : 0;

  const lowStockProducts = products.filter(
    (p) => p.isActive && p.stockQty <= p.lowStockThreshold
  );

  const paymentBreakdown = (['UPI', 'CASH', 'CARD', 'CREDIT'] as PaymentMethod[]).map(
    (method) => {
      const matching = activeInvoices.filter((inv) => inv.paymentMethod === method);
      const total = sumMinor(matching.map((inv) => inv.grandTotalMinor));
      return { method, count: matching.length, total };
    }
  );

  const fmt = (minor: number) => formatMinorUnits(minor, settings.currency);

  return (
    <div className="space-y-6">
      {/* Quick Launch Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#0A0F0D] p-6 text-white sm:flex-row sm:items-center">
        <div className="pb-banner-copy">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-[#00A859]">
            <Zap className="h-3.5 w-3.5" />
            Ready at Counter
          </span>
          <h2 className="mt-2 text-xl font-bold tracking-tight">
            {settings.storeName}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            3-second GST billing with offline-first IndexedDB persistence and exact minor-unit math.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/app/pos')}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#00A859] px-5 py-3 text-sm font-semibold text-white hover:bg-[#059669]"
        >
          <span>Open Fast POS</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Gross Revenue"
          value={fmt(totalRevenueMinor)}
          hint={`${activeInvoices.length} active bills`}
          icon={TrendingUp}
          accent="emerald"
        />
        <StatCard
          label="GST Collected"
          value={fmt(totalTaxMinor)}
          hint="Exact minor-unit tax"
          icon={Receipt}
          accent="slate"
        />
        <StatCard
          label="Average Bill"
          value={fmt(avgBillMinor)}
          hint="Across paid & pending bills"
          icon={Banknote}
          accent="emerald"
        />
        <StatCard
          label="Low Stock Alerts"
          value={String(lowStockProducts.length)}
          hint={`${products.length} total SKUs tracked`}
          icon={AlertTriangle}
          accent={lowStockProducts.length > 0 ? 'amber' : 'emerald'}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Invoices */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#00A859]" />
              <h3 className="text-sm font-bold text-slate-900">Recent Tax Invoices</h3>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/invoices')}
              className="text-xs font-semibold text-[#00A859] hover:text-[#059669]"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 font-medium">Invoice #</th>
                  <th className="py-2.5 font-medium">Customer</th>
                  <th className="py-2.5 font-medium">Mode</th>
                  <th className="py-2.5 font-medium">Status</th>
                  <th className="py-2.5 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.slice(0, 6).map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => setSelectedInvoice(inv)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="font-mono-num py-3 font-semibold text-slate-900">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 text-slate-700">{inv.customerName}</td>
                    <td className="py-3 text-slate-600">{inv.paymentMethod}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          inv.status === 'PAID'
                            ? 'bg-emerald-50 text-[#00A859]'
                            : inv.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="font-mono-num py-3 text-right font-semibold text-slate-900">
                      {formatMinorUnits(inv.grandTotalMinor, inv.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Payment Modes & Low Stock */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="mb-3 text-sm font-bold text-slate-900">Sales by Payment Mode</h3>
            <div className="space-y-2.5">
              {paymentBreakdown.map((row) => (
                <div key={row.method} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                  <div className="pb-payment-row-label">
                    <span className="font-semibold text-slate-800">{row.method}</span>
                    <span className="ml-2 text-slate-400">({row.count} bills)</span>
                  </div>
                  <span className="font-mono-num font-bold text-slate-900">
                    {fmt(row.total)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">Low Stock Items</h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/inventory')}
                className="text-xs font-semibold text-[#00A859] hover:text-[#059669]"
              >
                Restock
              </button>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-slate-500">All SKUs are above threshold.</p>
            ) : (
              <div className="space-y-2">
                {lowStockProducts.slice(0, 5).map((prod) => (
                  <div key={prod.id} className="flex items-center justify-between rounded-lg border border-amber-100 bg-amber-50/50 px-3 py-2 text-xs">
                    <div className="min-w-0 pr-2">
                      <p className="truncate font-medium text-slate-900">{prod.name}</p>
                      <p className="text-[11px] text-slate-500">{prod.sku}</p>
                    </div>
                    <span className="font-mono-num shrink-0 font-bold text-amber-700">
                      {prod.stockQty} {prod.unit}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <InvoiceReceiptModal
        invoice={selectedInvoice}
        settings={settings}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
};
