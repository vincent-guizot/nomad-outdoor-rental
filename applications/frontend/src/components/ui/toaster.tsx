"use client";

import Link from "next/link";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";
import { useToastStore } from "@/store/toast-store";

const ICONS = {
  success: <CheckCircle2 size={18} className="text-success" />,
  error: <XCircle size={18} className="text-destructive" />,
  info: <Info size={18} className="text-brand-500" />,
};

export function Toaster() {
  const { toasts, dismiss } = useToastStore();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <m.div
            key={t.id}
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-card p-3.5 shadow-lift"
          >
            <span className="mt-0.5">{ICONS[t.tone]}</span>
            <div className="flex-1 text-sm">
              <p className="font-medium text-ink">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-muted">{t.description}</p>
              )}
              {t.action && (
                <Link
                  href={t.action.href}
                  onClick={() => dismiss(t.id)}
                  className="mt-1 inline-block font-medium text-brand-600 hover:underline dark:text-brand-300"
                >
                  {t.action.label}
                </Link>
              )}
            </div>
            <button
              aria-label="Dismiss"
              onClick={() => dismiss(t.id)}
              className="text-subtle hover:text-ink"
            >
              <X size={16} />
            </button>
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
