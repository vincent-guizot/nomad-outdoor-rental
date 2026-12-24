import type { Metadata } from "next";
import { AdminGearDetailView } from "@/components/admin/admin-gear-detail-view";

export const metadata: Metadata = { title: "Gear Detail" };

export default async function AdminGearDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <AdminGearDetailView slug={slug} />;
}
