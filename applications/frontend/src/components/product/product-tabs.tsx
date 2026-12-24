"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, CloudRain, Package, Tent, Wind, Wrench } from "lucide-react";
import { Stars } from "@/components/ui/misc";
import { formatDate } from "@/helpers/format";
import { cn } from "@/helpers/cn";
import type { ProductDetail, Question, Review } from "@/types/catalog";

const HIGHLIGHT_ICONS = [Wrench, Wind, Tent, CloudRain];

export function ProductTabs({
  product,
  reviews,
  questions,
}: {
  product: ProductDetail;
  reviews: Review[];
  questions: Question[];
}) {
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "features", label: "Features" },
    { id: "specs", label: "Specifications" },
    { id: "included", label: "What's Included" },
    { id: "reviews", label: `Reviews (${product.reviewCount})` },
    { id: "questions", label: "Questions" },
  ];
  const [tab, setTab] = useState("overview");
  const highlights =
    product.featureHighlights ??
    product.features
      .slice(0, 4)
      .map((f) => ({ title: f, text: product.subcategory }));
  const overview = product.overview ?? [product.description];

  const specRows = [
    ["Brand", product.brand],
    ["Category", product.subcategory],
    ["Weight", product.specs.weight],
    ["Capacity", product.specs.capacity],
    ["Season", product.specs.season],
    ["Waterproof rating", product.specs.waterproof],
    ["Colors", product.colors.join(", ")],
    ["Sizes", product.sizes.join(", ")],
  ].filter(([, v]) => v);

  return (
    <section className="mt-10">
      <div
        role="tablist"
        aria-label="Product information"
        className="scrollbar-none flex gap-1 overflow-x-auto border-b border-line"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            id={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-4 py-3 text-sm transition",
              tab === t.id
                ? "border-brand-800 font-medium text-ink dark:border-brand-300"
                : "border-transparent text-muted hover:text-ink",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="pt-5">
        {tab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)]">
            <div className="space-y-3 text-[14.5px] leading-relaxed text-muted">
              {overview.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="relative isolate self-start overflow-hidden rounded-xl bg-brand-900 text-white">
              <Image
                src="/images/hero/rent-lake.jpg"
                alt=""
                fill
                sizes="50vw"
                className="-z-10 object-cover opacity-45"
              />
              <ul className="grid grid-cols-2 gap-6 px-6 py-9 md:grid-cols-4">
                {highlights.map((h, i) => {
                  const Icon = HIGHLIGHT_ICONS[i % HIGHLIGHT_ICONS.length];
                  return (
                    <li key={h.title} className="text-center">
                      <Icon size={30} strokeWidth={1.3} className="mx-auto" />
                      <p className="mt-3 text-sm font-semibold">{h.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-white/75">
                        {h.text}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}

        {tab === "features" && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {product.features.map((f) => (
              <li
                key={f}
                className="flex items-center gap-3 rounded-lg bg-surface px-4 py-3 text-sm"
              >
                <Check size={16} className="text-success" /> {f}
              </li>
            ))}
          </ul>
        )}

        {tab === "specs" && (
          <dl className="max-w-2xl divide-y divide-line overflow-hidden rounded-xl border border-line bg-card text-sm">
            {specRows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[180px_1fr] px-4 py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        )}

        {tab === "included" && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {product.included.map((f) => (
              <li
                key={f}
                className="flex items-center gap-3 rounded-lg bg-surface px-4 py-3 text-sm"
              >
                <Package size={16} className="text-brand-600" /> {f}
              </li>
            ))}
          </ul>
        )}

        {tab === "reviews" && (
          <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
            <div>
              <p className="text-4xl font-bold">{product.rating.toFixed(1)}</p>
              <Stars value={product.rating} />
              <p className="mt-1 text-sm text-muted">
                {product.reviewCount} reviews
              </p>
              <ul className="mt-4 space-y-1.5">
                {product.ratingBreakdown.map((r) => {
                  const total =
                    product.ratingBreakdown.reduce((s, x) => s + x.count, 0) ||
                    1;
                  return (
                    <li
                      key={r.stars}
                      className="flex items-center gap-2 text-xs text-muted"
                    >
                      <span className="w-3">{r.stars}</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                        <span
                          className="block h-full bg-warning"
                          style={{ width: `${(r.count / total) * 100}%` }}
                        />
                      </span>
                      <span className="w-4 text-right">{r.count}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-[11px] text-subtle">
                Breakdown based on the latest written reviews.
              </p>
            </div>
            <ul className="space-y-4">
              {reviews.map((r) => (
                <li key={r.id} className="card p-4">
                  <div className="flex items-center justify-between">
                    <Stars value={r.rating} size={14} />
                    <span className="text-xs text-subtle">
                      {formatDate(r.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 font-semibold">{r.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {r.body}
                  </p>
                  <p className="mt-2 text-xs text-subtle">
                    — {r.userName}, verified buyer
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "questions" && (
          <div className="max-w-2xl space-y-4">
            {questions.length === 0 && (
              <p className="text-sm text-muted">
                No questions yet for this product.
              </p>
            )}
            {questions.map((q) => (
              <div key={q.id} className="card p-4 text-sm">
                <p className="font-semibold">Q: {q.question}</p>
                {q.answer && <p className="mt-2 text-muted">A: {q.answer}</p>}
                <p className="mt-2 text-xs text-subtle">
                  Asked by {q.userName} · {formatDate(q.createdAt)}
                </p>
              </div>
            ))}
            <p className="text-sm text-muted">
              Have a question? Our gear experts reply within 24 hours —{" "}
              <a
                href="/help#contact"
                className="font-medium text-brand-600 underline dark:text-brand-300"
              >
                ask us here
              </a>
              .
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
