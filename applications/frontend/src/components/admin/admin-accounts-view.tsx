"use client";

import { useState } from "react";
import { Edit3, Info, Search, Trash2, UserPlus } from "lucide-react";
import { QueryState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Badge, PageHeader, Pagination } from "@/components/ui/misc";
import { EMPTY_ACCOUNT_FORM, type AccountFormState } from "@/constants/admin";
import {
  useAdminUsers,
  useCreateUser,
  useDeleteUser,
  useUpdateUser,
} from "@/features/admin/hooks";
import { useSession } from "@/features/auth/hooks";
import { formatDate } from "@/helpers/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { messageFor } from "@/lib/error-messages";
import { toast } from "@/store/toast-store";
import type { AdminUserItem } from "@/types/admin";
import { AccountDetailModal, AccountFormModal } from "./admin-modals";

export function AdminAccountsView() {
  const { user: currentUser } = useSession();

  const [userSearch, setUserSearch] = useState("");
  const debouncedUserSearch = useDebouncedValue(userSearch.trim(), 250);
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [userPage, setUserPage] = useState(1);

  const [detailAccount, setDetailAccount] = useState<AdminUserItem | null>(null);
  const [editingAccount, setEditingAccount] = useState<AdminUserItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<AccountFormState>(EMPTY_ACCOUNT_FORM);

  const usersQuery = useAdminUsers(
    { q: debouncedUserSearch || undefined, role: userRoleFilter || undefined, page: userPage, limit: 12 },
    true,
  );
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  function openCreate() {
    setEditingAccount(null);
    setForm(EMPTY_ACCOUNT_FORM);
    setFormOpen(true);
  }

  function openEdit(account: AdminUserItem) {
    setEditingAccount(account);
    setForm({
      name: account.name,
      email: account.email,
      password: "",
      role: account.role,
      title: account.title || "Explorer",
      avatar: account.avatar ?? "",
    });
    setFormOpen(true);
  }

  function submitForm(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Enter full name and email address.");
      return;
    }
    if (!editingAccount && form.password.length < 3) {
      toast.error("Password must be at least 3 characters.");
      return;
    }
    if (editingAccount && form.password && form.password.length < 3) {
      toast.error("New password must be at least 3 characters.");
      return;
    }

    if (editingAccount) {
      updateUser.mutate(
        {
          id: editingAccount.id,
          body: {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            ...(form.password ? { password: form.password } : {}),
            role: form.role,
            title: form.title.trim() || "Explorer",
            avatar: form.avatar.trim() || null,
          },
        },
        {
          onSuccess: (saved) => {
            toast.success(`Updated account "${saved.name}"`);
            setFormOpen(false);
          },
          onError: (err) => toast.error(messageFor(err)),
        },
      );
    } else {
      createUser.mutate(
        {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          role: form.role,
          title: form.title.trim() || (form.role === "ADMIN" ? "Administrator" : "Explorer"),
          avatar: form.avatar.trim() || null,
        },
        {
          onSuccess: (saved) => {
            toast.success(`Created account "${saved.name}"`);
            setFormOpen(false);
          },
          onError: (err) => toast.error(messageFor(err)),
        },
      );
    }
  }

  function handleDelete(account: AdminUserItem) {
    if (account.id === currentUser?.id) {
      toast.error("You cannot delete your own account.");
      return;
    }
    if (!window.confirm(`Delete account "${account.name}" (${account.email})?`)) return;
    deleteUser.mutate(account.id, {
      onSuccess: () => toast.success(`Deleted account "${account.name}"`),
      onError: (err) => toast.error(messageFor(err)),
    });
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Accounts"
        description="Manage registered administrator and member accounts across Nomad."
      >
        <Button onClick={openCreate} variant="dark">
          <UserPlus size={17} /> Add Account
        </Button>
      </PageHeader>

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
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Orders</th>
                    <th className="px-4 py-3 font-semibold">Joined</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {page.items.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    return (
                      <tr key={u.id} className="transition hover:bg-surface/60">
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setDetailAccount(u)}
                            className="text-left font-semibold text-ink hover:text-brand-700 hover:underline dark:hover:text-brand-300"
                          >
                            {u.name}
                          </button>
                          <div className="text-xs text-muted">{u.title || "Explorer"}</div>
                        </td>
                        <td className="px-4 py-3 text-muted">{u.email}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge tone={u.role === "ADMIN" ? "dark" : "brand"}>{u.role}</Badge>
                            {isSelf && <Badge tone="info">You</Badge>}
                          </div>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-ink">{u.orderCount}</td>
                        <td className="px-4 py-3 text-xs text-muted">{formatDate(u.createdAt)}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDetailAccount(u)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-muted transition hover:border-brand-400 hover:text-ink"
                              title="Account details"
                              aria-label={`Details for ${u.name}`}
                            >
                              <Info size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(u)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-ink transition hover:border-brand-400"
                              aria-label={`Edit ${u.name}`}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => handleDelete(u)}
                              title={isSelf ? "Cannot delete your own account" : `Delete ${u.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-card text-destructive transition hover:bg-destructive-light disabled:cursor-not-allowed disabled:opacity-40"
                              aria-label={`Delete ${u.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={page.pagination.page} totalPages={page.pagination.totalPages} onChange={setUserPage} />
          </>
        )}
      </QueryState>

      {detailAccount && (
        <AccountDetailModal
          account={detailAccount}
          isSelf={detailAccount.id === currentUser?.id}
          onClose={() => setDetailAccount(null)}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      )}

      {formOpen && (
        <AccountFormModal
          editing={editingAccount}
          form={form}
          isSelf={editingAccount?.id === currentUser?.id}
          pending={createUser.isPending || updateUser.isPending}
          onChange={setForm}
          onSubmit={submitForm}
          onClose={() => setFormOpen(false)}
        />
      )}
    </div>
  );
}
