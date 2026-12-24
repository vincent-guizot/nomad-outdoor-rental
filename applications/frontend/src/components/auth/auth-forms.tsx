"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, LockKeyhole, Mail, User } from "lucide-react";
import { MountainMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { useLogin, useRegister } from "@/features/auth/hooks";
import { fieldErrors, messageFor } from "@/lib/error-messages";
import { cn } from "@/helpers/cn";
import { useUiStore } from "@/store/ui-store";
import { toast } from "@/store/toast-store";

function PasswordToggle({
  shown,
  onToggle,
}: {
  shown: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? "Hide password" : "Show password"}
      className="text-subtle hover:text-ink"
    >
      {shown ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );
}

function SocialButtons() {
  // Login sosial belum tersedia — tombol tetap tampil sesuai mockup tapi memberi info yang jujur.
  const soon = (name: string) =>
    toast.info(`${name} sign-in is coming soon`, {
      description: "Please use email & password for now.",
    });
  return (
    <>
      <div className="my-4 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" /> or continue with{" "}
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            name: "Google",
            icon: (
              <svg viewBox="0 0 24 24" className="h-4 w-4">
                <path
                  className="fill-partner-google-blue"
                  d="M22.6 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8.1Z"
                />
                <path
                  className="fill-partner-google-green"
                  d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z"
                />
                <path
                  className="fill-partner-google-yellow"
                  d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.7-2.8Z"
                />
                <path
                  className="fill-partner-google-red"
                  d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4Z"
                />
              </svg>
            ),
          },
          {
            name: "Apple",
            icon: (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9a4.8 4.8 0 0 0-3.8-2c-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9a5 5 0 0 0-4.2 2.6c-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8s2.2-1.3 3.1-2.5a11 11 0 0 0 1.4-2.9 4.5 4.5 0 0 1-2.6-4.1ZM13.9 5a4.5 4.5 0 0 0 1-3.3 4.7 4.7 0 0 0-3 1.6 4.4 4.4 0 0 0-1.1 3.2c1.2.1 2.3-.6 3.1-1.5Z" />
              </svg>
            ),
          },
          {
            name: "Facebook",
            icon: (
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-partner-facebook"
              >
                <path d="M12 2a10 10 0 0 0-1.6 19.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 12 2Z" />
              </svg>
            ),
          },
        ].map((s) => (
          <button
            key={s.name}
            type="button"
            onClick={() => soon(s.name)}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-card text-sm font-medium transition hover:border-brand-400"
          >
            {s.icon} {s.name}
          </button>
        ))}
      </div>
    </>
  );
}

/** Ambil tujuan redirect yang aman (hanya path internal). */
function useNext() {
  const next = useSearchParams().get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

// ---------------------------------------------------------------- login
const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export function LoginForm() {
  const router = useRouter();
  const next = useNext();
  const login = useLogin();
  const setAdminPreview = useUiStore((s) => s.setAdminPreview);
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState, setError } = useForm<
    z.infer<typeof loginSchema>
  >({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit((values) =>
    login.mutate(values, {
      onSuccess: ({ user }) => {
        setAdminPreview(false);
        toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
        if (user.role === "ADMIN") {
          router.replace(next.startsWith("/admin") ? next : "/admin");
          return;
        }
        router.replace(next);
      },
      onError: (e) => setError("root", { message: messageFor(e) }),
    }),
  );

  return (
    <>
      <h1 className="text-[28px] font-bold tracking-tight">Welcome back!</h1>
      <p className="mt-1.5 text-sm text-muted">
        Login to your Nomad account and continue your adventure.
      </p>
      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-3">
        <Field
          label="Email address"
          htmlFor="email"
          error={formState.errors.email?.message}
        >
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            icon={<Mail size={18} />}
            invalid={!!formState.errors.email}
            {...register("email")}
          />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          error={formState.errors.password?.message}
        >
          <Input
            id="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            icon={<LockKeyhole size={18} />}
            trailing={
              <PasswordToggle
                shown={show}
                onToggle={() => setShow((s) => !s)}
              />
            }
            invalid={!!formState.errors.password}
            {...register("password")}
          />
        </Field>
        <div className="flex justify-end">
          <Link
            href="/help#account"
            className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
          >
            Forgot password?
          </Link>
        </div>
        {formState.errors.root && (
          <p
            role="alert"
            className="rounded-lg bg-destructive-light px-3 py-2 text-sm text-destructive"
          >
            {formState.errors.root.message}
          </p>
        )}
        <Button
          type="submit"
          variant="dark"
          size="lg"
          className="h-11 w-full"
          loading={login.isPending}
        >
          <MountainMark className="h-4 w-6 [--mark-inner:rgb(var(--color-brand-800))]" />{" "}
          Login
        </Button>
        <p className="rounded-lg bg-surface px-3 py-2 text-center text-xs text-muted">
          Demo accounts:{" "}
          <span className="font-medium text-ink">vincent@owner.com</span>{" "}
          (Admin) · <span className="font-medium text-ink">dino@mail.com</span>{" "}
          (Member) — password <span className="font-medium text-ink">123</span>
        </p>
      </form>
      <SocialButtons />
      <p className="mt-5 text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link
          href={`/register${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-semibold text-brand-700 hover:underline dark:text-brand-300"
        >
          Create one
        </Link>
      </p>
    </>
  );
}

// ---------------------------------------------------------------- register
const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name"),
    email: z.string().trim().email("Enter a valid email address"),
    password: z.string().min(8, "Use at least 8 characters"),
    confirmPassword: z.string(),
    acceptTerms: z
      .boolean()
      .refine((v) => v, "Please accept the terms to continue"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function strength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score++;
  const labels = ["Too weak", "Weak", "Medium", "Strong", "Very strong"];
  const colors = [
    "bg-destructive",
    "bg-destructive",
    "bg-warning",
    "bg-brand-500",
    "bg-success",
  ];
  return { score, label: labels[score], color: colors[score] };
}

export function RegisterForm() {
  const router = useRouter();
  const next = useNext();
  const registerUser = useRegister();
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState, control, setError } = useForm<
    z.infer<typeof registerSchema>
  >({
    resolver: zodResolver(registerSchema),
    defaultValues: { acceptTerms: false },
  });
  const pw = useWatch({ control, name: "password" }) ?? "";
  const s = strength(pw);

  const onSubmit = handleSubmit((values) =>
    registerUser.mutate(values, {
      onSuccess: ({ user }) => {
        toast.success(`Welcome to Nomad, ${user.name.split(" ")[0]}!`, {
          description: "Use code WELCOME15 for 15% off your first order.",
        });
        router.replace(next);
      },
      onError: (e) => {
        const fields = fieldErrors(e);
        const known = [
          "name",
          "email",
          "password",
          "confirmPassword",
          "acceptTerms",
        ] as const;
        let mapped = false;
        for (const key of known) {
          if (fields[key]) {
            setError(key, { message: fields[key] });
            mapped = true;
          }
        }
        if (!mapped) setError("root", { message: messageFor(e) });
      },
    }),
  );

  return (
    <>
      <h1 className="text-[32px] font-bold tracking-tight">
        Create your account
      </h1>
      <p className="mt-2 text-[15px] text-muted">
        Join Nomad and gear up for your next adventure.
      </p>
      <form onSubmit={onSubmit} noValidate className="mt-7 space-y-4">
        <Field
          label="Full name"
          htmlFor="name"
          error={formState.errors.name?.message}
        >
          <Input
            id="name"
            autoComplete="name"
            placeholder="Enter your full name"
            icon={<User size={18} />}
            invalid={!!formState.errors.name}
            {...register("name")}
          />
        </Field>
        <Field
          label="Email address"
          htmlFor="email"
          error={formState.errors.email?.message}
        >
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            icon={<Mail size={18} />}
            invalid={!!formState.errors.email}
            {...register("email")}
          />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          error={formState.errors.password?.message}
        >
          <Input
            id="password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a password"
            icon={<LockKeyhole size={18} />}
            trailing={
              <PasswordToggle
                shown={show}
                onToggle={() => setShow((v) => !v)}
              />
            }
            invalid={!!formState.errors.password}
            {...register("password")}
          />
          {pw && (
            <div className="mt-2">
              <p className="text-xs text-muted">
                Password strength:{" "}
                <span className="font-medium text-ink">{s.label}</span>
              </p>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1 rounded-full",
                      i <= s.score ? s.color : "bg-line",
                    )}
                  />
                ))}
              </div>
            </div>
          )}
        </Field>
        <Field
          label="Confirm password"
          htmlFor="confirmPassword"
          error={formState.errors.confirmPassword?.message}
        >
          <Input
            id="confirmPassword"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Confirm your password"
            icon={<LockKeyhole size={18} />}
            invalid={!!formState.errors.confirmPassword}
            {...register("confirmPassword")}
          />
        </Field>
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 accent-brand-700"
              {...register("acceptTerms")}
            />
            <span>
              I agree to the{" "}
              <Link
                href="/help#terms"
                className="font-medium text-brand-700 dark:text-brand-300"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/help#privacy"
                className="font-medium text-brand-700 dark:text-brand-300"
              >
                Privacy Policy
              </Link>
            </span>
          </label>
          {formState.errors.acceptTerms && (
            <p className="mt-1.5 text-xs text-destructive">
              {formState.errors.acceptTerms.message}
            </p>
          )}
        </div>
        {formState.errors.root && (
          <p
            role="alert"
            className="rounded-lg bg-destructive-light px-3 py-2 text-sm text-destructive"
          >
            {formState.errors.root.message}
          </p>
        )}
        <Button
          type="submit"
          variant="dark"
          size="lg"
          className="w-full"
          loading={registerUser.isPending}
        >
          <MountainMark className="h-4 w-6 [--mark-inner:rgb(var(--color-brand-800))]" />{" "}
          Create Account
        </Button>
      </form>
      <SocialButtons />
      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={`/login${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-semibold text-brand-700 hover:underline dark:text-brand-300"
        >
          Login
        </Link>
      </p>
    </>
  );
}
