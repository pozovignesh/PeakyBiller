import './HeroSection.scss';
import React from 'react';
import { Headphones, IndianRupee, MousePointerClick, Sparkles } from 'lucide-react';
import { Button } from './ui/Button';
import { heroCards, platforms } from '../data/content';

const bentoCards = [
  {
    key: 'innovation',
    icon: Sparkles,
    title: 'Continuous innovation',
    body: 'New billing, GST and UPI updates ship every month. Your counter gets better without a reinstall.',
    span: 'lg:col-span-2',
    tall: true,
  },
  {
    key: 'pricing',
    icon: IndianRupee,
    title: 'Pricing',
    body: 'One simple plan per counter. No per-bill charge, no hidden setup fee.',
    span: 'lg:col-span-1',
    tall: false,
  },
  {
    key: 'simplicity',
    icon: MousePointerClick,
    title: 'Simplicity',
    body: 'A cashier learns it in ten minutes. Big buttons, quick keys and clear screens.',
    span: 'lg:col-span-1',
    tall: false,
  },
  {
    key: 'support',
    icon: Headphones,
    title: '24x7 support',
    body: 'Real people on call and WhatsApp. Most questions close in the first reply, even on a festival rush day.',
    span: 'lg:col-span-2',
    tall: true,
  },
];

export const HeroSection: React.FC = () => {
  return (
    <section id="top" className="relative overflow-hidden pb-8 pt-7 sm:pb-12 sm:pt-10">
      <div className="hero-div-1 shell relative">
        <div className="hero-div-2 animate-fade-up mx-auto max-w-3xl text-center">
          <h1 className="mt-[4rem] text-[2.6rem] leading-[1] tracking-[-0.04em] sm:text-[3.5rem] lg:text-[4.2rem]">
            By order of the PeakyBiller:
            <span className="hero-shine block text-[0.82em] tracking-[-0.02em] text-rust capitalize">
              Fast bills, every time.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-[0.98rem] leading-relaxed text-ink/65">
            GST invoices, stock, UPI payments and reports for shops, restaurants and clinics. Bill
            in seconds, keep working when the internet drops, and close the day with numbers you
            trust.
          </p>

          <div className="hero-div-3 mt-7 flex flex-wrap justify-center gap-2.5">
            <Button to="/app/pos" variant="primary" className="!px-5">
              Start free for 14 days
            </Button>
            <Button to="/contact" variant="ghost" className="!px-5">
              Book a demo
            </Button>
          </div>

          <p className="mt-4 text-[0.76rem] text-ink/45">
            No card needed Â· Set up in 10 minutes Â· One account on every screen
          </p>

          <ul className="mt-4 mb-[2rem] flex flex-wrap items-center justify-center gap-2">
            {platforms.map((item) => (
              <li
                key={item.name}
                className="inline-flex items-center gap-1.5 rounded-full border border-rust/25 bg-rust/[0.06] px-2.5 py-1 text-[0.72rem] font-medium text-ink/75"
              >
                {item.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-div-4 animate-fade-up delay-3 mt-10 grid gap-px border-t border-rust/25 pt-0 sm:grid-cols-3">
          {heroCards.map((card) => (
            <div className="hero-div-5 py-5 sm:border-l sm:border-rust/20 sm:px-6 sm:first:border-l-0 sm:first:pl-0" key={card.title}>
              <p className="font-display text-[1.25rem] leading-tight text-ink">{card.title}</p>
              <p className="mt-1.5 text-[0.85rem] leading-relaxed text-ink/55">{card.body}</p>
            </div>
          ))}
        </div>

        <div className="hero-div-6 bento-dark animate-fade-up delay-2 mt-16 px-5 py-10 sm:mt-20 sm:px-10 sm:py-14">
          <div className="hero-div-7 mx-auto max-w-2xl text-center">
            <span className="hero-bento-1 inline-flex items-center rounded-full border border-rust/40 bg-rust/[0.08] px-3.5 py-1 text-[0.66rem] font-medium tracking-[0.14em] text-rust uppercase">
              Why counters love PeakyBiller
            </span>
            <h2 className="hero-bento-2 mt-4 text-[2rem] leading-[1.05] text-ink sm:text-[2.6rem]">
              Simple to start. Strong enough for every counter.
            </h2>
            <p className="hero-bento-3 mx-auto mt-3 max-w-xl text-[0.92rem] leading-relaxed text-ink/55">
              Built with shop owners, cashiers and accountants. Every screen is made for speed,
              clarity and a busy day.
            </p>
          </div>

          <div className="hero-div-8 mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bentoCards.map((card, i) => {
              const Icon = card.icon;
              return (
                <div className={`hero-div-9 bento-card group relative flex flex-col justify-between overflow-hidden rounded-[16px] border border-white/10 p-6 transition-all duration-300 hover:border-rust/45 sm:p-7 ${card.span} ${card.tall ? 'min-h-[16rem] bg-gradient-to-br from-rust/[0.14] via-[#0c0f0d] to-black' : 'min-h-[14rem] bg-[#0c0f0d]'}`} key={card.key}>
                  <span
                    aria-hidden="true"
                    className="hero-bento-4 pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-rust/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100 sm:opacity-0"
                  />

                  <div className="hero-div-10 relative flex items-start justify-between gap-3">
                    <span className="hero-bento-5 grid h-11 w-11 shrink-0 place-items-center rounded-[12px] border border-rust/35 bg-rust/[0.1] text-rust">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <span className="hero-bento-6 num text-[0.72rem] font-medium tracking-[0.18em] text-white/30">
                      0{i + 1}
                    </span>
                  </div>

                  <div className="hero-div-11 relative mt-8">
                    <h3 className="hero-bento-7 font-display text-[1.4rem] leading-tight text-white sm:text-[1.55rem]">
                      {card.title}
                    </h3>
                    <p className="hero-bento-8 mt-2.5 max-w-md text-[0.88rem] leading-relaxed text-white/55">
                      {card.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
