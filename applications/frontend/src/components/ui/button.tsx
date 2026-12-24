import * as React from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/helpers/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-brand-600 text-white hover:bg-brand-700 shadow-sm",
        dark: "bg-brand-800 text-white hover:bg-brand-900 shadow-sm",
        outline:
          "border border-line bg-card text-ink hover:border-brand-400 hover:bg-surface",
        "outline-dark":
          "border border-brand-800 bg-transparent text-brand-800 hover:bg-brand-800 hover:text-white dark:border-brand-300 dark:text-brand-200",
        ghost: "text-ink hover:bg-surface",
        light: "bg-white/95 text-brand-900 hover:bg-white",
        glass:
          "border border-white/70 bg-white/5 text-white backdrop-blur hover:bg-white/15",
        link: "h-auto px-0 text-brand-600 hover:underline dark:text-brand-300",
      },
      size: {
        xs: "h-7 px-2.5 text-xs",
        sm: "h-9 px-3.5",
        md: "h-10 px-4",
        lg: "h-12 px-6 text-[15px]",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Variants = VariantProps<typeof buttonVariants>;

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, Variants {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, loading, disabled, children, ...props },
    ref,
  ) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  ),
);
Button.displayName = "Button";

/** Link yang tampil seperti tombol. */
export function ButtonLink({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof Link> & Variants) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
