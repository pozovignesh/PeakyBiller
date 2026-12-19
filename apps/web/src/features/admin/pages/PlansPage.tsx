import { useEffect, useState } from 'react';
import { Check, Flag, Layers, ToggleLeft, ToggleRight } from 'lucide-react';
import './PlansPage.scss';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { adminApi } from '../services/apiClient';
import type { FeatureFlag, PlanCode, PricingPlan } from '../types/admin';
import { formatCount, formatMinorCurrency } from '../utils/currency';

export function PlansPage() {
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [flags, setFlags] = useState<FeatureFlag[]>([]);

  useEffect(() => {
    void adminApi.getPlansAndFlags().then(({ plans: p, featureFlags: f }) => {
      setPlans(p);
      setFlags(f);
    });
  }, []);

  async function handleTogglePlanFlag(planCode: PlanCode, flagKey: string) {
    const updated = await adminApi.togglePlanFeatureFlag(planCode, flagKey);
    setPlans(updated);
  }

  async function handleToggleGlobalFlag(flagKey: string) {
    const updated = await adminApi.toggleGlobalFeatureFlag(flagKey);
    setFlags(updated);
  }

  return (
    <div className="admin-page">
      <PageHeader
        title="Pricing Plans & Feature Flags"
        subtitle="Configure SaaS subscription tiers, terminal quotas, and per-plan capability rollouts."
      />

      {/* Plan Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {plans.map((plan) => (
          <div key={plan.plan_code} className="admin-card flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#00A859]" />
                  <h2 className="text-lg font-bold text-slate-900">{plan.name}</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">{plan.description}</p>
              </div>
              <StatusBadge status={plan.plan_code} />
            </div>

            <div className="mt-5 border-y border-slate-100 py-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-slate-900">
                  {formatMinorCurrency(plan.monthly_price_minor, plan.currency_code)}
                </span>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Annual: {formatMinorCurrency(plan.annual_price_minor, plan.currency_code)}/yr ·{' '}
                <span className="font-semibold text-slate-700">
                  {formatCount(plan.active_tenants)} active tenants
                </span>
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
              <div className="min-w-0">
                <span className="text-slate-500">Max Stores</span>
                <p className="font-semibold text-slate-900">{formatCount(plan.max_stores)}</p>
              </div>
              <div className="min-w-0">
                <span className="text-slate-500">Max Counters</span>
                <p className="font-semibold text-slate-900">{formatCount(plan.max_terminals)}</p>
              </div>
            </div>

            <div className="mt-5 flex-1 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Plan Entitlements
              </p>
              {flags.map((flag) => {
                const enabled = Boolean(plan.feature_flags[flag.key]);
                return (
                  <div key={flag.key} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Check
                        className={`h-3.5 w-3.5 ${
                          enabled ? 'text-[#00A859]' : 'text-slate-300'
                        }`}
                      />
                      <span className="text-xs font-medium text-slate-700">{flag.label}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleTogglePlanFlag(plan.plan_code, flag.key)}
                      className="text-slate-500 transition-colors hover:text-[#00A859]"
                      aria-label={`Toggle ${flag.label} for ${plan.name}`}
                    >
                      {enabled ? (
                        <ToggleRight className="h-5 w-5 text-[#00A859]" />
                      ) : (
                        <ToggleLeft className="h-5 w-5 text-slate-300" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Global Feature Flag Kill Switches */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-[#00A859]" />
            <h2 className="text-base font-semibold text-slate-900">
              Global Feature Flag Kill Switches
            </h2>
          </div>
          <span className="text-xs text-slate-500">Propagates to apps/app counters</span>
        </div>
        <div className="divide-y divide-slate-100">
          {flags.map((flag) => (
            <div key={flag.key} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">{flag.label}</span>
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                    {flag.key}
                  </code>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">{flag.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={flag.enabled_globally ? 'enabled' : 'disabled'} />
                <button
                  type="button"
                  onClick={() => void handleToggleGlobalFlag(flag.key)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  {flag.enabled_globally ? 'Disable Globally' : 'Enable Globally'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
