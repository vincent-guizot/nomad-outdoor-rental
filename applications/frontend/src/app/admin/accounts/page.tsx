import type { Metadata } from "next";
import { AdminAccountsView } from "@/components/admin/admin-accounts-view";

export const metadata: Metadata = { title: "Accounts" };

export default function AdminAccountsPage() {
  return <AdminAccountsView />;
}
