import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/require-auth";
import { TransactionsView } from "@/components/transactions/transactions-view";

export const metadata: Metadata = { title: "Transactions" };

export default function TransactionsPage() {
  return (
    <div>
      <h1 className="text-[34px] font-bold tracking-tight">Transactions</h1>
      <p className="mb-5 mt-1 text-[15px] text-muted">Track your orders, rentals, returns, and view your purchase history.</p>
      <RequireAuth>
        <TransactionsView />
      </RequireAuth>
    </div>
  );
}
