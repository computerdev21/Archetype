'use client';

import React, { useMemo, useState } from 'react';
import Button from './ui/Button';
import type { WalletContext } from '../lib/bitgo';

type StrategyLike = {
  archetypeName?: string;
  oneLiner?: string;
  strategyAllocation?: { bucket: string; percent: number | string; reason: string }[];
  buyList?: { symbol: string; name: string; rationale: string; amountUsd: number }[];
  nextMoves?: string[];
  riskWarning?: string;
  advisorNote?: string;
};

type ChatMessage = { role: 'user' | 'assistant'; content: string };

export default function StrategistChat({ wallet, strategy }: { wallet: WalletContext | null; strategy: StrategyLike }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        "Ask me anything about *this* plan and *this* wallet. Try: 'What should I buy first?' or 'How do I rebalance if ETH rallies?'",
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const lastAssistant = useMemo(() => {
    const m = [...messages].reverse().find((x) => x.role === 'assistant');
    return m?.content;
  }, [messages]);

  async function send() {
    const text = input.trim();
    if (!text || sending) return;

    const next: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/strategist-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletContext: wallet, strategy, messages: next }),
      });
      const json = await res.json();
      if (json?.ok && json?.reply) {
        setMessages((m) => [...m, { role: 'assistant', content: String(json.reply) }]);
      } else {
        setMessages((m) => [...m, { role: 'assistant', content: 'I couldn’t generate a reply. Try again.' }]);
      }
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: 'Network error. Try again.' }]);
    } finally {
      setSending(false);
    }
  }

  return (
  <div className="rounded-4xl border border-ink/12 bg-gradient-to-br from-white/85 via-white/70 to-white/55 p-6 shadow-card backdrop-blur-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Strategist chat</div>
          <div className="mt-1 text-sm text-muted">
            Constrained to your wallet + the generated plan.
          </div>
        </div>
        <div className="rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-xs font-semibold text-muted shadow-sm">
          {sending ? 'Thinking…' : 'Ready'}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="h-[320px] overflow-auto rounded-3xl border border-ink/12 bg-gradient-to-b from-white/80 to-white/55 p-4 shadow-sm">
            <div className="space-y-3">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={
                    m.role === 'user'
                      ? 'ml-8 rounded-2xl bg-gradient-to-r from-[#c2410c] via-[#cf4d18] to-[#d85a1f] text-white p-3 shadow-sm'
                      : 'mr-8 rounded-2xl bg-white/75 text-ink p-3 border border-ink/10 shadow-sm'
                  }
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
                    {m.role === 'user' ? 'You' : 'Archetype'}
                  </div>
                  <div className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{m.content}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Ask a constrained follow-up…"
              className="w-full flex-1 rounded-2xl border border-ink/14 bg-white/85 px-4 py-3 text-sm text-ink shadow-sm placeholder:text-muted/70 focus:border-accent/50 focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
            <Button variant="primary" disabled={sending || !input.trim()} onClick={send}>
              Send
            </Button>
          </div>

          <div className="mt-3 text-xs text-muted">
            Tip: If you ask for prices or macro predictions, I’ll redirect back to your plan.
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-ink/12 bg-gradient-to-b from-white/80 to-white/60 p-4 shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Last answer</div>
            <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink/90">
              {lastAssistant ?? '—'}
            </div>
          </div>

          {strategy?.buyList?.length ? (
            <div className="mt-4 rounded-3xl border border-ink/12 bg-white/70 p-4 shadow-sm">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">Buy list</div>
              <div className="mt-3 space-y-2">
                {strategy.buyList.slice(0, 4).map((b, i) => (
                  <div key={`${b.symbol}-${i}`} className="flex items-center justify-between gap-3 rounded-2xl bg-white/80 px-3 py-2 border border-ink/10 shadow-sm">
                    <div>
                      <div className="text-sm font-semibold text-ink">{b.symbol}</div>
                      <div className="text-xs text-muted">{b.name}</div>
                    </div>
                    <div className="text-sm font-semibold tabular-nums text-accent">${Number(b.amountUsd || 0).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
