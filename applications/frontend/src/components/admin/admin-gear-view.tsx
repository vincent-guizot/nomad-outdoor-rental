"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit3, ExternalLink, Info, PackagePlus, Search, Trash2 } from "lucide-react";
import { QueryState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Badge, PageHeader, Pagination } from "@/components/ui/misc";
import { toProductForm, type ProductFormState } from "@/constants/admin";
import { useCreateProduct, useDeleteProduct, useUpdateProduct } from "@/features/admin/hooks";
import { useCategories, useProducts } from "@/features/catalog/hooks";
import { formatMoney } from "@/helpers/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { messageFor } from "@/lib/error-messages";
import { toast } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import type { ProductUpsertInput } from "@/types/admin";
import type { Product } from "@/types/catalog";
import { GearInfoModal, ProductFormModal } from "./admin-modals";

export function AdminGearView() {
  const router = useRouter();
  const setAdminPreview = useUiStore((s) => s.setAdminPreview);

  const [productSearch, setProductSearch] = useState("");
  const debouncedSearch = useDebouncedValue(productSearch.trim(), 250);
  const [productCategory, setProductCategory] = useState("");
  const [productPage, setProductPage] = useState(1);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [infoProduct, setInfoProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);

  const categoriesQuery = useCategories();
  const productsQuery = useProducts({
    q: debouncedSearch || undefined,
    category: productCategory ? [productCategory] : undefined,
    page: productPage,
    limit: 10,
    sort: "-createdAt",
  });

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const categories = categoriesQuery.data ?? [];
  const defaultCategory = categories[0]?.slug ?? "tents";
  const [productForm, setProductForm] = useState<ProductFormState>(() => toProductForm(null, defaultCategory));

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

  function previewProduct(slug: string) {
    setAdminPreview(true);
    router.push(`/products/${slug}`);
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

  return (
    <div className="space-y-4">
      <PageHeader
        title="Gear & Inventory"
        description="Add, update pricing, manage purchase/rental stock, and control product visibility."
      >
        <Button onClick={openCreateProduct} variant="dark">
          <PackagePlus size={17} /> Add Gear
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-3">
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
                        <Link
                          href={`/admin/gear/${p.slug}`}
                          className="font-semibold text-ink hover:text-brand-700 hover:underline dark:hover:text-brand-300"
                        >
                          {p.name}
                        </Link>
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
                          <button
                            type="button"
                            onClick={() => setInfoProduct(p)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-muted transition hover:border-brand-400 hover:text-ink"
                            title="Quick info"
                            aria-label={`Info for ${p.name}`}
                          >
                            <Info size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => previewProduct(p.slug)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-muted transition hover:text-ink"
                            title="Preview storefront page"
                            aria-label={`Preview ${p.name}`}
                          >
                            <ExternalLink size={14} />
                          </button>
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

      {infoProduct && (
        <GearInfoModal
          product={infoProduct}
          onClose={() => setInfoProduct(null)}
          onEdit={openEditProduct}
          onDelete={handleDeleteProduct}
          onPreview={previewProduct}
        />
      )}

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
    </div>
  );
}
