import './StatCard.scss';
import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  accent?: 'emerald' | 'slate' | 'amber' | 'rose';
}

const ACCENT_MAP: Record<NonNullable<StatCardProps['accent']>, string> = {
  emerald: 'bg-emerald-50 text-[#00A859]',
  slate: 'bg-slate-100 text-slate-700',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'emerald',
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="pb-stat-content">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
          <p className="font-mono-num mt-2 text-2xl font-bold text-slate-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${ACCENT_MAP[accent]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
};
