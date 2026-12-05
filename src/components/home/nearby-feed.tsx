"use client";

import { FeedbackDialog } from "@/components/home/feedback-dialog";
import { FeedComposer } from "@/components/home/feed-composer";
import {
  FeedFiltersBar,
  type FeedViewMode,
} from "@/components/home/feed-filters";
import { FeedList } from "@/components/home/feed-list";
import type { NearbyFeedPost } from "@/lib/api";
import type { PublicUser } from "@/lib/auth";
import { subscribeHelpDataChanged } from "@/lib/invalidation";
import {
  DEFAULT_FEED_FILTERS,
  type FeedFilters,
} from "@/lib/help-request";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const FeedMapDynamic = dynamic(
  () => import("@/components/home/feed-map").then((mod) => mod.FeedMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[min(70svh,560px)] items-center justify-center rounded-2xl border border-border bg-card text-sm text-muted-foreground">
        Loading map…
      </div>
    ),
  },
);

type NearbyFeedProps = {
  user: PublicUser;
  externalRefreshKey?: number;
  onMessageAuthor?: (peerId: string) => void;
};

export function NearbyFeed({
  user,
  externalRefreshKey = 0,
  onMessageAuthor,
}: NearbyFeedProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [filters, setFilters] = useState<FeedFilters>(DEFAULT_FEED_FILTERS);
  const [view, setView] = useState<FeedViewMode>("list");
  const [mapPosts, setMapPosts] = useState<NearbyFeedPost[]>([]);
  const [viewerLocation, setViewerLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [feedbackTarget, setFeedbackTarget] = useState<{
    helpRequestId: string;
    helperName?: string | null;
  } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsubscribe = subscribeHelpDataChanged(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        setRefreshKey((key) => key + 1);
      }, 50);
    });
    return () => {
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-[680px] space-y-4 lg:mx-0 lg:max-w-none">
      <FeedComposer
        user={user}
        onCreated={() => setRefreshKey((key) => key + 1)}
      />
      <FeedFiltersBar
        filters={filters}
        view={view}
        onChange={(next) => {
          setFilters(next);
          setRefreshKey((key) => key + 1);
        }}
        onViewChange={(next) => {
          setView(next);
          if (next === "map") {
            setRefreshKey((key) => key + 1);
          }
        }}
      />

      {view === "map" ? (
        <FeedMapDynamic
          posts={mapPosts}
          viewerLocation={viewerLocation}
          onMessage={(post) => onMessageAuthor?.(post.author.id)}
        />
      ) : null}

      <div
        className={view === "map" ? "hidden" : undefined}
        aria-hidden={view === "map" || undefined}
      >
        <FeedList
          user={user}
          refreshKey={refreshKey + externalRefreshKey}
          filters={filters}
          pageSize={view === "map" ? 40 : 5}
          onMessageAuthor={onMessageAuthor}
          onRequestFeedback={setFeedbackTarget}
          onFeedSnapshot={(posts, location) => {
            setMapPosts(posts);
            setViewerLocation(location);
          }}
        />
      </div>

      <FeedbackDialog
        open={!!feedbackTarget}
        helpRequestId={feedbackTarget?.helpRequestId ?? null}
        helperName={feedbackTarget?.helperName}
        onOpenChange={(open) => {
          if (!open) setFeedbackTarget(null);
        }}
      />
    </div>
  );
}
