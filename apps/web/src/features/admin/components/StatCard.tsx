import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';
import './StatCard.scss';

interface StatCardProps {
  label: string;
  value: string;
  subtext: string;
  icon: LucideIcon;
  trend?: string;
}

export function StatCard({ label, value, subtext, icon: Icon, trend }: StatCardProps) {
  return (
    <div className="admin-kpi-card rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#00A859]">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs">
        {trend && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-[#00A859]">
            <ArrowUpRight className="h-3 w-3" />
            {trend}
          </span>
        )}
        <span className="text-slate-500">{subtext}</span>
      </div>
    </div>
  );
}
