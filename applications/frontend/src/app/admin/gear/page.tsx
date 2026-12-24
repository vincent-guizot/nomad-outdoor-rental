import type { Metadata } from "next";
import { AdminGearView } from "@/components/admin/admin-gear-view";

export const metadata: Metadata = { title: "Gear & Inventory" };

export default function AdminGearPage() {
  return <AdminGearView />;
}
