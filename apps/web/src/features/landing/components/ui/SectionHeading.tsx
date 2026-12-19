import './SectionHeading.scss';
import React from 'react';

interface SectionHeadingProps {
  index?: string;
  eyebrow?: string;
  title: string;
  body?: string;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  body,
  className = '',
}) => {
  return (
    <div className={`grid gap-3 ${className}`}>
      <div className="section-heading-body">
        {eyebrow ? <p className="label !text-ink/45">{eyebrow}</p> : null}
        <h2 className="mt-2 max-w-2xl text-[1.9rem] leading-[1.08] text-ink sm:text-[2.4rem] lg:text-[2.85rem]">
          {title}
        </h2>
        {body ? (
          <p className="mt-3.5 max-w-xl text-[1.05rem] leading-relaxed text-ink/60">{body}</p>
        ) : null}
      </div>
    </div>
  );
};
