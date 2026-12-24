"use client";

import Image from "next/image";
import { QueryState } from "@/components/QueryState";
import { useCurrentUser } from "@/features/auth/hooks";
import { formatDate } from "@/helpers/format";

export function AccountDetails() {
  const query = useCurrentUser();
  return (
    <QueryState query={query} errorTitle="We couldn't load your account">
      {(user) => (
        <section className="max-w-2xl rounded-2xl border border-line bg-card p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-4 border-b border-line pb-6">
            <span className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-700 text-2xl font-semibold text-white">
              {user.avatar ? (
                <Image
                  src={user.avatar}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                user.name.slice(0, 1)
              )}
            </span>
            <div className="min-w-0">
              <h2 className="break-words text-2xl font-semibold text-ink">
                {user.name}
              </h2>
              <p className="mt-1 text-sm text-muted">{user.title}</p>
            </div>
          </div>
          <dl className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted">Full name</dt>
              <dd className="mt-1 break-words font-medium text-ink">
                {user.name}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Email address</dt>
              <dd className="mt-1 break-all font-medium text-ink">
                {user.email}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Title</dt>
              <dd className="mt-1 font-medium text-ink">{user.title}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Member since</dt>
              <dd className="mt-1 font-medium text-ink">
                {formatDate(user.createdAt)}
              </dd>
            </div>
          </dl>
        </section>
      )}
    </QueryState>
  );
}
