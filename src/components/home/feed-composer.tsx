"use client";

import { EmergencyQuickDialog } from "@/components/home/emergency-quick-dialog";
import { HelpRequestFormDialog } from "@/components/home/help-request-form-dialog";
import { useT } from "@/components/i18n/i18n-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { PublicUser } from "@/lib/auth";
import { dicebearUrl } from "@/lib/dicebear";
import { Siren } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type FeedComposerProps = {
  user: PublicUser;
  onCreated?: () => void;
};

export function FeedComposer({ user, onCreated }: FeedComposerProps) {
  const t = useT();
  const displayName =
    user.name?.trim() || user.email.split("@")[0] || "neighbour";
  const [open, setOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  return (
    <>
      <Card size="sm" className="gap-0 bg-card py-3 shadow-sm">
        <CardContent className="px-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Image
                src={dicebearUrl(user.id, 80)}
                alt=""
                width={40}
                height={40}
                unoptimized
                className="size-10 shrink-0 rounded-full bg-muted"
              />
              <span className="flex min-h-11 flex-1 items-center rounded-full bg-muted/60 px-4 text-sm text-muted-foreground transition-colors hover:bg-muted">
                {t("home.composerPrompt", { name: displayName })}
              </span>
            </button>

            <Button
              type="button"
              variant="destructive"
              className="h-11 shrink-0 cursor-pointer gap-1.5 rounded-full px-3.5 sm:px-4"
              onClick={() => setEmergencyOpen(true)}
              aria-label={t("home.postEmergency")}
            >
              <Siren className="size-4" aria-hidden />
              <span className="hidden sm:inline">{t("home.emergency")}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <HelpRequestFormDialog
        open={open}
        mode="create"
        displayName={displayName}
        onOpenChange={setOpen}
        onSuccess={() => onCreated?.()}
      />

      <EmergencyQuickDialog
        open={emergencyOpen}
        user={user}
        onOpenChange={setEmergencyOpen}
        onSuccess={() => onCreated?.()}
      />
    </>
  );
}
