"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Info,
  MessageSquareQuote,
  Star,
  Trash2,
} from "lucide-react";
import { ProductImage } from "@/components/product/product-image";
import { QueryState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Badge, Breadcrumb, PageHeader } from "@/components/ui/misc";
import { EMPTY_REVIEW_FORM, toProductForm, type ProductFormState, type ReviewFormState } from "@/constants/admin";
import {
  useAdminReviews,
  useCreateReview,
  useDeleteProduct,
  useDeleteReview,
  useUpdateProduct,
  useUpdateReview,
} from "@/features/admin/hooks";
import { useCategories, useProduct } from "@/features/catalog/hooks";
import { formatDate, formatMoney } from "@/helpers/format";
import { messageFor } from "@/lib/error-messages";
import { toast } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import type { AdminReview, ProductUpsertInput } from "@/types/admin";
import type { ProductDetail } from "@/types/catalog";
import { GearInfoModal, ProductFormModal, ReviewFormModal, ReviewInfoModal } from "./admin-modals";

export function AdminGearDetailView({ slug }: { slug: string }) {
  const router = useRouter();
  const setAdminPreview = useUiStore((s) => s.setAdminPreview);

  const productQuery = useProduct(slug);
  const categoriesQuery = useCategories();
  const productId = productQuery.data?.id;
  const reviewsQuery = useAdminReviews({ productId, limit: 20 }, Boolean(productId));

  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const createReview = useCreateReview();
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();

  const [editOpen, setEditOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [productForm, setProductForm] = useState<ProductFormState>(() => toProductForm(null, "tents"));

  const [infoReview, setInfoReview] = useState<AdminReview | null>(null);
  const [editingReview, setEditingReview] = useState<AdminReview | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState<ReviewFormState>(EMPTY_REVIEW_FORM);

  const categories = categoriesQuery.data ?? [];
  const defaultCategory = categories[0]?.slug ?? "tents";

  function openEdit(product: ProductDetail) {
    setProductForm(toProductForm(product, defaultCategory));
    setEditOpen(true);
  }

  function previewProduct(targetSlug: string) {
    setAdminPreview(true);
    router.push(`/products/${targetSlug}`);
  }

  function submitEdit(e: React.FormEvent, product: ProductDetail) {
    e.preventDefault();
    const price = Number(productForm.price);
    const stock = Number(productForm.stock);
    const rentalStock = Number(productForm.rentalStock || 0);
    const rentPricePerDay =
      productForm.isRentable && productForm.rentPricePerDay.trim() ? Number(productForm.rentPricePerDay) : null;

    if (!productForm.name.trim() || !productForm.brand.trim() || Number.isNaN(price) || price < 0) {
      toast.error("Please fill in name, brand, and a valid price.");
      return;
    }

    const payload: ProductUpsertInput = {
      name: productForm.name.trim(),
      brand: productForm.brand.trim(),
      category: productForm.category || defaultCategory,
      subtitle: productForm.subtitle.trim() || null,
      description: productForm.description.trim(),
      price,
      stock: Number.isNaN(stock) ? 0 : stock,
      isRentable: productForm.isRentable,
      rentPricePerDay,
      rentalStock: productForm.isRentable && !Number.isNaN(rentalStock) ? rentalStock : 0,
      badge: productForm.badge.trim() || null,
      featured: productForm.featured,
      image: productForm.image.trim() || null,
      colors: productForm.colors.split(",").map((s) => s.trim()).filter(Boolean),
      sizes: productForm.sizes.split(",").map((s) => s.trim()).filter(Boolean),
    };

    updateProduct.mutate(
      { id: product.id, body: payload },
      {
        onSuccess: (saved) => {
          toast.success(`Updated "${saved.name}"`);
          setEditOpen(false);
          if (saved.slug !== slug) router.replace(`/admin/gear/${saved.slug}`);
        },
        onError: (err) => toast.error(messageFor(err)),
      },
    );
  }

  function handleDelete(product: ProductDetail) {
    if (!window.confirm(`Delete "${product.name}" from Nomad catalog?`)) return;
    deleteProduct.mutate(product.id, {
      onSuccess: () => {
        toast.success(`Deleted "${product.name}"`);
        router.push("/admin/gear");
      },
      onError: (err) => toast.error(messageFor(err)),
    });
  }

  function openCreateReview(product: ProductDetail) {
    setEditingReview(null);
    setReviewForm({ ...EMPTY_REVIEW_FORM, productId: product.id });
    setReviewModalOpen(true);
  }

  function openEditReview(review: AdminReview) {
    setEditingReview(review);
    setReviewForm({
      productId: review.productId,
      userName: review.userName,
      rating: String(review.rating),
      title: review.title ?? "",
      body: review.body,
    });
    setReviewModalOpen(true);
  }

  function submitReview(e: React.FormEvent) {
    e.preventDefault();
    const rating = Number(reviewForm.rating);
    if (!reviewForm.userName.trim() || reviewForm.body.trim().length < 5) {
      toast.error("Enter reviewer name and at least 5 characters of review text.");
      return;
    }
    if (editingReview) {
      updateReview.mutate(
        {
          id: editingReview.id,
          body: {
            userName: reviewForm.userName.trim(),
            rating,
            title: reviewForm.title.trim() || null,
            body: reviewForm.body.trim(),
          },
        },
        {
          onSuccess: () => {
            toast.success("Review updated");
            setReviewModalOpen(false);
          },
          onError: (err) => toast.error(messageFor(err)),
        },
      );
    } else {
      createReview.mutate(
        {
          productId: reviewForm.productId,
          userName: reviewForm.userName.trim(),
          rating,
          title: reviewForm.title.trim() || null,
          body: reviewForm.body.trim(),
        },
        {
          onSuccess: () => {
            toast.success("Review added");
            setReviewModalOpen(false);
          },
          onError: (err) => toast.error(messageFor(err)),
        },
      );
    }
  }

  function handleDeleteReview(review: AdminReview) {
    if (!window.confirm(`Delete review by "${review.userName}"?`)) return;
    deleteReview.mutate(review.id, {
      onSuccess: () => toast.success("Review deleted"),
      onError: (err) => toast.error(messageFor(err)),
    });
  }

  return (
    <QueryState
      query={productQuery}
      empty={{ title: "Gear item not found" }}
    >
      {(product) => {
        const specEntries = Object.entries(product.specs ?? {}).filter(([, val]) => Boolean(val));
        const images = product.images?.length
          ? product.images
          : [{ id: "main", productId: product.id, url: product.image ?? "", alt: product.name, order: 0, isPrimary: true }];

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Breadcrumb
                items={[
                  { label: "Overview", href: "/admin" },
                  { label: "Gear & Inventory", href: "/admin/gear" },
                  { label: product.name },
                ]}
              />
              <Link
                href="/admin/gear"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"
              >
                <ArrowLeft size={14} /> Back to Inventory
              </Link>
            </div>

            <PageHeader
              title={product.name}
              description={`${product.brand} · ${product.category}${product.subcategory ? ` / ${product.subcategory}` : ""}${product.subtitle ? ` — ${product.subtitle}` : ""}`}
            >
              <Button variant="outline" size="sm" onClick={() => setInfoOpen(true)}>
                <Info size={15} /> Info
              </Button>
              <Button variant="outline" size="sm" onClick={() => previewProduct(product.slug)}>
                <ExternalLink size={15} /> Preview
              </Button>
              <Button variant="dark" size="sm" onClick={() => openEdit(product)}>
                <Edit3 size={15} /> Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-destructive/40 text-destructive hover:bg-destructive-light"
                loading={deleteProduct.isPending}
                onClick={() => handleDelete(product)}
              >
                <Trash2 size={15} /> Delete
              </Button>
            </PageHeader>

            {/* Top summary grid */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Images */}
              <section className="space-y-3 rounded-xl border border-line bg-card p-4 shadow-card">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-surface">
                  <ProductImage
                    src={images[0]?.url || product.image}
                    alt={product.name}
                    category={product.category}
                    fallbackIcon={product.fallbackIcon}
                    sizes="(max-width: 1024px) 100vw, 360px"
                  />
                </div>
                {images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {images.slice(1, 5).map((img) => (
                      <div key={img.id} className="relative aspect-square overflow-hidden rounded-lg bg-surface ring-1 ring-line">
                        <ProductImage
                          src={img.url}
                          alt={img.alt || product.name}
                          category={product.category}
                          fallbackIcon={product.fallbackIcon}
                          sizes="80px"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Key metrics & metadata */}
              <section className="space-y-4 lg:col-span-2">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-line bg-card p-4 shadow-card">
                    <p className="text-xs font-medium text-muted">Retail Price</p>
                    <p className="mt-1.5 text-2xl font-bold tabular-nums text-ink">{formatMoney(product.price)}</p>
                  </div>
                  <div className="rounded-xl border border-line bg-card p-4 shadow-card">
                    <p className="text-xs font-medium text-muted">Purchase Stock</p>
                    <p className="mt-1.5 text-2xl font-bold tabular-nums text-ink">{product.stock}</p>
                    <p className="mt-0.5 text-xs text-muted">{product.inStock ? "In stock" : "Out of stock"}</p>
                  </div>
                  <div className="rounded-xl border border-line bg-card p-4 shadow-card">
                    <p className="text-xs font-medium text-muted">Rental</p>
                    <p className="mt-1.5 text-xl font-bold tabular-nums text-ink">
                      {product.isRentable && product.rentPricePerDay !== null
                        ? `${formatMoney(product.rentPricePerDay)}/night`
                        : "Buy only"}
                    </p>
                    {product.isRentable && (
                      <p className="mt-0.5 text-xs text-muted">{product.rentalStock} rental units</p>
                    )}
                  </div>
                  <div className="rounded-xl border border-line bg-card p-4 shadow-card">
                    <p className="text-xs font-medium text-muted">Rating</p>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-2xl font-bold tabular-nums text-ink">
                      <Star size={18} className="fill-warning text-warning" /> {product.rating.toFixed(1)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{product.reviewCount} reviews</p>
                  </div>
                </div>

                <div className="rounded-xl border border-line bg-card p-5 shadow-card">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="brand">{product.category}</Badge>
                    {product.badge && <Badge tone="info">{product.badge}</Badge>}
                    {product.featured && <Badge tone="sand">Featured</Badge>}
                    <Badge tone={product.isRentable ? "success" : "neutral"}>
                      {product.isRentable ? "Rentable" : "Purchase Only"}
                    </Badge>
                  </div>

                  <h2 className="mt-4 font-heading text-base font-semibold text-ink">Description & Overview</h2>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted">
                    {product.description || "No description provided."}
                  </p>
                  {product.overview && product.overview.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-line pt-3 text-sm leading-relaxed text-muted">
                      {product.overview.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Colors</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {product.colors.length ? (
                          product.colors.map((c) => (
                            <Badge key={c} tone="neutral">
                              {c}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Sizes</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {product.sizes.length ? (
                          product.sizes.map((s) => (
                            <Badge key={s} tone="neutral">
                              {s}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Activities</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {product.activities.length ? (
                          product.activities.map((a) => (
                            <Badge key={a} tone="brand">
                              {a}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Feature Tags</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {product.featureTags.length ? (
                          product.featureTags.map((f) => (
                            <Badge key={f} tone="info">
                              {f}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Specs, Features & Included */}
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-xl border border-line bg-card p-5 shadow-card">
                <h2 className="font-heading text-base font-semibold text-ink">Specifications</h2>
                {specEntries.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">No specifications recorded.</p>
                ) : (
                  <dl className="mt-3 divide-y divide-line text-sm">
                    {specEntries.map(([key, val]) => (
                      <div key={key} className="flex items-start justify-between gap-4 py-2.5">
                        <dt className="text-muted">{key}</dt>
                        <dd className="text-right font-medium text-ink">{val}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>

              <section className="space-y-5 rounded-xl border border-line bg-card p-5 shadow-card">
                <div>
                  <h2 className="font-heading text-base font-semibold text-ink">Features</h2>
                  {product.features.length === 0 ? (
                    <p className="mt-2 text-sm text-muted">No feature bullets recorded.</p>
                  ) : (
                    <ul className="mt-2.5 space-y-2 text-sm text-muted">
                      {product.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-success" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {!!product.featureHighlights?.length && (
                  <div className="border-t border-line pt-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Highlights</h3>
                    <div className="mt-2 space-y-2">
                      {(product.featureHighlights ?? []).map((h, idx) => (
                        <div key={idx} className="rounded-lg bg-surface/60 p-3 text-xs">
                          <p className="font-semibold text-ink">{h.title}</p>
                          <p className="mt-0.5 text-muted">{h.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t border-line pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">What&apos;s Included</h3>
                  {product.included.length === 0 ? (
                    <p className="mt-1.5 text-sm text-muted">—</p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {product.included.map((item, idx) => (
                        <Badge key={idx} tone="neutral">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Reviews for this gear */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 font-heading text-lg font-semibold text-ink">
                  <MessageSquareQuote size={18} className="text-brand-600 dark:text-brand-300" />
                  Customer Reviews ({product.reviewCount})
                </h2>
                <div className="flex items-center gap-2">
                  <Link
                    href="/admin/reviews"
                    className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
                  >
                    Manage all reviews
                  </Link>
                  <Button size="sm" variant="dark" onClick={() => openCreateReview(product)}>
                    Add Review
                  </Button>
                </div>
              </div>

              <QueryState
                query={reviewsQuery}
                isEmpty={(d) => d.items.length === 0}
                empty={{ title: "No reviews for this gear yet" }}
              >
                {(page) => (
                  <div className="overflow-x-auto rounded-xl border border-line bg-card shadow-card">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Reviewer</th>
                          <th className="px-4 py-3 font-semibold">Rating</th>
                          <th className="px-4 py-3 font-semibold">Review</th>
                          <th className="px-4 py-3 font-semibold">Date</th>
                          <th className="px-4 py-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {page.items.map((rev) => (
                          <tr key={rev.id} className="transition hover:bg-surface/60">
                            <td className="px-4 py-3 font-medium text-ink">{rev.userName}</td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-ink">
                                <Star size={13} className="fill-warning text-warning" /> {rev.rating}
                              </span>
                            </td>
                            <td className="max-w-sm px-4 py-3">
                              {rev.title && <div className="truncate font-semibold text-ink">{rev.title}</div>}
                              <div className="truncate text-xs text-muted">{rev.body}</div>
                            </td>
                            <td className="px-4 py-3 text-xs text-muted">{formatDate(rev.createdAt)}</td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setInfoReview(rev)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-muted transition hover:border-brand-400 hover:text-ink"
                                  aria-label={`Info for review by ${rev.userName}`}
                                >
                                  <Info size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditReview(rev)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-ink transition hover:border-brand-400"
                                  aria-label={`Edit review by ${rev.userName}`}
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReview(rev)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-destructive transition hover:bg-destructive-light"
                                  aria-label={`Delete review by ${rev.userName}`}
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
            </section>

            {/* Modals */}
            {infoOpen && (
              <GearInfoModal
                product={product}
                onClose={() => setInfoOpen(false)}
                onEdit={() => openEdit(product)}
                onDelete={() => handleDelete(product)}
                onPreview={previewProduct}
              />
            )}
            {editOpen && (
              <ProductFormModal
                editing={product}
                form={productForm}
                categories={categories}
                pending={updateProduct.isPending}
                onChange={setProductForm}
                onSubmit={(e) => submitEdit(e, product)}
                onClose={() => setEditOpen(false)}
              />
            )}
            {infoReview && (
              <ReviewInfoModal
                review={infoReview}
                onClose={() => setInfoReview(null)}
                onEdit={openEditReview}
                onDelete={handleDeleteReview}
              />
            )}
            {reviewModalOpen && (
              <ReviewFormModal
                editing={editingReview}
                form={reviewForm}
                products={[product]}
                pending={createReview.isPending || updateReview.isPending}
                onChange={setReviewForm}
                onSubmit={submitReview}
                onClose={() => setReviewModalOpen(false)}
              />
            )}
          </div>
        );
      }}
    </QueryState>
  );
}
