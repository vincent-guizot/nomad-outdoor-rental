"use client";

import { AlertTriangle, Box, DollarSign, ReceiptText } from "lucide-react";
import { formatMoney } from "@/helpers/format";
import type { AdminOverview } from "@/types/admin";

interface AdminKpiStripProps {
  overview?: AdminOverview;
}

export function AdminKpiStrip({ overview }: AdminKpiStripProps) {
  const cards = [
    {
      label: "Catalog Gear",
      icon: Box,
      iconClass: "text-brand-600",
      value: overview ? overview.totalProducts : "—",
      hint: overview ? `${overview.rentableProducts} rentable · ${overview.lowStockProducts} low stock` : "Loading…",
    },
    {
      label: "Orders & Rentals",
      icon: ReceiptText,
      iconClass: "text-info",
      value: overview ? overview.totalOrders + overview.totalRentals : "—",
      hint: overview ? `${overview.totalOrders} purchases · ${overview.totalRentals} rentals` : "Loading…",
    },
    {
      label: "Pending Returns",
      icon: AlertTriangle,
      iconClass: "text-warning",
      value: overview ? overview.pendingReturns : "—",
      hint: overview ? `${overview.totalUsers} registered accounts` : "Loading…",
    },
    {
      label: "Net Store Revenue",
      icon: DollarSign,
      iconClass: "text-success",
      value: overview ? formatMoney(overview.totalRevenue) : "—",
      hint: "Paid orders & rentals",
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-xl border border-line bg-card p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>{card.label}</span>
            <card.icon size={16} className={card.iconClass} />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{card.value}</p>
          <p className="mt-1 text-xs text-muted">{card.hint}</p>
        </div>
      ))}
    </div>
  );
}
