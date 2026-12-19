import './CustomersPage.scss';
import React, { useMemo, useState } from 'react';
import { Building2, Edit3, Phone, Plus, Search, Users, X } from 'lucide-react';
import { formatMinorUnits } from '@peakybiller/core';
import { useBillingStore } from '@/features/billing/services/billingStore';
import type { Customer } from '@/features/billing/types';

export const CustomersPage: React.FC = () => {
  const { customers, settings, upsertCustomer } = useBillingStore();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    gstin: '',
    stateCode: settings.stateCode,
    address: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.gstin?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [customers, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      phone: '',
      email: '',
      gstin: '',
      stateCode: settings.stateCode,
      address: '',
    });
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email ?? '',
      gstin: c.gstin ?? '',
      stateCode: c.stateCode,
      address: c.address ?? '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const customer: Customer = {
      id: editing?.id ?? `cust-${Date.now()}`,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      gstin: form.gstin.trim().toUpperCase() || undefined,
      stateCode: form.stateCode.trim() || settings.stateCode,
      address: form.address.trim() || undefined,
      creditBalanceMinor: editing?.creditBalanceMinor ?? 0,
      totalSpentMinor: editing?.totalSpentMinor ?? 0,
      invoiceCount: editing?.invoiceCount ?? 0,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };
    await upsertCustomer(customer);
    setModalOpen(false);
  };

  const fmt = (minor: number) => formatMinorUnits(minor, settings.currency);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, phone, or GSTIN..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#00A859] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#00A859] px-4 py-2 text-xs font-semibold text-white hover:bg-[#059669]"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <div key={c.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="pb-customer-card-body">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-[#00A859]">
                    {c.gstin ? <Building2 className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                  </div>
                  <div className="pb-customer-identity">
                    <h3 className="text-sm font-bold text-slate-900">{c.name}</h3>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <Phone className="h-3 w-3" />
                      {c.phone}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              </div>

              {c.gstin && (
                <p className="font-mono-num mt-3 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  GSTIN: {c.gstin}
                </p>
              )}
              {c.address && <p className="mt-2 text-xs text-slate-500">{c.address}</p>}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs">
              <div className="pb-customer-metric">
                <p className="text-[11px] text-slate-400">Bills</p>
                <p className="font-mono-num font-bold text-slate-900">{c.invoiceCount}</p>
              </div>
              <div className="pb-customer-metric">
                <p className="text-[11px] text-slate-400">Total Spend</p>
                <p className="font-mono-num font-bold text-slate-900">{fmt(c.totalSpentMinor)}</p>
              </div>
              <div className="pb-customer-metric">
                <p className="text-[11px] text-slate-400">Credit Due</p>
                <p
                  className={`font-mono-num font-bold ${
                    c.creditBalanceMinor > 0 ? 'text-amber-600' : 'text-slate-500'
                  }`}
                >
                  {fmt(c.creditBalanceMinor)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-base font-bold text-slate-900">
                {editing ? 'Edit Customer' : 'Add Customer'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-6 text-xs">
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">Full Name / Business Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="pb-field">
                  <label className="mb-1 block font-medium text-slate-600">Phone</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div className="pb-field">
                  <label className="mb-1 block font-medium text-slate-600">State Code</label>
                  <input
                    required
                    value={form.stateCode}
                    onChange={(e) => setForm({ ...form, stateCode: e.target.value })}
                    className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">GSTIN (Optional)</label>
                <input
                  value={form.gstin}
                  onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                  placeholder="e.g. 29AABCS1429B1Z5"
                  className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase text-slate-900"
                />
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">Email (Optional)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="pb-field">
                <label className="mb-1 block font-medium text-slate-600">Address (Optional)</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#00A859] px-5 py-2 text-xs font-semibold text-white hover:bg-[#059669]"
              >
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
