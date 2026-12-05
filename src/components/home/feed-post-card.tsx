"use client";

import { EmergencyBanner } from "@/components/home/emergency-banner";
import { useT } from "@/components/i18n/i18n-provider";
import { TrustBadge } from "@/components/trust-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ApiError,
  cancelHelpRequest,
  createOffer,
  resolveHelpRequest,
  withdrawOffer,
  type NearbyFeedPost,
} from "@/lib/api";
import { dicebearUrl } from "@/lib/dicebear";
import { formatRelativeTime } from "@/lib/feed-mock";
import {
  type HelpCategory,
  type HelpRequestMedia,
  type OfferSummary,
  type RequestStatus,
  type Urgency,
} from "@/lib/help-request";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Film,
  HandHelping,
  LoaderCircle,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Star,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type FeedPostCardProps = {
  post: NearbyFeedPost;
  currentUserId: string;
  onEdit?: (post: NearbyFeedPost) => void;
  onDelete?: (post: NearbyFeedPost) => void;
  onReport?: (post: NearbyFeedPost) => void;
  onMessage?: (post: NearbyFeedPost) => void;
  onPostPatch?: (post: NearbyFeedPost) => void;
  onRequestFeedback?: (payload: {
    helpRequestId: string;
    helperName?: string | null;
  }) => void;
};

function urgencyClass(urgency: Urgency) {
  switch (urgency) {
    case "URGENT":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    case "HIGH":
      return "border-urgent/30 bg-urgent/10 text-urgent";
    case "MEDIUM":
      return "border-primary/25 bg-primary/10 text-primary";
    default:
      return "border-border bg-card text-muted-foreground";
  }
}

function mediaGridClass(count: number) {
  if (count === 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-2";
  return "grid-cols-3";
}

export function FeedPostCard({
  post,
  currentUserId,
  onEdit,
  onDelete,
  onReport,
  onMessage,
  onPostPatch,
  onRequestFeedback,
}: FeedPostCardProps) {
  const t = useT();
  const categoryLabel = t(`categories.${post.category as HelpCategory}`);
  const urgencyLabel = t(`urgency.${post.urgency as Urgency}`);
  const statusLabel = t(`status.${post.status as RequestStatus}`);
  const isOwnPost =
    post.authorId === currentUserId || post.author.id === currentUserId;
  const media = post.media;
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [myOffer, setMyOffer] = useState<OfferSummary | null>(
    post.myOffer ?? null,
  );
  const [acceptedOffer, setAcceptedOffer] = useState<OfferSummary | null>(
    post.acceptedOffer ?? null,
  );
  const [status, setStatus] = useState(post.status);
  const [offerCount, setOfferCount] = useState(post.offerCount ?? 0);
  const [feedbackPending, setFeedbackPending] = useState(
    !!post.feedbackPending,
  );
  const [offerBusy, setOfferBusy] = useState(false);
  const [statusBusy, setStatusBusy] = useState<"resolve" | "cancel" | null>(
    null,
  );
  const [offerError, setOfferError] = useState<string | null>(null);
  const [isEmergency, setIsEmergency] = useState(!!post.isEmergency);
  const [emergencySimulation, setEmergencySimulation] = useState(
    post.emergencySimulation ?? null,
  );
  const isClosed =
    status === "RESOLVED" ||
    status === "CANCELLED" ||
    status === "ESCALATED" ||
    status === "UNDER_REVIEW";
  const canCancel =
    status === "OPEN" ||
    status === "HELP_OFFERED" ||
    status === "IN_PROGRESS";

  useEffect(() => {
    setMyOffer(post.myOffer ?? null);
    setAcceptedOffer(post.acceptedOffer ?? null);
    setStatus(post.status);
    setOfferCount(post.offerCount ?? 0);
    setFeedbackPending(!!post.feedbackPending);
    setIsEmergency(!!post.isEmergency);
    setEmergencySimulation(post.emergencySimulation ?? null);
  }, [
    post.id,
    post.myOffer,
    post.acceptedOffer,
    post.status,
    post.offerCount,
    post.feedbackPending,
    post.isEmergency,
    post.emergencySimulation,
  ]);

  useEffect(() => {
    if (previewIndex === null) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") {
        setPreviewIndex((index) =>
          index === null ? index : (index - 1 + media.length) % media.length,
        );
      }
      if (event.key === "ArrowRight") {
        setPreviewIndex((index) =>
          index === null ? index : (index + 1) % media.length,
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewIndex, media.length]);

  const previewItem: HelpRequestMedia | null =
    previewIndex === null ? null : (media[previewIndex] ?? null);

  return (
    <>
      <Card
        size="sm"
        className="gap-0 bg-card py-3 shadow-sm transition-shadow duration-200 hover:shadow-md"
      >
        <CardContent className="space-y-3 px-4">
          <div className="flex items-start gap-3">
            <img
              src={dicebearUrl(post.author.id, 80)}
              alt=""
              width={40}
              height={40}
              className="size-10 shrink-0 rounded-full bg-muted"
            />

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {post.author.name}
                    </p>
                    <TrustBadge
                      ratingAvg={post.author.ratingAvg}
                      ratingCount={post.author.ratingCount}
                      isVerified={post.author.isVerified}
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {formatRelativeTime(post.createdAt)} · {post.distanceKm} km
                    · {categoryLabel}
                  </p>
                </div>

              <div className="flex shrink-0 flex-wrap items-start justify-end gap-1.5">
                <Badge
                  variant="outline"
                  className="mt-0.5 whitespace-nowrap border-border bg-muted/50 text-muted-foreground"
                >
                  {statusLabel}
                </Badge>
                <Badge
                  variant="outline"
                  className={`mt-0.5 whitespace-nowrap ${urgencyClass(post.urgency as Urgency)}`}
                >
                  {urgencyLabel}
                </Badge>

                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="size-8 cursor-pointer text-muted-foreground"
                          aria-label="Post actions"
                        />
                      }
                    >
                      <MoreHorizontal className="size-4" aria-hidden />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-auto min-w-40">
                      {isOwnPost ? (
                        <>
                          <DropdownMenuItem
                            className="cursor-pointer gap-2"
                            onClick={() => onEdit?.(post)}
                          >
                            <Pencil className="size-4" aria-hidden />
                            {t("feed.edit")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            className="cursor-pointer gap-2"
                            onClick={() => onDelete?.(post)}
                          >
                            <Trash2 className="size-4" aria-hidden />
                            {t("feed.delete")}
                          </DropdownMenuItem>
                        </>
                      ) : (
                        <DropdownMenuItem
                          className="cursor-pointer gap-2"
                          onClick={() => onReport?.(post)}
                        >
                          <Flag className="size-4" aria-hidden />
                          {t("feed.report")}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-foreground">
              {post.title}
            </h3>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {post.description}
            </p>
          </div>

          <EmergencyBanner
            helpRequestId={post.id}
            isEmergency={isEmergency}
            status={status}
            isAuthor={isOwnPost}
            emergencySimulation={emergencySimulation}
            onEscalated={(updated) => {
              setStatus(updated.status);
              setIsEmergency(!!updated.isEmergency);
              setEmergencySimulation(updated.emergencySimulation ?? null);
              setOfferCount(updated.offerCount ?? 0);
              onPostPatch?.({
                ...post,
                ...updated,
                author: post.author,
                distanceKm: post.distanceKm,
                cursor: post.cursor,
              });
            }}
          />

          {media.length > 0 ? (
            <ul
              className={`grid max-w-md gap-2 ${mediaGridClass(Math.min(media.length, 3))}`}
            >
              {media.slice(0, 3).map((item, index) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setPreviewIndex(index)}
                    className={`relative w-full cursor-pointer overflow-hidden rounded-xl bg-muted ring-1 ring-border transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                      media.length === 1 ? "aspect-4/3" : "aspect-square"
                    }`}
                    aria-label={
                      item.kind === "VIDEO"
                        ? "Preview video"
                        : "Preview image"
                    }
                  >
                    {item.kind === "VIDEO" ? (
                      <>
                        <video
                          src={item.url}
                          muted
                          playsInline
                          preload="metadata"
                          className="size-full object-cover"
                        />
                        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-1 bg-linear-to-t from-black/65 to-transparent px-2 pb-1.5 pt-5 text-[10px] font-medium text-white">
                          <Film className="size-3" aria-hidden />
                          Video
                        </span>
                      </>
                    ) : (
                      <img
                        src={item.url}
                        alt=""
                        className="size-full object-cover"
                      />
                    )}
                    {index === 2 && media.length > 3 ? (
                      <span className="absolute inset-0 flex items-center justify-center bg-foreground/55 text-sm font-semibold text-white">
                        +{media.length - 3}
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {offerError ? (
            <p className="text-xs text-destructive" role="alert">
              {offerError}
            </p>
          ) : null}

          {isOwnPost ? (
            <div className="flex flex-col gap-2.5 border-t border-border pt-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  {isClosed
                    ? statusLabel
                    : acceptedOffer
                      ? `${acceptedOffer.helperName ?? "Helper"} is helping`
                      : offerCount > 0
                        ? `${offerCount} pending offer${offerCount === 1 ? "" : "s"}`
                        : "No pending offers yet"}
                </p>
                {!isClosed ? (
                  <Link
                    href="/offers"
                    className="inline-flex h-9 cursor-pointer items-center rounded-full border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {t("feed.viewOffers")}
                  </Link>
                ) : null}
              </div>

              {!isClosed ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  {status === "IN_PROGRESS" ? (
                    <Button
                      type="button"
                      className="h-11 min-h-11 flex-1 cursor-pointer gap-2 transition-colors duration-200"
                      disabled={statusBusy !== null}
                      onClick={async () => {
                        setStatusBusy("resolve");
                        setOfferError(null);
                        try {
                          const updated = await resolveHelpRequest(post.id);
                          setStatus("RESOLVED");
                          setFeedbackPending(!!updated.feedbackPending);
                          onRequestFeedback?.({
                            helpRequestId: post.id,
                            helperName:
                              updated.acceptedOffer?.helperName ??
                              acceptedOffer?.helperName,
                          });
                          onPostPatch?.({
                            ...post,
                            ...updated,
                            author: post.author,
                            distanceKm: post.distanceKm,
                            cursor: post.cursor,
                          });
                        } catch (err) {
                          setOfferError(
                            err instanceof ApiError
                              ? err.message
                              : "Could not mark resolved.",
                          );
                        } finally {
                          setStatusBusy(null);
                        }
                      }}
                    >
                      {statusBusy === "resolve" ? (
                        <LoaderCircle
                          className="size-4 animate-spin"
                          aria-hidden
                        />
                      ) : (
                        <CheckCircle2 aria-hidden />
                      )}
                      {t("feed.markResolved")}
                    </Button>
                  ) : null}
                  {canCancel ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 min-h-11 flex-1 cursor-pointer gap-2 transition-colors duration-200"
                      disabled={statusBusy !== null}
                      onClick={async () => {
                        setStatusBusy("cancel");
                        setOfferError(null);
                        try {
                          const updated = await cancelHelpRequest(post.id);
                          setStatus("CANCELLED");
                          setOfferCount(0);
                          onPostPatch?.({
                            ...post,
                            status: "CANCELLED",
                            myOffer,
                            acceptedOffer,
                            offerCount: 0,
                            feedbackPending: false,
                            updatedAt: updated.updatedAt,
                          });
                        } catch (err) {
                          setOfferError(
                            err instanceof ApiError
                              ? err.message
                              : "Could not cancel request.",
                          );
                        } finally {
                          setStatusBusy(null);
                        }
                      }}
                    >
                      {statusBusy === "cancel" ? (
                        <LoaderCircle
                          className="size-4 animate-spin"
                          aria-hidden
                        />
                      ) : null}
                      {t("feed.cancelRequest")}
                    </Button>
                  ) : null}
                </div>
              ) : feedbackPending ? (
                <Button
                  type="button"
                  className="h-11 min-h-11 w-full cursor-pointer gap-2 transition-colors duration-200"
                  onClick={() =>
                    onRequestFeedback?.({
                      helpRequestId: post.id,
                      helperName: acceptedOffer?.helperName,
                    })
                  }
                >
                  <Star aria-hidden />
                  {t("feed.leaveFeedback")}
                </Button>
              ) : null}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 border-t border-border pt-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                className="h-11 min-h-11 flex-1 cursor-pointer gap-2 transition-colors duration-200"
                onClick={() => onMessage?.(post)}
              >
                <MessageSquare aria-hidden />
                {t("feed.sendMessage")}
              </Button>

              {myOffer?.status === "PENDING" ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="h-11 min-h-11 flex-1 cursor-pointer gap-2 transition-colors duration-200"
                  disabled={offerBusy}
                  onClick={async () => {
                    setOfferBusy(true);
                    setOfferError(null);
                    try {
                      await withdrawOffer(post.id);
                      setMyOffer(null);
                      setOfferCount((count) => Math.max(0, count - 1));
                      onPostPatch?.({
                        ...post,
                        myOffer: null,
                        offerCount: Math.max(0, offerCount - 1),
                        status:
                          offerCount <= 1 && status === "HELP_OFFERED"
                            ? "OPEN"
                            : status,
                      });
                      if (offerCount <= 1 && status === "HELP_OFFERED") {
                        setStatus("OPEN");
                      }
                    } catch (err) {
                      setOfferError(
                        err instanceof ApiError
                          ? err.message
                          : "Could not withdraw offer.",
                      );
                    } finally {
                      setOfferBusy(false);
                    }
                  }}
                >
                  {offerBusy ? (
                    <LoaderCircle className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <HandHelping aria-hidden />
                  )}
                  Withdraw offer
                </Button>
              ) : myOffer?.status === "ACCEPTED" ||
                status === "IN_PROGRESS" ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="h-11 min-h-11 flex-1 cursor-default gap-2"
                  disabled
                >
                  {myOffer?.status === "ACCEPTED"
                    ? "You're helping"
                    : statusLabel}
                </Button>
              ) : isClosed ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="h-11 min-h-11 flex-1 cursor-default gap-2"
                  disabled
                >
                  {statusLabel}
                </Button>
              ) : (
                <Button
                  type="button"
                  className="h-11 min-h-11 flex-1 cursor-pointer gap-2 transition-colors duration-200"
                  disabled={offerBusy}
                  onClick={async () => {
                    setOfferBusy(true);
                    setOfferError(null);
                    try {
                      const offer = await createOffer(post.id);
                      const summary: OfferSummary = {
                        id: offer.id,
                        status: offer.status,
                        helperId: offer.helper.id,
                      };
                      setMyOffer(summary);
                      setStatus("HELP_OFFERED");
                      setOfferCount((count) => count + 1);
                      onPostPatch?.({
                        ...post,
                        myOffer: summary,
                        status: "HELP_OFFERED",
                        offerCount: offerCount + 1,
                      });
                    } catch (err) {
                      setOfferError(
                        err instanceof ApiError
                          ? err.message
                          : "Could not offer help.",
                      );
                    } finally {
                      setOfferBusy(false);
                    }
                  }}
                >
                  {offerBusy ? (
                    <LoaderCircle className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <HandHelping aria-hidden />
                  )}
                  {t("feed.offerHelp")}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={previewIndex !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewIndex(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="gap-0 overflow-hidden border-none bg-transparent p-0 shadow-none sm:max-w-3xl"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Media preview</DialogTitle>
            <DialogDescription>
              Full-size preview of the selected post media.
            </DialogDescription>
          </DialogHeader>

          {previewItem ? (
            <div className="relative overflow-hidden rounded-2xl bg-foreground/95">
              <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                <p className="text-xs font-medium text-white/80">
                  {previewIndex! + 1} / {media.length}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="size-8 cursor-pointer text-white hover:bg-white/10 hover:text-white"
                  aria-label="Close preview"
                  onClick={() => setPreviewIndex(null)}
                >
                  <X className="size-4" aria-hidden />
                </Button>
              </div>

              <div className="relative flex min-h-[50svh] items-center justify-center px-3 pb-3">
                {media.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute left-3 z-10 size-10 cursor-pointer rounded-full bg-black/35 text-white hover:bg-black/50 hover:text-white"
                    aria-label="Previous media"
                    onClick={() =>
                      setPreviewIndex(
                        (index) =>
                          index === null
                            ? 0
                            : (index - 1 + media.length) % media.length,
                      )
                    }
                  >
                    <ChevronLeft aria-hidden />
                  </Button>
                ) : null}

                {previewItem.kind === "VIDEO" ? (
                  <video
                    key={previewItem.id}
                    src={previewItem.url}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[70svh] w-full rounded-xl object-contain"
                  />
                ) : (
                  <img
                    key={previewItem.id}
                    src={previewItem.url}
                    alt=""
                    className="max-h-[70svh] w-full rounded-xl object-contain"
                  />
                )}

                {media.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-3 z-10 size-10 cursor-pointer rounded-full bg-black/35 text-white hover:bg-black/50 hover:text-white"
                    aria-label="Next media"
                    onClick={() =>
                      setPreviewIndex(
                        (index) =>
                          index === null ? 0 : (index + 1) % media.length,
                      )
                    }
                  >
                    <ChevronRight aria-hidden />
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
