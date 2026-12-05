"use client";

import { FeedListSkeleton, FeedPostSkeleton } from "@/components/home/feed-skeletons";
import { FeedPostCard } from "@/components/home/feed-post-card";
import { HelpRequestFormDialog } from "@/components/home/help-request-form-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ApiError,
  deleteHelpRequest,
  fetchNearbyHelpRequests,
  REPORT_REASON_LABELS,
  REPORT_REASONS,
  reportHelpRequest,
  type NearbyFeedPost,
  type ReportReason,
} from "@/lib/api";
import type { PublicUser } from "@/lib/auth";
import type { FeedFilters, HelpRequest } from "@/lib/help-request";
import { AlertCircle, HandHelping, LoaderCircle, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

type FeedListProps = {
  user: PublicUser;
  refreshKey?: number;
  filters?: FeedFilters;
  pageSize?: number;
  offerPatch?: {
    helpRequestId: string;
    offerId: string;
    action: "accept" | "deny";
    helperName: string;
  } | null;
  onOfferPatchApplied?: () => void;
  onMessageAuthor?: (peerId: string) => void;
  onFeedSnapshot?: (
    posts: NearbyFeedPost[],
    viewerLocation: { latitude: number; longitude: number } | null,
  ) => void;
};

function toFeedPost(
  post: HelpRequest,
  previous?: NearbyFeedPost,
): NearbyFeedPost {
  return {
    ...post,
    distanceKm: previous?.distanceKm ?? 0,
    author: previous?.author ?? {
      id: post.authorId,
      name: "You",
    },
    cursor: previous?.cursor ?? post.id,
  };
}

export function FeedList({
  user,
  refreshKey = 0,
  filters,
  pageSize = 5,
  offerPatch = null,
  onOfferPatchApplied,
  onMessageAuthor,
  onFeedSnapshot,
}: FeedListProps) {
  const [posts, setPosts] = useState<NearbyFeedPost[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const cursorRef = useRef<string | null>(null);
  const hasMoreRef = useRef(true);
  const snapshotRef = useRef(onFeedSnapshot);
  snapshotRef.current = onFeedSnapshot;

  const [editing, setEditing] = useState<NearbyFeedPost | null>(null);
  const [deleting, setDeleting] = useState<NearbyFeedPost | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [reporting, setReporting] = useState<NearbyFeedPost | null>(null);
  const [reportReason, setReportReason] = useState<ReportReason>("SPAM");
  const [reportDetails, setReportDetails] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportNotice, setReportNotice] = useState<string | null>(null);

  const displayName =
    user.name?.trim() || user.email.split("@")[0] || "neighbour";

  const loadMore = useCallback(
    async (reset = false) => {
      if (loadingRef.current) return;
      if (!reset && !hasMoreRef.current) return;

      loadingRef.current = true;
      setLoading(true);
      setError(null);

      if (reset) {
        cursorRef.current = null;
        hasMoreRef.current = true;
        setHasMore(true);
        setPosts([]);
      }

      try {
        const page = await fetchNearbyHelpRequests({
          cursor: cursorRef.current,
          limit: pageSize,
          category: filters?.category || undefined,
          urgency: filters?.urgency || undefined,
          status: filters?.status || undefined,
          radiusKm: filters?.radiusKm,
        });
        setPosts((prev) => {
          const base = reset ? [] : prev;
          const seen = new Set(base.map((post) => post.id));
          const next = page.items.filter((post) => !seen.has(post.id));
          const merged = [...base, ...next];
          snapshotRef.current?.(merged, page.viewerLocation ?? null);
          return merged;
        });
        cursorRef.current = page.nextCursor;
        hasMoreRef.current = page.nextCursor !== null;
        setHasMore(page.nextCursor !== null);
        if (page.items.length === 0 && reset) {
          snapshotRef.current?.([], page.viewerLocation ?? null);
        }
      } catch (err) {
        setError(
          err instanceof ApiError ? err.message : "Could not load more posts.",
        );
      } finally {
        setLoading(false);
        loadingRef.current = false;
      }
    },
    [filters, pageSize],
  );

  useEffect(() => {
    setStarted(false);
  }, [refreshKey]);

  useEffect(() => {
    if (started) return;
    setStarted(true);
    void loadMore(refreshKey > 0);
  }, [started, loadMore, refreshKey]);

  useEffect(() => {
    if (!offerPatch) return;
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== offerPatch.helpRequestId) return post;
        if (offerPatch.action === "accept") {
          return {
            ...post,
            offerCount: 0,
            acceptedOffer: {
              id: offerPatch.offerId,
              status: "ACCEPTED",
              helperId: "",
              helperName: offerPatch.helperName,
            },
            status: "IN_PROGRESS",
          };
        }
        return {
          ...post,
          offerCount: Math.max(0, (post.offerCount ?? 1) - 1),
        };
      }),
    );
    onOfferPatchApplied?.();
  }, [offerPatch, onOfferPatchApplied]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "240px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, posts.length]);

  async function confirmDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    setDeleteError(null);
    try {
      await deleteHelpRequest(deleting.id);
      setPosts((prev) => prev.filter((post) => post.id !== deleting.id));
      setDeleting(null);
    } catch (err) {
      setDeleteError(
        err instanceof ApiError ? err.message : "Could not delete post.",
      );
    } finally {
      setDeletingBusy(false);
    }
  }

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reporting) return;
    setReportBusy(true);
    setReportError(null);
    setReportNotice(null);
    try {
      await reportHelpRequest(reporting.id, {
        reason: reportReason,
        details: reportDetails.trim() || undefined,
      });
      setReporting(null);
      setReportDetails("");
      setReportReason("SPAM");
      setReportNotice("Thanks — your report was submitted.");
    } catch (err) {
      setReportError(
        err instanceof ApiError ? err.message : "Could not submit report.",
      );
    } finally {
      setReportBusy(false);
    }
  }

  const initialLoading = loading && posts.length === 0;

  if (initialLoading) {
    return <FeedListSkeleton count={3} />;
  }

  if (!loading && posts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
        <HandHelping className="mx-auto size-8 text-primary" aria-hidden />
        <p className="mt-3 text-sm font-semibold text-foreground">
          No nearby requests yet
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Posts within 5 km of your location will show up here.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4" aria-busy={loading || undefined}>
        {reportNotice ? (
          <div
            role="status"
            className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success"
          >
            {reportNotice}
          </div>
        ) : null}

        {posts.map((post) => (
          <FeedPostCard
            key={post.id}
            post={post}
            currentUserId={user.id}
            onEdit={setEditing}
            onDelete={(item) => {
              setDeleting(item);
              setDeleteError(null);
            }}
            onReport={(item) => {
              setReporting(item);
              setReportReason("SPAM");
              setReportDetails("");
              setReportError(null);
              setReportNotice(null);
            }}
            onMessage={(item) => {
              onMessageAuthor?.(item.author.id);
            }}
            onPostPatch={(next) => {
              const statusFilter = filters?.status || "";
              const visibleInFilter =
                statusFilter === "ALL"
                  ? true
                  : statusFilter
                    ? next.status === statusFilter
                    : next.status !== "RESOLVED" &&
                      next.status !== "CANCELLED";

              setPosts((prev) => {
                if (!visibleInFilter) {
                  return prev.filter((item) => item.id !== next.id);
                }
                return prev.map((item) =>
                  item.id === next.id ? { ...item, ...next } : item,
                );
              });
            }}
          />
        ))}

        <div ref={sentinelRef} className="space-y-4 py-1">
          {loading ? (
            <div aria-busy="true" aria-label="Loading more posts">
              <FeedPostSkeleton />
            </div>
          ) : null}
          {!loading && !hasMore && posts.length > 0 ? (
            <p className="py-2 text-center text-sm text-muted-foreground">
              You’re all caught up.
            </p>
          ) : null}
          {error ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <p className="text-sm text-destructive">{error}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="cursor-pointer"
                onClick={() => void loadMore()}
              >
                Try again
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <HelpRequestFormDialog
        open={!!editing}
        mode="edit"
        displayName={displayName}
        initialPost={editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        onSuccess={(updated) => {
          setPosts((prev) =>
            prev.map((post) =>
              post.id === updated.id ? toFeedPost(updated, post) : post,
            ),
          );
        }}
      />

      <Dialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open && !deletingBusy) {
            setDeleting(null);
            setDeleteError(null);
          }
        }}
      >
        <DialogContent className="gap-0 p-0 sm:max-w-md">
          <DialogHeader className="space-y-2 px-5 pt-5 pb-3">
            <DialogTitle>Delete this post?</DialogTitle>
            <DialogDescription>
              {deleting
                ? `"${deleting.title}" will be permanently removed, including any media.`
                : "This post will be permanently removed."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 px-5 pb-5">
            {deleteError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                <p>{deleteError}</p>
              </div>
            ) : null}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="h-10 cursor-pointer rounded-xl"
                disabled={deletingBusy}
                onClick={() => {
                  setDeleting(null);
                  setDeleteError(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="h-10 cursor-pointer rounded-xl"
                disabled={deletingBusy}
                onClick={confirmDelete}
              >
                {deletingBusy ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Trash2 className="size-4" aria-hidden />
                )}
                {deletingBusy ? "Deleting…" : "Delete post"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!reporting}
        onOpenChange={(open) => {
          if (!open && !reportBusy) {
            setReporting(null);
            setReportError(null);
          }
        }}
      >
        <DialogContent className="gap-0 p-0 sm:max-w-md">
          <DialogHeader className="space-y-2 border-b border-border px-5 py-4">
            <DialogTitle>Report post</DialogTitle>
            <DialogDescription>
              {reporting
                ? `Tell us what’s wrong with “${reporting.title}”.`
                : "Tell us what’s wrong with this post."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitReport} className="space-y-4 px-5 py-5">
            {reportError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                <p>{reportError}</p>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="report-reason">Reason</Label>
              <select
                id="report-reason"
                value={reportReason}
                onChange={(e) =>
                  setReportReason(e.target.value as ReportReason)
                }
                className="h-10 w-full cursor-pointer rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {REPORT_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {REPORT_REASON_LABELS[reason]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="report-details">Details (optional)</Label>
              <Input
                id="report-details"
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                maxLength={500}
                placeholder="Add context for moderators"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="h-10 cursor-pointer rounded-xl"
                disabled={reportBusy}
                onClick={() => {
                  setReporting(null);
                  setReportError(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-10 cursor-pointer rounded-xl"
                disabled={reportBusy}
              >
                {reportBusy ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                ) : null}
                {reportBusy ? "Submitting…" : "Submit report"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
