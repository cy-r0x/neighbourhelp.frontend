"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { NearbyFeedPost } from "@/lib/api";
import { dicebearUrl } from "@/lib/dicebear";
import { formatRelativeTime } from "@/lib/feed-mock";
import {
  CATEGORY_LABELS,
  URGENCY_LABELS,
  type HelpCategory,
  type Urgency,
} from "@/lib/help-request";
import { Film, HandHelping, MessageSquare } from "lucide-react";

type FeedPostCardProps = {
  post: NearbyFeedPost;
  currentUserId: string;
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

export function FeedPostCard({ post, currentUserId }: FeedPostCardProps) {
  const categoryLabel =
    CATEGORY_LABELS[post.category as HelpCategory] ?? post.category;
  const urgencyLabel =
    URGENCY_LABELS[post.urgency as Urgency] ?? post.urgency;
  const isOwnPost =
    post.authorId === currentUserId || post.author.id === currentUserId;

  return (
    <Card className="overflow-hidden bg-card shadow-sm transition-shadow duration-200 hover:shadow-md">
      <CardContent className="pt-(--card-spacing)">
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
                <p className="truncate text-sm font-semibold text-foreground">
                  {post.author.name}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {formatRelativeTime(post.createdAt)} · {post.distanceKm} km ·{" "}
                  {categoryLabel}
                </p>
              </div>

              <Badge
                variant="outline"
                className={`mt-0.5 shrink-0 whitespace-nowrap ${urgencyClass(post.urgency as Urgency)}`}
              >
                {urgencyLabel}
              </Badge>
            </div>

            <h3 className="mt-3 text-sm font-semibold text-foreground">
              {post.title}
            </h3>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {post.description}
            </p>

            {post.media.length > 0 ? (
              <ul className="mt-3 grid grid-cols-3 gap-2">
                {post.media.slice(0, 3).map((item) => (
                  <li
                    key={item.id}
                    className="relative aspect-square overflow-hidden rounded-xl bg-muted ring-1 ring-border"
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
                  </li>
                ))}
              </ul>
            ) : null}

            {!isOwnPost ? (
              <div className="mt-4 flex flex-col gap-2.5 border-t border-border pt-3 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 min-h-11 flex-1 cursor-pointer gap-2 transition-colors duration-200"
                >
                  <MessageSquare aria-hidden />
                  Send message
                </Button>
                <Button
                  type="button"
                  className="h-11 min-h-11 flex-1 cursor-pointer gap-2 transition-colors duration-200"
                >
                  <HandHelping aria-hidden />
                  Offer help
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
