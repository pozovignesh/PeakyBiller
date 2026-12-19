import './SolutionsPage.scss';
import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBasket, Pill, Coffee, Shirt, Building2, Check, ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { CtaBanner } from '../components/CtaBanner';

const solutions = [
  {
    id: 'kirana',
    title: 'Kirana & Supermarkets',
    icon: ShoppingBasket,
    summary:
      'Handle 500+ daily rush-hour bills with barcode scanning, loose-item weighing, and instant UPI.',
    highlights: [
      'Weighing scale integration for staples & produce',
      'Multi-MRP & batch price handling',
      'Customer udhaar & loyalty points',
    ],
  },
  {
    id: 'pharmacy',
    title: 'Pharmacies & Medical Stores',
    icon: Pill,
    summary:
      'Never sell an expired strip. Track batch numbers, salt substitutes, and Schedule H logs effortlessly.',
    highlights: [
      '30/60/90-day expiry alerts before billing',
      'Salt/composition search for quick substitutes',
      'Doctor & patient prescription tagging',
    ],
  },
  {
    id: 'cafe',
    title: 'Cafes, Bakeries & QSR',
    icon: Coffee,
    summary:
      'Speed up counter orders with modifier combos, kitchen order tickets (KOT), and split bills.',
    highlights: [
      'One-tap add-ons, sizes & combo meals',
      'Thermal KOT printing for kitchen & bar',
      'Live order status across counter & pickup',
    ],
  },
  {
    id: 'apparel',
    title: 'Apparel & Footwear',
    icon: Shirt,
    summary: 'Manage size, color, and season matrices without cluttering your SKU catalog.',
    highlights: [
      'Size/color variant grid on single screen',
      'Custom barcode sticker printing',
      'Easy exchange & credit note workflows',
    ],
  },
  {
    id: 'multi-store',
    title: 'Multi-Store Chains',
    icon: Building2,
    summary:
      'Control pricing, stock transfers, and staff permissions across all your outlets from one login.',
    highlights: [
      'Centralized catalog & outlet-wise pricing',
      'Real-time consolidated sales dashboard',
      'Role-based cashier & manager permissions',
    ],
  },
];

export const SolutionsPage: React.FC = () => {
  return (
    <div className="pb-solutions-page min-h-screen bg-paper text-ink">
      <Navbar />
      <main id="main" className="main-content">
        <section className="bg-paper pb-12 pt-28 sm:pt-32">
          <div className="shell">
            <div className="max-w-2xl">
              <span className="tag !border-rust/40 !text-rust">Industry Solutions</span>
              <h1 className="mt-4 text-[2.2rem] leading-[1.06] text-ink sm:text-[3rem]">
                Tailored for your counter, ready in 10 minutes.
              </h1>
              <p className="mt-4 text-[1rem] leading-relaxed text-ink/60">
                Whether you run a single neighborhood pharmacy or a 12-outlet cafe chain,
                PeakyBiller adapts to your workflow.
              </p>
            </div>

            <div className="mt-12 space-y-6">
              {solutions.map((sol) => {
                const Icon = sol.icon;
                return (
                  <section
                    key={sol.id}
                    id={sol.id}
                    className="grid grid-cols-1 items-center gap-6 rounded-[6px] border border-ink/15 bg-paper p-7 lg:grid-cols-12"
                  >
                    <div className="lg:col-span-7">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-rust/30 bg-rust/10 text-rust">
                          <Icon className="h-5 w-5" />
                        </span>
                        <h2 className="font-display text-[1.4rem] text-ink">{sol.title}</h2>
                      </div>
                      <p className="mt-3 text-[0.88rem] leading-relaxed text-ink/60">
                        {sol.summary}
                      </p>
                      <div className="mt-5">
                        <Link
                          to="/app/pos"
                          className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-rust hover:underline"
                        >
                          Start 14-day free trial
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>

                    <ul className="space-y-2.5 rounded-[4px] border border-ink/12 bg-paper-2 p-5 lg:col-span-5">
                      {sol.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2 text-[0.8rem] font-medium text-ink/80"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-rust" />
                          <span>{h}</span>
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
