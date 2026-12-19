import './ProductShowcase.scss';
import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { DashboardMock } from './DashboardMock';
import { Button } from './ui/Button';
import { Reveal } from './ui/Reveal';
import { platforms, productTabs } from '../data/content';

export const ProductShowcase: React.FC = () => {
  const [active, setActive] = useState(productTabs[0].id);
  const tab = productTabs.find((item) => item.id === active) ?? productTabs[0];

  return (
    <section id="product" className="section border-b border-ink/15">
      <div className="showcase-div-1 shell">
        <Reveal>
          <SectionHeading
            index="01"
            eyebrow="One platform Â· every screen"
            title="Every counter job, in one calm screen"
            body="Billing, stock, GST, payments and reports. The same account opens on the web, on a desktop counter, and on a phone or tablet in the aisle."
          />
        </Reveal>

        <div className="showcase-div-2 mt-10 grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-16">
          <div className="showcase-div-3 border-t border-ink/15 lg:border-t-0">
            {productTabs.map((item, i) => {
              const isActive = item.id === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(item.id)}
                  aria-pressed={isActive}
                  className={`flex w-full cursor-pointer items-baseline gap-3 border-b border-ink/15 py-3 text-left transition-colors duration-300 ${
                    isActive ? 'text-ink' : 'text-ink/45 hover:text-ink/80'
                  }`}
                >
                  <span
                    className={`num text-[0.6rem] font-medium tracking-[0.14em] ${
                      isActive ? 'text-rust' : 'text-ink/30'
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <span className="flex-1 text-[0.9rem] font-medium">{item.label}</span>
                  <ArrowRight
                    size={14}
                    aria-hidden="true"
                    className={`transition-transform duration-300 ${
                      isActive ? 'translate-x-0 text-rust' : '-translate-x-1 text-ink/25'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <Reveal key={tab.id} className="animate-fade-up">
            <h3 className="max-w-xl text-[1.6rem] leading-[1.12] text-ink sm:text-[2.05rem]">
              {tab.title}
            </h3>
            <p className="mt-3 max-w-lg text-[0.92rem] leading-relaxed text-ink/60">{tab.body}</p>

            <ul className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {tab.points.map((point) => (
                <li key={point} className="flex items-baseline gap-2.5 text-[0.86rem] text-ink/70">
                  <Check
                    size={13}
                    strokeWidth={3}
                    className="mt-0.5 shrink-0 text-rust"
                    aria-hidden="true"
                  />
                  {point}
                </li>
              ))}
            </ul>

            <div className="showcase-div-4 mt-7 flex flex-wrap items-center gap-4">
              <Button to="/app/pos" variant="ghost" className="!px-4 !py-2 !text-[0.8rem]">
                See it live
              </Button>
              <span className="text-[0.76rem] text-ink/40">No download needed on the web</span>
            </div>
          </Reveal>
        </div>

        <DashboardMock className="showcase-div-5 mt-10" />

        <Reveal delay={60} className="mt-10">
          <div className="showcase-div-6 flex flex-wrap items-baseline justify-between gap-2 border-t border-ink/20 pt-4">
            <p className="label !text-ink/45">Same account, five screens</p>
            <p className="text-[0.75rem] text-ink/40">
              Your bill series, stock and reports stay in sync
            </p>
          </div>

          <div className="showcase-div-7 mt-5 grid gap-px border border-ink/15 bg-ink/12 sm:grid-cols-3 lg:grid-cols-5">
            {platforms.map((item, i) => (
              <div key={item.name} className="showcase-div-8 lift bg-paper px-4 py-5">
                <span className="num text-[0.58rem] font-medium tracking-[0.14em] text-rust/80">
                  0{i + 1}
                </span>
                <p className="mt-2 text-[0.95rem] font-semibold text-ink">{item.name}</p>
                <p className="mt-1 text-[0.78rem] leading-relaxed text-ink/50">{item.body}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
