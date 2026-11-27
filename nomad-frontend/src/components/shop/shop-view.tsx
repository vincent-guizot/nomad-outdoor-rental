"use client";

import { useState } from "react";
import { PackageSearch } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Pagination, Skeleton } from "@/components/ui/misc";
import { QueryState } from "@/components/QueryState";
import { pageRange } from "@/helpers/pagination";
import { useProducts } from "@/features/catalog/hooks";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { CatalogToolbar, FilterDrawer } from "./catalog-toolbar";
import { FilterPanel } from "./filter-panel";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "popular", label: "Most Popular" },
  { value: "rating", label: "Top Rated" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export function ShopView() {
  const { filters, update, reset, activeCount } = useUrlFilters("featured");
  const [drawer, setDrawer] = useState(false);
  const query = useProducts({ ...filters, limit: 12 });
  const { data, isFetching } = query;
  const range = data ? pageRange(data.pagination) : { from: 0, to: 0 };

  const panel = <FilterPanel filters={filters} update={update} mode="shop" />;

  return (
    <>
      <CatalogToolbar
        from={range.from}
        to={range.to}
        total={data?.pagination.total ?? 0}
        noun="products"
        sort={filters.sort}
        sortOptions={SORT_OPTIONS}
        onSort={(sort) => update({ sort })}
        onOpenFilters={() => setDrawer(true)}
        activeCount={activeCount}
        onReset={reset}
        query={filters.q}
        onClearQuery={() => update({ q: "" })}
      />
      <div className="flex gap-7">
        <aside aria-label="Filters" className="hidden w-[200px] shrink-0 lg:block">
          {panel}
        </aside>
        <FilterDrawer open={drawer} onClose={() => setDrawer(false)}>
          {panel}
        </FilterDrawer>

        <div className="min-w-0 flex-1">
          <QueryState
            query={query}
            loading={
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-[4/5]" />
                ))}
              </div>
            }
            errorTitle="Couldn't load products"
            isEmpty={(page) => !page.items.length}
            empty={{
              icon: <PackageSearch size={26} />,
              title: "No gear matches those filters",
              description: "Try removing a filter or searching for something broader.",
              action: (
                <Button variant="dark" onClick={reset}>
                  Clear filters
                </Button>
              ),
            }}
          >
            {(page) => (
              <div className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                  {page.items.map((p) => (
                    <ProductCard key={p.id} product={p} imageClass="aspect-[1/0.92]" />
                  ))}
                </div>
                <div className="mt-8">
                  <Pagination
                    page={page.pagination.page}
                    totalPages={page.pagination.totalPages}
                    onChange={(n) => {
                      update({ page: n }, { resetPage: false });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  />
                </div>
              </div>
            )}
          </QueryState>
        </div>
      </div>
    </>
  );
}
