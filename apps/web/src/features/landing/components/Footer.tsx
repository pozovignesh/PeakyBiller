import './Footer.scss';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { Logo } from './ui/Logo';
import { Button } from './ui/Button';
import { FooterWordmark } from './ui/FooterWordmark';
import { footerColumns } from '../data/content';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="demo" className="border-t border-ink/15">
      <div className="shell py-12 sm:py-16">
        <div className="footer-panel rounded-[16px] border border-ink/12 bg-paper-2 p-6 sm:p-10">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_2.9fr] lg:gap-14">
            <div className="footer-brand">
              <Logo />
              <p className="mt-4 max-w-xs text-[0.88rem] leading-relaxed text-ink/55">
                Billing, inventory and payments for Indian shops, restaurants and clinics.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="tag">Made in India</span>
                <span className="tag !border-rust/40 !text-rust">GST ready</span>
              </div>

              <Button to="/contact" variant="primary" className="mt-6 !px-4 !py-2.5 !text-[0.82rem]">
                Talk to us
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
              {footerColumns.map((col) => (
                <div key={col.title} className="footer-col border-t border-ink/12 pt-4">
                  <p className="label !text-rust">{col.title}</p>
                  <ul className="mt-4 space-y-1">
                    {col.links.map((link) => (
                      <li key={link} className="footer-link-item">
                        <Link
                          to={col.title === 'Support' && link === 'Help centre' ? '/contact' : '/features'}
                          className="group inline-flex items-center gap-1 py-1 text-[0.85rem] text-ink/60 transition-colors hover:text-ink"
                        >
                          {link}
                          <ArrowUpRight
                            size={12}
                            aria-hidden="true"
                            className="translate-y-0.5 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 border-t border-ink/15 pt-6 sm:mt-14 sm:pt-9">
        <FooterWordmark />
      </div>

      <div className="shell py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="num text-[0.75rem] text-ink/45">
            &copy; {new Date().getFullYear()} PeakyBiller Technologies
          </p>
          <div className="flex flex-wrap items-center gap-5 text-[0.75rem] text-ink/45">
            <Link to="/contact" className="hover:text-ink">
              Privacy
            </Link>
            <Link to="/contact" className="hover:text-ink">
              Terms
            </Link>
            <Link to="/app" className="hover:text-ink">
              Web POS
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-ink/20 px-2.5 py-1 text-[0.75rem] font-medium text-ink/70 transition-colors hover:border-rust hover:text-rust"
            >
              Back to top <ArrowUp size={13} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
