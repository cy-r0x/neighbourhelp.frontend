"use client";

import { AppHomeHeader } from "@/components/home/app-home-header";
import { FeedbackDialog } from "@/components/home/feedback-dialog";
import { useT } from "@/components/i18n/i18n-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  acceptOffer,
  cancelHelpRequest,
  denyOffer,
  listReceivedOffers,
  resolveHelpRequest,
} from "@/lib/api";
import { getStoredUser, type PublicUser } from "@/lib/auth";
import { dicebearUrl } from "@/lib/dicebear";
import { formatInboxTime } from "@/lib/inbox";
import { subscribeHelpDataChanged } from "@/lib/invalidation";
import {
  OFFER_STATUS_LABELS,
  type HelpOffer,
  type OfferStatus,
  type RequestStatus,
} from "@/lib/help-request";
import { CheckCircle2, HandHelping, LoaderCircle, Star } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

function statusBadgeClass(status: OfferStatus) {
  switch (status) {
    case "PENDING":
      return "border-primary/25 bg-primary/10 text-primary";
    case "ACCEPTED":
      return "border-success/30 bg-success/10 text-success";
    case "DENIED":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

export function OffersPage() {
  const t = useT();
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [items, setItems] = useState<HelpOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [postBusyId, setPostBusyId] = useState<string | null>(null);
  const [feedbackTarget, setFeedbackTarget] = useState<{
    helpRequestId: string;
    helperName?: string | null;
  } | null>(null);
  const cursorRef = useRef<string | null>(null);
  const hasMoreRef = useRef(true);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace("/login");
      return;
    }
    setUser(stored);
  }, [router]);

  const loadMore = useCallback(async (reset = false) => {
    if (loadingRef.current) return;
    if (!reset && !hasMoreRef.current) return;
    loadingRef.current = true;
    if (reset) setLoading(true);
    setError(null);

    try {
      const page = await listReceivedOffers({
        cursor: reset ? null : cursorRef.current,
        limit: 15,
      });
      setItems((prev) => {
        if (reset) return page.items;
        const seen = new Set(prev.map((item) => item.id));
        return [...prev, ...page.items.filter((item) => !seen.has(item.id))];
      });
      cursorRef.current = page.nextCursor;
      hasMoreRef.current = page.nextCursor !== null;
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load offers.",
      );
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, []);

  const reload = useCallback(() => {
    cursorRef.current = null;
    hasMoreRef.current = true;
    void loadMore(true);
  }, [loadMore]);

  useEffect(() => {
    if (!user) return;
    reload();
  }, [user, reload]);

  useEffect(() => {
    return subscribeHelpDataChanged(() => {
      reload();
    });
  }, [reload]);

  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") reload();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reload]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore(false);
      },
      { rootMargin: "160px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, items.length]);

  async function onAccept(offer: HelpOffer) {
    setBusyId(offer.id);
    setError(null);
    try {
      await acceptOffer(offer.helpRequestId, offer.id);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not accept offer.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function onDeny(offer: HelpOffer) {
    setBusyId(offer.id);
    setError(null);
    try {
      await denyOffer(offer.helpRequestId, offer.id);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not deny offer.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function onResolve(offer: HelpOffer) {
    setPostBusyId(offer.helpRequestId);
    setError(null);
    try {
      const updated = await resolveHelpRequest(offer.helpRequestId);
      if (updated.feedbackPending) {
        setFeedbackTarget({
          helpRequestId: offer.helpRequestId,
          helperName: offer.helper.name,
        });
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not mark resolved.",
      );
    } finally {
      setPostBusyId(null);
    }
  }

  async function onCancel(offer: HelpOffer) {
    setPostBusyId(offer.helpRequestId);
    setError(null);
    try {
      await cancelHelpRequest(offer.helpRequestId);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not cancel request.",
      );
    } finally {
      setPostBusyId(null);
    }
  }

  if (!user) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-background">
      <AppHomeHeader user={user} />
      <main className="mx-auto w-full max-w-2xl space-y-4 px-3 py-4 sm:px-4 sm:py-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            {t("offers.title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("profile.offersHint")}
          </p>
        </div>

        {error ? (
          <p
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        {loading && items.length === 0 ? (
          <div className="flex justify-center py-16 text-sm text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-16 text-center">
            <HandHelping className="size-8 text-primary" aria-hidden />
            <p className="mt-3 text-sm font-semibold text-foreground">
              No offers yet
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              When someone offers help on your posts, they will show up here.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((offer) => {
              const busy = busyId === offer.id;
              const postBusy = postBusyId === offer.helpRequestId;
              const postStatus = offer.post.status as RequestStatus;
              const postStatusLabel = t(`status.${postStatus}`);
              const canResolve =
                offer.status === "ACCEPTED" && postStatus === "IN_PROGRESS";
              const canCancelPost =
                offer.status === "ACCEPTED" &&
                (postStatus === "IN_PROGRESS" ||
                  postStatus === "HELP_OFFERED" ||
                  postStatus === "OPEN");
              const canLeaveFeedback =
                offer.status === "ACCEPTED" && !!offer.post.feedbackPending;

              return (
                <li
                  key={offer.id}
                  className="rounded-2xl border border-border bg-card p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <Image
                      src={dicebearUrl(offer.helper.id, 72)}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized
                      className="size-10 shrink-0 rounded-full bg-muted"
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {offer.helper.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            on “{offer.post.title}” ·{" "}
                            {formatInboxTime(offer.createdAt)} ·{" "}
                            {postStatusLabel}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className={statusBadgeClass(offer.status)}
                        >
                          {OFFER_STATUS_LABELS[offer.status]}
                        </Badge>
                      </div>

                      {offer.status === "PENDING" &&
                      postStatus !== "RESOLVED" &&
                      postStatus !== "CANCELLED" &&
                      postStatus !== "IN_PROGRESS" ? (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            size="sm"
                            className="h-9 cursor-pointer rounded-full"
                            disabled={busy || postBusy}
                            onClick={() => void onAccept(offer)}
                          >
                            {busy ? (
                              <LoaderCircle
                                className="size-3.5 animate-spin"
                                aria-hidden
                              />
                            ) : null}
                            Accept
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-9 cursor-pointer rounded-full"
                            disabled={busy || postBusy}
                            onClick={() => void onDeny(offer)}
                          >
                            Deny
                          </Button>
                        </div>
                      ) : null}

                      {canResolve || canCancelPost || canLeaveFeedback ? (
                        <div className="flex flex-wrap gap-2">
                          {canResolve ? (
                            <Button
                              type="button"
                              size="sm"
                              className="h-9 cursor-pointer gap-1.5 rounded-full"
                              disabled={postBusy}
                              onClick={() => void onResolve(offer)}
                            >
                              {postBusy ? (
                                <LoaderCircle
                                  className="size-3.5 animate-spin"
                                  aria-hidden
                                />
                              ) : (
                                <CheckCircle2
                                  className="size-3.5"
                                  aria-hidden
                                />
                              )}
                              Mark resolved
                            </Button>
                          ) : null}
                          {canCancelPost ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-9 cursor-pointer rounded-full"
                              disabled={postBusy}
                              onClick={() => void onCancel(offer)}
                            >
                              Cancel request
                            </Button>
                          ) : null}
                          {canLeaveFeedback ? (
                            <Button
                              type="button"
                              size="sm"
                              className="h-9 cursor-pointer gap-1.5 rounded-full"
                              onClick={() =>
                                setFeedbackTarget({
                                  helpRequestId: offer.helpRequestId,
                                  helperName: offer.helper.name,
                                })
                              }
                            >
                              <Star className="size-3.5" aria-hidden />
                              Leave feedback
                            </Button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
            <div ref={sentinelRef} className="py-2" />
          </ul>
        )}
      </main>

      <FeedbackDialog
        open={!!feedbackTarget}
        helpRequestId={feedbackTarget?.helpRequestId ?? null}
        helperName={feedbackTarget?.helperName}
        onOpenChange={(open) => {
          if (!open) setFeedbackTarget(null);
        }}
      />
    </div>
  );
}
