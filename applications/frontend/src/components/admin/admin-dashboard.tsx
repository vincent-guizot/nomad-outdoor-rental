"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Box,
  DollarSign,
  Edit3,
  ExternalLink,
  Layers,
  PackagePlus,
  ReceiptText,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { QueryState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";
import { Badge, Breadcrumb, PageHeader, Pagination } from "@/components/ui/misc";
import {
  useAdminOverview,
  useAdminTransactions,
  useAdminUsers,
  useCreateCategory,
  useCreateProduct,
  useDeleteCategory,
  useDeleteProduct,
  useUpdateAdminTransaction,
  useUpdateCategory,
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

type AdminTab = "products" | "transactions" | "categories" | "users";

const STATUS_OPTIONS: Record<AdminTransaction["type"], string[]> = {
  order: ["processing", "shipped", "delivered", "returned", "cancelled"],
  rental: ["upcoming", "active", "completed", "cancelled"],
  return: ["requested", "refunded", "cancelled"],
};

interface ProductFormState {
  name: string;
  brand: string;
  category: string;
  subtitle: string;
  price: string;
  stock: string;
  isRentable: boolean;
  rentPricePerDay: string;
  rentalStock: string;
  badge: string;
  featured: boolean;
  image: string;
  colors: string;
  sizes: string;
  description: string;
}

function toProductForm(product: Product | null, defaultCategory: string): ProductFormState {
  if (!product) {
    return {
      name: "",
      brand: "",
      category: defaultCategory,
      subtitle: "",
      price: "",
      stock: "15",
      isRentable: false,
      rentPricePerDay: "",
      rentalStock: "0",
      badge: "",
      featured: false,
      image: "",
      colors: "",
      sizes: "",
      description: "",
    };
  }
  return {
    name: product.name,
    brand: product.brand,
    category: product.category,
    subtitle: product.subtitle ?? "",
    price: String(product.price),
    stock: String(product.stock),
    isRentable: product.isRentable,
    rentPricePerDay: product.rentPricePerDay !== null ? String(product.rentPricePerDay) : "",
    rentalStock: String(product.rentalStock),
    badge: product.badge ?? "",
    featured: product.featured,
    image: product.image ?? "",
    colors: (product.colors ?? []).join(", "),
    sizes: (product.sizes ?? []).join(", "),
    description: product.description ?? "",
  };
}

export function AdminDashboard() {
  const [tab, setTab] = useState<AdminTab>("products");

  // Products tab state
  const [productSearch, setProductSearch] = useState("");
  const debouncedProductSearch = useDebouncedValue(productSearch.trim(), 250);
  const [productCategory, setProductCategory] = useState("");
  const [productPage, setProductPage] = useState(1);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);

  // Transactions tab state
  const [txSearch, setTxSearch] = useState("");
  const debouncedTxSearch = useDebouncedValue(txSearch.trim(), 250);
  const [txType, setTxType] = useState("all");
  const [txPage, setTxPage] = useState(1);

  // Categories tab state
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  // Users tab state
  const [userSearch, setUserSearch] = useState("");
  const debouncedUserSearch = useDebouncedValue(userSearch.trim(), 250);
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [userPage, setUserPage] = useState(1);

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
    {
      type: txType,
      q: debouncedTxSearch || undefined,
      page: txPage,
      limit: 10,
    },
    tab === "transactions",
  );
  const usersQuery = useAdminUsers(
    {
      q: debouncedUserSearch || undefined,
      role: userRoleFilter || undefined,
      page: userPage,
      limit: 12,
    },
    tab === "users",
  );

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const updateTransaction = useUpdateAdminTransaction();

  const categories = categoriesQuery.data ?? [];
  const defaultCategory = categories[0]?.slug ?? "tents";
  const [productForm, setProductForm] = useState<ProductFormState>(() => toProductForm(null, defaultCategory));
  const [categoryForm, setCategoryForm] = useState<{ name: string; slug: string; icon: string; tagline: string; image: string }>({
    name: "",
    slug: "",
    icon: "camping",
    tagline: "",
    image: "",
  });

  function openCreateProduct() {
    setEditingProduct(null);
    setProductForm(toProductForm(null, categories[0]?.slug ?? "tents"));
    setProductModalOpen(true);
  }

  function openEditProduct(product: Product) {
    setEditingProduct(product);
    setProductForm(toProductForm(product, categories[0]?.slug ?? "tents"));
    setProductModalOpen(true);
  }

  function submitProductForm(e: React.FormEvent) {
    e.preventDefault();
    const price = Number(productForm.price);
    const stock = Number(productForm.stock);
    const rentalStock = Number(productForm.rentalStock || 0);
    const rentPricePerDay = productForm.isRentable && productForm.rentPricePerDay.trim()
      ? Number(productForm.rentPricePerDay)
      : null;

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

  function openCreateCategory() {
    setEditingCategory(null);
    setCategoryForm({ name: "", slug: "", icon: "camping", tagline: "", image: "" });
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

  function handleStatusChange(tx: AdminTransaction, nextStatus: string) {
    if (nextStatus === tx.status) return;
    updateTransaction.mutate(
      { id: tx.id, body: { status: nextStatus } },
      {
        onSuccess: (updated) => toast.success(`Updated ${updated.number} to ${updated.status}`),
        onError: (err) => toast.error(messageFor(err)),
      },
    );
  }

  const overview = overviewQuery.data;

  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Admin Console" }]} />
      <PageHeader
        title="Admin Console"
        description="Manage outdoor gear inventory, categories, customer orders, rentals, and returns."
      >
        <Button onClick={openCreateProduct} variant="dark">
          <PackagePlus size={17} /> Add Gear
        </Button>
      </PageHeader>

      {/* KPI Summary Strip */}
      <div className="mb-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-xl border border-line bg-card p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Catalog Gear</span>
            <Box size={16} className="text-brand-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{overview ? overview.totalProducts : "—"}</p>
          <p className="mt-1 text-xs text-muted">
            {overview ? `${overview.rentableProducts} rentable · ${overview.lowStockProducts} low stock` : "Loading…"}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-card p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Orders & Rentals</span>
            <ReceiptText size={16} className="text-info" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">
            {overview ? overview.totalOrders + overview.totalRentals : "—"}
          </p>
          <p className="mt-1 text-xs text-muted">
            {overview ? `${overview.totalOrders} purchases · ${overview.totalRentals} rentals` : "Loading…"}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-card p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Pending Returns</span>
            <AlertTriangle size={16} className="text-warning" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{overview ? overview.pendingReturns : "—"}</p>
          <p className="mt-1 text-xs text-muted">
            {overview ? `${overview.totalUsers} registered accounts` : "Loading…"}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-card p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Net Store Revenue</span>
            <DollarSign size={16} className="text-success" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">
            {overview ? formatMoney(overview.totalRevenue) : "—"}
          </p>
          <p className="mt-1 text-xs text-muted">Paid orders & rentals</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {[
          { id: "products" as const, label: "Gear & Inventory", icon: Box },
          { id: "transactions" as const, label: "All Transactions", icon: ReceiptText },
          { id: "categories" as const, label: "Categories", icon: Layers },
          { id: "users" as const, label: "Accounts", icon: Users },
        ].map((item) => (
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

      {/* TAB 1: PRODUCTS CRUD */}
      {tab === "products" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="min-w-[220px] flex-1 max-w-sm">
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
                <Pagination
                  page={page.pagination.page}
                  totalPages={page.pagination.totalPages}
                  onChange={setProductPage}
                />
              </>
            )}
          </QueryState>
        </section>
      )}

      {/* TAB 2: ALL TRANSACTIONS */}
      {tab === "transactions" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[240px] flex-1 max-w-md">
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

          <QueryState
            query={transactionsQuery}
            isEmpty={(d) => d.items.length === 0}
            empty={{ title: "No transactions found" }}
          >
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
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {page.items.map((tx) => (
                        <tr key={tx.id} className="transition hover:bg-surface/60">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-ink">{tx.number}</div>
                            <div className="text-xs text-muted">{formatDate(tx.createdAt)}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-ink">{tx.customer.name}</div>
                            <div className="text-xs text-muted">{tx.customer.email}</div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              tone={
                                tx.type === "rental"
                                  ? "info"
                                  : tx.type === "return"
                                    ? "warning"
                                    : "brand"
                              }
                            >
                              {tx.type}
                            </Badge>
                            <div className="mt-1 max-w-[230px] truncate text-xs text-muted">
                              {tx.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-semibold tabular-nums text-ink">
                            {formatSignedMoney(tx.total)}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              tone={
                                tx.paymentStatus === "paid"
                                  ? "success"
                                  : tx.paymentStatus === "pending"
                                    ? "warning"
                                    : "neutral"
                              }
                            >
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
                              {STATUS_OPTIONS[tx.type].map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination
                  page={page.pagination.page}
                  totalPages={page.pagination.totalPages}
                  onChange={setTxPage}
                />
              </>
            )}
          </QueryState>
        </section>
      )}

      {/* TAB 3: CATEGORIES CRUD */}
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
                  <div
                    key={cat.slug}
                    className="flex items-start justify-between gap-3 rounded-xl border border-line bg-card p-4 shadow-card"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-ink">{cat.name}</h3>
                      <p className="text-xs font-mono text-muted">{cat.slug}</p>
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

      {/* TAB 4: ACCOUNTS */}
      {tab === "users" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[220px] flex-1 max-w-sm">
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
                <Pagination
                  page={page.pagination.page}
                  totalPages={page.pagination.totalPages}
                  onChange={setUserPage}
                />
              </>
            )}
          </QueryState>
        </section>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingProduct ? "Edit gear" : "Add gear"}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-card p-6 shadow-lift">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-bold text-ink">
                {editingProduct ? `Edit "${editingProduct.name}"` : "Add New Outdoor Gear"}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close modal"
                className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={submitProductForm} className="mt-4 space-y-4">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="Product name *" htmlFor="prod-name">
                  <Input
                    id="prod-name"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Alpine Ridge 3P Tent"
                  />
                </Field>
                <Field label="Brand *" htmlFor="prod-brand">
                  <Input
                    id="prod-brand"
                    required
                    value={productForm.brand}
                    onChange={(e) => setProductForm((f) => ({ ...f, brand: e.target.value }))}
                    placeholder="e.g. Nomad Gear"
                  />
                </Field>
                <Field label="Category *" htmlFor="prod-cat">
                  <Select
                    id="prod-cat"
                    className="w-full"
                    value={productForm.category}
                    onChange={(e) => setProductForm((f) => ({ ...f, category: e.target.value }))}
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
                    value={productForm.subtitle}
                    onChange={(e) => setProductForm((f) => ({ ...f, subtitle: e.target.value }))}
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
                    value={productForm.price}
                    onChange={(e) => setProductForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="299.00"
                  />
                </Field>
                <Field label="Purchase stock *" htmlFor="prod-stock">
                  <Input
                    id="prod-stock"
                    type="number"
                    min="0"
                    required
                    value={productForm.stock}
                    onChange={(e) => setProductForm((f) => ({ ...f, stock: e.target.value }))}
                  />
                </Field>
              </div>

              <div className="rounded-xl border border-line bg-surface p-3.5 space-y-3">
                <div className="flex flex-wrap items-center gap-6">
                  <Checkbox
                    label="Available for rental"
                    checked={productForm.isRentable}
                    onChange={(e) => setProductForm((f) => ({ ...f, isRentable: e.target.checked }))}
                  />
                  <Checkbox
                    label="Featured on home & catalog"
                    checked={productForm.featured}
                    onChange={(e) => setProductForm((f) => ({ ...f, featured: e.target.checked }))}
                  />
                </div>
                {productForm.isRentable && (
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <Field label="Rent price / night (USD, blank = auto 4%)" htmlFor="prod-rent-price">
                      <Input
                        id="prod-rent-price"
                        type="number"
                        step="0.01"
                        min="1"
                        value={productForm.rentPricePerDay}
                        onChange={(e) => setProductForm((f) => ({ ...f, rentPricePerDay: e.target.value }))}
                        placeholder="Auto-calculated if empty"
                      />
                    </Field>
                    <Field label="Rental stock units" htmlFor="prod-rent-stock">
                      <Input
                        id="prod-rent-stock"
                        type="number"
                        min="0"
                        value={productForm.rentalStock}
                        onChange={(e) => setProductForm((f) => ({ ...f, rentalStock: e.target.value }))}
                      />
                    </Field>
                  </div>
                )}
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="Colors (comma-separated)" htmlFor="prod-colors">
                  <Input
                    id="prod-colors"
                    value={productForm.colors}
                    onChange={(e) => setProductForm((f) => ({ ...f, colors: e.target.value }))}
                    placeholder="Green, Orange"
                  />
                </Field>
                <Field label="Sizes (comma-separated)" htmlFor="prod-sizes">
                  <Input
                    id="prod-sizes"
                    value={productForm.sizes}
                    onChange={(e) => setProductForm((f) => ({ ...f, sizes: e.target.value }))}
                    placeholder="Regular, Long"
                  />
                </Field>
                <Field label="Badge (optional)" htmlFor="prod-badge">
                  <Input
                    id="prod-badge"
                    value={productForm.badge}
                    onChange={(e) => setProductForm((f) => ({ ...f, badge: e.target.value }))}
                    placeholder="Best Seller / New"
                  />
                </Field>
                <Field label="Image path (optional)" htmlFor="prod-image">
                  <Input
                    id="prod-image"
                    value={productForm.image}
                    onChange={(e) => setProductForm((f) => ({ ...f, image: e.target.value }))}
                    placeholder="/images/products/nomad-2p-tent.jpg"
                  />
                </Field>
              </div>

              <Field label="Description" htmlFor="prod-desc">
                <textarea
                  id="prod-desc"
                  rows={3}
                  className="field min-h-[84px] py-2.5"
                  value={productForm.description}
                  onChange={(e) => setProductForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Describe durability, weight, weather rating, and expedition use…"
                />
              </Field>

              <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
                <Button type="button" variant="outline" onClick={() => setProductModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="dark"
                  loading={createProduct.isPending || updateProduct.isPending}
                >
                  {editingProduct ? "Save Changes" : "Create Gear"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY CREATE / EDIT MODAL */}
      {categoryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingCategory ? "Edit category" : "Add category"}
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-lift">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-bold text-ink">
                {editingCategory ? `Edit "${editingCategory.name}"` : "New Category"}
              </h2>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                aria-label="Close modal"
                className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={submitCategoryForm} className="mt-4 space-y-3.5">
              <Field label="Category name *" htmlFor="cat-name">
                <Input
                  id="cat-name"
                  required
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Climbing Hardware"
                />
              </Field>
              {!editingCategory && (
                <Field label="Slug (optional, auto-generated if blank)" htmlFor="cat-slug">
                  <Input
                    id="cat-slug"
                    value={categoryForm.slug}
                    onChange={(e) => setCategoryForm((f) => ({ ...f, slug: e.target.value }))}
                    placeholder="climbing-hardware"
                  />
                </Field>
              )}
              <Field label="Icon name" htmlFor="cat-icon">
                <Input
                  id="cat-icon"
                  value={categoryForm.icon}
                  onChange={(e) => setCategoryForm((f) => ({ ...f, icon: e.target.value }))}
                  placeholder="tents_and_shelters"
                />
              </Field>
              <Field label="Tagline" htmlFor="cat-tagline">
                <Input
                  id="cat-tagline"
                  value={categoryForm.tagline}
                  onChange={(e) => setCategoryForm((f) => ({ ...f, tagline: e.target.value }))}
                  placeholder="Built for alpine ascents"
                />
              </Field>
              <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
                <Button type="button" variant="outline" onClick={() => setCategoryModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="dark"
                  loading={createCategory.isPending || updateCategory.isPending}
                >
                  {editingCategory ? "Save Category" : "Create Category"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
