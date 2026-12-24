"use client";

import { useState, type ReactNode } from "react";
import type { useUrlFilters } from "@/hooks/use-url-filters";
import type { Pagination } from "@/types/api";
import { pageRange } from "@/helpers/pagination";
import { CatalogToolbar, FilterDrawer } from "./catalog-toolbar";

interface CatalogLayoutProps {
  filterState: ReturnType<typeof useUrlFilters>;
  pagination?: Pagination;
  noun: string;
  sortOptions: { value: string; label: string }[];
  panel: ReactNode;
  children: ReactNode;
  gapClass: string;
}

export function CatalogLayout({
  filterState,
  pagination,
  noun,
  sortOptions,
  panel,
  children,
  gapClass,
}: CatalogLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { filters, update, reset, activeCount } = filterState;
  const range = pagination ? pageRange(pagination) : { from: 0, to: 0 };

  return (
    <>
      <CatalogToolbar
        {...range}
        total={pagination?.total ?? 0}
        noun={noun}
        sort={filters.sort}
        sortOptions={sortOptions}
        onSort={(sort) => update({ sort })}
        onOpenFilters={() => setDrawerOpen(true)}
        activeCount={activeCount}
        onReset={reset}
        query={filters.q}
        onClearQuery={() => update({ q: "" })}
      />
      <div className={`flex ${gapClass}`}>
        <div className="min-w-0 flex-1">{children}</div>
        <aside
          aria-label="Filters"
          className="hidden w-[200px] shrink-0 lg:block"
        >
          {panel}
        </aside>
        <FilterDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          {panel}
        </FilterDrawer>
      </div>
    </>
  );
}
