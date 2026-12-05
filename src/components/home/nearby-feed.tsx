"use client";

import { FeedComposer } from "@/components/home/feed-composer";
import { FeedList } from "@/components/home/feed-list";
import type { PublicUser } from "@/lib/auth";
import { useState } from "react";

type NearbyFeedProps = {
  user: PublicUser;
  onMessageAuthor?: (peerId: string) => void;
};

export function NearbyFeed({ user, onMessageAuthor }: NearbyFeedProps) {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="mx-auto w-full max-w-[680px] space-y-4 lg:mx-0 lg:max-w-none">
      <FeedComposer
        user={user}
        onCreated={() => setRefreshKey((key) => key + 1)}
      />
      <FeedList
        user={user}
        refreshKey={refreshKey}
        onMessageAuthor={onMessageAuthor}
      />
    </div>
  );
}
