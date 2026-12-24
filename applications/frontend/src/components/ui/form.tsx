import * as React from "react";
import { cn } from "@/helpers/cn";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & {
    invalid?: boolean;
    icon?: React.ReactNode;
    trailing?: React.ReactNode;
  }
>(({ className, invalid, icon, trailing, ...props }, ref) => (
  <div className="relative">
    {icon && (
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle">
        {icon}
      </span>
    )}
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        "field",
        icon && "pl-10",
        trailing && "pr-11",
        invalid && "field-error",
        className,
      )}
      {...props}
    />
    {trailing && (
      <span className="absolute right-3 top-1/2 -translate-y-1/2">
        {trailing}
      </span>
    )}
  </div>
));
Input.displayName = "Input";

export function Field({
  label,
  error,
  hint,
  htmlFor,
  className,
  children,
}: {
  label?: string;
  error?: string;
  hint?: React.ReactNode;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="label">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      ) : (
        hint && <div className="mt-1.5 text-xs text-muted">{hint}</div>
      )}
    </div>
  );
}

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-10 cursor-pointer appearance-none rounded-lg border border-line bg-card bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pl-3.5 pr-10 text-sm text-ink outline-none transition focus:border-brand-400",
      "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23666%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')]",
      className,
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export function Checkbox({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: React.ReactNode }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2.5 text-sm text-ink",
        className,
      )}
    >
      <input
        type="checkbox"
        className="h-4 w-4 shrink-0 rounded border-line accent-brand-600"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}

export function Radio({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: React.ReactNode }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2.5 text-sm text-ink",
        className,
      )}
    >
      <input
        type="radio"
        className="h-4 w-4 shrink-0 accent-brand-700"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
