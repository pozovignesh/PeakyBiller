import { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, RotateCcw, Save, Server, Shield } from 'lucide-react';
import './SettingsPage.scss';
import { PageHeader } from '../components/PageHeader';
import { adminApi } from '../services/apiClient';
import type { SystemSettings } from '../types/admin';

export function SettingsPage() {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    void adminApi.getSettings().then(setSettings);
  }, []);

  if (!settings) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading settings...</div>;
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    const updated = await adminApi.saveSettings(settings);
    setSettings(updated);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  }

  async function handleRotateKey() {
    if (!settings) return;
    const suffix = Math.random().toString(16).slice(2, 6);
    const updated = await adminApi.saveSettings({
      ...settings,
      api_key_prefix: `pk_live_${suffix}...9f2a`,
      last_rotated_at: new Date().toISOString(),
    });
    setSettings(updated);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  }

  async function handleResetDemo() {
    await adminApi.resetDemoData();
    const fresh = await adminApi.getSettings();
    setSettings(fresh);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  }

  return (
    <div className="admin-page">
      <PageHeader
        title="System & API Settings"
        subtitle="Configure .NET 8 3-DB repository bindings, sync intervals, webhooks, and security policies."
        actions={
          <button
            type="button"
            onClick={() => void handleResetDemo()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo State
          </button>
        }
      />

      {savedBanner && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-[#F0FDF4] px-4 py-3 text-sm font-medium text-[#00A859]">
          <CheckCircle2 className="h-4 w-4" />
          <span>Configuration saved to control plane.</span>
        </div>
      )}

      <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
        {/* 3-DB Backend & API */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-[#00A859]" />
            <h2 className="text-base font-semibold text-slate-900">
              .NET 8 Backend &amp; 3-DB Repository Mode
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">
                Repository Implementation
              </label>
              <select
                value={settings.db_mode}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    db_mode: e.target.value as SystemSettings['db_mode'],
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#00A859] focus:outline-none"
              >
                <option value="MockJson">MockJson (Development / Demo)</option>
                <option value="PostgreSQL_ClickHouse">
                  PostgreSQL (Common &amp; Billing) + ClickHouse (Reports)
                </option>
              </select>
            </div>

            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">
                Control Plane API Base URL
              </label>
              <input
                type="url"
                value={settings.api_base_url}
                onChange={(e) => setSettings({ ...settings, api_base_url: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#00A859] focus:outline-none"
              />
            </div>

            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">
                POS Sync Interval (seconds)
              </label>
              <input
                type="number"
                min={5}
                max={300}
                value={settings.sync_interval_seconds}
                onChange={(e) =>
                  setSettings({ ...settings, sync_interval_seconds: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#00A859] focus:outline-none"
              />
            </div>

            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">
                Offline Queue Max Retention (hours)
              </label>
              <input
                type="number"
                min={1}
                max={720}
                value={settings.offline_queue_max_hours}
                onChange={(e) =>
                  setSettings({ ...settings, offline_queue_max_hours: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#00A859] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Billing Webhook Endpoint
              </label>
              <input
                type="url"
                value={settings.webhook_url}
                onChange={(e) => setSettings({ ...settings, webhook_url: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#00A859] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Security & API Keys */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#00A859]" />
            <h2 className="text-base font-semibold text-slate-900">Security &amp; Rate Limits</h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">
                Global API Rate Limit (requests/min)
              </label>
              <input
                type="number"
                min={100}
                max={50000}
                value={settings.rate_limit_rpm}
                onChange={(e) =>
                  setSettings({ ...settings, rate_limit_rpm: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#00A859] focus:outline-none"
              />
            </div>

            <div className="admin-form-field">
              <label className="block text-xs font-semibold text-slate-700">
                Audit Log Retention (days)
              </label>
              <input
                type="number"
                min={30}
                max={3650}
                value={settings.audit_retention_days}
                onChange={(e) =>
                  setSettings({ ...settings, audit_retention_days: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#00A859] focus:outline-none"
              />
            </div>
          </div>

          <label className="mt-4 flex items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={settings.enforce_mfa_admins}
              onChange={(e) =>
                setSettings({ ...settings, enforce_mfa_admins: e.target.checked })
              }
              className="rounded border-slate-300 text-[#00A859] focus:ring-[#00A859]"
            />
            Enforce hardware/TOTP MFA for all Super Admin operators
          </label>

          <div className="mt-5 flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <KeyRound className="h-5 w-5 text-slate-500" />
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold text-slate-900">
                  {settings.api_key_prefix}
                </p>
                <p className="text-[11px] text-slate-500">
                  Last rotated: {new Date(settings.last_rotated_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleRotateKey()}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Rotate Root Key
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#00A859] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#059669]"
          >
            <Save className="h-4 w-4" />
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
