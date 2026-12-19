export type TenantStatus = 'active' | 'trial' | 'suspended';
export type PlanCode = 'starter' | 'growth' | 'enterprise';
export type DbHealthStatus = 'healthy' | 'degraded' | 'offline';

/**
 * Common DB (db_common) API Shapes
 */
export interface Tenant {
  tenant_id: string;
  name: string;
  owner_email: string;
  region: string;
  country_code: string;
  currency_code: string;
  plan_code: PlanCode;
  status: TenantStatus;
  store_count: number;
  terminal_count: number;
  created_at: string;
  last_sync_at: string;
}

export interface FeatureFlag {
  key: string;
  label: string;
  description: string;
  enabled_globally: boolean;
}

export interface PricingPlan {
  plan_code: PlanCode;
  name: string;
  description: string;
  currency_code: string;
  monthly_price_minor: number;
  annual_price_minor: number;
  max_stores: number;
  max_terminals: number;
  active_tenants: number;
  feature_flags: Record<string, boolean>;
}

export interface CurrencyMaster {
  currency_code: string;
  name: string;
  symbol: string;
  minor_units: number;
  is_default: boolean;
  is_active: boolean;
}

export interface TaxRule {
  tax_id: string;
  country_code: string;
  region_name: string;
  tax_type: 'GST' | 'VAT' | 'SALES_TAX';
  slab_name: string;
  rate_bps: number; // basis points, e.g., 1800 = 18.00%
  is_compound: boolean;
  is_active: boolean;
}

export interface SystemSettings {
  db_mode: 'MockJson' | 'PostgreSQL_ClickHouse';
  api_base_url: string;
  sync_interval_seconds: number;
  offline_queue_max_hours: number;
  webhook_url: string;
  rate_limit_rpm: number;
  audit_retention_days: number;
  enforce_mfa_admins: boolean;
  api_key_prefix: string;
  last_rotated_at: string;
}

/**
 * Billing DB (db_billing) API Shapes
 */
export interface TenantBillingSummary {
  tenant_id: string;
  bills_processed_mtd: number;
  bills_processed_total: number;
  gmv_minor: number;
  currency_code: string;
  sync_status: DbHealthStatus;
  pending_offline_bills: number;
  avg_checkout_ms: number;
}

export interface SyncEvent {
  event_id: string;
  tenant_id: string;
  tenant_name: string;
  region: string;
  bills_synced: number;
  latency_ms: number;
  status: DbHealthStatus;
  timestamp: string;
}

/**
 * Reports DB (db_reports) API Shapes
 */
export interface MonthlyRevenuePoint {
  month: string;
  mrr_minor: number;
  bills_processed: number;
  active_tenants: number;
}

export interface RegionalReportRow {
  region: string;
  country_code: string;
  currency_code: string;
  tenant_count: number;
  bills_processed: number;
  gmv_minor: number;
  tax_collected_minor: number;
  mrr_minor: number;
}

export interface DatabaseHealthItem {
  db_name: 'db_common' | 'db_billing' | 'db_reports';
  engine: string;
  status: DbHealthStatus;
  latency_ms: number;
  uptime_percent: number;
}

export interface OverviewMetrics {
  mrr_minor: number;
  mrr_currency: string;
  mrr_growth_percent: number;
  active_tenants: number;
  total_tenants: number;
  total_bills_processed: number;
  sync_health_percent: number;
  databases: DatabaseHealthItem[];
}
