"use client";

import { PackageSearch } from "lucide-react";
import { RentalCard } from "@/components/product/product-card";
import { CatalogLayout } from "@/components/shop/catalog-layout";
import { FilterPanel } from "@/components/shop/filter-panel";
import { Button } from "@/components/ui/button";
import { Pagination, Skeleton, SkeletonList } from "@/components/ui/misc";
import { QueryState } from "@/components/QueryState";
import { useProducts } from "@/features/catalog/hooks";
import { useHydrated } from "@/hooks/use-hydrated";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { pluralize, toISODate } from "@/helpers/format";
import { minReturnDate, useRentalStore } from "@/store/rental-store";

const SORT_OPTIONS = [
  { value: "rentPopular", label: "Popular" },
  { value: "rating", label: "Top Rated" },
  { value: "rent-asc", label: "Price: Low to High" },
  { value: "rent-desc", label: "Price: High to Low" },
];

function DatePickers() {
  const { pickupDate, returnDate, setDates } = useRentalStore();
  const hydrated = useHydrated();
  const today = toISODate(new Date());
  const nights = Math.round(
    (new Date(returnDate).getTime() - new Date(pickupDate).getTime()) / 864e5,
  );
  if (!hydrated) return <Skeleton className="mb-5 h-40" />;
  return (
    <section className="border-b border-line pb-5">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider">
        Pick-up & Return
      </h3>
      <label className="block text-xs text-muted">
        Pick-up Date
        <input
          type="date"
          min={today}
          value={pickupDate}
          onChange={(e) => setDates(e.target.value, returnDate)}
          className="field mt-1 h-10 text-sm"
        />
      </label>
      <label className="mt-3 block text-xs text-muted">
        Return Date
        <input
          type="date"
          min={minReturnDate(pickupDate)}
          value={returnDate}
          onChange={(e) => setDates(pickupDate, e.target.value)}
          className="field mt-1 h-10 text-sm"
        />
      </label>
      <p className="mt-2 text-xs text-muted">
        {nights > 0
          ? `Duration: ${pluralize(nights, "night")}`
          : "Return date must be after pick-up"}
      </p>
    </section>
  );
}

export function RentView() {
  const filterState = useUrlFilters("rentPopular");
  const { filters, update, reset } = filterState;
  const query = useProducts({ ...filters, rentable: true, limit: 12 });
  const { data } = query;

  const panel = (
    <FilterPanel filters={filters} update={update} mode="rent">
      <DatePickers />
      <div className="h-5" />
    </FilterPanel>
  );

  return (
    <div id="gear" className="scroll-mt-24">
      <CatalogLayout
        filterState={filterState}
        pagination={data?.pagination}
        noun="items"
        sortOptions={SORT_OPTIONS}
        panel={panel}
        gapClass="gap-6"
      >
        <QueryState
          query={query}
          loading={
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 min-[1800px]:grid-cols-4">
              <SkeletonList count={6} className="aspect-[4/5]" />
            </div>
          }
          errorTitle="Couldn't load rental gear"
          isEmpty={(page) => !page.items.length}
          empty={{
            icon: <PackageSearch size={26} />,
            title: "No rental gear matches",
            description: "Try a wider price range or another category.",
            action: (
              <Button variant="dark" onClick={reset}>
                Clear filters
              </Button>
            ),
          }}
        >
          {(page) => (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 min-[1800px]:grid-cols-4">
                {page.items.map((p, index) => (
                  <RentalCard key={p.id} product={p} index={index} />
                ))}
              </div>
              <div className="mt-8">
                <Pagination
                  page={page.pagination.page}
                  totalPages={page.pagination.totalPages}
                  onChange={(n) => update({ page: n }, { resetPage: false })}
                />
              </div>
            </>
          )}
        </QueryState>
      </CatalogLayout>
    </div>
  );
}
