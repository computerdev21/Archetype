import React from 'react';
import { WalletContext } from '../lib/bitgo';

/** BitGo base units → display amount */
function divisorForCoin(coin: string | undefined, source: WalletContext['source']): number {
  if (source === 'seed') return 1e6;
  if (!coin) return 1e6;
  const c = coin.toLowerCase();
  if (['eth', 'teth', 'hteth', 'gteth'].includes(c)) return 1e18;
  return 1e6;
}

export default function WalletContextCard({ wallet }: { wallet: WalletContext }) {
  const raw = Number(wallet.balance ?? 0);
  const balance = raw / divisorForCoin(wallet.coin, wallet.source);
  const label = wallet.label ?? wallet.id;
  const isLive = wallet.source === 'bitgo';

  return (
    <div className="rounded-3xl border border-ink/10 bg-gradient-to-br from-white/95 to-white/60 p-6 text-left shadow-lift backdrop-blur-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl border border-accent/20 bg-accent-dim">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden>
              <circle cx="12" cy="12" r="9" stroke="currentColor" className="text-accent/40" strokeWidth="1.5" />
              <path
                d="M12 7v10M9.5 9.5h5"
                stroke="currentColor"
                className="text-accent"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Wallet</div>
            <div className="mt-0.5 text-lg font-semibold text-ink">{label}</div>
          </div>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isLive ? 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-300' : 'bg-ink/5 text-muted'
          }`}
        >
            {isLive ? 'BitGo' : 'Seeded'}
        </span>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-ink/8 pt-6">
        <div>
          <div className="text-xs font-medium text-muted">Balance (formatted)</div>
          <div className="font-display mt-1 text-3xl font-semibold tabular-nums tracking-tight text-ink">
            {balance.toLocaleString(undefined, { maximumFractionDigits: 6 })}
          </div>
        </div>
        <div className="text-right text-xs text-muted">
          <div>
            Coin: <span className="font-semibold text-ink/80">{wallet.coin}</span>
          </div>
          <div className="mt-1 font-mono text-[11px] opacity-80">
            {wallet.id.length > 14 ? `${wallet.id.slice(0, 12)}…` : wallet.id}
          </div>
        </div>
      </div>

      {wallet.demo?.assets?.length ? (
        <div className="mt-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Holdings</div>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {wallet.demo.assets.map((a) => (
              <div key={a.symbol} className="rounded-2xl border border-ink/10 bg-white/70 p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-ink">{a.symbol}</div>
                  <div className="text-xs font-semibold text-accent">${a.usd.toLocaleString()}</div>
                </div>
                <div className="mt-1 text-xs text-muted">{a.name}</div>
                <div className="mt-3 text-sm font-semibold tabular-nums text-ink/80">{a.amount}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {wallet.demo?.recentActivity?.length ? (
        <div className="mt-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Recent activity</div>
          <div className="mt-3 space-y-2">
            {wallet.demo.recentActivity.map((e, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-ink/10 bg-ink/2 px-4 py-3 flex items-center justify-between"
              >
                <div>
                  <div className="text-sm font-semibold text-ink">{e.title}</div>
                  <div className="mt-1 text-xs text-muted">{e.subtitle} • {e.when}</div>
                </div>
                <div className={`text-sm font-semibold tabular-nums ${e.direction === 'in' ? 'text-emerald-700' : 'text-ink/70'}`}>
                  {e.direction === 'in' ? '+' : '-'}${e.amountUsd.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
