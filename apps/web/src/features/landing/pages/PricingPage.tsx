import './PricingPage.scss';
import React, { useState } from 'react';
import { Check, Flame } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/Button';
import { Reveal } from '../components/ui/Reveal';
import { pricingNotes, pricingPlans } from '../data/content';

export const PricingPage: React.FC = () => {
  const [yearly, setYearly] = useState(false);

  return (
    <div className="pb-pricing-page min-h-screen bg-paper text-ink">
      <Navbar />
      <main id="main" className="main-content">
        <section className="relative overflow-hidden border-b border-ink/15 bg-paper">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-rust/15 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full bg-rust/10 blur-3xl" />
          <div className="shell relative pb-10 pt-24 text-center sm:pb-14 sm:pt-28">
            <p className="label !text-rust">Pricing</p>
            <h1 className="mt-3 text-[2rem] leading-[1.05] text-ink sm:text-[3rem]">
              Flexible pricing plans for you
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-[1rem] leading-relaxed text-ink/60">
              Pay for the counters you run. Every plan includes GST invoices, UPI payments,
              offline billing and the web, desktop, Android, iOS and tablet apps.
            </p>

            <div className="mt-8 inline-flex items-center gap-1 rounded-full border border-ink/15 bg-paper-2 p-1">
              <button
                type="button"
                onClick={() => setYearly(false)}
                className={`cursor-pointer rounded-full px-5 py-2 text-[0.85rem] font-medium transition-colors ${
                  !yearly ? 'bg-ink text-paper' : 'text-ink/60 hover:text-ink'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setYearly(true)}
                className={`cursor-pointer rounded-full px-5 py-2 text-[0.85rem] font-medium transition-colors ${
                  yearly ? 'bg-ink text-paper' : 'text-ink/60 hover:text-ink'
                }`}
              >
                Yearly
                <span className="ml-2 text-[0.7rem] text-rust">save 2 mo</span>
              </button>
            </div>
          </div>
        </section>

        <section className="section border-b border-ink/15">
          <div className="shell">
            <div className="grid gap-6 lg:grid-cols-3">
              {pricingPlans.map((plan) => {
                const featured = plan.highlight;
                const displayPrice = yearly
                  ? plan.yearlyPrice || plan.price
                  : plan.monthlyPrice || plan.price;
                const ctaHref =
                  plan.href ||
                  (plan.cta.toLowerCase().includes('sales') ? '/contact' : '/app/pos');
                return (
                  <Reveal
                    key={plan.name}
                    className={`relative flex flex-col rounded-[6px] border p-7 transition-transform ${
                      featured
                        ? 'border-rust bg-paper-2 lg:-translate-y-3'
                        : 'border-ink/15 bg-paper'
                    }`}
                  >
                    {featured ? (
                      <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full border border-rust/40 bg-rust/10 px-3 py-1 text-[0.7rem] font-medium text-rust">
                        <Flame size={12} aria-hidden="true" /> Most popular
                      </span>
                    ) : null}

                    <h2 className="font-display text-[1.5rem] leading-none text-ink">
                      {plan.name}
                    </h2>
                    <p className="mt-2 text-[0.85rem] leading-relaxed text-ink/60">{plan.body}</p>

                    <div className="mt-6 flex items-baseline gap-1.5">
                      <span className="num font-display text-[2.6rem] leading-none text-ink">
                        {displayPrice}
                      </span>
                      <span className="text-[0.78rem] text-ink/45">
                        {yearly ? 'billed yearly' : plan.period}
                      </span>
                    </div>

                    <Button
                      to={ctaHref}
                      variant={featured ? 'primary' : 'ghost'}
                      className={`mt-6 w-full !py-2.5 !text-[0.85rem] ${
                        featured ? '' : 'border border-ink/20'
                      }`}
                    >
                      {plan.cta}
                    </Button>

                    <ul className="mt-7 flex-1 space-y-3 border-t border-ink/12 pt-6">
                      {plan.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-[0.85rem] text-ink/75"
                        >
                          <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-rust/15 text-rust">
                            <Check size={11} strokeWidth={3} aria-hidden="true" />
                          </span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                );
              })}
            </div>

            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/15 pt-6">
              {pricingNotes.map((note) => (
                <li key={note} className="flex items-center text-[0.8rem] text-ink/55">
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section">
          <div className="shell">
            <div className="rounded-[6px] border border-ink/15 bg-paper-2 px-8 py-12 text-center">
              <h2 className="text-[1.8rem] leading-[1.1] text-ink sm:text-[2.2rem]">
                Ready to bill faster?
              </h2>
              <p className="mx-auto mt-3 max-w-md text-[0.9rem] text-ink/60">
                Start a free trial. No card required.
              </p>
              <div className="mt-6 flex justify-center">
                <Button to="/app/pos" variant="primary" className="!px-6 !py-3 !text-[0.85rem]">
                  Start free
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
