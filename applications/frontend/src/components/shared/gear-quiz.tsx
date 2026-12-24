"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/helpers/cn";

const QUESTIONS = [
  {
    q: "What kind of adventure are you planning?",
    options: [
      { label: "Weekend camping", value: "camp" },
      { label: "Day hikes & treks", value: "hike" },
      { label: "Multi-day backpacking", value: "pack" },
      { label: "Snow & cold weather", value: "cold" },
    ],
  },
  {
    q: "What matters most to you?",
    options: [
      { label: "Comfort", value: "comfort" },
      { label: "Low weight", value: "light" },
      { label: "Durability", value: "tough" },
      { label: "Value for money", value: "value" },
    ],
  },
];

const RESULTS: Record<string, { name: string; href: string; text: string }> = {
  camp: {
    name: "Camping Essentials",
    href: "/collections/camping-essentials",
    text: "Everything you need for a comfortable campsite.",
  },
  hike: {
    name: "Hiking & Trekking",
    href: "/collections/hiking-trekking",
    text: "Footwear, poles and packs built for the trail.",
  },
  pack: {
    name: "Ultralight Setup",
    href: "/collections/ultralight-setup",
    text: "Go farther with a lighter pack.",
  },
  cold: {
    name: "Cold Weather Ready",
    href: "/collections/cold-weather",
    text: "Warm layers and sleep systems for freezing nights.",
  },
  light: {
    name: "Ultralight Setup",
    href: "/collections/ultralight-setup",
    text: "Our lightest picks across every category.",
  },
  value: {
    name: "Weekend Getaway",
    href: "/collections/weekend-getaway",
    text: "Reliable, affordable gear for short escapes.",
  },
};

/** Kuis singkat 2 pertanyaan → rekomendasi koleksi. */
export function GearQuiz({
  trigger,
}: {
  trigger: (open: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const step = answers.length;
  const done = step >= QUESTIONS.length;
  const result = done
    ? answers[1] === "light" || answers[1] === "value"
      ? RESULTS[answers[1]]
      : RESULTS[answers[0]]
    : null;

  const close = () => {
    setOpen(false);
    setAnswers([]);
  };

  return (
    <>
      {trigger(() => setOpen(true))}
      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Gear quiz"
        >
          <div className="absolute inset-0 bg-black/50" onClick={close} />
          <div className="relative w-full max-w-md animate-fade-up rounded-2xl bg-card p-6 shadow-lift">
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="absolute right-4 top-4 text-muted hover:text-ink"
            >
              <X size={18} />
            </button>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
              {done
                ? "Your match"
                : `Question ${step + 1} of ${QUESTIONS.length}`}
            </p>
            {!done ? (
              <>
                <h2 className="mt-2 text-xl font-semibold">
                  {QUESTIONS[step].q}
                </h2>
                <div className="mt-5 grid gap-2.5">
                  {QUESTIONS[step].options.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => setAnswers([...answers, o.value])}
                      className="flex items-center justify-between rounded-xl border border-line px-4 py-3 text-left text-sm font-medium transition hover:border-brand-500 hover:bg-surface"
                    >
                      {o.label} <ArrowRight size={16} className="text-muted" />
                    </button>
                  ))}
                </div>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setAnswers(answers.slice(0, -1))}
                    className="mt-4 flex items-center gap-1.5 text-sm text-muted hover:text-ink"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                )}
              </>
            ) : (
              result && (
                <>
                  <h2 className="mt-2 text-2xl font-semibold">{result.name}</h2>
                  <p className="mt-2 text-sm text-muted">{result.text}</p>
                  <div className="mt-6 flex gap-3">
                    <Link
                      href={result.href}
                      onClick={close}
                      className={cn(
                        "inline-flex h-10 items-center gap-2 rounded-lg bg-brand-800 px-4 text-sm font-medium text-white hover:bg-brand-900",
                      )}
                    >
                      View collection <ArrowRight size={16} />
                    </Link>
                    <Button variant="outline" onClick={() => setAnswers([])}>
                      Start over
                    </Button>
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}
    </>
  );
}
