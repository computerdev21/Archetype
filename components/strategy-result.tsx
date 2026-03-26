import React from 'react';

export type StrategyPayload = {
  archetypeName?: string;
  oneLiner?: string;
  personalityBreakdown?: string[];
  strategyAllocation?: { bucket: string; percent: number | string; reason: string }[];
  buyList?: { symbol: string; name: string; rationale: string; amountUsd: number }[];
  nextMoves?: string[];
  riskWarning?: string;
};

export default function StrategyResult({ strategy }: { strategy: StrategyPayload }) {
  return (
    <div className="rounded-4xl border border-ink/10 bg-[var(--surface)] p-8 shadow-card backdrop-blur-xl sm:p-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Your archetype</div>
          <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {strategy.archetypeName}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">{strategy.oneLiner}</p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">Personality</h4>
          <ul className="mt-4 space-y-3">
            {strategy.personalityBreakdown?.map((b: string, i: number) => (
              <li key={i} className="flex gap-3 text-ink/90">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                <span className="leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">Allocation</h4>
          <div className="mt-4 space-y-3">
            {strategy.strategyAllocation?.map((s, i: number) => (
              <div key={i} className="rounded-2xl border border-ink/10 bg-paper/50 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="font-semibold text-ink">{s.bucket}</div>
                  <div className="rounded-full bg-accent-dim px-2.5 py-0.5 text-sm font-semibold text-accent">
                    {s.percent}%
                  </div>
                </div>
                <div className="mt-2 text-sm leading-relaxed text-muted">{s.reason}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">Next moves</h4>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-ink/90 marker:text-accent">
          {strategy.nextMoves?.map((m: string, i: number) => (
            <li key={i} className="pl-1 leading-relaxed">
              {m}
            </li>
          ))}
        </ol>
      </div>

      {strategy.buyList?.length ? (
        <div className="mt-10">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">What to buy</h4>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {strategy.buyList.map((b, i) => (
              <div key={`${b.symbol}-${i}`} className="rounded-2xl border border-ink/10 bg-paper/50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-ink">{b.symbol}</div>
                    <div className="mt-1 text-xs text-muted">{b.name}</div>
                  </div>
                  <div className="rounded-full bg-accent-dim px-2.5 py-0.5 text-sm font-semibold text-accent tabular-nums">
                    ${Number(b.amountUsd || 0).toLocaleString()}
                  </div>
                </div>
                <div className="mt-3 text-sm leading-relaxed text-muted">{b.rationale}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 text-xs text-muted">
            Example plan items — not financial advice.
          </div>
        </div>
      ) : null}

      {strategy.riskWarning && (
        <div className="mt-8 rounded-2xl border border-ink/10 bg-white/50 p-4 text-sm leading-relaxed text-muted">
          {strategy.riskWarning}
        </div>
      )}
    </div>
  );
}
