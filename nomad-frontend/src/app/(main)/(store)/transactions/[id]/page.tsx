import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireAuth } from "@/components/auth/require-auth";
import { TransactionDetailView } from "@/components/transactions/transaction-detail";
import { Breadcrumb } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Transaction details" };

export default async function TransactionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div>
      <Breadcrumb items={[{ label: "Transactions", href: "/transactions" }, { label: "Details" }]} />
      <RequireAuth>
        <Suspense>
          <TransactionDetailView id={id} />
        </Suspense>
      </RequireAuth>
    </div>
  );
}
