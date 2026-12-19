import commonSeed from '../data/commonDb.json';
import billingSeed from '../data/billingDb.json';
import reportsSeed from '../data/reportsDb.json';
import type {
  CurrencyMaster,
  FeatureFlag,
  MonthlyRevenuePoint,
  OverviewMetrics,
  PlanCode,
  PricingPlan,
  RegionalReportRow,
  SyncEvent,
  SystemSettings,
  TaxRule,
  Tenant,
  TenantBillingSummary,
  TenantStatus,
} from '../types/admin';

const STORAGE_KEY = 'peakybiller_admin_state_v1';

interface AdminState {
  tenants: Tenant[];
  featureFlags: FeatureFlag[];
  plans: PricingPlan[];
  currencies: CurrencyMaster[];
  taxRules: TaxRule[];
  settings: SystemSettings;
}

function getInitialState(): AdminState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved) as AdminState;
    }
  } catch {
    // Fallback to seed data if storage is unavailable or corrupted
  }
  return {
    tenants: commonSeed.tenants as Tenant[],
    featureFlags: commonSeed.featureFlags as FeatureFlag[],
    plans: commonSeed.plans as PricingPlan[],
    currencies: commonSeed.currencies as CurrencyMaster[],
    taxRules: commonSeed.taxRules as TaxRule[],
    settings: commonSeed.settings as SystemSettings,
  };
}

function saveState(state: AdminState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

/**
 * Mirrors the .NET 8 3-DB Backend API:
 * - CommonController (/api/common/*) -> db_common
 * - BillingController (/api/billing/*) -> db_billing
 * - ReportsController (/api/reports/*) -> db_reports
 */
export const adminApi = {
  // --- Reports DB (db_reports) ---
  async getOverviewMetrics(): Promise<OverviewMetrics> {
    const state = getInitialState();
    const base = reportsSeed.overview as OverviewMetrics;
    const activeCount = state.tenants.filter((t) => t.status === 'active').length;
    const seedActiveCount = (commonSeed.tenants as Tenant[]).filter((t) => t.status === 'active').length;
    const delta = activeCount - seedActiveCount;

    return {
      ...base,
      active_tenants: base.active_tenants + delta,
      total_tenants: base.total_tenants + (state.tenants.length - commonSeed.tenants.length),
    };
  },

  async getMonthlyRevenue(): Promise<MonthlyRevenuePoint[]> {
    return reportsSeed.monthlyRevenue as MonthlyRevenuePoint[];
  },

  async getRegionalBreakdown(): Promise<RegionalReportRow[]> {
    return reportsSeed.regionalBreakdown as RegionalReportRow[];
  },

  // --- Billing DB (db_billing) ---
  async getTenantBillingSummaries(): Promise<TenantBillingSummary[]> {
    return billingSeed.tenantBillingSummaries as TenantBillingSummary[];
  },

  async getRecentSyncEvents(): Promise<SyncEvent[]> {
    return billingSeed.recentSyncEvents as SyncEvent[];
  },

  // --- Common DB (db_common) ---
  async getTenants(): Promise<Tenant[]> {
    return getInitialState().tenants;
  },

  async updateTenantStatus(tenantId: string, status: TenantStatus): Promise<Tenant[]> {
    const state = getInitialState();
    state.tenants = state.tenants.map((t) =>
      t.tenant_id === tenantId ? { ...t, status } : t
    );
    saveState(state);
    return state.tenants;
  },

  async createTenant(input: {
    name: string;
    owner_email: string;
    region: string;
    country_code: string;
    currency_code: string;
    plan_code: PlanCode;
    store_count: number;
  }): Promise<Tenant[]> {
    const state = getInitialState();
    const nextNum = 1001 + state.tenants.length;
    const newTenant: Tenant = {
      tenant_id: `tnt_${nextNum}`,
      name: input.name,
      owner_email: input.owner_email,
      region: input.region,
      country_code: input.country_code,
      currency_code: input.currency_code,
      plan_code: input.plan_code,
      status: 'active',
      store_count: input.store_count,
      terminal_count: input.store_count * 2,
      created_at: new Date().toISOString(),
      last_sync_at: new Date().toISOString(),
    };
    state.tenants = [newTenant, ...state.tenants];
    saveState(state);
    return state.tenants;
  },

  async getPlansAndFlags(): Promise<{ plans: PricingPlan[]; featureFlags: FeatureFlag[] }> {
    const state = getInitialState();
    return { plans: state.plans, featureFlags: state.featureFlags };
  },

  async togglePlanFeatureFlag(planCode: PlanCode, flagKey: string): Promise<PricingPlan[]> {
    const state = getInitialState();
    state.plans = state.plans.map((p) => {
      if (p.plan_code !== planCode) return p;
      return {
        ...p,
        feature_flags: {
          ...p.feature_flags,
          [flagKey]: !p.feature_flags[flagKey],
        },
      };
    });
    saveState(state);
    return state.plans;
  },

  async toggleGlobalFeatureFlag(flagKey: string): Promise<FeatureFlag[]> {
    const state = getInitialState();
    state.featureFlags = state.featureFlags.map((f) =>
      f.key === flagKey ? { ...f, enabled_globally: !f.enabled_globally } : f
    );
    saveState(state);
    return state.featureFlags;
  },

  async getTaxAndCurrencies(): Promise<{ currencies: CurrencyMaster[]; taxRules: TaxRule[] }> {
    const state = getInitialState();
    return { currencies: state.currencies, taxRules: state.taxRules };
  },

  async toggleCurrencyActive(currencyCode: string): Promise<CurrencyMaster[]> {
    const state = getInitialState();
    state.currencies = state.currencies.map((c) =>
      c.currency_code === currencyCode && !c.is_default ? { ...c, is_active: !c.is_active } : c
    );
    saveState(state);
    return state.currencies;
  },

  async toggleTaxRuleActive(taxId: string): Promise<TaxRule[]> {
    const state = getInitialState();
    state.taxRules = state.taxRules.map((r) =>
      r.tax_id === taxId ? { ...r, is_active: !r.is_active } : r
    );
    saveState(state);
    return state.taxRules;
  },

  async createTaxRule(input: Omit<TaxRule, 'tax_id' | 'is_active'>): Promise<TaxRule[]> {
    const state = getInitialState();
    const rule: TaxRule = {
      ...input,
      tax_id: `tax_${input.country_code.toLowerCase()}_${Date.now().toString().slice(-4)}`,
      is_active: true,
    };
    state.taxRules = [rule, ...state.taxRules];
    saveState(state);
    return state.taxRules;
  },

  async getSettings(): Promise<SystemSettings> {
    return getInitialState().settings;
  },

  async saveSettings(next: SystemSettings): Promise<SystemSettings> {
    const state = getInitialState();
    state.settings = next;
    saveState(state);
    return state.settings;
  },

  async resetDemoData(): Promise<void> {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  },
};
