"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useHydrated } from "@/hooks/use-hydrated";

/** Dropdown tema "Light / Dark" (pojok kanan atas splash screen). */
export function ThemeSelect() {
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const dark = hydrated && resolvedTheme === "dark";
  return (
    <label className="relative flex h-11 items-center gap-2 rounded-lg bg-brand-950/80 pl-3.5 pr-3 text-sm font-medium text-white backdrop-blur">
      {dark ? <Moon size={17} /> : <Sun size={17} />}
      <span className="sr-only">Theme</span>
      <select
        value={dark ? "dark" : "light"}
        onChange={(e) => setTheme(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent pr-5 outline-none [&>option]:text-black"
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
      <svg
        className="pointer-events-none absolute right-3 h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </label>
  );
}
