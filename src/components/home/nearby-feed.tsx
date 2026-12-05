"use client";

import { FeedComposer } from "@/components/home/feed-composer";
import { FeedList } from "@/components/home/feed-list";
import type { PublicUser } from "@/lib/auth";

type NearbyFeedProps = {
  user: PublicUser;
};

export function NearbyFeed({ user }: NearbyFeedProps) {
  return (
    <div className="mx-auto w-full max-w-[680px] space-y-4 lg:mx-0 lg:max-w-none">
      <FeedComposer user={user} />
      <FeedList />
    </div>
  );
}
