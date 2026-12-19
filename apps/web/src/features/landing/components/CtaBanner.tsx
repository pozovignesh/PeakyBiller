import './CtaBanner.scss';
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui/Button';
import { Reveal } from './ui/Reveal';

export const CtaBanner: React.FC = () => {
  return (
    <section className="bg-rust text-paper">
      <div className="cta-div-1 shell py-9 sm:py-12">
        <Reveal className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
          <div className="cta-div-2 cta-copy">
            <p className="label !text-paper/60">Start today</p>
            <h2 className="mt-3 max-w-xl text-[2rem] leading-[1.06] text-paper sm:text-[2.7rem]">
              Take your counter live in 10 minutes
            </h2>
          </div>

          <div className="cta-div-3 cta-action">
            <p className="max-w-md text-[0.92rem] leading-relaxed text-paper/75">
              Free for 14 days. No card, no setup fee, and our team sets it up with you on a call.
            </p>
            <div className="cta-div-4 mt-6 flex flex-wrap items-center gap-4">
              <Button to="/app/pos" variant="light" className="!px-5">
                Start free
              </Button>
              <Link
                to="/contact"
                className="text-[0.85rem] font-medium text-paper underline decoration-paper/40 underline-offset-4 transition-colors hover:decoration-paper"
              >
                Book a demo
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
