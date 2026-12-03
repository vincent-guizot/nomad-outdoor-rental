import type { Metadata } from "next";
import { AccountDetails } from "@/components/account/account-details";
import { RequireAuth } from "@/components/auth/require-auth";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <div>
      <PageHeader title="Account" description="Your Nomad profile and account details." />
      <RequireAuth><AccountDetails /></RequireAuth>
    </div>
  );
}
