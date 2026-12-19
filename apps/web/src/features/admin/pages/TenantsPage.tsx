import { useEffect, useMemo, useState } from 'react';
import { Plus, Power, Search, Store } from 'lucide-react';
import './TenantsPage.scss';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { adminApi } from '../services/apiClient';
import type { PlanCode, Tenant, TenantBillingSummary, TenantStatus } from '../types/admin';
import { formatCount, formatMinorCurrency } from '../utils/currency';

export function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [billingMap, setBillingMap] = useState<Record<string, TenantBillingSummary>>({});
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [planFilter, setPlanFilter] = useState<'ALL' | PlanCode>('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  // New tenant form state
  const [name, setName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [region, setRegion] = useState('South Asia (Mumbai)');
  const [countryCode, setCountryCode] = useState('IN');
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [planCode, setPlanCode] = useState<PlanCode>('growth');
  const [storeCount, setStoreCount] = useState(3);

  useEffect(() => {
    void Promise.all([adminApi.getTenants(), adminApi.getTenantBillingSummaries()]).then(
      ([tList, bList]) => {
        setTenants(tList);
        const map: Record<string, TenantBillingSummary> = {};
        for (const item of bList) {
          map[item.tenant_id] = item;
        }
        setBillingMap(map);
      }
    );
  }, []);

  const regions = useMemo(
    () => Array.from(new Set(tenants.map((t) => t.region))),
    [tenants]
  );

  const filtered = useMemo(() => {
    return tenants.filter((t) => {
      const matchesSearch =
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.tenant_id.toLowerCase().includes(search.toLowerCase()) ||
        t.owner_email.toLowerCase().includes(search.toLowerCase());
      const matchesRegion = regionFilter === 'ALL' || t.region === regionFilter;
      const matchesPlan = planFilter === 'ALL' || t.plan_code === planFilter;
      return matchesSearch && matchesRegion && matchesPlan;
    });
  }, [tenants, search, regionFilter, planFilter]);

  async function handleToggleStatus(tenant: Tenant) {
    const nextStatus: TenantStatus = tenant.status === 'active' ? 'suspended' : 'active';
    const updated = await adminApi.updateTenantStatus(tenant.tenant_id, nextStatus);
    setTenants(updated);
  }

  async function handleCreateTenant(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !ownerEmail.trim()) return;
    const updated = await adminApi.createTenant({
      name: name.trim(),
      owner_email: ownerEmail.trim(),
      region,
      country_code: countryCode,
      currency_code: currencyCode,
      plan_code: planCode,
      store_count: Number(storeCount) || 1,
    });
    setTenants(updated);
    setName('');
    setOwnerEmail('');
    setModalOpen(false);
  }

  return (
    <div className="admin-page">
      <PageHeader
        title="Global Tenants & Stores"
        subtitle="Manage multi-store retail organizations, regions, subscription plans, and access status."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#00A859] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#059669]"
          >
            <Plus className="h-4 w-4" />
            Provision Tenant
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by tenant name, ID, or owner email..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00A859] focus:outline-none focus:ring-1 focus:ring-[#00A859]"
          />
        </div>
        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#00A859] focus:outline-none"
        >
          <option value="ALL">All Regions</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value as 'ALL' | PlanCode)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#00A859] focus:outline-none"
        >
          <option value="ALL">All Plans</option>
          <option value="starter">Starter</option>
          <option value="growth">Growth</option>
          <option value="enterprise">Enterprise</option>
        </select>
      </div>

      {/* Tenants Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Tenant</th>
                <th className="px-6 py-3.5">Region</th>
                <th className="px-6 py-3.5">Plan</th>
                <th className="px-6 py-3.5">Stores / POS</th>
                <th className="px-6 py-3.5">MTD GMV</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => {
                const billing = billingMap[t.tenant_id];
                return (
                  <tr key={t.tenant_id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{t.name}</div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        <span className="font-mono">{t.tenant_id}</span> · {t.owner_email}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{t.region}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={t.plan_code} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <Store className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          {t.store_count} stores · {t.terminal_count} counters
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-800">
                      {billing
                        ? formatMinorCurrency(billing.gmv_minor, billing.currency_code)
                        : `${t.currency_code} 0`}
                      {billing && (
                        <div className="mt-0.5 font-sans font-normal text-slate-400">
                          {formatCount(billing.bills_processed_mtd)} bills MTD
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(t)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          t.status === 'active'
                            ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'border-emerald-200 bg-emerald-50 text-[#00A859] hover:bg-emerald-100'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {t.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-slate-500">
                    No tenants match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision Tenant Modal */}
      <Modal
        open={modalOpen}
        title="Provision New Tenant"
        description="Creates a new tenant record in db_common and initializes billing counters."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={(e) => void handleCreateTenant(e)} className="space-y-4">
          <div className="admin-form-field">
            <label className="block text-xs font-semibold text-slate-700">Organization Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Midlands Fresh Mart"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00A859] focus:outline-none"
            />
          </div>
          <div className="admin-form-field">
            <label className="block text-xs font-semibold text-slate-700">Owner Email</label>
            <input
              type="email"
              required
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder="ops@midlandsfresh.in"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00A859] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">Region</label>
              <select
                value={region}
                onChange={(e) => {
                  const val = e.target.value;
                  setRegion(val);
                  if (val.includes('London')) {
                    setCountryCode('GB');
                    setCurrencyCode('GBP');
                  } else if (val.includes('Dubai')) {
                    setCountryCode('AE');
                    setCurrencyCode('AED');
                  } else if (val.includes('Singapore')) {
                    setCountryCode('SG');
                    setCurrencyCode('SGD');
                  } else if (val.includes('New York')) {
                    setCountryCode('US');
                    setCurrencyCode('USD');
                  } else {
                    setCountryCode('IN');
                    setCurrencyCode('INR');
                  }
                }}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00A859] focus:outline-none"
              >
                <option value="South Asia (Mumbai)">South Asia (Mumbai)</option>
                <option value="South Asia (Bengaluru)">South Asia (Bengaluru)</option>
                <option value="Middle East (Dubai)">Middle East (Dubai)</option>
                <option value="Europe (London)">Europe (London)</option>
                <option value="APAC (Singapore)">APAC (Singapore)</option>
                <option value="North America (New York)">North America (New York)</option>
              </select>
            </div>
            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">Plan Tier</label>
              <select
                value={planCode}
                onChange={(e) => setPlanCode(e.target.value as PlanCode)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00A859] focus:outline-none"
              >
                <option value="starter">Starter</option>
                <option value="growth">Growth</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
          </div>
          <div className="admin-form-field">
            <label className="block text-xs font-semibold text-slate-700">Initial Store Count</label>
            <input
              type="number"
              min={1}
              max={500}
              value={storeCount}
              onChange={(e) => setStoreCount(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00A859] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#00A859] px-4 py-2 text-sm font-semibold text-white hover:bg-[#059669]"
            >
              Create Tenant
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
