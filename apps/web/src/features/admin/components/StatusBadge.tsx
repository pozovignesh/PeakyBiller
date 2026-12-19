import type { DbHealthStatus, PlanCode, TenantStatus } from '../types/admin';
import './StatusBadge.scss';

type BadgeVariant = TenantStatus | DbHealthStatus | PlanCode | 'enabled' | 'disabled';

const STYLES: Record<BadgeVariant, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  healthy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  enabled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  trial: 'bg-amber-50 text-amber-700 border-amber-200',
  degraded: 'bg-amber-50 text-amber-700 border-amber-200',
  suspended: 'bg-rose-50 text-rose-700 border-rose-200',
  offline: 'bg-rose-50 text-rose-700 border-rose-200',
  disabled: 'bg-slate-100 text-slate-600 border-slate-200',
  starter: 'bg-slate-100 text-slate-700 border-slate-200',
  growth: 'bg-sky-50 text-sky-700 border-sky-200',
  enterprise: 'bg-emerald-50 text-[#00A859] border-emerald-200',
};

const LABELS: Record<BadgeVariant, string> = {
  active: 'Active',
  healthy: 'Healthy',
  enabled: 'Enabled',
  trial: 'Trial',
  degraded: 'Degraded',
  suspended: 'Suspended',
  offline: 'Offline',
  disabled: 'Disabled',
  starter: 'Starter',
  growth: 'Growth',
  enterprise: 'Enterprise',
};

export function StatusBadge({ status }: { status: BadgeVariant }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
