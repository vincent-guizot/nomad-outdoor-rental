import type { Metadata } from "next";
import { AdminReviewsView } from "@/components/admin/admin-reviews-view";

export const metadata: Metadata = { title: "Reviews" };

export default function AdminReviewsPage() {
  return <AdminReviewsView />;
}
