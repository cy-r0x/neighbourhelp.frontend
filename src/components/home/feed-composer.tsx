"use client";

import { HelpRequestFormDialog } from "@/components/home/help-request-form-dialog";
import { Card, CardContent } from "@/components/ui/card";
import type { PublicUser } from "@/lib/auth";
import { dicebearUrl } from "@/lib/dicebear";
import Image from "next/image";
import { useState } from "react";

type FeedComposerProps = {
  user: PublicUser;
  onCreated?: () => void;
};

export function FeedComposer({ user, onCreated }: FeedComposerProps) {
  const seed = user.email || user.id;
  const displayName =
    user.name?.trim() || user.email.split("@")[0] || "neighbour";
  const [open, setOpen] = useState(false);

  return (
    <>
      <Card className="bg-card shadow-sm">
        <CardContent className="pt-(--card-spacing)">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Image
              src={dicebearUrl(seed, 80)}
              alt=""
              width={40}
              height={40}
              unoptimized
              className="size-10 shrink-0 rounded-full bg-muted"
            />
            <span className="flex min-h-11 flex-1 items-center rounded-full bg-muted/60 px-4 text-sm text-muted-foreground transition-colors hover:bg-muted">
              What&apos;s going on near you, {displayName}?
            </span>
          </button>
        </CardContent>
      </Card>

      <HelpRequestFormDialog
        open={open}
        mode="create"
        displayName={displayName}
        onOpenChange={setOpen}
        onSuccess={() => onCreated?.()}
      />
    </>
  );
}
