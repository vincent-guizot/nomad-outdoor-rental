"use client";

import { useState } from "react";
import { Edit3, PackagePlus, Trash2 } from "lucide-react";
import { QueryState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Badge, PageHeader } from "@/components/ui/misc";
import { EMPTY_CATEGORY_FORM, type CategoryFormState } from "@/constants/admin";
import { useCreateCategory, useDeleteCategory, useUpdateCategory } from "@/features/admin/hooks";
import { useCategories } from "@/features/catalog/hooks";
import { messageFor } from "@/lib/error-messages";
import { toast } from "@/store/toast-store";
import type { CategoryUpsertInput } from "@/types/admin";
import type { Category } from "@/types/catalog";
import { CategoryFormModal } from "./admin-modals";

export function AdminCategoriesView() {
  const categoriesQuery = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState<CategoryFormState>(EMPTY_CATEGORY_FORM);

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

  return (
    <div className="space-y-4">
      <PageHeader
        title="Categories"
        description="Organize product categories displayed across Shop and Navigation."
      >
        <Button onClick={openCreateCategory} variant="dark">
          <PackagePlus size={17} /> Add Category
        </Button>
      </PageHeader>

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
    </div>
  );
}
