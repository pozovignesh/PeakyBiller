import './UseCases.scss';
import React from 'react';
import { Check, Coffee, ShoppingBasket } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Reveal } from './ui/Reveal';
import { useCases } from '../data/content';

export const UseCases: React.FC = () => {
  return (
    <section className="section border-b border-ink/15">
      <div className="usecases-div-1 shell">
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="In the real world"
            title="Two counters, two very different days"
            body="A grocery shop and a cafe bill differently. PeakyBiller keeps the screens, receipts and reports that each one needs."
          />
        </Reveal>

        <div className="usecases-div-2 mt-12 space-y-12 sm:space-y-16">
          {useCases.map((item, i) => {
            const reversed = i % 2 === 1;
            const Icon = i === 0 ? ShoppingBasket : Coffee;
            return (
              <div className="usecases-div-3 grid items-center gap-8 lg:grid-cols-2 lg:gap-14" key={item.title}>
                <Reveal className={reversed ? 'lg:order-2' : ''}>
                  <div className="usecases-div-4 window p-6 sm:p-8">
                    <div className="usecase-card-top flex items-center justify-between border-b border-ink/12 pb-4">
                      <span className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-ink">
                        <Icon size={16} className="text-rust" aria-hidden="true" />
                        {item.tag}
                      </span>
                      <span className="tag !border-rust/40 !text-rust">Live Counter</span>
                    </div>
                    <h3 className="mt-5 font-display text-[1.45rem] leading-tight text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[0.86rem] leading-relaxed text-ink/60">{item.body}</p>
                    <ul className="mt-5 space-y-2 border-t border-ink/12 pt-4">
                      {item.points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-center gap-2 text-[0.8rem] text-ink/75"
                        >
                          <Check size={13} strokeWidth={3} className="shrink-0 text-rust" aria-hidden="true" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="label mt-3">
                    Fig. 0{i + 1} &mdash; {item.tag}
                  </p>
                </Reveal>

                <Reveal
                  delay={100}
                  className={`usecases-div-5 flex items-baseline gap-4 ${reversed ? 'lg:order-1' : ''}`}
                >
                  <span className="num font-display text-[2.4rem] leading-none text-rust/70">
                    0{i + 1}
                  </span>
                  <span className="h-px flex-1 bg-ink/20" />
                </Reveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
