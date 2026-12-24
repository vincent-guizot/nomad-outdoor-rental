import type { Metadata } from "next";
import { AdminOverviewView } from "@/components/admin/admin-overview";

export const metadata: Metadata = { title: "Overview" };

export default function AdminOverviewPage() {
  return <AdminOverviewView />;
}
