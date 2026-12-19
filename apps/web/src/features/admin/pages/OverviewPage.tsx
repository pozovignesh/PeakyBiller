import { useEffect, useState } from 'react';
import './OverviewPage.scss';
import {
  Activity,
  Building2,
  Database,
  IndianRupee,
  Receipt,
  RefreshCw,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { adminApi } from '../services/apiClient';
import type { MonthlyRevenuePoint, OverviewMetrics, SyncEvent } from '../types/admin';
import { formatCount, formatMinorCurrency } from '../utils/currency';

export function OverviewPage() {
  const [overview, setOverview] = useState<OverviewMetrics | null>(null);
  const [monthly, setMonthly] = useState<MonthlyRevenuePoint[]>([]);
  const [syncEvents, setSyncEvents] = useState<SyncEvent[]>([]);

  useEffect(() => {
    void Promise.all([
      adminApi.getOverviewMetrics(),
      adminApi.getMonthlyRevenue(),
      adminApi.getRecentSyncEvents(),
    ]).then(([ov, rev, events]) => {
      setOverview(ov);
      setMonthly(rev);
      setSyncEvents(events);
    });
  }, []);

  if (!overview) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading platform metrics...</div>;
  }

  const maxMrr = Math.max(...monthly.map((m) => m.mrr_minor), 1);

  return (
    <div className="admin-page">
      <PageHeader
        title="Platform Overview"
        subtitle="Real-time telemetry across Common, Billing, and Reports databases."
      />

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Monthly Recurring Revenue"
          value={formatMinorCurrency(overview.mrr_minor, overview.mrr_currency)}
          trend={`+${overview.mrr_growth_percent}%`}
          subtext="vs prior month"
          icon={IndianRupee}
        />
        <StatCard
          label="Active Tenants"
          value={formatCount(overview.active_tenants)}
          subtext={`of ${formatCount(overview.total_tenants)} provisioned orgs`}
          icon={Building2}
        />
        <StatCard
          label="Total Bills Processed"
          value={formatCount(overview.total_bills_processed)}
          trend="3.1s avg"
          subtext="across all counters"
          icon={Receipt}
        />
        <StatCard
          label="Sync Health"
          value={`${overview.sync_health_percent}%`}
          subtext="offline-first counter SLA"
          icon={Activity}
        />
      </div>

      {/* Charts + 3-DB Health */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* MRR Growth Bar Chart */}
        <div className="admin-card rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900">MRR &amp; Billing Trajectory</h2>
              <p className="text-xs text-slate-500">6-month platform recurring revenue (INR minor-unit ledger)</p>
            </div>
            <span className="rounded-full bg-[#F0FDF4] px-2.5 py-1 text-xs font-semibold text-[#00A859]">
              H2 2026
            </span>
          </div>

          <div className="mt-6 grid h-52 grid-cols-6 items-end gap-3 border-b border-slate-100 pb-3">
            {monthly.map((point) => {
              const heightPct = Math.max(14, Math.round((point.mrr_minor / maxMrr) * 100));
              return (
                <div key={point.month} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-[11px] font-semibold text-slate-600">
                    {formatMinorCurrency(point.mrr_minor, 'INR')}
                  </span>
                  <div className="w-full max-w-[44px] rounded-t-lg bg-[#00A859] transition-all hover:bg-[#059669]" style={{ height: `${heightPct}%` }} title={`${point.month}: ${formatMinorCurrency(point.mrr_minor, 'INR')} (${formatCount(point.bills_processed)} bills)`} />
                </div>
              );
            })}
          </div>
          <div className="mt-2 grid grid-cols-6 gap-3 text-center text-xs font-medium text-slate-500">
            {monthly.map((point) => (
              <div key={point.month} className="truncate">{point.month}</div>
            ))}
          </div>
        </div>

        {/* 3-DB Architecture Health */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#00A859]" />
            <h2 className="text-base font-semibold text-slate-900">3-DB Cluster Health</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            .NET 8 Repository backends (Common, Billing, Reports)
          </p>

          <div className="mt-5 space-y-3">
            {overview.databases.map((db) => (
              <div key={db.db_name} className="admin-db-pill rounded-lg border border-slate-100 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-900">{db.db_name}</span>
                  <StatusBadge status={db.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">{db.engine}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-slate-600">
                  <span>Latency: {db.latency_ms} ms</span>
                  <span>Uptime: {db.uptime_percent}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Counter Sync Events */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-[#00A859]" />
            <h2 className="text-base font-semibold text-slate-900">Recent Counter Sync Events</h2>
          </div>
          <span className="text-xs text-slate-500">db_billing stream</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Tenant</th>
                <th className="px-6 py-3">Region</th>
                <th className="px-6 py-3">Bills Synced</th>
                <th className="px-6 py-3">Latency</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {syncEvents.map((ev) => (
                <tr key={ev.event_id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-medium text-slate-900">{ev.tenant_name}</td>
                  <td className="px-6 py-3.5 text-slate-600">{ev.region}</td>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-700">
                    {formatCount(ev.bills_synced)}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-700">{ev.latency_ms} ms</td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={ev.status} />
                  </td>
                  <td className="px-6 py-3.5 text-xs text-slate-500">
                    {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
