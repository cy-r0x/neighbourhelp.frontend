"use client";

import { AdminGate } from "@/components/admin/admin-gate";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  fetchAdminEmergencies,
  type AdminEmergencyRow,
} from "@/lib/api";
import type { PublicUser } from "@/lib/auth";
import { formatRelativeTime } from "@/lib/feed-mock";
import { STATUS_LABELS, type RequestStatus } from "@/lib/help-request";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export function AdminEmergenciesPage() {
  return (
    <AdminGate>
      {(user) => <AdminEmergenciesInner user={user} />}
    </AdminGate>
  );
}

function AdminEmergenciesInner({ user }: { user: PublicUser }) {
  const [items, setItems] = useState<AdminEmergencyRow[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (cursor?: string | null, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError(null);
    try {
      const page = await fetchAdminEmergencies({
        cursor: cursor ?? undefined,
        limit: 20,
      });
      setItems((prev) => (append ? [...prev, ...page.items] : page.items));
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load emergency simulations.",
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminShell
      user={user}
      title="Emergency simulations"
      description="Test emergency reports filed by authors. These are in-app records only."
    >
      {loading ? (
        <div className="flex justify-center py-16">
          <LoaderCircle
            className="size-6 animate-spin text-muted-foreground"
            aria-label="Loading emergencies"
          />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-6 text-center text-sm text-destructive"
        >
          <div className="flex items-center justify-center gap-2">
            <AlertCircle className="size-4" aria-hidden />
            <p>{error}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="mt-4 h-10 cursor-pointer rounded-xl"
            onClick={() => void load()}
          >
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <section className="rounded-2xl bg-card px-6 py-12 text-center shadow-sm ring-1 ring-border/70">
          <p className="text-sm text-muted-foreground">
            No emergency simulations yet.
          </p>
        </section>
      ) : (
        <div className="space-y-3">
          {items.map((row) => (
            <article
              key={row.id}
              className="space-y-2 rounded-2xl bg-card p-4 shadow-sm ring-1 ring-border/70"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-destructive/30 bg-destructive/10 text-destructive"
                >
                  {row.isTest ? "Test" : "Record"}
                </Badge>
                <Badge
                  variant="outline"
                  className="rounded-full bg-muted/40 text-muted-foreground"
                >
                  {STATUS_LABELS[row.helpRequest.status as RequestStatus] ??
                    row.helpRequest.status}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTime(row.createdAt)}
                </span>
              </div>
              <h2 className="font-semibold text-foreground">
                {row.helpRequest.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                Reporter {row.reporter.name} · {row.reporter.email}
              </p>
              {row.notes ? (
                <p className="text-sm leading-relaxed text-foreground/90">
                  {row.notes}
                </p>
              ) : null}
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
