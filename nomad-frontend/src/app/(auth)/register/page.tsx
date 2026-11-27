import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthShell
      image="/images/hero/auth-campfire.jpg"
      quote={
        <p className="space-y-2">
          <span className="block">Gear up.</span>
          <span className="block">Step out.</span>
          <span className="block">Discover more.</span>
        </p>
      }
    >
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
