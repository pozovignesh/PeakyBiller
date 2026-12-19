import './ScaleStats.scss';
import React from 'react';
import { Reveal } from './ui/Reveal';
import { platformCards, stats } from '../data/content';

export const ScaleStats: React.FC = () => {
  return (
    <section className="border-b border-ink/15 bg-paper-2/50">
      <div className="scale-div-1 shell py-8 sm:py-11">
        <Reveal className="grid gap-8 sm:grid-cols-3 sm:gap-6">
          {stats.map((stat, i) => (
            <div className={`scale-div-2 stat-block ${i > 0 ? 'sm:border-l sm:border-ink/15 sm:pl-6' : ''}`} key={stat.value}>
              <p className="num font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
                {stat.value}
              </p>
              <p className="mt-2.5 max-w-[15rem] text-[0.8rem] leading-snug text-ink/50">
                {stat.label}
              </p>
            </div>
          ))}
        </Reveal>

        <Reveal
          delay={80}
          className="mt-10 grid gap-5 border-t border-ink/15 pt-7 sm:grid-cols-2 lg:grid-cols-4"
        >
          {platformCards.map((card) => (
            <div key={card.title} className="scale-div-3 platform-fact-card">
              <div className="scale-div-4 platform-fact-body">
                <p className="text-[0.88rem] font-semibold text-ink">{card.title}</p>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-ink/55">{card.body}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
};
