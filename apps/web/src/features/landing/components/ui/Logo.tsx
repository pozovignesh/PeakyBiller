import './Logo.scss';
import React from 'react';
import { Link } from 'react-router-dom';
import logoPng from '../../assets/peakybiller-logo.png';

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = '' }) => {
  return (
    <Link
      to="/"
      aria-label="PeakyBiller home"
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      <img
        src={logoPng}
        alt=""
        aria-hidden="true"
        className="h-9 w-9 shrink-0 object-contain"
      />
      <span className="font-display text-[1.04rem] font-semibold leading-none tracking-[-0.03em] text-ink">
        Peaky<span className="text-rust">Biller</span>
      </span>
    </Link>
  );
};
