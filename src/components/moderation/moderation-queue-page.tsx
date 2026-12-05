"use client";

import { AppHomeHeader } from "@/components/home/app-home-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  dismissModerationPost,
  fetchModerationQueue,
  removeModerationPost,
  REPORT_REASON_LABELS,
  type ModerationQueueItem,
  type ReportReason,
} from "@/lib/api";
import { getStoredUser, type PublicUser } from "@/lib/auth";
import { formatRelativeTime } from "@/lib/feed-mock";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  URGENCY_LABELS,
  type HelpCategory,
  type RequestStatus,
  type Urgency,
} from "@/lib/help-request";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Shield,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

function isStaff(role: string) {
  return role === "MODERATOR" || role === "ADMIN";
}

export function ModerationQueuePage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [items, setItems] = useState<ModerationQueueItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      window.location.assign("/login");
      return;
    }
    setUser(stored);
  }, []);

  const load = useCallback(async (cursor?: string | null, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError(null);
    try {
      const page = await fetchModerationQueue({
        cursor: cursor ?? undefined,
        limit: 20,
      });
      setItems((prev) => (append ? [...prev, ...page.items] : page.items));
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load moderation queue.",
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (!user || !isStaff(user.role)) return;
    void load();
  }, [user, load]);

  async function onDismiss(item: ModerationQueueItem) {
    setBusyId(item.id);
    setActionError(null);
    try {
      await dismissModerationPost(item.id);
      setItems((prev) => prev.filter((row) => row.id !== item.id));
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Could not dismiss reports.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function onRemove(item: ModerationQueueItem) {
    setBusyId(item.id);
    setActionError(null);
    try {
      await removeModerationPost(item.id);
      setItems((prev) => prev.filter((row) => row.id !== item.id));
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Could not remove post.",
      );
    } finally {
      setBusyId(null);
    }
  }

  if (!user) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <LoaderCircle
          className="size-6 animate-spin text-muted-foreground"
          aria-label="Loading"
        />
      </div>
    );
  }

  if (!isStaff(user.role)) {
    return (
      <div className="min-h-svh bg-background">
        <AppHomeHeader user={user} />
        <main className="mx-auto max-w-lg px-4 py-16 text-center">
          <Shield className="mx-auto size-10 text-muted-foreground" aria-hidden />
          <h1 className="mt-4 text-xl font-semibold text-foreground">
            Moderators only
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account does not have access to the review queue.
          </p>
          <Button
            render={<Link href="/" />}
            className="mt-6 h-11 cursor-pointer rounded-xl"
          >
            Back home
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-background">
      <AppHomeHeader user={user} />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:px-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Review queue
          </h1>
          <p className="text-sm text-muted-foreground">
            Posts flagged by neighbours. Dismiss to restore, or remove to cancel
            the request.
          </p>
        </div>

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
              aria-label="Loading queue"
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
        ) : items.length === 0 ? (
          <section className="rounded-2xl bg-card px-6 py-12 text-center shadow-sm ring-1 ring-border/70">
            <CheckCircle2
              className="mx-auto size-10 text-success"
              aria-hidden
            />
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Queue is clear
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              No pending reports right now.
            </p>
          </section>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const categoryLabel =
                CATEGORY_LABELS[item.category as HelpCategory] ??
                item.category;
              const urgencyLabel =
                URGENCY_LABELS[item.urgency as Urgency] ?? item.urgency;
              const statusLabel =
                STATUS_LABELS[item.status as RequestStatus] ?? item.status;
              const busy = busyId === item.id;

              return (
                <article
                  key={item.id}
                  className="space-y-4 rounded-2xl bg-card p-4 shadow-sm ring-1 ring-border/70 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <Badge
                          variant="outline"
                          className="rounded-full border-urgent/30 bg-urgent/10 text-urgent"
                        >
                          {item.pendingReportCount} report
                          {item.pendingReportCount === 1 ? "" : "s"}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="rounded-full bg-muted/40 text-muted-foreground"
                        >
                          {statusLabel}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="rounded-full bg-background"
                        >
                          {categoryLabel}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="rounded-full bg-background"
                        >
                          {urgencyLabel}
                        </Badge>
                      </div>
                      <h2 className="text-lg font-semibold tracking-tight text-foreground">
                        {item.title}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        By {item.author.name} ·{" "}
                        {formatRelativeTime(item.createdAt)}
                      </p>
                    </div>
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                    {item.description}
                  </p>

                  <ul className="space-y-2 rounded-xl bg-muted/40 p-3 ring-1 ring-border/60">
                    {item.reports.map((report) => (
                      <li key={report.id} className="text-sm">
                        <p className="font-medium text-foreground">
                          {REPORT_REASON_LABELS[report.reason as ReportReason] ??
                            report.reason}{" "}
                          <span className="font-normal text-muted-foreground">
                            · {report.reporter.name} ·{" "}
                            {formatRelativeTime(report.createdAt)}
                          </span>
                        </p>
                        {report.details ? (
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            {report.details}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 cursor-pointer gap-2 rounded-xl"
                      disabled={busy}
                      onClick={() => void onDismiss(item)}
                    >
                      {busy ? (
                        <LoaderCircle
                          className="size-4 animate-spin"
                          aria-hidden
                        />
                      ) : (
                        <CheckCircle2 className="size-4" aria-hidden />
                      )}
                      Dismiss reports
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      className="h-11 cursor-pointer gap-2 rounded-xl"
                      disabled={busy}
                      onClick={() => void onRemove(item)}
                    >
                      {busy ? (
                        <LoaderCircle
                          className="size-4 animate-spin"
                          aria-hidden
                        />
                      ) : (
                        <Trash2 className="size-4" aria-hidden />
                      )}
                      Remove post
                    </Button>
                  </div>
                </article>
              );
            })}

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
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden
                    />
                  ) : null}
                  {loadingMore ? "Loading…" : "Load more"}
                </Button>
              </div>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
