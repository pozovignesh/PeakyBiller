import './Outcomes.scss';
import React from 'react';
import { SectionHeading } from './ui/SectionHeading';
import { Button } from './ui/Button';
import { Reveal } from './ui/Reveal';
import { outcomes } from '../data/content';

const day = [
  { time: '9:02', text: 'Shop opened Â· 0 pending bills' },
  { time: '13:40', text: 'Highest sale â‚¹18,600 Â· Counter 1' },
  { time: '18:15', text: 'Low stock: 4 items ordered' },
  { time: '21:30', text: 'Day closed Â· GST draft ready' },
];

export const Outcomes: React.FC = () => {
  return (
    <section id="solutions" className="section border-b border-ink/15 bg-paper-2/50">
      <div className="outcomes-div-1 shell">
        <Reveal>
          <SectionHeading
            index="02"
            eyebrow="Built for your business"
            title="The outcomes you need to grow this year"
            body="Pick the setup that matches your counters. PeakyBiller adapts the screens, receipts and reports for you."
          />
        </Reveal>

        <div className="outcomes-div-2 mt-10 grid gap-px border border-ink/15 bg-ink/12 sm:grid-cols-3">
          {outcomes.map((item, i) => (
            <Reveal key={item.title} delay={i * 80} className="flex flex-col bg-paper p-5 sm:p-6 lift">
              <span className="num font-display text-[1.6rem] leading-none text-rust/80">
                0{i + 1}
              </span>
              <p className="label mt-3 !text-[0.58rem]">{item.label}</p>
              <p className="mt-2 font-display text-[1.25rem] leading-tight text-ink">{item.title}</p>
              <p className="mt-2 flex-1 text-[0.84rem] leading-relaxed text-ink/55">{item.body}</p>
            </Reveal>
          ))}
        </div>

        <div className="outcomes-div-3 mt-10 grid gap-px border-y border-ink/15 bg-ink/12 sm:grid-cols-2 lg:grid-cols-4">
          {day.map((row, i) => (
            <Reveal key={row.time} delay={i * 70} className="bg-paper-2 px-4 py-5">
              <span className="num text-[0.66rem] font-medium text-rust">{row.time}</span>
              <p className="mt-2 text-[0.84rem] leading-snug text-ink/80">{row.text}</p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={80} className="mt-7 flex flex-wrap items-end justify-between gap-5">
          <div className="outcomes-div-4 outcome-collection">
            <span className="label">Today&apos;s collection</span>
            <p className="num font-display text-[2.1rem] leading-none text-ink">â‚¹1,84,250</p>
          </div>
          <div className="outcomes-div-5 outcome-actions flex items-center gap-4">
            <span className="num text-[0.8rem] font-semibold text-rust">+18% vs last week</span>
            <Button to="/solutions" variant="primary" className="!px-4 !py-2 !text-[0.8rem]">
              Find your setup
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
