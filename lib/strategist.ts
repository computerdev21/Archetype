/* eslint-disable @typescript-eslint/no-explicit-any */
import OpenAI from 'openai';

export type Answers = {
  painTolerance: string;
  regretStyle: string;
  trustLevel: string;
  investorMode: string;
  goal: string;
};

export type Strategy = {
  archetypeName: string;
  oneLiner: string;
  personalityBreakdown: string[];
  strategyAllocation: { bucket: string; percent: number; reason: string }[];
  riskWarning: string;
  nextMoves: string[];
  buyList?: { symbol: string; name: string; rationale: string; amountUsd: number }[];
  advisorNote?: string;
};

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function buildPrompt(answers: Answers, walletContext: any) {
  return `You are Archetype, an AI strategist. Produce a JSON-only response (no surrounding text) with the following keys: archetypeName, oneLiner, personalityBreakdown (array of 3 short bullets), strategyAllocation (array of 3 objects with bucket, percent, reason), riskWarning (short), nextMoves (array of 3 short steps), buyList (array of 3 objects with symbol, name, amountUsd, rationale), advisorNote (optional).

Context:
Wallet: ${JSON.stringify(walletContext)}
User answers: ${JSON.stringify(answers)}

Tone: intelligent, slightly playful, insightful, concise. No guarantees. Use memorable archetype names like "The Disciplined Opportunist" or "The Tactical Degen".

Be strict JSON. Percentages in strategyAllocation must add up to ~100. Keep values short and demo-ready.`;
}

function demoBuyList(walletContext: any): NonNullable<Strategy['buyList']> {
  const demoBalance =
    typeof walletContext?.demo?.assets?.reduce === 'function'
      ? walletContext.demo.assets.reduce((sum: number, a: any) => sum + (Number(a?.usd) || 0), 0)
      : undefined;
  const budget = Number.isFinite(demoBalance) && demoBalance! > 0 ? demoBalance! : 500;

  // Fun, concrete, and familiar demo set. (These are examples, not financial advice.)
  const rounded = (n: number) => Math.round(n);
  return [
    {
      symbol: 'USDC',
      name: 'USD Coin (cash buffer)',
      amountUsd: rounded(budget * 0.35),
      rationale: 'Keeps dry powder for dips and covers fees; boring on purpose.',
    },
    {
      symbol: 'ETH',
      name: 'Ethereum (core beta)',
      amountUsd: rounded(budget * 0.45),
      rationale: 'Liquid, widely-held, and tends to capture “crypto growth” without chasing memes.',
    },
    {
      symbol: 'BTC',
      name: 'Bitcoin (store-of-value sleeve)',
      amountUsd: Math.max(25, rounded(budget * 0.20)),
      rationale: 'Lower complexity exposure; pairs well with ETH for a simple core portfolio.',
    },
  ];
}

function normalizeStrategy(s: Strategy, walletContext: any): Strategy {
  // Ensure buyList always exists so the UI can always show “what to buy”.
  if (!Array.isArray(s.buyList) || s.buyList.length === 0) {
    s.buyList = demoBuyList(walletContext);
  }

  // Guardrails: ensure amounts are numbers.
  s.buyList = s.buyList
    .map((i) => ({
      symbol: String((i as any).symbol ?? ''),
      name: String((i as any).name ?? ''),
      rationale: String((i as any).rationale ?? ''),
      amountUsd: Number((i as any).amountUsd ?? 0),
    }))
    .filter((i) => i.symbol && i.name && Number.isFinite(i.amountUsd) && i.amountUsd > 0);

  if (s.buyList.length === 0) s.buyList = demoBuyList(walletContext);
  return s;
}

export async function generateStrategy(answers: Answers, walletContext: any): Promise<Strategy> {
  try {
    const prompt = buildPrompt(answers, walletContext);

    const res = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: 'You are Archetype, an AI strategist for crypto.' }, { role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 700,
    } as any);

    const text = (res?.choices?.[0]?.message?.content ?? '').trim();

    try {
      const parsed = JSON.parse(text);
      return normalizeStrategy(parsed as Strategy, walletContext);
    } catch (err) {
      console.warn('LLM JSON parse failed, falling back to simple parse', err);
      // Attempt to extract a JSON block
      const jsonMatch = text.match(/\{[\s\S]*\}/m);
      if (jsonMatch) {
        try {
          return normalizeStrategy(JSON.parse(jsonMatch[0]) as Strategy, walletContext);
        } catch (e) {
          console.warn('fallback parse failed', e);
        }
      }
    }
  } catch (err: any) {
    const code = err?.code ?? err?.error?.code;
    const status = err?.status;
    // Common for hackathon demos: quota/rate limits. Don't spam logs.
    if (code === 'insufficient_quota' || status === 429) {
      console.warn('OpenAI quota/rate limited; using fallback strategy.');
    } else {
      console.error('OpenAI error', err);
    }
  }

  // Hardcoded fallback
  return {
    archetypeName: 'Cautious Builder',
    oneLiner: 'Steady growth with measured opportunities.',
    personalityBreakdown: ['Values preservation', 'Open to vetted DeFi', 'Seeks clarity'],
    strategyAllocation: [
      { bucket: 'Stable Yield', percent: 60, reason: 'Keep capital safe while finding yield.' },
      { bucket: 'Blue-chip Crypto', percent: 30, reason: 'Exposure to major networks.' },
      { bucket: 'Opportunistic', percent: 10, reason: 'Small bets on high upside.' },
    ],
    riskWarning: 'Crypto is volatile; consider this a plan, not a guarantee.',
    nextMoves: ['Automate a monthly deposit', 'Allocate to stable yield', 'Monitor top positions monthly'],
    buyList: demoBuyList(walletContext),
    advisorNote: "This is a demo strategy. Verify allocations with your custodian.",
  };
}
