import './Navbar.scss';
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './ui/Logo';
import { Button } from './ui/Button';
import { ThemeToggle } from './ui/ThemeToggle';
import { navLinks } from '../data/content';

export const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [shown, setShown] = useState(true);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 8);

      const prevY = lastY.current;
      lastY.current = y;

      if (y <= 60) {
        setShown(true);
      } else if (y < prevY - 8) {
        setShown(true);
      } else if (y > prevY + 8) {
        setShown(false);
        setOpen(false);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`navbar-header fixed inset-x-0 top-0 z-50 border-b bg-paper/95 backdrop-blur ${
        solid ? 'border-ink/20 shadow-sm bg-paper' : 'border-transparent'
      } ${shown ? 'navbar-header--shown' : 'navbar-header--hidden'}`}
    >
      <div className="shell flex h-16 items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) =>
            link.href.startsWith('/#') ? (
              <a
                key={link.label}
                href={link.href}
                className="rounded-[3px] px-3 py-1.5 text-[0.82rem] font-medium text-ink/65 transition-colors hover:bg-[var(--ghost-hover)] hover:text-ink"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.href}
                className="rounded-[3px] px-3 py-1.5 text-[0.82rem] font-medium text-ink/65 transition-colors hover:bg-[var(--ghost-hover)] hover:text-ink"
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <ThemeToggle />
          <Link
            to="/login"
            className="text-[0.82rem] font-medium text-ink/65 transition-colors hover:text-ink"
          >
            Log in
          </Link>
          <Button to="/app/pos" variant="primary" className="!px-4 !py-2 !text-[0.8rem]">
            Start free
          </Button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-[3px] border border-ink/25"
          >
            <span className="relative block h-3 w-4">
              <span
                className={`absolute left-0 block h-px w-4 bg-ink transition-all ${
                  open ? 'top-1.5 rotate-45' : 'top-0'
                }`}
              />
              <span
                className={`absolute left-0 top-1.5 block h-px w-4 bg-ink transition-opacity ${
                  open ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`absolute left-0 block h-px w-4 bg-ink transition-all ${
                  open ? 'top-1.5 -rotate-45' : 'top-3'
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <div className={`absolute inset-x-0 top-full overflow-hidden border-ink/20 bg-paper transition-[max-height,opacity] duration-200 lg:hidden ${open ? 'max-h-[26rem] border-t opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="shell flex flex-col py-2">
          {navLinks.map((link) =>
            link.href.startsWith('/#') ? (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-[3px] px-2 py-3 text-[0.9rem] font-medium text-ink/75 transition-colors hover:bg-[var(--ghost-hover)]"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => setOpen(false)}
                className="rounded-[3px] px-2 py-3 text-[0.9rem] font-medium text-ink/75 transition-colors hover:bg-[var(--ghost-hover)]"
              >
                {link.label}
              </Link>
            )
          )}
          <div className="mt-4 flex flex-col gap-2">
            <Button to="/login" variant="ghost" onClick={() => setOpen(false)}>
              Log in
            </Button>
            <Button to="/app/pos" variant="primary" onClick={() => setOpen(false)}>
              Start free
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};
