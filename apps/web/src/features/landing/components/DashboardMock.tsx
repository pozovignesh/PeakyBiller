import './DashboardMock.scss';
import React from 'react';

const bars = [
  { day: 'M', height: 46 },
  { day: 'T', height: 64 },
  { day: 'W', height: 40 },
  { day: 'T', height: 78 },
  { day: 'F', height: 56 },
  { day: 'S', height: 94 },
  { day: 'S', height: 70 },
];

const invoices = [
  { id: 'INV-2418', name: 'Kaapi Kadaai', amount: 'â‚¹4,280', state: 'Paid' },
  { id: 'INV-2417', name: 'Walk-in â€” UPI', amount: 'â‚¹1,150', state: 'Paid' },
  { id: 'INV-2416', name: 'Nova Retail', amount: 'â‚¹12,640', state: 'Pending' },
];

const payments = [
  { name: 'UPI Â· 4:12 pm', value: 'â‚¹2,150' },
  { name: 'Card Â· 3:48 pm', value: 'â‚¹6,400' },
  { name: 'Cash Â· 3:20 pm', value: 'â‚¹980' },
];

interface DashboardMockProps {
  className?: string;
}

export const DashboardMock: React.FC<DashboardMockProps> = ({ className = '' }) => {
  return (
    <div className={`flex rounded-[4px] border border-ink/15 bg-paper-2 ${className}`}>
      <aside className="hidden w-[3.5rem] shrink-0 flex-col items-center gap-2.5 border-r border-ink/12 bg-paper/50 py-4 sm:flex">
        <span className="grid h-7 w-7 place-items-center rounded-[3px] bg-rust font-display text-sm text-paper">
          P
        </span>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`grid h-6 w-6 place-items-center rounded-[2px] ${
              i === 0 ? 'bg-rust' : 'border border-ink/15'
            }`}
          >
            <span className={`block h-px w-3 ${i === 0 ? 'bg-paper' : 'bg-ink/35'}`} />
          </span>
        ))}
      </aside>

      <div className="min-w-0 flex-1 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 border-b border-ink/12 pb-3">
          <div className="dash-top-left">
            <p className="label !text-[0.58rem]">Counter 2 Â· Kaapi Kadaai</p>
            <p className="mt-1.5 font-display text-[1.3rem] leading-none text-ink">
              Billing overview
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="tag !text-[0.5rem] !border-ink/25 !text-ink/60">Hold 2</span>
            <span className="tag !text-[0.55rem]">Live</span>
            <span className="h-6 w-6 rounded-[2px] border border-ink/15 bg-paper" />
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-ink/12 border-b border-ink/12">
          {[
            { label: "Today's sales", value: 'â‚¹1,84,250', accent: 'text-ink' },
            { label: 'Invoices', value: '312', accent: 'text-ink' },
            { label: 'Pending', value: 'â‚¹12,400', accent: 'text-rust' },
          ].map((kpi) => (
            <div key={kpi.label} className="min-w-0 px-2 py-3 first:pl-0 sm:px-3">
              <p className="text-[0.55rem] font-medium uppercase leading-[1.3] tracking-[0.1em] text-ink/45 sm:text-[0.6rem]">
                {kpi.label}
              </p>
              <p
                className={`num mt-1.5 text-[0.8rem] font-semibold leading-tight sm:text-[1.02rem] ${kpi.accent}`}
              >
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-[1.3fr_1fr]">
          <div className="rounded-[3px] border border-ink/12 p-3">
            <div className="flex items-baseline justify-between">
              <p className="label !text-[0.58rem]">This week</p>
              <p className="num text-[0.62rem] font-semibold text-rust">+18.2%</p>
            </div>
            <div className="mt-3 flex h-24 items-end gap-1.5 sm:h-28">
              {bars.map((bar, i) => (
                <div className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" key={`${bar.day}-${i}`}>
                  <div className={`w-full ${i === 5 ? 'bg-rust' : 'bg-ink/15'}`} style={{ height: `${bar.height}%` }} />
                  <span className="num text-[0.55rem] font-medium text-ink/40">{bar.day}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[3px] border border-ink/12 p-3">
            <p className="label !text-[0.58rem]">Recent payments</p>
            <ul className="mt-2.5 divide-y divide-ink/10">
              {payments.map((p) => (
                <li key={p.name} className="flex items-center justify-between gap-2 py-1.5">
                  <span className="truncate text-[0.66rem] text-ink/55">{p.name}</span>
                  <span className="num text-[0.66rem] font-semibold text-ink">{p.value}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-between border-t border-ink/12 pt-2 text-[0.6rem] font-medium text-ink/70">
              <span className="dash-settled-label">UPI settled</span>
              <span className="num">T+1</span>
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-[3px] border border-ink/12">
          <div className="flex items-center justify-between border-b border-ink/12 px-3 py-2">
            <p className="label !text-[0.58rem]">Latest invoices</p>
            <p className="label !text-[0.55rem] !text-ink/35">View all</p>
          </div>
          <ul className="divide-y divide-ink/10">
            {invoices.map((inv) => (
              <li key={inv.id} className="flex items-center gap-2 px-3 py-2">
                <span className="num hidden text-[0.62rem] text-ink/40 sm:block">{inv.id}</span>
                <span className="flex-1 truncate text-[0.66rem] text-ink/70">{inv.name}</span>
                <span className="num text-[0.66rem] font-semibold text-ink">{inv.amount}</span>
                <span
                  className={`tag !text-[0.5rem] ${
                    inv.state === 'Paid'
                      ? 'border-rust/40 bg-rust/10 text-rust'
                      : 'border-ink/20 bg-ink/5 text-ink/60'
                  }`}
                >
                  {inv.state}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-ink/12 px-3 py-1.5 text-[0.55rem] text-ink/40">
            <span className="dash-synced-label">Synced 2 min ago</span>
            <span className="num">Counter 2 Â· Kaapi Kadaai</span>
          </div>
        </div>
      </div>
    </div>
  );
};
