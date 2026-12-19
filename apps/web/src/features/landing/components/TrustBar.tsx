import './TrustBar.scss';
import React from 'react';
import {
  CakeSlice,
  Coffee,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Stethoscope,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import { customers } from '../data/content';

const customerIcons: Record<string, typeof Store> = {
  'Sri Balaji Traders': Store,
  'Kaapi Kadaai': Coffee,
  'Nova Retail': ShoppingBag,
  FreshCart: ShoppingCart,
  'MediCare Clinic': Stethoscope,
  'Urban Threads': Shirt,
  'Anand Sweets': CakeSlice,
  'Blue Ocean Cafe': UtensilsCrossed,
};

const marqueeNames = [...customers, ...customers];

export const TrustBar: React.FC = () => {
  return (
    <section className="overflow-hidden border-b border-ink/15">
      <div className="trust-div-1 shell py-5">
        <div className="trust-div-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-10">
          <p className="label shrink-0">2,400+ counters bill with us</p>

          <div className="trust-div-3 trust-marquee relative min-w-0 flex-1 overflow-hidden">
            <div className="trust-div-4 trust-marquee__track flex w-max items-center">
              {marqueeNames.map((name, i) => {
                const Icon = customerIcons[name] || Store;
                return (
                  <span
                    key={`${name}-${i}`}
                    aria-hidden={i >= customers.length ? true : undefined}
                    className="trust-marquee__item inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-5 text-[0.85rem] text-ink/55"
                  >
                    <Icon size={15} aria-hidden="true" className="shrink-0 text-rust/80" />
                    {name}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
