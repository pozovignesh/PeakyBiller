import './FooterWordmark.scss';
import React from 'react';

export const FooterWordmark: React.FC = () => {
  return (
    <svg
      className="footer-wordmark"
      viewBox="0 0 1200 150"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="wm-sweep-wide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="35%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#fff" stopOpacity="1" />
          <stop offset="65%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="wm-sweep-glint" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="50%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>

        <mask id="wm-mask-wide" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="150">
          <rect x="-980" y="0" width="980" height="150" fill="url(#wm-sweep-wide)">
            <animate attributeName="x" values="-980;1200" dur="5.2s" repeatCount="indefinite" />
          </rect>
        </mask>

        <mask id="wm-mask-glint" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="150">
          <rect x="-360" y="0" width="360" height="150" fill="url(#wm-sweep-glint)">
            <animate
              attributeName="x"
              values="-360;1200"
              dur="5.2s"
              begin="-1.4s"
              repeatCount="indefinite"
            />
          </rect>
        </mask>
      </defs>

      <text className="wm-base" x="0" y="140" textLength="1200" lengthAdjust="spacingAndGlyphs">
        PEAKYBILLER
      </text>

      <g className="wm-shine-layer" mask="url(#wm-mask-wide)">
        <text className="wm-shine" x="0" y="140" textLength="1200" lengthAdjust="spacingAndGlyphs">
          PEAKYBILLER
        </text>
      </g>

      <g className="wm-glint-layer" mask="url(#wm-mask-glint)">
        <text className="wm-glint" x="0" y="140" textLength="1200" lengthAdjust="spacingAndGlyphs">
          PEAKYBILLER
        </text>
      </g>
    </svg>
  );
};
