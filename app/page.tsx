"use client";

import React, { useEffect, useState } from "react";
import Hero from "../components/hero";
import WalletContextCard from "../components/wallet-context-card";
import QuestionStep, { Question } from "../components/question-step";
import StrategyResult, { type StrategyPayload } from "../components/strategy-result";
import StrategistChat from "../components/strategist-chat";
import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import Surface from "../components/ui/Surface";
import type { WalletContext } from "../lib/bitgo";

const QUESTIONS: Question[] = [
  {
    key: "painTolerance",
    title: "When markets move, what rattles you more?",
    options: ["Losing principal", "Small dips that recover", "Volatility is fine if upside is real"],
  },
  {
    key: "regretStyle",
    title: "Which regret would sting more in six months?",
    options: ["Missing upside I understood", "Taking a loss I could have avoided"],
  },
  {
    key: "trustLevel",
    title: "How far are you willing to go on the risk spectrum?",
    options: ["Blue-chip and boring", "Some structured DeFi", "I'll experiment with eyes open"],
  },
  {
    key: "investorMode",
    title: "Which mode fits you most days?",
    options: ["Steady and defensive", "Conviction-led builder", "High energy, still employed"],
  },
];

/** 0 = not in wizard, 1–4 = question index, 5 = goal + generate */
type WizardStep = 0 | 1 | 2 | 3 | 4 | 5;

export default function HomePage() {
  const [wallet, setWallet] = useState<WalletContext | null>(null);
  const [loadingWallet, setLoadingWallet] = useState(false);
  const [wizardStep, setWizardStep] = useState<WizardStep>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [goal, setGoal] = useState("I have 500 USDC and want growth without doing anything stupid.");
  const [generating, setGenerating] = useState(false);
  const [strategy, setStrategy] = useState<StrategyPayload | null>(null);

  useEffect(() => {
    async function load() {
      setLoadingWallet(true);
      try {
        const res = await fetch("/api/bitgo-wallet");
        const text = await res.text();
        const json = text.startsWith("{") ? JSON.parse(text) : { ok: false, error: text };
        if (json.ok) setWallet(json.wallet);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingWallet(false);
      }
    }
    load();
  }, []);

  function handleSelect(key: string, value: string) {
    setAnswers((s) => ({ ...s, [key]: value }));
  }

  const currentQIndex = wizardStep >= 1 && wizardStep <= 4 ? wizardStep - 1 : -1;
  const currentQuestion = currentQIndex >= 0 ? QUESTIONS[currentQIndex] : null;
  const answeredCurrent = currentQuestion ? Boolean(answers[currentQuestion.key]) : false;
  const totalWizardSteps = 5;
  const progress = wizardStep > 0 ? wizardStep / totalWizardSteps : 0;

  async function handleGenerate() {
    setGenerating(true);
    setStrategy(null);
    try {
      const res = await fetch("/api/strategist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, walletContext: wallet, answers }),
      });
      const json = await res.json();
      if (json.ok) setStrategy(json.strategy);
      else console.error(json.error);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  }

  function startWizard() {
    setWizardStep(1);
    setStrategy(null);
    requestAnimationFrame(() => {
      document.getElementById("profile")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-50 border-b border-ink/8 bg-[var(--background)]/80 backdrop-blur-xl">
        <Container>
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-accent text-sm font-bold text-white shadow-lift">
                A
              </div>
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-semibold tracking-tight text-ink">Archetype</div>
                <div className="truncate text-xs text-muted">Invest like yourself.</div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden max-w-[140px] truncate rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[11px] font-semibold text-muted sm:inline-block">
                {loadingWallet ? "…" : wallet?.source === "bitgo" ? "BitGo live" : "64sdHnajNffXPeAjGLKGAYRiRwFk9TrenGUywmSKXsjv"}
              </div>
              <Button variant="primary" className="py-2.5 text-xs sm:text-sm" onClick={startWizard}>
                {wizardStep > 0 ? "Profile" : "Begin"}
              </Button>
            </div>
          </div>
        </Container>
      </header>

      <Hero onStart={startWizard} />

      <Container>
        <div id="wallet" className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-8 lg:col-span-7">
            <Surface>
              <div className="p-8 sm:p-10">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted">Context</div>
                    <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                      Wallet snapshot
                    </h2>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                      We pull from BitGo when configured. Otherwise we use a seeded wallet so the experience still works end-to-end.
                    </p>
                  </div>
                  <div
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      loadingWallet
                        ? "bg-ink/5 text-muted"
                        : wallet?.source === "bitgo"
                          ? "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300"
                          : "bg-ink/5 text-muted"
                    }`}
                  >
                    {loadingWallet ? "Syncing…" : wallet?.source === "bitgo" ? "Connected" : "Seeded"}
                  </div>
                </div>

                <div className="mt-8">
                  {wallet ? (
                    <WalletContextCard wallet={wallet} />
                  ) : (
                    <div className="rounded-3xl border border-dashed border-ink/15 bg-white/40 p-8 text-sm text-muted">
                      Wallet unavailable — showing a seeded demo balance.
                    </div>
                  )}
                </div>
              </div>
            </Surface>

            <div id="profile">
              {wizardStep > 0 && (
                <Surface>
                  <div className="p-8 sm:p-10">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-muted">Profile</div>
                        <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                          Behavioral check-in
                        </h2>
                        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                          One prompt at a time—quick to finish, hard to fake.
                        </p>
                      </div>
                      <div className="flex w-full flex-col gap-2 sm:max-w-xs">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
                          <div
                            className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
                            style={{ width: `${Math.min(100, progress * 100)}%` }}
                          />
                        </div>
                        <div className="text-right text-xs font-medium text-muted">
                          Step {Math.min(wizardStep, 5)} of {totalWizardSteps}
                        </div>
                      </div>
                    </div>

                    <div className="mt-10">
                      {wizardStep >= 1 && wizardStep <= 4 && currentQuestion && (
                        <QuestionStep q={currentQuestion} value={answers[currentQuestion.key]} onSelect={handleSelect} />
                      )}

                      {wizardStep === 5 && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-250">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <h3 className="font-display text-xl font-semibold tracking-tight text-ink">Your goal</h3>
                              <p className="mt-2 text-sm leading-relaxed text-muted">
                                One sentence is enough. Add a time horizon and one “don’t do this” rule for sharper recommendations.
                              </p>
                            </div>
                            <div className="rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-[11px] font-semibold text-muted shadow-sm">
                              Final step
                            </div>
                          </div>

                          <div className="mt-5 flex flex-wrap gap-2">
                            {["Horizon: 6–12 months", "Guardrail: avoid leverage", "Style: simple + automated"].map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setGoal((g) => (g.includes(t) ? g : `${g}${g.trim().endsWith('.') ? '' : '.'} ${t}.`))}
                                className="rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-xs font-semibold text-ink/80 shadow-sm transition-all duration-250 hover:-translate-y-[1px] hover:border-ink/15 hover:bg-white"
                              >
                                {t}
                              </button>
                            ))}
                          </div>

                          <label htmlFor="goal" className="sr-only">
                            Goal
                          </label>
                          <div className="mt-4 rounded-3xl border border-ink/12 bg-gradient-to-b from-white/80 to-white/55 p-1 shadow-lift">
                            <textarea
                              id="goal"
                              value={goal}
                              onChange={(e) => setGoal(e.target.value)}
                              rows={5}
                              className="w-full resize-y rounded-[22px] border border-transparent bg-transparent p-4 text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/20"
                              placeholder="e.g. Grow steadily over 6–12 months, keep at least $150 liquid, avoid leverage…"
                            />
                          </div>
                          <div className="mt-2 flex items-center justify-between text-xs text-muted">
                            <span>Tip: mention a time horizon + your main fear (drawdown, complexity, opportunity cost).</span>
                            <span className="font-mono opacity-80">{goal.trim().length}/240</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-ink/8 pt-8">
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setWizardStep((s) => (s <= 1 ? 0 : ((s - 1) as WizardStep)));
                          if (wizardStep <= 1) setStrategy(null);
                        }}
                      >
                        {wizardStep <= 1 ? "Close" : "Back"}
                      </Button>

                      {wizardStep >= 1 && wizardStep < 5 && (
                        <Button
                          variant="primary"
                          disabled={!answeredCurrent}
                          onClick={() => setWizardStep((s) => Math.min(5, s + 1) as WizardStep)}
                        >
                          Continue
                        </Button>
                      )}

                      {wizardStep === 5 && (
                        <div className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
                          <Button
                            variant="primary"
                            className="relative overflow-hidden"
                            disabled={generating || !goal.trim()}
                            onClick={handleGenerate}
                          >
                            <span className="relative z-10">{generating ? "Building…" : "Build my strategy"}</span>
                            {!generating && (
                              <span
                                aria-hidden
                                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent motion-safe:animate-[shimmer_2.4s_infinite]"
                              />
                            )}
                          </Button>
                          <div className="text-xs text-muted">
                            Generates allocation, buy list, and next moves.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Surface>
              )}
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <Surface>
              <div className="p-6 sm:p-8">
                <h3 className="font-display text-lg font-semibold text-ink">What you get</h3>
                <ul className="mt-4 space-y-4 text-sm leading-relaxed text-muted">
                  <li className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    A named archetype and one-line thesis you can actually remember.
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    Bucket-style allocation with reasons, not tickers chosen at random.
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    Next moves written for execution—not slide deck filler.
                  </li>
                </ul>
              </div>
            </Surface>

            <Surface>
              <div className="p-6 sm:p-8">
                <h3 className="font-display text-lg font-semibold text-ink">Setup</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Set <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs">BITGO_ACCESS_TOKEN</code>{" "}
                  (or <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs">BITGO_API_KEY</code>) in{" "}
                  <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs">.env.local</code>. Optional:{" "}
                  <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs">BITGO_WALLET_ID</code> — otherwise
                  we use the first wallet for your coin.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Add <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs">OPENAI_API_KEY</code> for live
                  generation; otherwise you still get a structured fallback.
                </p>
              </div>
            </Surface>
          </aside>
        </div>

        <div className="mt-12 space-y-8">
          {generating && (
            <Surface>
              <div className="p-10 sm:p-12">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted">Strategist</div>
                <h3 className="font-display mt-2 text-2xl font-semibold text-ink sm:text-3xl">Building your plan</h3>
                <p className="mt-3 max-w-2xl text-sm text-muted">
                  Combining wallet context with your answers—this is where specificity shows up.
                </p>
                <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {["Risk mapping", "Bucket fit", "Action list"].map((x) => (
                    <div key={x} className="rounded-2xl border border-ink/10 bg-paper/40 p-5">
                      <div className="h-2 w-2 rounded-full bg-accent" />
                      <div className="mt-4 text-sm font-semibold text-ink">{x}</div>
                      <div className="mt-1 text-xs text-muted">In progress…</div>
                    </div>
                  ))}
                </div>
              </div>
            </Surface>
          )}
          {strategy && (
            <div className="space-y-6">
              <StrategyResult strategy={strategy} />
              <StrategistChat wallet={wallet} strategy={strategy} />
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
