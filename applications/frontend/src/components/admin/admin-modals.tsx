"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarDays, CreditCard, Edit3, ExternalLink, Info, Mail, MapPin, Package, ShieldCheck, Star, StickyNote, Store, Trash2, X } from "lucide-react";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";
import { Badge } from "@/components/ui/misc";
import {
  ADMIN_NEXT_STATUS_ACTIONS,
  ADMIN_PAYMENT_STATUS_OPTIONS,
  ADMIN_STATUS_OPTIONS,
  type AccountFormState,
  type CategoryFormState,
  type CouponFormState,
  type ProductFormState,
  type ReviewFormState,
} from "@/constants/admin";
import { formatDate, formatMoney, formatSignedMoney } from "@/helpers/format";
import type { AdminReview, AdminTransaction, AdminUserItem } from "@/types/admin";
import type { Category, Product } from "@/types/catalog";
import type { DiscountCoupon } from "@/types/checkout";

// ------------------------------------------------------------------ shared shell
function ModalShell({
  title,
  subtitle,
  ariaLabel,
  maxWidth = "max-w-md",
  onClose,
  children,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  ariaLabel: string;
  maxWidth?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <div className={`max-h-[92vh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-line bg-card p-6 shadow-lift`}>
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-lg font-bold text-ink">{title}</div>
            {subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ product modal
export function ProductFormModal({
  editing,
  form,
  categories,
  pending,
  onChange,
  onSubmit,
  onClose,
}: {
  editing: Product | null;
  form: ProductFormState;
  categories: Category[];
  pending: boolean;
  onChange: React.Dispatch<React.SetStateAction<ProductFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalShell
      title={editing ? `Edit "${editing.name}"` : "Add New Outdoor Gear"}
      ariaLabel={editing ? "Edit gear" : "Add gear"}
      maxWidth="max-w-2xl"
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="mt-4 space-y-4">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Product name *" htmlFor="prod-name">
            <Input
              id="prod-name"
              required
              value={form.name}
              onChange={(e) => onChange((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Alpine Ridge 3P Tent"
            />
          </Field>
          <Field label="Brand *" htmlFor="prod-brand">
            <Input
              id="prod-brand"
              required
              value={form.brand}
              onChange={(e) => onChange((f) => ({ ...f, brand: e.target.value }))}
              placeholder="e.g. Nomad Gear"
            />
          </Field>
          <Field label="Category *" htmlFor="prod-cat">
            <Select
              id="prod-cat"
              className="w-full"
              value={form.category}
              onChange={(e) => onChange((f) => ({ ...f, category: e.target.value }))}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Subtitle" htmlFor="prod-sub">
            <Input
              id="prod-sub"
              value={form.subtitle}
              onChange={(e) => onChange((f) => ({ ...f, subtitle: e.target.value }))}
              placeholder="3-Season Ultralight Shelter"
            />
          </Field>
          <Field label="Retail price (USD) *" htmlFor="prod-price">
            <Input
              id="prod-price"
              type="number"
              step="0.01"
              min="0"
              required
              value={form.price}
              onChange={(e) => onChange((f) => ({ ...f, price: e.target.value }))}
              placeholder="299.00"
            />
          </Field>
          <Field label="Purchase stock *" htmlFor="prod-stock">
            <Input
              id="prod-stock"
              type="number"
              min="0"
              required
              value={form.stock}
              onChange={(e) => onChange((f) => ({ ...f, stock: e.target.value }))}
            />
          </Field>
        </div>

        <div className="space-y-3 rounded-xl border border-line bg-surface p-3.5">
          <div className="flex flex-wrap items-center gap-6">
            <Checkbox
              label="Available for rental"
              checked={form.isRentable}
              onChange={(e) => onChange((f) => ({ ...f, isRentable: e.target.checked }))}
            />
            <Checkbox
              label="Featured on home & catalog"
              checked={form.featured}
              onChange={(e) => onChange((f) => ({ ...f, featured: e.target.checked }))}
            />
          </div>
          {form.isRentable && (
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Field label="Rent price / night (USD, blank = auto 4%)" htmlFor="prod-rent-price">
                <Input
                  id="prod-rent-price"
                  type="number"
                  step="0.01"
                  min="1"
                  value={form.rentPricePerDay}
                  onChange={(e) => onChange((f) => ({ ...f, rentPricePerDay: e.target.value }))}
                  placeholder="Auto-calculated if empty"
                />
              </Field>
              <Field label="Rental stock units" htmlFor="prod-rent-stock">
                <Input
                  id="prod-rent-stock"
                  type="number"
                  min="0"
                  value={form.rentalStock}
                  onChange={(e) => onChange((f) => ({ ...f, rentalStock: e.target.value }))}
                />
              </Field>
            </div>
          )}
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Colors (comma-separated)" htmlFor="prod-colors">
            <Input
              id="prod-colors"
              value={form.colors}
              onChange={(e) => onChange((f) => ({ ...f, colors: e.target.value }))}
              placeholder="Green, Orange"
            />
          </Field>
          <Field label="Sizes (comma-separated)" htmlFor="prod-sizes">
            <Input
              id="prod-sizes"
              value={form.sizes}
              onChange={(e) => onChange((f) => ({ ...f, sizes: e.target.value }))}
              placeholder="Regular, Long"
            />
          </Field>
          <Field label="Badge (optional)" htmlFor="prod-badge">
            <Input
              id="prod-badge"
              value={form.badge}
              onChange={(e) => onChange((f) => ({ ...f, badge: e.target.value }))}
              placeholder="Best Seller / New"
            />
          </Field>
          <Field label="Image path (optional)" htmlFor="prod-image">
            <Input
              id="prod-image"
              value={form.image}
              onChange={(e) => onChange((f) => ({ ...f, image: e.target.value }))}
              placeholder="/images/products/nomad-2p-tent.jpg"
            />
          </Field>
        </div>

        <Field label="Description" htmlFor="prod-desc">
          <textarea
            id="prod-desc"
            rows={3}
            className="field min-h-[84px] py-2.5"
            value={form.description}
            onChange={(e) => onChange((f) => ({ ...f, description: e.target.value }))}
            placeholder="Describe durability, weight, weather rating, and expedition use…"
          />
        </Field>

        <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" loading={pending}>
            {editing ? "Save Changes" : "Create Gear"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}

// ------------------------------------------------------------------ category modal
export function CategoryFormModal({
  editing,
  form,
  pending,
  onChange,
  onSubmit,
  onClose,
}: {
  editing: Category | null;
  form: CategoryFormState;
  pending: boolean;
  onChange: React.Dispatch<React.SetStateAction<CategoryFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalShell
      title={editing ? `Edit "${editing.name}"` : "New Category"}
      ariaLabel={editing ? "Edit category" : "Add category"}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="mt-4 space-y-3.5">
        <Field label="Category name *" htmlFor="cat-name">
          <Input
            id="cat-name"
            required
            value={form.name}
            onChange={(e) => onChange((f) => ({ ...f, name: e.target.value }))}
            placeholder="Climbing Hardware"
          />
        </Field>
        {!editing && (
          <Field label="Slug (optional, auto-generated if blank)" htmlFor="cat-slug">
            <Input
              id="cat-slug"
              value={form.slug}
              onChange={(e) => onChange((f) => ({ ...f, slug: e.target.value }))}
              placeholder="climbing-hardware"
            />
          </Field>
        )}
        <Field label="Icon name" htmlFor="cat-icon">
          <Input
            id="cat-icon"
            value={form.icon}
            onChange={(e) => onChange((f) => ({ ...f, icon: e.target.value }))}
            placeholder="tents_and_shelters"
          />
        </Field>
        <Field label="Tagline" htmlFor="cat-tagline">
          <Input
            id="cat-tagline"
            value={form.tagline}
            onChange={(e) => onChange((f) => ({ ...f, tagline: e.target.value }))}
            placeholder="Built for alpine ascents"
          />
        </Field>
        <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" loading={pending}>
            {editing ? "Save Category" : "Create Category"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}

// ------------------------------------------------------------------ coupon modal
export function CouponFormModal({
  editing,
  form,
  pending,
  onChange,
  onSubmit,
  onClose,
}: {
  editing: DiscountCoupon | null;
  form: CouponFormState;
  pending: boolean;
  onChange: React.Dispatch<React.SetStateAction<CouponFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalShell
      title={editing ? `Edit "${editing.code}"` : "New Discount Coupon"}
      ariaLabel={editing ? "Edit coupon" : "Add coupon"}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="mt-4 space-y-3.5">
        <Field label="Coupon code *" htmlFor="coupon-code">
          <Input
            id="coupon-code"
            required
            disabled={!!editing}
            value={form.code}
            onChange={(e) => onChange((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
            placeholder="CAMP20"
            className="font-mono uppercase"
          />
        </Field>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Discount type *" htmlFor="coupon-type">
            <Select
              id="coupon-type"
              className="w-full"
              value={form.type}
              onChange={(e) => onChange((f) => ({ ...f, type: e.target.value as "percent" | "fixed" }))}
            >
              <option value="percent">Percent (%)</option>
              <option value="fixed">Fixed (USD)</option>
            </Select>
          </Field>
          <Field label={form.type === "percent" ? "Percent (1–100) *" : "Amount (USD) *"} htmlFor="coupon-value">
            <Input
              id="coupon-value"
              type="number"
              step="0.01"
              min="0.01"
              max={form.type === "percent" ? "100" : "10000"}
              required
              value={form.value}
              onChange={(e) => onChange((f) => ({ ...f, value: e.target.value }))}
            />
          </Field>
        </div>
        <Field label="Description" htmlFor="coupon-desc">
          <Input
            id="coupon-desc"
            value={form.description}
            onChange={(e) => onChange((f) => ({ ...f, description: e.target.value }))}
            placeholder="20% off camping & expedition gear"
          />
        </Field>
        <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" loading={pending}>
            {editing ? "Save Coupon" : "Create Coupon"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}

// ------------------------------------------------------------------ transaction detail modal
export function TransactionDetailModal({
  tx,
  paymentDraft,
  notesDraft,
  pending,
  onPaymentDraftChange,
  onNotesDraftChange,
  onStatusChange,
  onApplyUpdate,
  onClose,
}: {
  tx: AdminTransaction;
  paymentDraft: string;
  notesDraft: string;
  pending: boolean;
  onPaymentDraftChange: (value: string) => void;
  onNotesDraftChange: (value: string) => void;
  onStatusChange: (tx: AdminTransaction, nextStatus: string) => void;
  onApplyUpdate: (tx: AdminTransaction, body: { status?: string; paymentStatus?: string; notes?: string | null }, message?: string) => void;
  onClose: () => void;
}) {
  const quickActions = ADMIN_NEXT_STATUS_ACTIONS[tx.type]?.[tx.status] ?? [];
  const typeTone = tx.type === "rental" ? "info" : tx.type === "return" ? "warning" : "brand";
  const paymentTone = tx.paymentStatus === "paid" ? "success" : tx.paymentStatus === "pending" ? "warning" : "neutral";

  return (
    <ModalShell
      title={
        <>
          <h2>{tx.number}</h2>
          <Badge tone={typeTone}>{tx.type}</Badge>
          <Badge tone={tx.display.tone}>{tx.display.label}</Badge>
        </>
      }
      subtitle={
        <>
          Placed on {formatDate(tx.createdAt)} · Current status:{" "}
          <span className="font-semibold capitalize text-ink">{tx.status}</span>
        </>
      }
      ariaLabel={`Manage transaction ${tx.number}`}
      maxWidth="max-w-2xl"
      onClose={onClose}
    >
      {quickActions.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Quick Actions</span>
          <div className="flex flex-wrap items-center gap-2">
            {quickActions.map((action) => (
              <Button
                key={action.status}
                type="button"
                size="sm"
                variant={action.variant}
                loading={pending}
                onClick={() => onApplyUpdate(tx, { status: action.status })}
              >
                <action.icon size={15} /> {action.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface/50 p-4 text-sm">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            {tx.shippingAddress ? <MapPin size={13} /> : <Store size={13} />}
            Customer & {tx.shippingAddress ? "Shipping" : "Pickup"}
          </p>
          <p className="font-semibold text-ink">{tx.customer.name}</p>
          <p className="text-xs text-muted">
            {tx.customer.email} · {tx.customer.role}
          </p>
          {tx.shippingAddress ? (
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {tx.shippingAddress.name} ({tx.shippingAddress.phone})
              <br />
              {tx.shippingAddress.address}
              <br />
              {tx.shippingAddress.city} {tx.shippingAddress.postalCode}, {tx.shippingAddress.country}
            </p>
          ) : (
            <p className="mt-2 text-xs text-muted">Store Pick-up · Nomad Denver Flagship</p>
          )}
        </div>

        <div className="rounded-xl border border-line bg-surface/50 p-4 text-sm">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            <CreditCard size={13} /> Payment & Totals
          </p>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="capitalize text-muted">{tx.paymentMethod.replace("_", " ")}</span>
            <Badge tone={paymentTone}>{tx.paymentStatus}</Badge>
          </div>
          {tx.payment?.last4 && <p className="mt-1 font-mono text-xs text-muted">•••• {tx.payment.last4}</p>}
          <dl className="mt-2.5 space-y-1 border-t border-line pt-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="tabular-nums text-ink">{formatMoney(tx.subtotal)}</dd>
            </div>
            {tx.discount !== 0 && (
              <div className="flex justify-between">
                <dt className="text-muted">Discount {tx.discountCode ? `(${tx.discountCode})` : ""}</dt>
                <dd className="tabular-nums text-ink">-{formatMoney(Math.abs(tx.discount))}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted">Shipping</dt>
              <dd className="tabular-nums text-ink">{tx.shipping ? formatMoney(tx.shipping) : "Free"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Tax</dt>
              <dd className="tabular-nums text-ink">{formatMoney(tx.tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-1.5 text-sm font-bold">
              <dt className="text-ink">Total</dt>
              <dd className="tabular-nums text-ink">{formatSignedMoney(tx.total)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {tx.rental && (
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 px-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            <CalendarDays size={15} className="text-brand-600" />
            <span className="font-semibold text-ink">
              {formatDate(tx.rental.pickupDate)} → {formatDate(tx.rental.returnDate)}
            </span>
            <span className="text-muted">({tx.rental.days} nights)</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="neutral">{tx.rental.deliveryMethod ?? "pickup"}</Badge>
            {tx.rental.depositWaived ? (
              <Badge tone="success">Deposit waived</Badge>
            ) : tx.rental.deposit ? (
              <Badge tone="warning">Deposit {formatMoney(tx.rental.deposit)}</Badge>
            ) : null}
          </div>
        </div>
      )}

      {tx.reason && (
        <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-line bg-surface/60 px-4 py-3 text-xs">
          <StickyNote size={15} className="mt-0.5 shrink-0 text-muted" />
          <div>
            <span className="font-semibold text-ink">Return reason: </span>
            <span className="text-muted">{tx.reason}</span>
          </div>
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-xl border border-line">
        <div className="flex items-center gap-2 border-b border-line bg-surface/60 px-4 py-2.5 text-xs font-semibold text-ink">
          <Package size={14} className="text-brand-600" />
          Items ({tx.itemCount})
        </div>
        <ul className="divide-y divide-line">
          {tx.items.map((item, idx) => (
            <li key={`${item.productId}-${idx}`} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface ring-1 ring-line">
                <ProductImage src={item.image} alt={item.name} category="tents" sizes="48px" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                <p className="text-xs text-muted">
                  Qty {item.qty} × {formatMoney(item.price)}
                  {item.size ? ` · Size ${item.size}` : ""}
                  {item.color ? ` · ${item.color}` : ""}
                </p>
              </div>
              <span className="text-sm font-semibold tabular-nums text-ink">{formatMoney(item.price * item.qty)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 space-y-3 rounded-xl border border-line bg-surface/40 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Fulfillment Status" htmlFor="tx-modal-status">
            <Select
              id="tx-modal-status"
              className="h-10 w-full text-sm capitalize"
              value={tx.status}
              disabled={pending}
              onChange={(e) => onStatusChange(tx, e.target.value)}
            >
              {ADMIN_STATUS_OPTIONS[tx.type].map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Payment Status" htmlFor="tx-modal-payment">
            <Select
              id="tx-modal-payment"
              className="h-10 w-full text-sm capitalize"
              value={paymentDraft}
              disabled={pending}
              onChange={(e) => onPaymentDraftChange(e.target.value)}
            >
              {ADMIN_PAYMENT_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Order / Admin Notes" htmlFor="tx-modal-notes">
          <textarea
            id="tx-modal-notes"
            rows={2}
            className="field min-h-[68px] py-2 text-sm"
            value={notesDraft}
            onChange={(e) => onNotesDraftChange(e.target.value)}
            placeholder="Optional internal note or tracking detail…"
          />
        </Field>
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            variant="dark"
            size="sm"
            loading={pending}
            onClick={() =>
              onApplyUpdate(
                tx,
                { paymentStatus: paymentDraft, notes: notesDraft.trim() || null },
                `Saved updates for ${tx.number}`,
              )
            }
          >
            Save Payment & Notes
          </Button>
        </div>
      </div>
    </ModalShell>
  );
}

// ------------------------------------------------------------------ gear info modal
export function GearInfoModal({
  product,
  onClose,
  onEdit,
  onDelete,
  onPreview,
}: {
  product: Product;
  onClose: () => void;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
  onPreview?: (slug: string) => void;
}) {
  const autoNightly = Math.max(Math.round(product.price * 0.04), 3);
  const depositTier = product.price >= 300 ? 200 : 100;

  return (
    <ModalShell
      title={
        <>
          <Info size={18} className="text-brand-600 dark:text-brand-300" />
          <span>{product.name}</span>
          {product.badge && <Badge tone="brand">{product.badge}</Badge>}
        </>
      }
      subtitle={`${product.brand} · ${product.category}${product.subcategory ? ` / ${product.subcategory}` : ""}`}
      ariaLabel={`Gear info for ${product.name}`}
      maxWidth="max-w-lg"
      onClose={onClose}
    >
      <div className="mt-4 space-y-4 text-sm">
        <div className="flex items-start gap-3 rounded-xl border border-line bg-surface/50 p-3">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-card ring-1 ring-line">
            <ProductImage
              src={product.image}
              alt={product.name}
              category={product.category}
              fallbackIcon={product.fallbackIcon}
              sizes="64px"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">{product.name}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-muted">
              {product.subtitle || product.description || "No subtitle provided."}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <Badge tone={product.inStock ? "success" : "warning"}>
                {product.stock} retail stock
              </Badge>
              {product.isRentable && (
                <Badge tone="info">{product.rentalStock} rental units</Badge>
              )}
              {product.featured && <Badge tone="sand">Featured</Badge>}
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-card p-3.5 text-xs">
          <div>
            <dt className="text-muted">Retail Price</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-ink">{formatMoney(product.price)}</dd>
          </div>
          <div>
            <dt className="text-muted">Rental Rate / Night</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-ink">
              {product.isRentable && product.rentPricePerDay !== null
                ? formatMoney(product.rentPricePerDay)
                : `— (4% formula: ${formatMoney(autoNightly)})`}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Deposit Tier (Member Waived)</dt>
            <dd className="mt-0.5 font-medium text-ink">{formatMoney(depositTier)} / unit</dd>
          </div>
          <div>
            <dt className="text-muted">Rating & Reviews</dt>
            <dd className="mt-0.5 inline-flex items-center gap-1 font-medium text-ink">
              <Star size={12} className="fill-warning text-warning" />
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted">Slug</dt>
            <dd className="mt-0.5 font-mono text-ink">{product.slug}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted">Product ID (UUID)</dt>
            <dd className="mt-0.5 break-all font-mono text-[11px] text-ink">{product.id}</dd>
          </div>
          <div>
            <dt className="text-muted">Created</dt>
            <dd className="mt-0.5 text-ink">{formatDate(product.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-muted">Updated</dt>
            <dd className="mt-0.5 text-ink">{product.updatedAt ? formatDate(product.updatedAt) : "—"}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/admin/gear/${product.slug}`}
              onClick={onClose}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-xs font-semibold text-ink transition hover:border-brand-400"
            >
              Open Full Page
            </Link>
            {onPreview && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPreview(product.slug);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-xs font-medium text-muted transition hover:text-ink"
              >
                <ExternalLink size={13} /> Preview
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onEdit && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  onClose();
                  onEdit(product);
                }}
              >
                <Edit3 size={14} /> Edit
              </Button>
            )}
            {onDelete && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="border-destructive/40 text-destructive hover:bg-destructive-light"
                onClick={() => {
                  onClose();
                  onDelete(product);
                }}
              >
                <Trash2 size={14} /> Delete
              </Button>
            )}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

// ------------------------------------------------------------------ review modals
export function ReviewFormModal({
  editing,
  form,
  products,
  pending,
  onChange,
  onSubmit,
  onClose,
}: {
  editing: AdminReview | null;
  form: ReviewFormState;
  products: Product[];
  pending: boolean;
  onChange: React.Dispatch<React.SetStateAction<ReviewFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalShell
      title={editing ? "Edit Product Review" : "Add Product Review"}
      subtitle={editing ? `${editing.productName}` : "Create a verified catalog review entry."}
      ariaLabel={editing ? "Edit review" : "Add review"}
      maxWidth="max-w-lg"
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="mt-4 space-y-4">
        {!editing && (
          <Field label="Product *" htmlFor="rev-product">
            <Select
              id="rev-product"
              required
              className="w-full"
              value={form.productId}
              onChange={(e) => onChange((f) => ({ ...f, productId: e.target.value }))}
            >
              <option value="">Select a product…</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.brand})
                </option>
              ))}
            </Select>
          </Field>
        )}
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Reviewer name *" htmlFor="rev-user">
            <Input
              id="rev-user"
              required
              value={form.userName}
              onChange={(e) => onChange((f) => ({ ...f, userName: e.target.value }))}
              placeholder="e.g. Morgan T."
            />
          </Field>
          <Field label="Rating *" htmlFor="rev-rating">
            <Select
              id="rev-rating"
              className="w-full"
              value={form.rating}
              onChange={(e) => onChange((f) => ({ ...f, rating: e.target.value }))}
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={String(r)}>
                  {r} ★
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Title" htmlFor="rev-title">
          <Input
            id="rev-title"
            value={form.title}
            onChange={(e) => onChange((f) => ({ ...f, title: e.target.value }))}
            placeholder="Short summary headline (optional)"
          />
        </Field>
        <Field label="Review body *" htmlFor="rev-body">
          <textarea
            id="rev-body"
            required
            rows={4}
            className="field min-h-[100px] py-2 text-sm"
            value={form.body}
            onChange={(e) => onChange((f) => ({ ...f, body: e.target.value }))}
            placeholder="Write the detailed customer review (at least 5 characters)…"
          />
        </Field>
        <div className="flex items-center justify-end gap-2.5 border-t border-line pt-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" loading={pending}>
            {editing ? "Save Changes" : "Create Review"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}

export function ReviewInfoModal({
  review,
  onClose,
  onEdit,
  onDelete,
}: {
  review: AdminReview;
  onClose: () => void;
  onEdit?: (review: AdminReview) => void;
  onDelete?: (review: AdminReview) => void;
}) {
  return (
    <ModalShell
      title={
        <>
          <Info size={18} className="text-brand-600 dark:text-brand-300" />
          <span>Review Details</span>
        </>
      }
      subtitle={`Submitted by ${review.userName} · ${formatDate(review.createdAt)}`}
      ariaLabel={`Review info by ${review.userName}`}
      maxWidth="max-w-lg"
      onClose={onClose}
    >
      <div className="mt-4 space-y-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface/50 p-3.5">
          <div>
            <p className="text-xs text-muted">Product</p>
            {review.productSlug ? (
              <Link
                href={`/admin/gear/${review.productSlug}`}
                onClick={onClose}
                className="font-semibold text-brand-700 hover:underline dark:text-brand-300"
              >
                {review.productName || review.productSlug}
              </Link>
            ) : (
              <p className="font-semibold text-ink">{review.productName || review.productId}</p>
            )}
          </div>
          <div className="inline-flex items-center gap-1 rounded-full bg-warning-light px-2.5 py-1 text-xs font-bold text-warning-foreground">
            <Star size={13} className="fill-warning text-warning" /> {review.rating} / 5
          </div>
        </div>

        <div className="rounded-xl border border-line bg-card p-4">
          {review.title && <h3 className="font-semibold text-ink">{review.title}</h3>}
          <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink">{review.body}</p>
        </div>

        <dl className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface/40 p-3.5 text-xs">
          <div>
            <dt className="text-muted">Author</dt>
            <dd className="mt-0.5 font-medium text-ink">{review.userName}</dd>
          </div>
          <div>
            <dt className="text-muted">Source</dt>
            <dd className="mt-0.5 font-medium text-ink">{review.userId ? "Registered account" : "Curated / Admin"}</dd>
          </div>
          <div>
            <dt className="text-muted">Created</dt>
            <dd className="mt-0.5 text-ink">{formatDate(review.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-muted">Updated</dt>
            <dd className="mt-0.5 text-ink">{formatDate(review.updatedAt)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted">Review ID (UUID)</dt>
            <dd className="mt-0.5 break-all font-mono text-[11px] text-ink">{review.id}</dd>
          </div>
        </dl>

        <div className="flex items-center justify-end gap-2 border-t border-line pt-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          {onEdit && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(review);
              }}
            >
              <Edit3 size={14} /> Edit
            </Button>
          )}
          {onDelete && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-destructive/40 text-destructive hover:bg-destructive-light"
              onClick={() => {
                onClose();
                onDelete(review);
              }}
            >
              <Trash2 size={14} /> Delete
            </Button>
          )}
        </div>
      </div>
    </ModalShell>
  );
}

// ------------------------------------------------------------------ account modals
export function AccountFormModal({
  editing,
  form,
  isSelf,
  pending,
  onChange,
  onSubmit,
  onClose,
}: {
  editing: AdminUserItem | null;
  form: AccountFormState;
  isSelf: boolean;
  pending: boolean;
  onChange: React.Dispatch<React.SetStateAction<AccountFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalShell
      title={editing ? `Edit Account` : "Add New Account"}
      subtitle={editing ? editing.email : "Create an ADMIN or MEMBER account."}
      ariaLabel={editing ? "Edit account" : "Add account"}
      maxWidth="max-w-lg"
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="mt-4 space-y-4">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Full name *" htmlFor="acc-name">
            <Input
              id="acc-name"
              required
              value={form.name}
              onChange={(e) => onChange((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Jordan Trail"
            />
          </Field>
          <Field label="Role *" htmlFor="acc-role">
            <Select
              id="acc-role"
              className="w-full"
              value={form.role}
              disabled={isSelf}
              onChange={(e) =>
                onChange((f) => ({
                  ...f,
                  role: e.target.value === "ADMIN" ? "ADMIN" : "MEMBER",
                }))
              }
            >
              <option value="MEMBER">MEMBER</option>
              <option value="ADMIN">ADMIN</option>
            </Select>
          </Field>
        </div>
        <Field label="Email address *" htmlFor="acc-email">
          <Input
            id="acc-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => onChange((f) => ({ ...f, email: e.target.value }))}
            placeholder="user@example.com"
          />
        </Field>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field
            label={editing ? "New password (optional)" : "Password *"}
            htmlFor="acc-password"
            hint={editing ? "Leave blank to keep current password." : "Minimum 3 characters."}
          >
            <Input
              id="acc-password"
              type="password"
              required={!editing}
              value={form.password}
              onChange={(e) => onChange((f) => ({ ...f, password: e.target.value }))}
              placeholder={editing ? "Unchanged" : "Enter password"}
            />
          </Field>
          <Field label="Display title" htmlFor="acc-title">
            <Input
              id="acc-title"
              value={form.title}
              onChange={(e) => onChange((f) => ({ ...f, title: e.target.value }))}
              placeholder="Explorer / Administrator"
            />
          </Field>
        </div>
        <Field label="Avatar URL / path" htmlFor="acc-avatar">
          <Input
            id="acc-avatar"
            value={form.avatar}
            onChange={(e) => onChange((f) => ({ ...f, avatar: e.target.value }))}
            placeholder="/images/avatars/..."
          />
        </Field>
        <div className="flex items-center justify-end gap-2.5 border-t border-line pt-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="dark" loading={pending}>
            {editing ? "Save Changes" : "Create Account"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}

export function AccountDetailModal({
  account,
  isSelf,
  onClose,
  onEdit,
  onDelete,
}: {
  account: AdminUserItem;
  isSelf: boolean;
  onClose: () => void;
  onEdit: (account: AdminUserItem) => void;
  onDelete: (account: AdminUserItem) => void;
}) {
  return (
    <ModalShell
      title={
        <>
          <Info size={18} className="text-brand-600 dark:text-brand-300" />
          <span>Account Details</span>
        </>
      }
      subtitle={`Registered ${formatDate(account.createdAt)}`}
      ariaLabel={`Account details for ${account.name}`}
      maxWidth="max-w-lg"
      onClose={onClose}
    >
      <div className="mt-4 space-y-4 text-sm">
        <div className="flex items-center gap-3.5 rounded-xl border border-line bg-surface/50 p-3.5">
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-brand-700 text-white ring-2 ring-line">
            {account.avatar ? (
              <Image src={account.avatar} alt={account.name} fill sizes="56px" className="object-cover" />
            ) : (
              <span className="grid h-full w-full place-items-center text-lg font-semibold">
                {account.name.slice(0, 1).toUpperCase()}
              </span>
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate font-semibold text-ink">{account.name}</p>
              <Badge tone={account.role === "ADMIN" ? "dark" : "brand"}>{account.role}</Badge>
              {isSelf && <Badge tone="info">You</Badge>}
            </div>
            <p className="mt-0.5 inline-flex items-center gap-1.5 truncate text-xs text-muted">
              <Mail size={12} /> {account.email}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-muted">
              <ShieldCheck size={12} /> {account.title || "Explorer"}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-card p-3.5 text-xs">
          <div>
            <dt className="text-muted">Role</dt>
            <dd className="mt-0.5 font-semibold text-ink">{account.role}</dd>
          </div>
          <div>
            <dt className="text-muted">Active / Completed Orders</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-ink">{account.orderCount}</dd>
          </div>
          <div>
            <dt className="text-muted">Joined</dt>
            <dd className="mt-0.5 text-ink">{formatDate(account.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-muted">Last Updated</dt>
            <dd className="mt-0.5 text-ink">{account.updatedAt ? formatDate(account.updatedAt) : "—"}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted">Account ID (UUID)</dt>
            <dd className="mt-0.5 break-all font-mono text-[11px] text-ink">{account.id}</dd>
          </div>
        </dl>

        <div className="flex items-center justify-end gap-2 border-t border-line pt-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onClose();
              onEdit(account);
            }}
          >
            <Edit3 size={14} /> Edit
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSelf}
            title={isSelf ? "Cannot delete your own account" : undefined}
            className="border-destructive/40 text-destructive hover:bg-destructive-light disabled:opacity-50"
            onClick={() => {
              onClose();
              onDelete(account);
            }}
          >
            <Trash2 size={14} /> Delete
          </Button>
        </div>
      </div>
    </ModalShell>
  );
}
