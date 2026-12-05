"use client";

import { useT } from "@/components/i18n/i18n-provider";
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
import { formatRelativeTime } from "@/lib/feed-mock";
import {
  type HelpCategory,
  type RequestStatus,
  type Urgency,
} from "@/lib/help-request";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export function ModerationQueuePanel() {
  const t = useT();
  const [items, setItems] = useState<ModerationQueueItem[]>([]);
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
    void load();
  }, [load]);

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

  return (
    <div className="space-y-4">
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
            {t("common.retry")}
          </Button>
        </div>
      ) : items.length === 0 ? (
        <section className="rounded-2xl bg-card px-6 py-12 text-center shadow-sm ring-1 ring-border/70">
          <CheckCircle2
            className="mx-auto size-10 text-success"
            aria-hidden
          />
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            {t("mod.queueClear")}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            {t("mod.noPending")}
          </p>
        </section>
      ) : (
        <>
          {items.map((item) => {
            const categoryLabel = t(
              `categories.${item.category as HelpCategory}`,
            );
            const urgencyLabel = t(`urgency.${item.urgency as Urgency}`);
            const statusLabel = t(`status.${item.status as RequestStatus}`);
            const busy = busyId === item.id;

            return (
              <article
                key={item.id}
                className="space-y-4 rounded-2xl bg-card p-4 shadow-sm ring-1 ring-border/70 sm:p-5"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant="outline"
                      className="rounded-full border-urgent/30 bg-urgent/10 text-urgent"
                    >
                      {item.pendingReportCount}{" "}
                      {item.pendingReportCount === 1
                        ? t("mod.report")
                        : t("mod.reports")}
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
                    By {item.author.name} · {formatRelativeTime(item.createdAt)}
                  </p>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                  {item.description}
                </p>

                <ul className="space-y-2 rounded-xl bg-muted/40 p-3 ring-1 ring-border/60">
                  {item.reports.map((report) => (
                    <li key={report.id} className="text-sm">
                      <p className="font-medium text-foreground">
                        {REPORT_REASON_LABELS[
                          report.reason as ReportReason
                        ] ?? report.reason}{" "}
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
                    {t("mod.dismiss")}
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
                    {t("mod.remove")}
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
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                ) : null}
                {loadingMore ? t("common.loading") : t("common.loadMore")}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
