"use client";

import { AppHomeHeader } from "@/components/home/app-home-header";
import { InboxMobileTrigger, InboxPanel } from "@/components/home/inbox-panel";
import { NearbyFeed } from "@/components/home/nearby-feed";
import type { PublicUser } from "@/lib/auth";
import { useRef, useState } from "react";

type AppHomeProps = {
  user: PublicUser;
};

export function AppHome({ user }: AppHomeProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);

  function openMobileInbox() {
    setMobileOpen(true);
  }

  function closeMobileInbox() {
    setMobileOpen(false);
    requestAnimationFrame(() => mobileTriggerRef.current?.focus());
  }

  return (
    <div className="min-h-[100svh] bg-background">
      <AppHomeHeader
        user={user}
        trailing={
          <InboxMobileTrigger
            ref={mobileTriggerRef}
            onClick={openMobileInbox}
          />
        }
      />
      <main className="mx-auto grid w-full max-w-6xl gap-4 px-3 py-4 sm:px-4 sm:py-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <NearbyFeed user={user} />
        <InboxPanel
          mobileOpen={mobileOpen}
          onMobileClose={closeMobileInbox}
        />
      </main>
    </div>
  );
}
