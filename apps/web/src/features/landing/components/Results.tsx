import './Results.scss';
import React from 'react';
import { Quote } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Button } from './ui/Button';
import { Reveal } from './ui/Reveal';
import { stories } from '../data/content';

export const Results: React.FC = () => {
  return (
    <section id="customers" className="section border-b border-ink/15 bg-paper-2/50">
      <div className="results-div-1 shell">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="Real results"
            title="Stories from counters that never stop"
            body="Owners run their day better when billing, stock and payments sit in one place."
          />
        </Reveal>

        <div className="results-div-2 mt-10 grid gap-5 lg:grid-cols-3">
          {stories.map((story, i) => {
            const featured = i === 0;
            return (
              <Reveal
                key={story.name}
                delay={i * 90}
                as="figure"
                className={`lift relative flex flex-col overflow-hidden rounded-[14px] border p-7 ${
                  featured
                    ? 'border-rust/45 bg-rust/[0.07] lg:-translate-y-2'
                    : 'border-ink/15 bg-paper'
                }`}
              >
                <div className="results-div-3 flex items-start justify-between gap-3">
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
                      featured
                        ? 'bg-rust text-paper'
                        : 'border border-rust/30 bg-rust/[0.08] text-rust'
                    }`}
                  >
                    <Quote size={16} aria-hidden="true" />
                  </span>
                  <span className="num rounded-full border border-rust/40 bg-paper px-3 py-1 text-[0.7rem] font-medium text-rust">
                    {story.metric}
                  </span>
                </div>

                <blockquote className="mt-5 flex-1 font-display text-[1.18rem] leading-[1.4] text-ink/90">
                  &ldquo;{story.quote}&rdquo;
                </blockquote>

                <figcaption className="mt-7 flex items-center gap-3 border-t border-ink/15 pt-5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper font-display text-[0.82rem] text-rust ring-1 ring-rust/40">
                    {story.name.charAt(0)}
                  </span>
                  <div className="results-div-4 story-author min-w-0">
                    <p className="text-[0.85rem] font-medium text-ink">{story.name}</p>
                    <p className="mt-0.5 text-[0.74rem] leading-snug text-ink/50">{story.role}</p>
                  </div>
                </figcaption>
              </Reveal>
            );
          })}
        </div>

        <Reveal
          delay={80}
          className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-5"
        >
          <p className="max-w-md text-[0.82rem] leading-relaxed text-ink/50">
            Average result across 2,400 counters: billing drops to 3.1 seconds and stock mismatch
            stays under 1%.
          </p>
          <Button to="/contact" variant="ghost" className="!px-4 !py-2 !text-[0.8rem]">
            Talk to a customer
          </Button>
        </Reveal>
      </div>
    </section>
  );
};
