"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dicebearUrl } from "@/lib/dicebear";
import type { PublicUser } from "@/lib/auth";
import { ImagePlus, MapPin } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type FeedComposerProps = {
  user: PublicUser;
};

export function FeedComposer({ user }: FeedComposerProps) {
  const [draft, setDraft] = useState("");
  const seed = user.email || user.id;

  return (
    <Card className="bg-card shadow-sm">
      <CardContent className="pt-(--card-spacing)">
        <div className="flex gap-3">
          <Image
            src={dicebearUrl(seed, 80)}
            alt=""
            width={40}
            height={40}
            unoptimized
            className="size-10 shrink-0 rounded-full bg-muted"
          />
          <div className="min-w-0 flex-1">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={3}
              placeholder={`What's going on near you, ${user.email.split("@")[0]}?`}
              className="min-h-20 w-full resize-none rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="cursor-default text-muted-foreground"
                  aria-disabled="true"
                >
                  <ImagePlus data-icon="inline-start" aria-hidden />
                  Photo
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="cursor-default text-muted-foreground"
                  aria-disabled="true"
                >
                  <MapPin data-icon="inline-start" aria-hidden />
                  Area
                </Button>
              </div>
              <Button
                type="button"
                size="sm"
                className="cursor-default"
                disabled={!draft.trim()}
                aria-disabled="true"
              >
                Post
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
