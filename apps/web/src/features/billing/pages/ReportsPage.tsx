import './ReportsPage.scss';
import React, { useMemo } from 'react';
import { BarChart3, Download, FileSpreadsheet, Receipt, TrendingUp } from 'lucide-react';
import {
  addMinor,
  formatMinorUnits,
  formatTaxRateBps,
  minorUnitsToDecimalString,
  sumMinor,
} from '@peakybiller/core';
import { StatCard } from '@/features/billing/components/StatCard';
import { useBillingStore } from '@/features/billing/services/billingStore';

interface TaxSlabSummary {
  taxRateBps: number;
  taxableMinor: number;
  cgstMinor: number;
  sgstMinor: number;
  igstMinor: number;
  vatMinor: number;
  totalTaxMinor: number;
}

export const ReportsPage: React.FC = () => {
  const { invoices, settings } = useBillingStore();

  const activeInvoices = useMemo(
    () => invoices.filter((inv) => inv.status !== 'VOID'),
    [invoices]
  );

  const taxableTotal = sumMinor(activeInvoices.map((i) => i.taxableTotalMinor));
  const cgstTotal = sumMinor(activeInvoices.map((i) => i.cgstTotalMinor));
  const sgstTotal = sumMinor(activeInvoices.map((i) => i.sgstTotalMinor));
  const igstTotal = sumMinor(activeInvoices.map((i) => i.igstTotalMinor));
  const grandTotal = sumMinor(activeInvoices.map((i) => i.grandTotalMinor));

  const slabRows = useMemo<TaxSlabSummary[]>(() => {
    const map = new Map<number, TaxSlabSummary>();
    for (const inv of activeInvoices) {
      for (const item of inv.items) {
        const current = map.get(item.taxRateBps) ?? {
          taxRateBps: item.taxRateBps,
          taxableMinor: 0,
          cgstMinor: 0,
          sgstMinor: 0,
          igstMinor: 0,
          vatMinor: 0,
          totalTaxMinor: 0,
        };
        map.set(item.taxRateBps, {
          taxRateBps: item.taxRateBps,
          taxableMinor: addMinor(current.taxableMinor, item.taxableAmountMinor),
          cgstMinor: addMinor(current.cgstMinor, item.cgstMinor),
          sgstMinor: addMinor(current.sgstMinor, item.sgstMinor),
          igstMinor: addMinor(current.igstMinor, item.igstMinor),
          vatMinor: addMinor(current.vatMinor, item.vatMinor),
          totalTaxMinor: addMinor(current.totalTaxMinor, item.totalTaxMinor),
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.taxRateBps - b.taxRateBps);
  }, [activeInvoices]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; sku: string; qty: number; revenueMinor: number }>();
    for (const inv of activeInvoices) {
      for (const item of inv.items) {
        const prev = map.get(item.productId) ?? {
          name: item.name,
          sku: item.sku,
          qty: 0,
          revenueMinor: 0,
        };
        map.set(item.productId, {
          name: item.name,
          sku: item.sku,
          qty: prev.qty + item.quantity,
          revenueMinor: addMinor(prev.revenueMinor, item.lineTotalMinor),
        });
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.revenueMinor - a.revenueMinor)
      .slice(0, 8);
  }, [activeInvoices]);

  const handleExportCsv = () => {
    const headers = [
      'InvoiceNumber',
      'Date',
      'Customer',
      'GSTIN',
      'SupplyType',
      'Status',
      'PaymentMethod',
      'Taxable',
      'CGST',
      'SGST',
      'IGST',
      'GrandTotal',
    ];
    const rows = activeInvoices.map((inv) => [
      inv.invoiceNumber,
      inv.createdAt,
      `"${inv.customerName.replace(/"/g, '""')}"`,
      inv.customerGstin ?? '',
      inv.supplyType,
      inv.status,
      inv.paymentMethod,
      minorUnitsToDecimalString(inv.taxableTotalMinor, inv.currency),
      minorUnitsToDecimalString(inv.cgstTotalMinor, inv.currency),
      minorUnitsToDecimalString(inv.sgstTotalMinor, inv.currency),
      minorUnitsToDecimalString(inv.igstTotalMinor, inv.currency),
      minorUnitsToDecimalString(inv.grandTotalMinor, inv.currency),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `peakybiller-gst-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fmt = (minor: number) => formatMinorUnits(minor, settings.currency);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="pb-report-header">
          <h2 className="text-sm font-bold text-slate-900">GSTR-1 Tax & Sales Summary</h2>
          <p className="text-xs text-slate-500">
            Computed from {activeInvoices.length} non-voided invoices using exact minor-unit math.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#00A859] px-4 py-2 text-xs font-semibold text-white hover:bg-[#059669]"
        >
          <Download className="h-4 w-4" />
          Export GST CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Sales" value={fmt(grandTotal)} icon={TrendingUp} accent="emerald" />
        <StatCard label="Taxable Value" value={fmt(taxableTotal)} icon={FileSpreadsheet} accent="slate" />
        <StatCard
          label="CGST + SGST"
          value={fmt(addMinor(cgstTotal, sgstTotal))}
          hint={`CGST ${fmt(cgstTotal)} | SGST ${fmt(sgstTotal)}`}
          icon={Receipt}
          accent="emerald"
        />
        <StatCard label="IGST" value={fmt(igstTotal)} icon={BarChart3} accent="slate" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* GST Slab Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-3 text-sm font-bold text-slate-900">GST Slab Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 font-semibold">Slab</th>
                  <th className="py-2 text-right font-semibold">Taxable</th>
                  <th className="py-2 text-right font-semibold">CGST</th>
                  <th className="py-2 text-right font-semibold">SGST</th>
                  <th className="py-2 text-right font-semibold">IGST</th>
                  <th className="py-2 text-right font-semibold">Total Tax</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {slabRows.map((row) => (
                  <tr key={row.taxRateBps}>
                    <td className="py-2.5 font-semibold text-slate-900">
                      {formatTaxRateBps(row.taxRateBps)}
                    </td>
                    <td className="font-mono-num py-2.5 text-right">{fmt(row.taxableMinor)}</td>
                    <td className="font-mono-num py-2.5 text-right">{fmt(row.cgstMinor)}</td>
                    <td className="font-mono-num py-2.5 text-right">{fmt(row.sgstMinor)}</td>
                    <td className="font-mono-num py-2.5 text-right">{fmt(row.igstMinor)}</td>
                    <td className="font-mono-num py-2.5 text-right font-bold text-[#00A859]">
                      {fmt(row.totalTaxMinor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-3 text-sm font-bold text-slate-900">Top Selling Products</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 font-semibold">Product</th>
                  <th className="py-2 text-right font-semibold">Qty Sold</th>
                  <th className="py-2 text-right font-semibold">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topProducts.map((item) => (
                  <tr key={item.sku}>
                    <td className="py-2.5">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="font-mono-num text-[11px] text-slate-400">{item.sku}</p>
                    </td>
                    <td className="font-mono-num py-2.5 text-right font-semibold text-slate-700">
                      {item.qty}
                    </td>
                    <td className="font-mono-num py-2.5 text-right font-bold text-slate-900">
                      {fmt(item.revenueMinor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
