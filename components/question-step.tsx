import React from 'react';

export type Question = {
  key: string;
  title: string;
  options: string[];
};

export default function QuestionStep({
  q,
  value,
  onSelect,
}: {
  q: Question;
  value?: string;
  onSelect: (key: string, value: string) => void;
}) {
  return (
    <div>
      <h3 className="font-display text-xl font-medium tracking-tight text-ink">{q.title}</h3>
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-1">
        {q.options.map((opt) => {
          const selected = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onSelect(q.key, opt)}
              className={`rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition-all duration-250 ${
                selected
                  ? 'border-accent bg-accent-dim text-ink shadow-sm ring-1 ring-accent/25'
                  : 'border-ink/10 bg-white/50 text-ink/90 hover:border-ink/18 hover:bg-white/80'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
