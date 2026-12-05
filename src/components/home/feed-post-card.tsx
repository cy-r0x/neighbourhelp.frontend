"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dicebearUrl } from "@/lib/dicebear";
import { formatRelativeTime, type FeedPost } from "@/lib/feed-mock";
import { HandHelping, MessageSquare } from "lucide-react";
import Image from "next/image";

type FeedPostCardProps = {
  post: FeedPost;
};

function urgencyClass(urgency: FeedPost["urgency"]) {
  if (urgency === "URGENT") {
    return "border-destructive/30 bg-destructive/10 text-destructive";
  }
  if (urgency === "HIGH") {
    return "border-urgent/30 bg-urgent/10 text-urgent";
  }
  return "border-border bg-muted text-muted-foreground";
}

export function FeedPostCard({ post }: FeedPostCardProps) {
  return (
    <Card className="bg-card shadow-sm">
      <CardContent className="pt-(--card-spacing)">
        <div className="flex items-start gap-3">
          <Image
            src={dicebearUrl(post.author.id, 80)}
            alt=""
            width={40}
            height={40}
            unoptimized
            className="size-10 shrink-0 rounded-full bg-muted"
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {post.author.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatRelativeTime(post.createdAt)} · {post.distanceKm} km ·{" "}
                  {post.category}
                </p>
              </div>

              <Badge
                variant="outline"
                className={`mt-0.5 shrink-0 whitespace-nowrap ${urgencyClass(post.urgency)}`}
              >
                {post.urgency}
              </Badge>
            </div>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {post.body}
            </p>

            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:gap-2.5">
              <Button
                type="button"
                variant="outline"
                className="h-10 min-h-10 flex-1 cursor-pointer gap-2"
              >
                <MessageSquare aria-hidden />
                Send message
              </Button>
              <Button
                type="button"
                className="h-10 min-h-10 flex-1 cursor-pointer gap-2"
              >
                <HandHelping aria-hidden />
                Offer help
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
