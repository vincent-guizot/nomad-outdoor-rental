import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin Console", template: "%s · Admin · Nomad" },
  description: "Dedicated Nomad administration console for gear, transactions, categories, coupons, and accounts.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
