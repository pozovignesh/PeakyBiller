import './BillingVideo.scss';
import React from 'react';
import { CheckCircle2, QrCode, Timer } from 'lucide-react';
import { Reveal } from './ui/Reveal';

const facts = [
  { label: 'Bill time', value: '3.1s' },
  { label: 'Items on the bill', value: '4' },
  { label: 'Cuts in the clip', value: '0' },
];

export const BillingVideo: React.FC = () => {
  return (
    <section className="section border-b border-ink/15">
      <div className="video-div-1 shell">
        <div className="video-div-2 billing-video-panel relative overflow-hidden rounded-[20px] border border-ink/12 bg-gradient-to-br from-rust/[0.10] via-paper-2 to-paper p-6 sm:p-10 lg:p-14">
          <div aria-hidden="true" className="video-div-3 pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-rust/10 blur-3xl" />

          <div className="video-div-4 relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-16">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-rust/40 bg-rust/[0.08] px-3.5 py-1 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-rust">
                On camera
              </span>
              <h2 className="mt-4 max-w-md text-[2rem] leading-[1.06] text-ink sm:text-[2.6rem]">
                A full bill in 3.1 seconds, in one take
              </h2>
              <p className="mt-4 max-w-md text-[0.94rem] leading-relaxed text-ink/60">
                Watch a real counter screen on a phone: scan the items, take the UPI payment, send
                the invoice on WhatsApp. The clock runs the whole time â€” no cuts, no edits.
              </p>

              <div className="video-div-5 mt-7 grid max-w-md grid-cols-3 gap-3">
                {facts.map((fact) => (
                  <div className="video-div-6 rounded-[12px] border border-ink/12 bg-paper/70 px-4 py-4" key={fact.label}>
                    <p className="num font-display text-[1.6rem] leading-none text-rust">
                      {fact.value}
                    </p>
                    <p className="label mt-2 !text-[0.55rem]">{fact.label}</p>
                  </div>
                ))}
              </div>

              <p className="mt-6 max-w-md text-[0.8rem] leading-relaxed text-ink/45">
                The same screens open on the web, on a Windows or Mac counter, and on Android, iOS
                and tablet.
              </p>
            </Reveal>

            <Reveal delay={90} className="justify-self-center">
              <div className="video-div-7 relative">
                <div className="video-div-8 relative w-[16rem] rounded-[1.7rem] border border-rust/30 bg-[#0A0F0D] p-3 text-white shadow-[0_30px_80px_-40px_rgba(0,255,127,0.55)] sm:w-[18rem]">
                  <div className="video-div-9 mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20" />
                  <div className="video-div-10 rounded-[1.1rem] border border-white/10 bg-[#111915] p-4">
                    <div className="video-pos-top flex items-center justify-between border-b border-white/10 pb-2.5">
                      <div className="video-pos-id">
                        <p className="text-[0.72rem] font-semibold text-white">Counter #02</p>
                        <p className="num text-[0.6rem] text-white/50">INV-2419</p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#00e06e]/15 px-2 py-0.5 text-[0.58rem] font-semibold text-[#00e06e]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#00e06e]" />
                        LIVE
                      </span>
                    </div>

                    <div className="video-pos-items mt-3 space-y-2.5 text-[0.7rem]">
                      <div className="video-pos-row flex items-center justify-between">
                        <span className="text-white/80">Filter Coffee x2</span>
                        <span className="num font-semibold text-white">â‚¹120</span>
                      </div>
                      <div className="video-pos-row flex items-center justify-between">
                        <span className="text-white/80">Masala Dosa x1</span>
                        <span className="num font-semibold text-white">â‚¹140</span>
                      </div>
                      <div className="video-pos-row flex items-center justify-between">
                        <span className="text-white/80">Ghee Roast x1</span>
                        <span className="num font-semibold text-white">â‚¹180</span>
                      </div>
                      <div className="video-pos-row flex items-center justify-between">
                        <span className="text-white/80">Badam Milk x1</span>
                        <span className="num font-semibold text-white">â‚¹60</span>
                      </div>
                    </div>

                    <div className="video-pos-total mt-4 rounded-[8px] border border-white/10 bg-black/50 p-3">
                      <div className="video-pos-sum flex items-baseline justify-between">
                        <span className="text-[0.65rem] text-white/55">Total (incl. GST)</span>
                        <span className="num font-display text-[1.25rem] font-semibold text-white">
                          â‚¹500.00
                        </span>
                      </div>
                      <div className="video-pos-upi mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
                        <span className="inline-flex items-center gap-1 text-[0.62rem] font-medium text-[#00e06e]">
                          <QrCode size={12} aria-hidden="true" />
                          UPI QR Paid
                        </span>
                        <span className="inline-flex items-center gap-1 rounded bg-[#00e06e] px-1.5 py-0.5 text-[0.6rem] font-bold text-black">
                          <CheckCircle2 size={10} aria-hidden="true" />
                          3.1s
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <span className="absolute -left-4 top-8 inline-flex items-center gap-1.5 rounded-full border border-rust/40 bg-paper px-3 py-1.5 text-[0.72rem] font-medium text-rust shadow-sm sm:-left-8">
                  <Timer size={14} aria-hidden="true" />
                  3.1s
                </span>
              </div>
              <p className="mt-3 text-center text-[0.72rem] text-ink/40">
                Counter mobile view Â· one take
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
