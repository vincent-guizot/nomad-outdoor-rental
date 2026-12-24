"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit3, Info, MessageSquarePlus, Search, Star, Trash2 } from "lucide-react";
import { QueryState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { PageHeader, Pagination } from "@/components/ui/misc";
import { EMPTY_REVIEW_FORM, type ReviewFormState } from "@/constants/admin";
import {
  useAdminReviews,
  useCreateReview,
  useDeleteReview,
  useUpdateReview,
} from "@/features/admin/hooks";
import { useProducts } from "@/features/catalog/hooks";
import { formatDate } from "@/helpers/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { messageFor } from "@/lib/error-messages";
import { toast } from "@/store/toast-store";
import type { AdminReview } from "@/types/admin";
import { ReviewFormModal, ReviewInfoModal } from "./admin-modals";

export function AdminReviewsView() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 250);
  const [productFilter, setProductFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [page, setPage] = useState(1);

  const [infoReview, setInfoReview] = useState<AdminReview | null>(null);
  const [editingReview, setEditingReview] = useState<AdminReview | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ReviewFormState>(EMPTY_REVIEW_FORM);

  const productsQuery = useProducts({ sort: "name", page: 1, limit: 100 });
  const products = productsQuery.data?.items ?? [];

  const reviewsQuery = useAdminReviews(
    {
      q: debouncedSearch || undefined,
      productId: productFilter || undefined,
      rating: ratingFilter ? Number(ratingFilter) : undefined,
      page,
      limit: 12,
      sort: "-createdAt",
    },
    true,
  );

  const createReview = useCreateReview();
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();

  function openCreate() {
    setEditingReview(null);
    setForm({ ...EMPTY_REVIEW_FORM, productId: productFilter || products[0]?.id || "" });
    setModalOpen(true);
  }

  function openEdit(review: AdminReview) {
    setEditingReview(review);
    setForm({
      productId: review.productId,
      userName: review.userName,
      rating: String(review.rating),
      title: review.title ?? "",
      body: review.body,
    });
    setModalOpen(true);
  }

  function submitForm(e: React.FormEvent) {
    e.preventDefault();
    const rating = Number(form.rating);
    if (!editingReview && !form.productId) {
      toast.error("Please select a product.");
      return;
    }
    if (!form.userName.trim() || form.body.trim().length < 5) {
      toast.error("Enter reviewer name and at least 5 characters of review text.");
      return;
    }

    if (editingReview) {
      updateReview.mutate(
        {
          id: editingReview.id,
          body: {
            userName: form.userName.trim(),
            rating,
            title: form.title.trim() || null,
            body: form.body.trim(),
          },
        },
        {
          onSuccess: () => {
            toast.success("Updated review");
            setModalOpen(false);
          },
          onError: (err) => toast.error(messageFor(err)),
        },
      );
    } else {
      createReview.mutate(
        {
          productId: form.productId,
          userName: form.userName.trim(),
          rating,
          title: form.title.trim() || null,
          body: form.body.trim(),
        },
        {
          onSuccess: () => {
            toast.success("Created review");
            setModalOpen(false);
          },
          onError: (err) => toast.error(messageFor(err)),
        },
      );
    }
  }

  function handleDelete(review: AdminReview) {
    if (!window.confirm(`Delete review by "${review.userName}"?`)) return;
    deleteReview.mutate(review.id, {
      onSuccess: () => toast.success("Deleted review"),
      onError: (err) => toast.error(messageFor(err)),
    });
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Reviews"
        description="Moderate, inspect, create, edit, and delete product reviews across the Nomad catalog."
      >
        <Button onClick={openCreate} variant="dark">
          <MessageSquarePlus size={17} /> Add Review
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[220px] max-w-sm flex-1">
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search reviewer, product, title, or content…"
            icon={<Search size={17} />}
          />
        </div>
        <Select
          aria-label="Filter by product"
          value={productFilter}
          onChange={(e) => {
            setProductFilter(e.target.value);
            setPage(1);
          }}
          className="max-w-[240px]"
        >
          <option value="">All products</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by rating"
          value={ratingFilter}
          onChange={(e) => {
            setRatingFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)}>
              {r} ★
            </option>
          ))}
        </Select>
      </div>

      <QueryState
        query={reviewsQuery}
        isEmpty={(d) => d.items.length === 0}
        empty={{ title: "No reviews match this filter" }}
      >
        {(data) => (
          <>
            <div className="overflow-x-auto rounded-xl border border-line bg-card shadow-card">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Reviewer</th>
                    <th className="px-4 py-3 font-semibold">Product</th>
                    <th className="px-4 py-3 font-semibold">Rating</th>
                    <th className="px-4 py-3 font-semibold">Review</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.items.map((rev) => (
                    <tr key={rev.id} className="transition hover:bg-surface/60">
                      <td className="px-4 py-3 font-medium text-ink">{rev.userName}</td>
                      <td className="px-4 py-3">
                        {rev.productSlug ? (
                          <Link
                            href={`/admin/gear/${rev.productSlug}`}
                            className="font-medium text-brand-700 hover:underline dark:text-brand-300"
                          >
                            {rev.productName || rev.productSlug}
                          </Link>
                        ) : (
                          <span className="text-muted">{rev.productName || "—"}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-ink">
                          <Star size={13} className="fill-warning text-warning" /> {rev.rating}
                        </span>
                      </td>
                      <td className="max-w-xs px-4 py-3">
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
                            title="View review info"
                            aria-label={`Info for review by ${rev.userName}`}
                          >
                            <Info size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(rev)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-ink transition hover:border-brand-400"
                            aria-label={`Edit review by ${rev.userName}`}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(rev)}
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
            <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
          </>
        )}
      </QueryState>

      {infoReview && (
        <ReviewInfoModal
          review={infoReview}
          onClose={() => setInfoReview(null)}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      )}

      {modalOpen && (
        <ReviewFormModal
          editing={editingReview}
          form={form}
          products={products}
          pending={createReview.isPending || updateReview.isPending}
          onChange={setForm}
          onSubmit={submitForm}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
