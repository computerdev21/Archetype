import React from 'react';
import Button from './ui/Button';
import Container from './ui/Container';
import Surface from './ui/Surface';

export default function Hero({ onStart }: { onStart?: () => void }) {
  return (
    <section className="pt-4 sm:pt-8">
      <Container>
        <Surface className="overflow-hidden">
          <div className="relative">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_20%_0%,rgba(194,65,12,0.14),transparent_55%),radial-gradient(ellipse_60%_40%_at_90%_20%,rgba(16,185,129,0.10),transparent_55%)]" />
            <div className="pointer-events-none absolute -right-24 -top-10 h-96 w-96 rounded-full bg-accent/16 blur-3xl motion-safe:animate-[float_8s_ease-in-out_infinite]" />
            <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-emerald-900/8 blur-3xl motion-safe:animate-[float_10s_ease-in-out_infinite]" />

            <div className="relative grid grid-cols-1 gap-12 p-8 sm:p-12 lg:grid-cols-12 lg:gap-10 lg:items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-white/70 px-3 py-1 text-xs font-semibold text-ink/90 shadow-sm backdrop-blur-sm">
                    <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden>
                      <span className="absolute inset-0 rounded-full bg-emerald-600/40 blur-[6px]" />
                    </span>
                    Wallet-aware strategist
                  </span>
                </div>

                <h1 className="font-display mt-6 text-[clamp(2.5rem,6vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink">
                  A strategy that matches how you actually decide.
                </h1>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                  Archetype blends your wallet snapshot with a short behavioral profile—then turns it into a plan you can execute: allocations, concrete buys, and next moves.
                </p>

                <div className="mt-10 inline-flex flex-wrap items-center gap-3 rounded-3xl border border-ink/12 bg-white/75 p-2 shadow-sm backdrop-blur-sm">
                  <Button onClick={onStart} variant="primary" className="px-7">
                    Start the profile
                  </Button>
                  <Button
                    variant="secondary"
                    className="px-7"
                    onClick={() =>
                      document.getElementById('wallet')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                  >
                    Wallet snapshot
                  </Button>
                </div>

                <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-ink/10 pt-10">
                  {[
                    { k: 'Context', v: 'Live or demo' },
                    { k: 'Profile', v: '4 prompts' },
                    { k: 'Output', v: 'Plan + moves' },
                  ].map((row) => (
                    <div key={row.k}>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{row.k}</dt>
                      <dd className="mt-1 text-sm font-semibold text-ink">{row.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-3xl border border-ink/12 bg-gradient-to-br from-white/95 via-white/70 to-white/35 p-8 shadow-card backdrop-blur-sm">
                  <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/12 blur-3xl" />
                  <div className="pointer-events-none absolute -left-16 -bottom-24 h-64 w-64 rounded-full bg-emerald-600/10 blur-3xl" />

                  <p className="font-display relative text-xl font-semibold leading-snug text-ink">
                    “Clear next moves beat clever jargon.”
                  </p>
                  <ul className="mt-8 space-y-3">
                    {['Grounded in wallet data', 'No one-size portfolio', 'Plain-language tradeoffs'].map((t) => (
                      <li
                        key={t}
                        className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-white/65 px-4 py-3 text-sm font-semibold text-ink/90 shadow-sm"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                        {t}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 grid grid-cols-3 gap-3">
                    {[{ k: 'Buy list', v: '3 picks' }, { k: 'Alloc.', v: '100%' }, { k: 'Chat', v: 'Constrained' }].map(
                      (x) => (
                        <div key={x.k} className="rounded-2xl border border-ink/10 bg-paper/40 px-3 py-3">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">{x.k}</div>
                          <div className="mt-1 text-sm font-semibold text-ink">{x.v}</div>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Surface>
      </Container>
    </section>
  );
}
