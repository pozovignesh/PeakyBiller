import { useEffect, useState } from 'react';
import { Coins, Globe, Plus, ToggleLeft, ToggleRight } from 'lucide-react';
import './GlobalTaxPage.scss';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { adminApi } from '../services/apiClient';
import type { CurrencyMaster, TaxRule } from '../types/admin';
import { formatBps } from '../utils/currency';

export function GlobalTaxPage() {
  const [currencies, setCurrencies] = useState<CurrencyMaster[]>([]);
  const [taxRules, setTaxRules] = useState<TaxRule[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  // Add Tax Rule form
  const [countryCode, setCountryCode] = useState('IN');
  const [regionName, setRegionName] = useState('India');
  const [taxType, setTaxType] = useState<TaxRule['tax_type']>('GST');
  const [slabName, setSlabName] = useState('');
  const [ratePercent, setRatePercent] = useState('18');
  const [isCompound, setIsCompound] = useState(false);

  useEffect(() => {
    void adminApi.getTaxAndCurrencies().then(({ currencies: c, taxRules: t }) => {
      setCurrencies(c);
      setTaxRules(t);
    });
  }, []);

  async function handleToggleCurrency(code: string) {
    const updated = await adminApi.toggleCurrencyActive(code);
    setCurrencies(updated);
  }

  async function handleToggleRule(taxId: string) {
    const updated = await adminApi.toggleTaxRuleActive(taxId);
    setTaxRules(updated);
  }

  async function handleAddRule(e: React.FormEvent) {
    e.preventDefault();
    if (!slabName.trim()) return;
    const rateBps = Math.round(Number(ratePercent) * 100);
    const updated = await adminApi.createTaxRule({
      country_code: countryCode.trim().toUpperCase(),
      region_name: regionName.trim(),
      tax_type: taxType,
      slab_name: slabName.trim(),
      rate_bps: Number.isFinite(rateBps) ? rateBps : 0,
      is_compound: isCompound,
    });
    setTaxRules(updated);
    setSlabName('');
    setModalOpen(false);
  }

  return (
    <div className="admin-page">
      <PageHeader
        title="Currencies & Global Tax Master"
        subtitle="ISO 4217 minor-unit currencies and GST / VAT / Sales Tax slabs synced to all POS terminals."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#00A859] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#059669]"
          >
            <Plus className="h-4 w-4" />
            Add Tax Rule
          </button>
        }
      />

      {/* Currencies Master */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-[#00A859]" />
            <h2 className="text-base font-semibold text-slate-900">ISO 4217 Currencies</h2>
          </div>
          <span className="text-xs text-slate-500">Integer minor-unit ledger</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Code</th>
                <th className="px-6 py-3">Currency Name</th>
                <th className="px-6 py-3">Symbol</th>
                <th className="px-6 py-3">Minor Units</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currencies.map((c) => (
                <tr key={c.currency_code} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-900">
                    {c.currency_code}{' '}
                    {c.is_default && (
                      <span className="ml-1.5 rounded bg-[#F0FDF4] px-1.5 py-0.5 font-sans text-[10px] font-semibold text-[#00A859]">
                        DEFAULT
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-slate-700">{c.name}</td>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-600">{c.symbol}</td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">{c.minor_units} decimals</td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={c.is_active ? 'enabled' : 'disabled'} />
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      disabled={c.is_default}
                      onClick={() => void handleToggleCurrency(c.currency_code)}
                      className="disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={`Toggle ${c.currency_code}`}
                    >
                      {c.is_active ? (
                        <ToggleRight className="inline h-5 w-5 text-[#00A859]" />
                      ) : (
                        <ToggleLeft className="inline h-5 w-5 text-slate-300" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* GST / VAT Tax Rules */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#00A859]" />
            <h2 className="text-base font-semibold text-slate-900">GST / VAT Tax Rules Master</h2>
          </div>
          <span className="text-xs text-slate-500">Basis-points precision (bps)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Region</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Slab Name</th>
                <th className="px-6 py-3">Rate</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {taxRules.map((rule) => (
                <tr key={rule.tax_id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5">
                    <span className="font-medium text-slate-900">{rule.region_name}</span>
                    <span className="ml-2 font-mono text-xs text-slate-400">
                      {rule.country_code}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                      {rule.tax_type}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-700">{rule.slab_name}</td>
                  <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900">
                    {formatBps(rule.rate_bps)}
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={rule.is_active ? 'enabled' : 'disabled'} />
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => void handleToggleRule(rule.tax_id)}
                      aria-label={`Toggle ${rule.slab_name}`}
                    >
                      {rule.is_active ? (
                        <ToggleRight className="inline h-5 w-5 text-[#00A859]" />
                      ) : (
                        <ToggleLeft className="inline h-5 w-5 text-slate-300" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Tax Rule Modal */}
      <Modal
        open={modalOpen}
        title="Add Global Tax Rule"
        description="Published to db_common tax master and synced to regional tenants."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={(e) => void handleAddRule(e)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">Country Code</label>
              <input
                type="text"
                maxLength={2}
                required
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm uppercase focus:border-[#00A859] focus:outline-none"
              />
            </div>
            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">Tax Type</label>
              <select
                value={taxType}
                onChange={(e) => setTaxType(e.target.value as TaxRule['tax_type'])}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00A859] focus:outline-none"
              >
                <option value="GST">GST</option>
                <option value="VAT">VAT</option>
                <option value="SALES_TAX">SALES_TAX</option>
              </select>
            </div>
          </div>
          <div className="admin-form-field">
            <label className="block text-xs font-semibold text-slate-700">Region Name</label>
            <input
              type="text"
              required
              value={regionName}
              onChange={(e) => setRegionName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00A859] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">Slab Name</label>
              <input
                type="text"
                required
                value={slabName}
                onChange={(e) => setSlabName(e.target.value)}
                placeholder="e.g., GST Reduced 5%"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#00A859] focus:outline-none"
              />
            </div>
            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">Rate (%)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                required
                value={ratePercent}
                onChange={(e) => setRatePercent(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#00A859] focus:outline-none"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={isCompound}
              onChange={(e) => setIsCompound(e.target.checked)}
              className="rounded border-slate-300 text-[#00A859] focus:ring-[#00A859]"
            />
            Compound tax (applied on top of base tax)
          </label>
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
              Save Tax Rule
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
