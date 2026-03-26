import React from 'react';

export default function Surface({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={
        'rounded-4xl border border-ink/8 bg-[var(--surface)] backdrop-blur-xl shadow-card ' + className
      }
    >
      {children}
    </div>
  );
}
