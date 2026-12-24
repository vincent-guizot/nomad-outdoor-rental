import type { Config } from "tailwindcss";

/**
 * Semua warna, font, radius, dan bayangan dibaca dari src/styles/tokens.css.
 * `theme.colors` sengaja DIGANTI (bukan extend) — palet bawaan Tailwind
 * (red-500, amber-50, dst.) tidak tersedia, jadi komponen hanya bisa memakai token.
 */
const v = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;

const brand = Object.fromEntries(
  [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((n) => [
    n,
    v(`brand-${n}`),
  ]),
);
const group = (prefix: string, names: string[]) =>
  Object.fromEntries(names.map((n) => [n, v(`${prefix}-${n}`)]));

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      inherit: "inherit",
      white: v("white"),
      black: v("black"),
      brand,
      // semantik
      bg: v("background"),
      ink: v("foreground"),
      card: v("card"),
      surface: v("surface"),
      line: v("border"),
      muted: v("muted"),
      subtle: v("subtle"),
      primary: {
        DEFAULT: v("primary"),
        hover: v("primary-hover"),
        foreground: v("primary-foreground"),
      },
      secondary: v("secondary"),
      accent: {
        DEFAULT: v("accent"),
        light: v("accent-light"),
        foreground: v("accent-foreground"),
      },
      success: { DEFAULT: v("success"), light: v("success-light") },
      warning: {
        DEFAULT: v("warning"),
        light: v("warning-light"),
        foreground: v("warning-foreground"),
      },
      destructive: { DEFAULT: v("destructive"), light: v("destructive-light") },
      info: { DEFAULT: v("info"), light: v("info-light") },
      scrim: v("scrim"),
      partner: group("partner", [
        "visa",
        "mastercard",
        "mastercard-alt",
        "amex",
        "jcb",
        "paypal",
        "gopay",
        "ovo",
        "dana",
        "atome",
        "google-blue",
        "google-green",
        "google-yellow",
        "google-red",
        "facebook",
      ]),
      swatch: group("swatch", [
        "green",
        "grey",
        "red",
        "black",
        "blue",
        "brown",
        "orange",
        "navy",
        "silver",
        "clear",
        "default",
      ]),
    },
    container: { center: true, padding: "1.5rem" },
    extend: {
      fontFamily: {
        sans: ["var(--font-body)"],
        heading: ["var(--font-heading)"],
        display: ["var(--font-display)"],
      },
      borderRadius: {
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
      },
      boxShadow: { card: "var(--shadow-card)", lift: "var(--shadow-lift)" },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "none" },
        },
        "slide-in": {
          from: { transform: "translateX(-100%)" },
          to: { transform: "none" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s cubic-bezier(0.22,1,0.36,1) both",
        "slide-in": "slide-in 0.25s cubic-bezier(0.22,1,0.36,1) both",
      },
    },
  },
  plugins: [],
};

export default config;
