"use client";

import { AppHomeHeader } from "@/components/home/app-home-header";
import { EmergencyBanner } from "@/components/home/emergency-banner";
import { FeedbackDialog } from "@/components/home/feedback-dialog";
import { HelpRequestFormDialog } from "@/components/home/help-request-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ApiError,
  deleteHelpRequest,
  fetchMyHelpRequests,
} from "@/lib/api";
import { getStoredUser, type PublicUser } from "@/lib/auth";
import { formatRelativeTime } from "@/lib/feed-mock";
import { subscribeHelpDataChanged } from "@/lib/invalidation";
import {
  CATEGORY_LABELS,
  URGENCY_LABELS,
  type HelpCategory,
  type HelpRequest,
  type Urgency,
} from "@/lib/help-request";
import {
  AlertCircle,
  CheckCircle2,
  Film,
  LoaderCircle,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

function urgencyClass(urgency: Urgency) {
  switch (urgency) {
    case "URGENT":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    case "HIGH":
      return "border-urgent/30 bg-urgent/10 text-urgent";
    case "MEDIUM":
      return "border-primary/25 bg-primary/10 text-primary";
    default:
      return "border-border bg-muted/40 text-muted-foreground";
  }
}

function statusLabel(status: string) {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function MyPostCard({
  post,
  busy,
  onEdit,
  onDelete,
  onLeaveFeedback,
  onPostPatch,
}: {
  post: HelpRequest;
  busy: boolean;
  onEdit: (post: HelpRequest) => void;
  onDelete: (post: HelpRequest) => void;
  onLeaveFeedback?: (post: HelpRequest) => void;
  onPostPatch?: (post: HelpRequest) => void;
}) {
  const categoryLabel =
    CATEGORY_LABELS[post.category as HelpCategory] ?? post.category;
  const urgencyLabel =
    URGENCY_LABELS[post.urgency as Urgency] ?? post.urgency;
  const cover = post.media[0] ?? null;

  return (
    <article className="overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border/70 transition-shadow duration-200 hover:shadow-md">
      {cover ? (
        <div className="relative aspect-[2.2/1] bg-muted sm:aspect-[2.6/1]">
          {cover.kind === "VIDEO" ? (
            <>
              <video
                src={cover.url}
                muted
                playsInline
                preload="metadata"
                className="size-full object-cover"
              />
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
                <Film className="size-3" aria-hidden />
                Video
                {post.media.length > 1 ? ` · +${post.media.length - 1}` : ""}
              </span>
            </>
          ) : (
            <>
              <img src={cover.url} alt="" className="size-full object-cover" />
              {post.media.length > 1 ? (
                <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
                  +{post.media.length - 1} more
                </span>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="rounded-full border-border/80 bg-muted/40 font-medium text-muted-foreground"
              >
                {statusLabel(post.status)}
              </Badge>
              <Badge
                variant="outline"
                className="rounded-full border-border/80 bg-background font-medium"
              >
                {categoryLabel}
              </Badge>
              <Badge
                variant="outline"
                className={`rounded-full whitespace-nowrap ${urgencyClass(post.urgency as Urgency)}`}
              >
                {urgencyLabel}
              </Badge>
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              {post.title}
            </h2>
            <p className="text-xs text-muted-foreground">
              Posted {formatRelativeTime(post.createdAt)}
              {post.updatedAt !== post.createdAt
                ? ` · Updated ${formatRelativeTime(post.updatedAt)}`
                : ""}
            </p>
          </div>
        </div>

        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
          {post.description}
        </p>

        <EmergencyBanner
          helpRequestId={post.id}
          isEmergency={!!post.isEmergency}
          status={post.status}
          isAuthor
          emergencySimulation={post.emergencySimulation}
          onEscalated={(updated) => onPostPatch?.(updated)}
        />

        {post.media.length > 1 ? (
          <ul className="grid grid-cols-4 gap-2">
            {post.media.slice(0, 4).map((item) => (
              <li
                key={item.id}
                className="relative aspect-square overflow-hidden rounded-xl bg-muted ring-1 ring-border"
              >
                {item.kind === "VIDEO" ? (
                  <video
                    src={item.url}
                    muted
                    playsInline
                    preload="metadata"
                    className="size-full object-cover"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt=""
                    className="size-full object-cover"
                  />
                )}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          {post.feedbackPending ? (
            <Button
              type="button"
              className="h-10 cursor-pointer rounded-xl gap-2"
              disabled={busy}
              onClick={() => onLeaveFeedback?.(post)}
            >
              <Star className="size-4" aria-hidden />
              Leave feedback
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            className="h-10 cursor-pointer rounded-xl"
            disabled={busy}
            onClick={() => onEdit(post)}
          >
            <Pencil className="size-4" aria-hidden />
            Edit
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="h-10 cursor-pointer rounded-xl"
            disabled={busy}
            onClick={() => onDelete(post)}
          >
            <Trash2 className="size-4" aria-hidden />
            Delete
          </Button>
        </div>
      </div>
    </article>
  );
}

export function MyPostsPage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [items, setItems] = useState<HelpRequest[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [editing, setEditing] = useState<HelpRequest | null>(null);

  const [deleting, setDeleting] = useState<HelpRequest | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [feedbackTarget, setFeedbackTarget] = useState<{
    helpRequestId: string;
    helperName?: string | null;
  } | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const displayName =
    user?.name?.trim() || user?.email.split("@")[0] || "neighbour";

  const loadPage = useCallback(async (cursor?: string | null) => {
    const page = await fetchMyHelpRequests({ cursor, limit: 10 });
    setItems((prev) => (cursor ? [...prev, ...page.items] : page.items));
    setNextCursor(page.nextCursor);
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNextCursor(null);
    try {
      setItems([]);
      await loadPage(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load your posts.",
      );
    } finally {
      setLoading(false);
    }
  }, [loadPage]);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      window.location.assign("/login");
      return;
    }
    setUser(stored);
    void reload();
  }, [reload]);

  useEffect(() => {
    return subscribeHelpDataChanged(() => {
      void reload();
    });
  }, [reload]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !nextCursor || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || loadingMore || !nextCursor) return;
        setLoadingMore(true);
        setError(null);
        loadPage(nextCursor)
          .catch((err) => {
            setError(
              err instanceof ApiError
                ? err.message
                : "Could not load more posts.",
            );
          })
          .finally(() => setLoadingMore(false));
      },
      { rootMargin: "200px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [nextCursor, loading, loadingMore, loadPage]);

  async function confirmDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    setBusyId(deleting.id);
    setDeleteError(null);
    setNotice(null);

    try {
      await deleteHelpRequest(deleting.id);
      setItems((prev) => prev.filter((item) => item.id !== deleting.id));
      setNotice("Post deleted.");
      setDeleting(null);
    } catch (err) {
      setDeleteError(
        err instanceof ApiError ? err.message : "Could not delete post.",
      );
    } finally {
      setDeletingBusy(false);
      setBusyId(null);
    }
  }

  if (!user) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-background">
        <div
          className="size-8 animate-spin rounded-full border-2 border-border border-t-primary"
          aria-label="Loading"
        />
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/8 via-background to-background">
      <AppHomeHeader user={user} />
      <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <section className="rounded-3xl bg-card/80 p-5 shadow-sm ring-1 ring-border/60 backdrop-blur-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-medium tracking-wide text-primary uppercase">
                Your activity
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                My posts
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                Review, edit, or remove the help requests you have shared with
                neighbours.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!loading ? (
                <span className="inline-flex h-10 items-center rounded-full bg-muted/70 px-3 text-sm font-medium text-muted-foreground ring-1 ring-border/60">
                  {items.length}
                  {nextCursor ? "+" : ""} post
                  {items.length === 1 && !nextCursor ? "" : "s"}
                </span>
              ) : null}
              <Button
                render={<Link href="/" />}
                className="h-10 cursor-pointer rounded-xl"
              >
                <Plus className="size-4" aria-hidden />
                New request
              </Button>
            </div>
          </div>
        </section>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>{error}</p>
          </div>
        ) : null}

        {notice ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>{notice}</p>
          </div>
        ) : null}

        {loading ? (
          <div className="space-y-4">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="h-48 animate-pulse rounded-2xl bg-muted/60 ring-1 ring-border/50"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <section className="rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Plus className="size-6" aria-hidden />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              No posts yet
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              When you publish a help request from the home feed, it will show
              up here so you can manage it.
            </p>
            <Button
              render={<Link href="/" />}
              className="mt-5 h-11 cursor-pointer rounded-xl"
            >
              Create your first request
            </Button>
          </section>
        ) : (
          <div className="space-y-4">
            {items.map((post) => (
              <MyPostCard
                key={post.id}
                post={post}
                busy={busyId === post.id}
                onEdit={setEditing}
                onDelete={(item) => {
                  setDeleting(item);
                  setDeleteError(null);
                }}
                onLeaveFeedback={(item) =>
                  setFeedbackTarget({
                    helpRequestId: item.id,
                    helperName: item.acceptedOffer?.helperName,
                  })
                }
                onPostPatch={(updated) =>
                  setItems((prev) =>
                    prev.map((item) =>
                      item.id === updated.id ? { ...item, ...updated } : item,
                    ),
                  )
                }
              />
            ))}
            <div ref={sentinelRef} className="h-4" aria-hidden />
            {loadingMore ? (
              <div className="flex justify-center py-4">
                <LoaderCircle
                  className="size-5 animate-spin text-muted-foreground"
                  aria-label="Loading more"
                />
              </div>
            ) : null}
          </div>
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

      <HelpRequestFormDialog
        open={!!editing}
        mode="edit"
        displayName={displayName}
        initialPost={editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        onSuccess={(updated) => {
          setItems((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item)),
          );
          setNotice("Post updated.");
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
    </div>
  );
}
