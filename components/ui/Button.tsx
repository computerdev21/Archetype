import React from 'react';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
};

export default function Button({ children, className = '', variant = 'primary', ...props }: Props) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-tight transition-all duration-250 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] disabled:pointer-events-none disabled:opacity-45';
  const variants: Record<string, string> = {
    primary:
      'bg-gradient-to-r from-[#c2410c] via-[#cf4d18] to-[#d85a1f] text-white shadow-lift ring-1 ring-white/40 hover:-translate-y-[1px] hover:shadow-[0_16px_40px_rgba(194,65,12,0.28)]',
    secondary:
      'bg-white text-ink border border-ink/18 shadow-sm backdrop-blur-sm hover:-translate-y-[1px] hover:border-ink/30',
    ghost: 'bg-transparent text-ink/80 hover:bg-ink/[0.04]',
  };

  return (
    <button {...props} className={`${base} ${variants[variant]} ${className}`.trim()}>
      {children}
    </button>
  );
}
