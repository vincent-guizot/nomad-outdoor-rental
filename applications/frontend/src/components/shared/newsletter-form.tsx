"use client";

import { useState } from "react";
import { useSubscribe } from "@/features/account/hooks";
import { cn } from "@/helpers/cn";

export function NewsletterForm({
  source,
  tone = "light",
  className,
  note,
}: {
  source: string;
  tone?: "light" | "dark";
  className?: string;
  note?: string;
}) {
  const [email, setEmail] = useState("");
  const subscribe = useSubscribe();
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        subscribe.mutate({ email, source }, { onSuccess: () => setEmail("") });
      }}
    >
      <div className="flex gap-2">
        <label htmlFor={`nl-${source}`} className="sr-only">
          Email address
        </label>
        <input
          id={`nl-${source}`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className={cn(
            "h-11 min-w-0 flex-1 rounded-lg px-3.5 text-sm outline-none transition focus:ring-2",
            tone === "dark"
              ? "bg-white/10 text-white placeholder:text-white/50 focus:ring-white/30"
              : "border border-line bg-card text-ink placeholder:text-subtle focus:ring-brand-400/30",
          )}
        />
        <button
          type="submit"
          disabled={subscribe.isPending}
          className="h-11 shrink-0 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
        >
          Subscribe
        </button>
      </div>
      {note && (
        <p
          className={cn(
            "mt-2 text-xs",
            tone === "dark" ? "text-white/50" : "text-muted",
          )}
        >
          {note}
        </p>
      )}
    </form>
  );
}
