import './PaymentModal.scss';
import React, { useEffect, useState } from 'react';
import {
  Banknote,
  Check,
  CreditCard,
  QrCode,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CURRENCY_META,
  formatMinorUnits,
  minorUnitsToDecimalString,
  parseToMinorUnits,
  subMinor,
} from '@peakybiller/core';
import type { CurrencyCode, PaymentMethod } from '@/features/billing/types';

interface PaymentModalProps {
  open: boolean;
  totalMinor: number;
  currency: CurrencyCode;
  customerName: string;
  onClose: () => void;
  onConfirm: (payload: {
    paymentMethod: PaymentMethod;
    amountTenderedMinor: number;
    paymentReference?: string;
  }) => void;
}

const METHODS: { id: PaymentMethod; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'UPI', label: 'UPI / QR', icon: QrCode },
  { id: 'CASH', label: 'Cash', icon: Banknote },
  { id: 'CARD', label: 'Card', icon: CreditCard },
  { id: 'CREDIT', label: 'Store Credit', icon: UserCheck },
];

export const PaymentModal: React.FC<PaymentModalProps> = ({
  open,
  totalMinor,
  currency,
  customerName,
  onClose,
  onConfirm,
}) => {
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [tenderInput, setTenderInput] = useState<string>('');
  const [reference, setReference] = useState<string>('');

  useEffect(() => {
    if (open) {
      setMethod('UPI');
      setTenderInput(minorUnitsToDecimalString(totalMinor, currency));
      setReference('');
    }
  }, [open, totalMinor, currency]);

  if (!open) return null;

  let tenderedMinor = totalMinor;
  let parseError = false;
  if (method === 'CASH') {
    try {
      tenderedMinor = parseToMinorUnits(tenderInput || '0', currency);
    } catch {
      parseError = true;
      tenderedMinor = 0;
    }
  }

  const changeMinor = method === 'CASH' ? Math.max(0, subMinor(tenderedMinor, totalMinor)) : 0;
  const insufficientCash = method === 'CASH' && (parseError || tenderedMinor < totalMinor);

  const factor = 10 ** CURRENCY_META[currency].minorUnitDigits;
  const quickCashOptions = [
    totalMinor,
    Math.ceil(totalMinor / (100 * factor)) * (100 * factor),
    Math.ceil(totalMinor / (500 * factor)) * (500 * factor),
  ].filter((v, idx, arr) => v >= totalMinor && arr.indexOf(v) === idx);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (insufficientCash) return;
    onConfirm({
      paymentMethod: method,
      amountTenderedMinor: method === 'CREDIT' ? 0 : tenderedMinor,
      paymentReference: reference.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="pb-modal-header-title">
            <h2 className="text-base font-bold text-slate-900">Complete Payment</h2>
            <p className="text-xs text-slate-500">Customer: {customerName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="rounded-xl bg-[#0A0F0D] p-4 text-white">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Payable Total
            </p>
            <p className="font-mono-num mt-1 text-3xl font-bold text-[#00A859]">
              {formatMinorUnits(totalMinor, currency)}
            </p>
          </div>

          <div className="pb-payment-methods">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Payment Method
            </p>
            <div className="grid grid-cols-2 gap-2">
              {METHODS.map((m) => {
                const Icon = m.icon;
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#00A859] bg-emerald-50 text-[#00A859]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {method === 'CASH' && (
            <div className="space-y-3">
              <div className="pb-field">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Cash Tendered ({currency})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={tenderInput}
                  onChange={(e) => setTenderInput(e.target.value)}
                  className="font-mono-num w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base font-semibold text-slate-900 focus:border-[#00A859] focus:outline-none"
                  autoFocus
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {quickCashOptions.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTenderInput(minorUnitsToDecimalString(amt, currency))}
                    className="font-mono-num rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#00A859] hover:text-[#00A859]"
                  >
                    {formatMinorUnits(amt, currency)}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span className="text-slate-600">Change Due</span>
                <span className="font-mono-num font-bold text-slate-900">
                  {formatMinorUnits(changeMinor, currency)}
                </span>
              </div>
            </div>
          )}

          {(method === 'UPI' || method === 'CARD') && (
            <div className="pb-field">
              <label className="mb-1 block text-xs font-medium text-slate-600">
                {method === 'UPI' ? 'UPI Transaction / UTR Reference (Optional)' : 'Card Auth Code (Optional)'}
              </label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder={method === 'UPI' ? 'e.g. UPI-4091827364' : 'e.g. AUTH-992104'}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#00A859] focus:outline-none"
              />
            </div>
          )}

          {method === 'CREDIT' && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              This bill will be recorded as <strong>PENDING</strong> and added to {customerName}&apos;s
              outstanding credit balance.
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={insufficientCash}
            className="inline-flex items-center gap-2 rounded-xl bg-[#00A859] px-5 py-2 text-sm font-semibold text-white hover:bg-[#059669] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            Issue Bill
          </button>
        </div>
      </form>
    </div>
  );
};
