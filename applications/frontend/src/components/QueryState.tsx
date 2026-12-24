"use client";

import type { ReactNode } from "react";
import { RefreshCw, ServerCrash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { messageFor } from "@/lib/error-messages";

interface QueryLike<T> {
  data: T | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  refetch?: () => unknown;
  isFetching?: boolean;
}

export interface EmptyConfig {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

/**
 * Satu cara untuk state loading, error, dan kosong di semua layar.
 *
 *   <QueryState query={cartQuery} isEmpty={(c) => !c.items.length} empty={{ title: "Your cart is empty" }}>
 *     {(cart) => <CartTable cart={cart} />}
 *   </QueryState>
 *
 * Harus dirender dari Client Component (menerima callback `onRetry`/children function).
 */
export function QueryState<T>({
  query,
  children,
  isEmpty,
  empty,
  loading,
  errorTitle = "We couldn't load this",
  className,
}: {
  query: QueryLike<T>;
  children: (data: T) => ReactNode;
  isEmpty?: (data: T) => boolean;
  empty?: EmptyConfig;
  loading?: ReactNode;
  errorTitle?: string;
  className?: string;
}) {
  if (query.isLoading) return <>{loading ?? <Skeleton className="h-64" />}</>;

  if (query.isError || query.data === undefined) {
    if (!query.isError) return <>{loading ?? <Skeleton className="h-64" />}</>;
    return (
      <EmptyState
        className={className}
        icon={<ServerCrash size={26} />}
        title={errorTitle}
        description={messageFor(query.error)}
        action={
          query.refetch && (
            <Button variant="dark" onClick={() => query.refetch?.()}>
              <RefreshCw size={16} /> Try again
            </Button>
          )
        }
      />
    );
  }

  if (isEmpty?.(query.data) && empty) {
    return (
      <EmptyState
        className={className}
        icon={empty.icon}
        title={empty.title}
        description={empty.description}
        action={empty.action}
      />
    );
  }

  return <>{children(query.data)}</>;
}
