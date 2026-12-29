import React from 'react';

interface LogoItem {
  name: string;
  style: string;
}

export default function LogoCloudSection() {
  const logos: LogoItem[] = [
    { name: 'LUMINA', style: 'tracking-[0.3em] font-light' },
    { name: 'VANGUARD', style: 'tracking-[0.25em] font-semibold' },
    { name: 'FRONTIER', style: 'tracking-[0.35em] font-bold' },
    { name: 'NORTHSTAR', style: 'tracking-[0.2em] font-mono' },
    { name: 'AURA', style: 'tracking-[0.4em] font-extralight' },
    { name: 'SYMPHONY', style: 'tracking-[0.3em] font-medium' },
  ];

  return (
    <section className="py-12 px-6 border-y border-[var(--color-border-subtle)] max-w-[1700px] mx-auto my-12">
      <p className="text-center text-xs uppercase tracking-[0.2em] text-[var(--color-text-secondary)] mb-8 font-medium">
        Trusted by engineering and product teams worldwide
      </p>
      <div className="flex flex-wrap items-center justify-center gap-10 sm:gap-16 lg:gap-24 opacity-65 hover:opacity-100 transition-opacity duration-300">
        {logos.map((logo, idx) => (
          <span
            key={idx}
            className={`text-sm sm:text-base text-[var(--color-text-primary)] select-none ${logo.style}`}
          >
            {logo.name}
          </span>
        ))}
      </div>
    </section>
  );
}
