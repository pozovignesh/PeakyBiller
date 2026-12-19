import './InvoiceReceiptModal.scss';
import React from 'react';
import { CheckCircle2, CloudOff, Printer, X } from 'lucide-react';
import { formatMinorUnits, formatTaxRateBps } from '@peakybiller/core';
import type { Invoice, StoreSettings } from '@/features/billing/types';

interface InvoiceReceiptModalProps {
  invoice: Invoice | null;
  settings: StoreSettings;
  onClose: () => void;
}

export const InvoiceReceiptModal: React.FC<InvoiceReceiptModalProps> = ({
  invoice,
  settings,
  onClose,
}) => {
  if (!invoice) return null;

  const fmt = (minor: number) => formatMinorUnits(minor, invoice.currency);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[#00A859]" />
            <h2 className="text-base font-semibold text-slate-900">
              Tax Invoice {invoice.invoiceNumber}
            </h2>
            {!invoice.synced && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                <CloudOff className="h-3 w-3" />
                Saved Offline
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A859] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#059669]"
            >
              <Printer className="h-4 w-4" />
              Print Receipt
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close receipt"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 text-sm text-slate-800">
          <div className="border-b border-dashed border-slate-300 pb-4 text-center">
            <p className="text-lg font-bold tracking-tight text-slate-900">{settings.storeName}</p>
            <p className="text-xs text-slate-500">{settings.address}</p>
            <p className="mt-1 text-xs font-medium text-slate-600">
              GSTIN: {settings.gstin} | Ph: {settings.phone}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs">
            <div className="pb-receipt-meta-cell">
              <p className="text-slate-500">Invoice No</p>
              <p className="font-mono-num font-semibold text-slate-900">{invoice.invoiceNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-500">Date & Time</p>
              <p className="font-medium text-slate-900">
                {new Date(invoice.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="pb-receipt-meta-cell">
              <p className="text-slate-500">Billed To</p>
              <p className="font-semibold text-slate-900">{invoice.customerName}</p>
              {invoice.customerGstin && (
                <p className="text-slate-500">GSTIN: {invoice.customerGstin}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-slate-500">Supply / Status</p>
              <p className="font-medium text-slate-900">
                {invoice.supplyType === 'INTRA_STATE' ? 'Intra-State' : 'Inter-State'} ({invoice.status})
              </p>
            </div>
          </div>

          <table className="mt-4 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 font-medium">Item / HSN</th>
                <th className="py-2 text-right font-medium">Qty</th>
                <th className="py-2 text-right font-medium">Rate</th>
                <th className="py-2 text-right font-medium">Tax</th>
                <th className="py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-2 pr-2">
                    <p className="font-medium text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-slate-400">
                      HSN {item.hsnSacCode} | {formatTaxRateBps(item.taxRateBps)}
                    </p>
                  </td>
                  <td className="font-mono-num py-2 text-right">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="font-mono-num py-2 text-right">{fmt(item.unitPriceMinor)}</td>
                  <td className="font-mono-num py-2 text-right">{fmt(item.totalTaxMinor)}</td>
                  <td className="font-mono-num py-2 text-right font-semibold text-slate-900">
                    {fmt(item.lineTotalMinor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 space-y-1.5 border-t border-dashed border-slate-300 pt-4 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Taxable Value</span>
              <span className="font-mono-num">{fmt(invoice.taxableTotalMinor)}</span>
            </div>
            {invoice.cgstTotalMinor > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>CGST</span>
                <span className="font-mono-num">{fmt(invoice.cgstTotalMinor)}</span>
              </div>
            )}
            {invoice.sgstTotalMinor > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>SGST</span>
                <span className="font-mono-num">{fmt(invoice.sgstTotalMinor)}</span>
              </div>
            )}
            {invoice.igstTotalMinor > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>IGST</span>
                <span className="font-mono-num">{fmt(invoice.igstTotalMinor)}</span>
              </div>
            )}
            {invoice.vatTotalMinor > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>VAT</span>
                <span className="font-mono-num">{fmt(invoice.vatTotalMinor)}</span>
              </div>
            )}
            {invoice.discountMinor > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span className="font-mono-num">-{fmt(invoice.discountMinor)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span className="font-mono-num">{fmt(invoice.grandTotalMinor)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>
                Paid via {invoice.paymentMethod}
                {invoice.paymentReference ? ` (${invoice.paymentReference})` : ''}
              </span>
              <span className="font-mono-num">{fmt(invoice.amountTenderedMinor)}</span>
            </div>
            {invoice.changeDueMinor > 0 && (
              <div className="flex justify-between font-medium text-slate-900">
                <span>Change Returned</span>
                <span className="font-mono-num">{fmt(invoice.changeDueMinor)}</span>
              </div>
            )}
          </div>

          <p className="mt-5 border-t border-slate-100 pt-3 text-center text-[11px] text-slate-400">
            {settings.receiptFooter}
          </p>
        </div>
      </div>
    </div>
  );
};
