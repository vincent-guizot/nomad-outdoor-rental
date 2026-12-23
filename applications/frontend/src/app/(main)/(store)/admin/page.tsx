import type { Metadata } from "next";
import { RequireAdmin } from "@/components/auth/require-auth";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "Manage Nomad gear catalog, inventory stock, categories, and customer transactions.",
};

export default function AdminPage() {
  return (
    <RequireAdmin>
      <AdminDashboard />
    </RequireAdmin>
  );
}
