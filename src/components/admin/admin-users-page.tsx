"use client";

import { AdminGate } from "@/components/admin/admin-gate";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  fetchAdminUsers,
  updateAdminUserRole,
  type AdminUserRole,
  type AdminUserRow,
} from "@/lib/api";
import type { PublicUser } from "@/lib/auth";
import { formatRelativeTime } from "@/lib/feed-mock";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const ROLES: AdminUserRole[] = ["MEMBER", "MODERATOR", "ADMIN"];

const selectClassName =
  "h-10 cursor-pointer rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50";

export function AdminUsersPage() {
  return (
    <AdminGate>{(user) => <AdminUsersInner user={user} />}</AdminGate>
  );
}

function AdminUsersInner({ user }: { user: PublicUser }) {
  const [items, setItems] = useState<AdminUserRow[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async (cursor?: string | null, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError(null);
    try {
      const page = await fetchAdminUsers({
        cursor: cursor ?? undefined,
        limit: 20,
      });
      setItems((prev) => (append ? [...prev, ...page.items] : page.items));
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load users.",
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onRoleChange(row: AdminUserRow, role: AdminUserRole) {
    if (role === row.role) return;
    setBusyId(row.id);
    setActionError(null);
    try {
      const updated = await updateAdminUserRole(row.id, role);
      setItems((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Could not update role.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AdminShell
      user={user}
      title="Users"
      description="Change member, moderator, and admin roles. The last admin cannot be demoted."
    >
      {actionError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>{actionError}</p>
        </div>
      ) : null}

      {loading ? (
        <div className="flex justify-center py-16">
          <LoaderCircle
            className="size-6 animate-spin text-muted-foreground"
            aria-label="Loading users"
          />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-6 text-center text-sm text-destructive"
        >
          <p>{error}</p>
          <Button
            type="button"
            variant="outline"
            className="mt-4 h-10 cursor-pointer rounded-xl"
            onClick={() => void load()}
          >
            Retry
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((row) => (
            <article
              key={row.id}
              className="flex flex-col gap-3 rounded-2xl bg-card p-4 shadow-sm ring-1 ring-border/70 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-medium text-foreground">
                    {row.name}
                  </p>
                  {row.isVerified ? (
                    <Badge
                      variant="outline"
                      className="rounded-full border-success/30 bg-success/10 text-success"
                    >
                      Verified
                    </Badge>
                  ) : null}
                  {row.id === user.id ? (
                    <Badge
                      variant="outline"
                      className="rounded-full bg-muted/50 text-muted-foreground"
                    >
                      You
                    </Badge>
                  ) : null}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {row.email}
                </p>
                <p className="text-xs text-muted-foreground">
                  Joined {formatRelativeTime(row.createdAt)}
                </p>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Role</span>
                <select
                  className={selectClassName}
                  value={row.role}
                  disabled={busyId === row.id}
                  onChange={(e) =>
                    void onRoleChange(row, e.target.value as AdminUserRole)
                  }
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
                {busyId === row.id ? (
                  <LoaderCircle
                    className="size-4 animate-spin text-muted-foreground"
                    aria-hidden
                  />
                ) : null}
              </label>
            </article>
          ))}

          {nextCursor ? (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 cursor-pointer rounded-xl"
                disabled={loadingMore}
                onClick={() => void load(nextCursor, true)}
              >
                {loadingMore ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                ) : null}
                {loadingMore ? "Loading…" : "Load more"}
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </AdminShell>
  );
}
