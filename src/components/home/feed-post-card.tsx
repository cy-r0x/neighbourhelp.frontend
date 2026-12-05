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

export function FeedPostCard({ post }: FeedPostCardProps) {
  return (
    <Card className="bg-card shadow-sm transition-shadow duration-200 hover:shadow-md">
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
                <p className="text-xs leading-relaxed text-muted-foreground">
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
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
