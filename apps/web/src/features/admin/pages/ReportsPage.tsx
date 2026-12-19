import { useEffect, useState } from 'react';
import { BarChart3, Download, TrendingUp } from 'lucide-react';
import './ReportsPage.scss';
import { PageHeader } from '../components/PageHeader';
import { adminApi } from '../services/apiClient';
import type { MonthlyRevenuePoint, RegionalReportRow } from '../types/admin';
import { formatCount, formatMinorCurrency } from '../utils/currency';

export function ReportsPage() {
  const [regions, setRegions] = useState<RegionalReportRow[]>([]);
  const [monthly, setMonthly] = useState<MonthlyRevenuePoint[]>([]);

  useEffect(() => {
    void Promise.all([adminApi.getRegionalBreakdown(), adminApi.getMonthlyRevenue()]).then(
      ([r, m]) => {
        setRegions(r);
        setMonthly(m);
      }
    );
  }, []);

  function handleExportCsv() {
    const headers = [
      'Region',
      'Country',
      'Currency',
      'Tenants',
      'Bills Processed',
      'GMV (Minor)',
      'Tax Collected (Minor)',
      'MRR (INR Minor)',
    ];
    const rows = regions.map((r) => [
      `"${r.region}"`,
      r.country_code,
      r.currency_code,
      r.tenant_count,
      r.bills_processed,
      r.gmv_minor,
      r.tax_collected_minor,
      r.mrr_minor,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'peakybiller-cross-tenant-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  const totalMrr = regions.reduce((acc, r) => acc + r.mrr_minor, 0);

  return (
    <div className="admin-page">
      <PageHeader
        title="Cross-Tenant Analytics & Revenue"
        subtitle="OLAP aggregations from db_reports (ClickHouse) across regions, tax jurisdictions, and SaaS MRR."
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-[#00A859]" />
            Export CSV
          </button>
        }
      />

      {/* Regional Revenue & Tax Table */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#00A859]" />
            <h2 className="text-base font-semibold text-slate-900">Regional GMV, Tax &amp; MRR</h2>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            Total MRR: {formatMinorCurrency(totalMrr, 'INR')}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Region</th>
                <th className="px-6 py-3">Tenants</th>
                <th className="px-6 py-3">Bills Processed</th>
                <th className="px-6 py-3">Gross Merchandise Value</th>
                <th className="px-6 py-3">Tax Collected</th>
                <th className="px-6 py-3 text-right">SaaS MRR (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {regions.map((row) => (
                <tr key={row.country_code} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4 font-medium text-slate-900">{row.region}</td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-700">
                    {formatCount(row.tenant_count)}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-700">
                    {formatCount(row.bills_processed)}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-800">
                    {formatMinorCurrency(row.gmv_minor, row.currency_code)}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-600">
                    {formatMinorCurrency(row.tax_collected_minor, row.currency_code)}
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-xs font-bold text-[#00A859]">
                    {formatMinorCurrency(row.mrr_minor, 'INR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly Throughput Breakdown */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[#00A859]" />
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Tenant &amp; Bill Volume Growth
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {monthly.map((m) => (
            <div key={m.month} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">{m.month} 2026</span>
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-[#00A859]">
                  {formatCount(m.active_tenants)} tenants
                </span>
              </div>
              <p className="mt-2 font-mono text-sm font-bold text-slate-800">
                {formatMinorCurrency(m.mrr_minor, 'INR')}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {formatCount(m.bills_processed)} bills processed
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
