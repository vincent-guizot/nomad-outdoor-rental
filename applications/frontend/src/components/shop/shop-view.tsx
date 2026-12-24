"use client";

import { ProductGrid } from "@/components/product/product-grid";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pagination, SkeletonList } from "@/components/ui/misc";
import { QueryState } from "@/components/QueryState";
import { useProducts } from "@/features/catalog/hooks";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { CatalogLayout } from "@/components/shop/catalog-layout";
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
  const filterState = useUrlFilters("featured");
  const { filters, update, reset } = filterState;
  const query = useProducts({ ...filters, limit: 12 });
  const { data, isFetching } = query;

  const panel = <FilterPanel filters={filters} update={update} mode="shop" />;

  return (
    <CatalogLayout
      filterState={filterState}
      pagination={data?.pagination}
      noun="products"
      sortOptions={SORT_OPTIONS}
      panel={panel}
      gapClass="gap-7"
    >
      <QueryState
        query={query}
        loading={
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <SkeletonList count={6} className="aspect-[4/5]" />
          </div>
        }
        errorTitle="Couldn't load products"
        isEmpty={(page) => !page.items.length}
        empty={{
          icon: <PackageSearch size={26} />,
          title: "No gear matches those filters",
          description:
            "Try removing a filter or searching for something broader.",
          action: (
            <Button variant="dark" onClick={reset}>
              Clear filters
            </Button>
          ),
        }}
      >
        {(page) => (
          <div
            className={
              isFetching
                ? "opacity-60 transition-opacity"
                : "transition-opacity"
            }
          >
            <ProductGrid
              products={page.items}
              className="md:grid-cols-3"
              priceClassName="text-lg font-bold"
            />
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
    </CatalogLayout>
  );
}
