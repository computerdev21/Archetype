/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export const runtime = 'nodejs';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

type Strategy = {
  archetypeName?: string;
  oneLiner?: string;
  personalityBreakdown?: string[];
  strategyAllocation?: { bucket: string; percent: number | string; reason: string }[];
  buyList?: { symbol: string; name: string; rationale: string; amountUsd: number }[];
  nextMoves?: string[];
  riskWarning?: string;
  advisorNote?: string;
};

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function fallbackReply(userText: string, strategy: Strategy | undefined) {
  const buys = strategy?.buyList?.map((b) => `${b.symbol}: $${Number(b.amountUsd).toLocaleString()} — ${b.rationale}`) ?? [];
  const allocation =
    strategy?.strategyAllocation
      ?.map((a) => `${a.bucket}: ${a.percent}% — ${a.reason}`)
      .slice(0, 5) ?? [];

  const lines = [
    `I can help with *this wallet + this strategy only*.`,
    strategy?.archetypeName ? `You’re currently: ${strategy.archetypeName} — ${strategy.oneLiner ?? ''}`.trim() : '',
    '',
    `You asked: “${userText}”`,
    '',
    allocation.length ? 'Allocation recap:' : '',
    ...allocation.map((l) => `- ${l}`),
    '',
    buys.length ? 'Concrete next buys (demo):' : '',
    ...buys.map((l) => `- ${l}`),
    '',
    'Ask me things like: “Which of these should I buy first?”, “What risk am I taking?”, or “How do I rebalance if ETH pumps?”',
  ].filter(Boolean);

  return lines.join('\n');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const walletContext = body?.walletContext ?? {};
    const strategy: Strategy | undefined = body?.strategy;
    const messages: ChatMessage[] = Array.isArray(body?.messages) ? body.messages : [];

    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    const userText = lastUser?.content?.trim();
    if (!userText) {
      return NextResponse.json({ ok: false, error: 'Missing user message.' }, { status: 400 });
    }

    // If OpenAI isn't configured, still work great in demo.
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ ok: true, reply: fallbackReply(userText, strategy) });
    }

    const system = `You are Archetype Strategist Chat — a constrained financial copilot.

Hard constraints:
- You may ONLY discuss the user’s provided walletContext and the already-generated strategy object.
- If user asks anything outside that scope (general investing, other assets, taxes, price predictions, macro), politely refuse and steer back.
- Do NOT claim live prices. Do NOT browse. Do NOT mention these constraints explicitly.
- Provide practical, crisp guidance: 3–6 bullets max unless asked.
- Always include a short risk note when suggesting actions.

Context (authoritative):
walletContext=${JSON.stringify(walletContext)}
strategy=${JSON.stringify(strategy ?? {})}
`;

    const trimmedHistory = messages
      .slice(-12)
      .map((m) => ({ role: m.role, content: String(m.content ?? '').slice(0, 2000) }));

    try {
      const res = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        temperature: 0.4,
        max_tokens: 450,
        messages: [{ role: 'system', content: system }, ...trimmedHistory],
      } as any);

      const reply = (res?.choices?.[0]?.message?.content ?? '').trim();
      return NextResponse.json({ ok: true, reply: reply || fallbackReply(userText, strategy) });
    } catch (e: any) {
      const code = e?.code ?? e?.error?.code;
      const status = e?.status;
      if (code === 'insufficient_quota' || status === 429) {
        return NextResponse.json({ ok: true, reply: fallbackReply(userText, strategy) });
      }
      throw e;
    }
  } catch {
    return NextResponse.json({ ok: true, reply: fallbackReply('Can you summarize my next move?', undefined) });
  }
}
