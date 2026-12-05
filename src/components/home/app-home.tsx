"use client";

import { AppHomeHeader } from "@/components/home/app-home-header";
import { InboxMobileTrigger, InboxPanel } from "@/components/home/inbox-panel";
import { NearbyFeed } from "@/components/home/nearby-feed";
import type { PublicUser } from "@/lib/auth";
import { useCallback, useRef, useState } from "react";

type OfferChangePayload = {
  helpRequestId: string;
  offerId: string;
  action: "accept" | "deny";
  helperName: string;
};

type AppHomeProps = {
  user: PublicUser;
};

export function AppHome({ user }: AppHomeProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openPeerId, setOpenPeerId] = useState<string | null>(null);
  const [feedRefreshKey, setFeedRefreshKey] = useState(0);
  const [offerPatch, setOfferPatch] = useState<OfferChangePayload | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);

  function openMobileInbox() {
    setMobileOpen(true);
  }

  function closeMobileInbox() {
    setMobileOpen(false);
    requestAnimationFrame(() => mobileTriggerRef.current?.focus());
  }

  const handleMessageAuthor = useCallback((peerId: string) => {
    setOpenPeerId(peerId);
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches
    ) {
      setMobileOpen(true);
    }
  }, []);

  const handleOpenPeerHandled = useCallback(() => {
    setOpenPeerId(null);
  }, []);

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
        <NearbyFeed
          user={user}
          externalRefreshKey={feedRefreshKey}
          offerPatch={offerPatch}
          onOfferPatchApplied={() => setOfferPatch(null)}
          onMessageAuthor={handleMessageAuthor}
        />
        <InboxPanel
          currentUserId={user.id}
          mobileOpen={mobileOpen}
          onMobileClose={closeMobileInbox}
          openPeerId={openPeerId}
          onOpenPeerHandled={handleOpenPeerHandled}
          onUserBlocked={() => setFeedRefreshKey((key) => key + 1)}
          onOffersChanged={(payload) => {
            setOfferPatch(payload);
            setFeedRefreshKey((key) => key + 1);
          }}
        />
      </main>
    </div>
  );
}
