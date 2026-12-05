"use client";

import { AppHomeHeader } from "@/components/home/app-home-header";
import { NearbyFeed } from "@/components/home/nearby-feed";
import type { PublicUser } from "@/lib/auth";

type AppHomeProps = {
  user: PublicUser;
};

export function AppHome({ user }: AppHomeProps) {
  return (
    <div className="min-h-[100svh] bg-[#f0f2f5]">
      <AppHomeHeader user={user} />
      <main>
        <NearbyFeed user={user} />
      </main>
    </div>
  );
}
