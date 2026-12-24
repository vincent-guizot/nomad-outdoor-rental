"use client";

import { useState } from "react";
import { Edit3, Ticket, Trash2 } from "lucide-react";
import { QueryState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Badge, PageHeader } from "@/components/ui/misc";
import { EMPTY_COUPON_FORM, type CouponFormState } from "@/constants/admin";
import { useAdminCoupons, useCreateCoupon, useDeleteCoupon, useUpdateCoupon } from "@/features/admin/hooks";
import { formatMoney } from "@/helpers/format";
import { messageFor } from "@/lib/error-messages";
import { toast } from "@/store/toast-store";
import type { DiscountCoupon } from "@/types/checkout";
import { CouponFormModal } from "./admin-modals";

export function AdminCouponsView() {
  const couponsQuery = useAdminCoupons(true);
  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();

  const [editingCoupon, setEditingCoupon] = useState<DiscountCoupon | null>(null);
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [couponForm, setCouponForm] = useState<CouponFormState>(EMPTY_COUPON_FORM);

  function openCreateCoupon() {
    setEditingCoupon(null);
    setCouponForm(EMPTY_COUPON_FORM);
    setCouponModalOpen(true);
  }

  function openEditCoupon(coupon: DiscountCoupon) {
    setEditingCoupon(coupon);
    setCouponForm({
      code: coupon.code,
      type: coupon.type,
      value: String(coupon.value),
      description: coupon.description ?? "",
    });
    setCouponModalOpen(true);
  }

  function submitCouponForm(e: React.FormEvent) {
    e.preventDefault();
    const code = couponForm.code.trim().toUpperCase();
    const value = Number(couponForm.value);
    if (!/^[A-Z0-9_-]{3,32}$/.test(code)) {
      toast.error("Coupon code must be 3-32 letters, numbers, - or _.");
      return;
    }
    if (Number.isNaN(value) || value <= 0) {
      toast.error("Enter a discount value greater than 0.");
      return;
    }
    if (couponForm.type === "percent" && value > 100) {
      toast.error("Percentage discount cannot exceed 100%.");
      return;
    }
    if (editingCoupon) {
      updateCoupon.mutate(
        { code: editingCoupon.code, body: { type: couponForm.type, value, description: couponForm.description.trim() || null } },
        {
          onSuccess: (saved) => {
            toast.success(`Updated coupon ${saved.code}`);
            setCouponModalOpen(false);
          },
          onError: (err) => toast.error(messageFor(err)),
        },
      );
    } else {
      createCoupon.mutate(
        { code, type: couponForm.type, value, description: couponForm.description.trim() || null },
        {
          onSuccess: (saved) => {
            toast.success(`Created coupon ${saved.code}`);
            setCouponModalOpen(false);
          },
          onError: (err) => toast.error(messageFor(err)),
        },
      );
    }
  }

  function handleDeleteCoupon(coupon: DiscountCoupon) {
    if (!window.confirm(`Delete coupon "${coupon.code}"?`)) return;
    deleteCoupon.mutate(coupon.code, {
      onSuccess: () => toast.success(`Deleted coupon ${coupon.code}`),
      onError: (err) => toast.error(messageFor(err)),
    });
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Coupons"
        description="Manage promotional discount vouchers stored in the database and shown in the Cart."
      >
        <Button onClick={openCreateCoupon} variant="dark">
          <Ticket size={17} /> Add Coupon
        </Button>
      </PageHeader>

      <QueryState query={couponsQuery} isEmpty={(list) => list.length === 0} empty={{ title: "No coupons configured" }}>
        {(list) => (
          <div className="overflow-x-auto rounded-xl border border-line bg-card shadow-card">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Value</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((coupon) => (
                  <tr key={coupon.code} className="transition hover:bg-surface/60">
                    <td className="px-4 py-3">
                      <span className="rounded bg-surface px-2.5 py-1 font-mono text-xs font-bold text-ink ring-1 ring-line">
                        {coupon.code}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={coupon.type === "percent" ? "brand" : "info"}>
                        {coupon.type === "percent" ? "Percent" : "Fixed USD"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-ink">
                      {coupon.type === "percent" ? `${coupon.value}%` : formatMoney(coupon.value)}
                    </td>
                    <td className="px-4 py-3 text-muted">{coupon.description ?? "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditCoupon(coupon)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-ink transition hover:border-brand-400"
                          aria-label={`Edit ${coupon.code}`}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCoupon(coupon)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-destructive transition hover:bg-destructive-light"
                          aria-label={`Delete ${coupon.code}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </QueryState>

      {couponModalOpen && (
        <CouponFormModal
          editing={editingCoupon}
          form={couponForm}
          pending={createCoupon.isPending || updateCoupon.isPending}
          onChange={setCouponForm}
          onSubmit={submitCouponForm}
          onClose={() => setCouponModalOpen(false)}
        />
      )}
    </div>
  );
}
