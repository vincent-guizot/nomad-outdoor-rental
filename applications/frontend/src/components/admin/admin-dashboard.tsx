"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit3, ExternalLink, Eye, PackagePlus, Search, Ticket, Trash2 } from "lucide-react";
import { QueryState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Badge, Breadcrumb, PageHeader, Pagination } from "@/components/ui/misc";
import {
  ADMIN_STATUS_OPTIONS,
  ADMIN_TABS,
  EMPTY_CATEGORY_FORM,
  EMPTY_COUPON_FORM,
  toProductForm,
  type AdminTab,
  type CategoryFormState,
  type CouponFormState,
  type ProductFormState,
} from "@/constants/admin";
import {
  useAdminCoupons,
  useAdminOverview,
  useAdminTransactions,
  useAdminUsers,
  useCreateCategory,
  useCreateCoupon,
  useCreateProduct,
  useDeleteCategory,
  useDeleteCoupon,
  useDeleteProduct,
  useUpdateAdminTransaction,
  useUpdateCategory,
  useUpdateCoupon,
  useUpdateProduct,
} from "@/features/admin/hooks";
import { useCategories, useProducts } from "@/features/catalog/hooks";
import { cn } from "@/helpers/cn";
import { formatDate, formatMoney, formatSignedMoney } from "@/helpers/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { messageFor } from "@/lib/error-messages";
import { toast } from "@/store/toast-store";
import type { AdminTransaction, CategoryUpsertInput, ProductUpsertInput } from "@/types/admin";
import type { Category, Product } from "@/types/catalog";
import type { DiscountCoupon } from "@/types/checkout";
import { AdminKpiStrip } from "./admin-kpi-strip";
import { CategoryFormModal, CouponFormModal, ProductFormModal, TransactionDetailModal } from "./admin-modals";

export function AdminDashboard() {
  // ------------------------------------------------------------------ tab & filters
  const [tab, setTab] = useState<AdminTab>("products");

  const [productSearch, setProductSearch] = useState("");
  const debouncedProductSearch = useDebouncedValue(productSearch.trim(), 250);
  const [productCategory, setProductCategory] = useState("");
  const [productPage, setProductPage] = useState(1);

  const [txSearch, setTxSearch] = useState("");
  const debouncedTxSearch = useDebouncedValue(txSearch.trim(), 250);
  const [txType, setTxType] = useState("all");
  const [txPage, setTxPage] = useState(1);

  const [userSearch, setUserSearch] = useState("");
  const debouncedUserSearch = useDebouncedValue(userSearch.trim(), 250);
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [userPage, setUserPage] = useState(1);

  // ------------------------------------------------------------------ modals & drafts
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState<CategoryFormState>(EMPTY_CATEGORY_FORM);

  const [editingCoupon, setEditingCoupon] = useState<DiscountCoupon | null>(null);
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [couponForm, setCouponForm] = useState<CouponFormState>(EMPTY_COUPON_FORM);

  const [selectedTx, setSelectedTx] = useState<AdminTransaction | null>(null);
  const [txPaymentDraft, setTxPaymentDraft] = useState("paid");
  const [txNotesDraft, setTxNotesDraft] = useState("");

  // ------------------------------------------------------------------ queries & mutations
  const overviewQuery = useAdminOverview();
  const categoriesQuery = useCategories();
  const productsQuery = useProducts({
    q: debouncedProductSearch || undefined,
    category: productCategory ? [productCategory] : undefined,
    page: productPage,
    limit: 10,
    sort: "-createdAt",
  });
  const transactionsQuery = useAdminTransactions(
    { type: txType, q: debouncedTxSearch || undefined, page: txPage, limit: 10 },
    tab === "transactions",
  );
  const usersQuery = useAdminUsers(
    { q: debouncedUserSearch || undefined, role: userRoleFilter || undefined, page: userPage, limit: 12 },
    tab === "users",
  );
  const couponsQuery = useAdminCoupons(tab === "coupons");

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const updateTransaction = useUpdateAdminTransaction();
  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();

  const categories = categoriesQuery.data ?? [];
  const defaultCategory = categories[0]?.slug ?? "tents";
  const [productForm, setProductForm] = useState<ProductFormState>(() => toProductForm(null, defaultCategory));

  // ------------------------------------------------------------------ product handlers
  function openCreateProduct() {
    setEditingProduct(null);
    setProductForm(toProductForm(null, defaultCategory));
    setProductModalOpen(true);
  }

  function openEditProduct(product: Product) {
    setEditingProduct(product);
    setProductForm(toProductForm(product, defaultCategory));
    setProductModalOpen(true);
  }

  function submitProductForm(e: React.FormEvent) {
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

    if (editingProduct) {
      updateProduct.mutate(
        { id: editingProduct.id, body: payload },
        {
          onSuccess: (saved) => {
            toast.success(`Updated "${saved.name}"`);
            setProductModalOpen(false);
          },
          onError: (err) => toast.error(messageFor(err)),
        },
      );
    } else {
      createProduct.mutate(payload, {
        onSuccess: (saved) => {
          toast.success(`Added "${saved.name}" to catalog`);
          setProductModalOpen(false);
        },
        onError: (err) => toast.error(messageFor(err)),
      });
    }
  }

  function handleDeleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.name}" from Nomad catalog?`)) return;
    deleteProduct.mutate(product.id, {
      onSuccess: () => toast.success(`Deleted "${product.name}"`),
      onError: (err) => toast.error(messageFor(err)),
    });
  }

  // ------------------------------------------------------------------ category handlers
  function openCreateCategory() {
    setEditingCategory(null);
    setCategoryForm(EMPTY_CATEGORY_FORM);
    setCategoryModalOpen(true);
  }

  function openEditCategory(cat: Category) {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon ?? "camping",
      tagline: cat.tagline ?? "",
      image: cat.image ?? "",
    });
    setCategoryModalOpen(true);
  }

  function submitCategoryForm(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryForm.name.trim()) {
      toast.error("Enter a category name.");
      return;
    }
    const payload: CategoryUpsertInput = {
      name: categoryForm.name.trim(),
      ...(categoryForm.slug.trim() ? { slug: categoryForm.slug.trim() } : {}),
      icon: categoryForm.icon.trim() || "camping",
      tagline: categoryForm.tagline.trim() || null,
      image: categoryForm.image.trim() || null,
    };
    if (editingCategory) {
      updateCategory.mutate(
        { slug: editingCategory.slug, body: payload },
        {
          onSuccess: (saved) => {
            toast.success(`Updated category "${saved.name}"`);
            setCategoryModalOpen(false);
          },
          onError: (err) => toast.error(messageFor(err)),
        },
      );
    } else {
      createCategory.mutate(payload, {
        onSuccess: (saved) => {
          toast.success(`Created category "${saved.name}"`);
          setCategoryModalOpen(false);
        },
        onError: (err) => toast.error(messageFor(err)),
      });
    }
  }

  function handleDeleteCategory(cat: Category) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    deleteCategory.mutate(cat.slug, {
      onSuccess: () => toast.success(`Deleted category "${cat.name}"`),
      onError: (err) => toast.error(messageFor(err)),
    });
  }

  // ------------------------------------------------------------------ coupon handlers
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

  // ------------------------------------------------------------------ transaction handlers
  function openTransactionModal(tx: AdminTransaction) {
    setSelectedTx(tx);
    setTxPaymentDraft(tx.paymentStatus);
    setTxNotesDraft(tx.notes ?? "");
  }

  function applyTransactionUpdate(
    tx: AdminTransaction,
    body: { status?: string; paymentStatus?: string; notes?: string | null },
    successMessage?: string,
  ) {
    updateTransaction.mutate(
      { id: tx.id, body },
      {
        onSuccess: (updated) => {
          toast.success(successMessage ?? `Updated ${updated.number} to ${updated.status}`);
          setSelectedTx((curr) => (curr && curr.id === updated.id ? updated : curr));
          setTxPaymentDraft(updated.paymentStatus);
          setTxNotesDraft(updated.notes ?? "");
        },
        onError: (err) => toast.error(messageFor(err)),
      },
    );
  }

  function handleStatusChange(tx: AdminTransaction, nextStatus: string) {
    if (nextStatus === tx.status) return;
    applyTransactionUpdate(tx, { status: nextStatus });
  }

  // ------------------------------------------------------------------ render
  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Admin Console" }]} />
      <PageHeader
        title="Admin Console"
        description="Manage outdoor gear inventory, categories, coupons, customer orders, rentals, and returns."
      >
        <Button onClick={openCreateProduct} variant="dark">
          <PackagePlus size={17} /> Add Gear
        </Button>
      </PageHeader>

      <AdminKpiStrip overview={overviewQuery.data} />

      <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {ADMIN_TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition",
              tab === item.id
                ? "bg-brand-800 text-white shadow-sm"
                : "border border-line bg-card text-ink hover:bg-surface",
            )}
          >
            <item.icon size={16} />
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUCTS */}
      {tab === "products" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="min-w-[220px] max-w-sm flex-1">
                <Input
                  value={productSearch}
                  onChange={(e) => {
                    setProductSearch(e.target.value);
                    setProductPage(1);
                  }}
                  placeholder="Search gear name, brand, or category…"
                  icon={<Search size={17} />}
                />
              </div>
              <Select
                aria-label="Filter by category"
                value={productCategory}
                onChange={(e) => {
                  setProductCategory(e.target.value);
                  setProductPage(1);
                }}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <Button onClick={openCreateProduct} size="sm" variant="primary">
              <PackagePlus size={16} /> New Gear
            </Button>
          </div>

          <QueryState query={productsQuery} isEmpty={(d) => d.items.length === 0} empty={{ title: "No gear matches this filter" }}>
            {(page) => (
              <>
                <div className="overflow-x-auto rounded-xl border border-line bg-card shadow-card">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Gear</th>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold">Retail Price</th>
                        <th className="px-4 py-3 font-semibold">Stock</th>
                        <th className="px-4 py-3 font-semibold">Rental</th>
                        <th className="px-4 py-3 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {page.items.map((p) => (
                        <tr key={p.id} className="transition hover:bg-surface/60">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-ink">{p.name}</div>
                            <div className="text-xs text-muted">
                              {p.brand} · <span className="font-mono">{p.slug}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 capitalize text-ink">{p.category}</td>
                          <td className="px-4 py-3 font-medium tabular-nums text-ink">{formatMoney(p.price)}</td>
                          <td className="px-4 py-3 tabular-nums">
                            <Badge tone={p.stock === 0 ? "warning" : p.stock <= 5 ? "sand" : "success"}>
                              {p.stock} in stock
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted">
                            {p.isRentable && p.rentPricePerDay !== null
                              ? `${formatMoney(p.rentPricePerDay)}/night (${p.rentalStock} units)`
                              : "Purchase only"}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                href={`/products/${p.slug}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-muted transition hover:text-ink"
                                title="View product page"
                              >
                                <ExternalLink size={14} />
                              </Link>
                              <button
                                type="button"
                                onClick={() => openEditProduct(p)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-ink transition hover:border-brand-400"
                                aria-label={`Edit ${p.name}`}
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-destructive transition hover:bg-destructive-light"
                                aria-label={`Delete ${p.name}`}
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
                <Pagination page={page.pagination.page} totalPages={page.pagination.totalPages} onChange={setProductPage} />
              </>
            )}
          </QueryState>
        </section>
      )}

      {/* TAB 2: TRANSACTIONS */}
      {tab === "transactions" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[240px] max-w-md flex-1">
              <Input
                value={txSearch}
                onChange={(e) => {
                  setTxSearch(e.target.value);
                  setTxPage(1);
                }}
                placeholder="Search order #, customer name, or email…"
                icon={<Search size={17} />}
              />
            </div>
            <Select
              aria-label="Filter transaction type"
              value={txType}
              onChange={(e) => {
                setTxType(e.target.value);
                setTxPage(1);
              }}
            >
              <option value="all">All types</option>
              <option value="order">Orders</option>
              <option value="rental">Rentals</option>
              <option value="return">Returns</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </div>

          <QueryState query={transactionsQuery} isEmpty={(d) => d.items.length === 0} empty={{ title: "No transactions found" }}>
            {(page) => (
              <>
                <div className="overflow-x-auto rounded-xl border border-line bg-card shadow-card">
                  <table className="w-full min-w-[860px] text-left text-sm">
                    <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Number & Date</th>
                        <th className="px-4 py-3 font-semibold">Customer</th>
                        <th className="px-4 py-3 font-semibold">Type & Items</th>
                        <th className="px-4 py-3 font-semibold">Total</th>
                        <th className="px-4 py-3 font-semibold">Payment</th>
                        <th className="px-4 py-3 font-semibold">Fulfillment Status</th>
                        <th className="px-4 py-3 text-right font-semibold">Manage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {page.items.map((tx) => (
                        <tr key={tx.id} className="transition hover:bg-surface/60">
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => openTransactionModal(tx)}
                              className="text-left font-semibold text-ink hover:text-brand-700 hover:underline dark:hover:text-brand-300"
                            >
                              {tx.number}
                            </button>
                            <div className="text-xs text-muted">{formatDate(tx.createdAt)}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-ink">{tx.customer.name}</div>
                            <div className="text-xs text-muted">{tx.customer.email}</div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge tone={tx.type === "rental" ? "info" : tx.type === "return" ? "warning" : "brand"}>
                              {tx.type}
                            </Badge>
                            <div className="mt-1 max-w-[230px] truncate text-xs text-muted">
                              {tx.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-semibold tabular-nums text-ink">{formatSignedMoney(tx.total)}</td>
                          <td className="px-4 py-3">
                            <Badge tone={tx.paymentStatus === "paid" ? "success" : tx.paymentStatus === "pending" ? "warning" : "neutral"}>
                              {tx.paymentStatus}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Select
                              aria-label={`Status for ${tx.number}`}
                              value={tx.status}
                              onChange={(e) => handleStatusChange(tx, e.target.value)}
                              disabled={updateTransaction.isPending}
                              className="h-9 text-xs capitalize"
                            >
                              {ADMIN_STATUS_OPTIONS[tx.type].map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </Select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => openTransactionModal(tx)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 text-xs font-medium text-ink transition hover:border-brand-400 hover:bg-surface"
                              aria-label={`Manage ${tx.number}`}
                            >
                              <Eye size={14} /> Manage
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination page={page.pagination.page} totalPages={page.pagination.totalPages} onChange={setTxPage} />
              </>
            )}
          </QueryState>
        </section>
      )}

      {/* TAB 3: CATEGORIES */}
      {tab === "categories" && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Organize product categories displayed across Shop and Navigation.</p>
            <Button onClick={openCreateCategory} size="sm" variant="primary">
              <PackagePlus size={16} /> Add Category
            </Button>
          </div>
          <QueryState query={categoriesQuery} isEmpty={(list) => list.length === 0} empty={{ title: "No categories" }}>
            {(list) => (
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((cat) => (
                  <div key={cat.slug} className="flex items-start justify-between gap-3 rounded-xl border border-line bg-card p-4 shadow-card">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-ink">{cat.name}</h3>
                      <p className="font-mono text-xs text-muted">{cat.slug}</p>
                      {cat.tagline && <p className="mt-1.5 line-clamp-2 text-xs text-muted">{cat.tagline}</p>}
                      <div className="mt-2">
                        <Badge tone="neutral">{cat.productCount ?? 0} products</Badge>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditCategory(cat)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-ink transition hover:border-brand-400"
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-destructive transition hover:bg-destructive-light"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </QueryState>
        </section>
      )}

      {/* TAB 4: COUPONS */}
      {tab === "coupons" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">Manage promotional discount vouchers stored in the database and shown in the Cart.</p>
            <Button onClick={openCreateCoupon} size="sm" variant="primary">
              <Ticket size={16} /> Add Coupon
            </Button>
          </div>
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
        </section>
      )}

      {/* TAB 5: ACCOUNTS */}
      {tab === "users" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[220px] max-w-sm flex-1">
              <Input
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setUserPage(1);
                }}
                placeholder="Search name or email…"
                icon={<Search size={17} />}
              />
            </div>
            <Select
              aria-label="Filter by role"
              value={userRoleFilter}
              onChange={(e) => {
                setUserRoleFilter(e.target.value);
                setUserPage(1);
              }}
            >
              <option value="">All roles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="MEMBER">MEMBER</option>
            </Select>
          </div>
          <QueryState query={usersQuery} isEmpty={(d) => d.items.length === 0} empty={{ title: "No accounts found" }}>
            {(page) => (
              <>
                <div className="overflow-x-auto rounded-xl border border-line bg-card shadow-card">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Name</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Role</th>
                        <th className="px-4 py-3 font-semibold">Orders</th>
                        <th className="px-4 py-3 font-semibold">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {page.items.map((u) => (
                        <tr key={u.id} className="hover:bg-surface/60">
                          <td className="px-4 py-3 font-medium text-ink">{u.name}</td>
                          <td className="px-4 py-3 text-muted">{u.email}</td>
                          <td className="px-4 py-3">
                            <Badge tone={u.role === "ADMIN" ? "dark" : "brand"}>{u.role}</Badge>
                          </td>
                          <td className="px-4 py-3 tabular-nums text-ink">{u.orderCount}</td>
                          <td className="px-4 py-3 text-xs text-muted">{formatDate(u.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination page={page.pagination.page} totalPages={page.pagination.totalPages} onChange={setUserPage} />
              </>
            )}
          </QueryState>
        </section>
      )}

      {/* MODALS */}
      {productModalOpen && (
        <ProductFormModal
          editing={editingProduct}
          form={productForm}
          categories={categories}
          pending={createProduct.isPending || updateProduct.isPending}
          onChange={setProductForm}
          onSubmit={submitProductForm}
          onClose={() => setProductModalOpen(false)}
        />
      )}
      {categoryModalOpen && (
        <CategoryFormModal
          editing={editingCategory}
          form={categoryForm}
          pending={createCategory.isPending || updateCategory.isPending}
          onChange={setCategoryForm}
          onSubmit={submitCategoryForm}
          onClose={() => setCategoryModalOpen(false)}
        />
      )}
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
      {selectedTx && (
        <TransactionDetailModal
          tx={selectedTx}
          paymentDraft={txPaymentDraft}
          notesDraft={txNotesDraft}
          pending={updateTransaction.isPending}
          onPaymentDraftChange={setTxPaymentDraft}
          onNotesDraftChange={setTxNotesDraft}
          onStatusChange={handleStatusChange}
          onApplyUpdate={applyTransactionUpdate}
          onClose={() => setSelectedTx(null)}
        />
      )}
    </div>
  );
}
