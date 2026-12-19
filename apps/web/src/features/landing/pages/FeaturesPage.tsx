import './FeaturesPage.scss';
import React from 'react';
import { Receipt, Package, FileSpreadsheet, QrCode, Users, WifiOff, Check } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { CtaBanner } from '../components/CtaBanner';

const featureGroups = [
  {
    id: 'billing',
    title: '3-Second Counter Billing',
    desc: 'Keyboard-first POS designed for rush hour. Scan barcodes, search by partial SKU or salt name, and print 58mm/80mm or A4 invoices.',
    icon: Receipt,
    points: [
      'Hold & resume multiple customer carts',
      'Weighing scale & barcode printer support',
      'Instant WhatsApp & SMS digital receipts',
    ],
  },
  {
    id: 'inventory',
    title: 'Live Stock & Batch Control',
    desc: 'Track every unit across shelves and godowns with automatic deduction, batch numbers, and expiry alerts.',
    icon: Package,
    points: [
      'Low-stock & near-expiry WhatsApp alerts',
      'One-click purchase orders to suppliers',
      'Inter-branch stock transfers & audit logs',
    ],
  },
  {
    id: 'gst',
    title: 'Effortless GST & CA Reports',
    desc: 'Stay 100% compliant without hiring extra accounting staff. Export GSTR-1, GSTR-3B, and HSN summaries in seconds.',
    icon: FileSpreadsheet,
    points: [
      'Auto CGST, SGST, IGST & cess calculation',
      'B2B GSTIN validation on the counter',
      'Tally & Zoho Books compatible exports',
    ],
  },
  {
    id: 'payments',
    title: 'Dynamic UPI & Split Tender',
    desc: 'Display exact-amount UPI QR codes on your counter screen or customer pole display with instant settlement confirmation.',
    icon: QrCode,
    points: [
      'Works with PhonePe, GPay, Paytm & BHIM',
      'Split payments across Cash, UPI & Card',
      'Shift-end cash drawer reconciliation',
    ],
  },
  {
    id: 'customers',
    title: 'Customer Khata & Loyalty',
    desc: 'Build repeat business with phone-number lookup, credit limits, automated reminders, and simple points.',
    icon: Users,
    points: [
      '0.5-second customer lookup by mobile',
      'Automated WhatsApp udhaar reminders',
      'Custom discount tiers for regulars',
    ],
  },
  {
    id: 'offline',
    title: 'True Offline-First Engine',
    desc: 'Never stop billing when broadband or 4G drops. All bills queue locally and sync automatically once back online.',
    icon: WifiOff,
    points: [
      'Zero data loss during power or net cuts',
      'Local LAN sync across multiple counters',
      'Encrypted cloud backup every 60 seconds',
    ],
  },
];

export const FeaturesPage: React.FC = () => {
  return (
    <div className="pb-features-page min-h-screen bg-paper text-ink">
      <Navbar />
      <main id="main" className="main-content">
        <section className="bg-paper pb-12 pt-28 sm:pt-32">
          <div className="shell">
            <div className="max-w-2xl">
              <span className="tag !border-rust/40 !text-rust">Platform Capabilities</span>
              <h1 className="mt-4 text-[2.2rem] leading-[1.06] text-ink sm:text-[3rem]">
                Every tool your counter needs, nothing it doesn&apos;t.
              </h1>
              <p className="mt-4 text-[1rem] leading-relaxed text-ink/60">
                Built from the ground up for Indian retail speed, GST compliance, and zero-training
                simplicity.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featureGroups.map((fg) => {
                const Icon = fg.icon;
                return (
                  <section
                    key={fg.id}
                    id={fg.id}
                    className="lift flex flex-col justify-between rounded-[6px] border border-ink/15 bg-paper p-7"
                  >
                    <div className="pb-feature-card__header">
                      <div className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-rust/30 bg-rust/10 text-rust">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="mt-5 font-display text-[1.25rem] text-ink">{fg.title}</h2>
                      <p className="mt-2 text-[0.86rem] leading-relaxed text-ink/60">{fg.desc}</p>
                    </div>

                    <ul className="mt-6 space-y-2.5 border-t border-ink/12 pt-5">
                      {fg.points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2 text-[0.8rem] font-medium text-ink/80"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rust" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </div>
        </section>

        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
};
