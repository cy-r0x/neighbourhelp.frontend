"use client";

import { AppHome } from "@/components/home/app-home";
import { getStoredUser, type PublicUser } from "@/lib/auth";
import { type ReactNode, useEffect, useState } from "react";

type HomeGateProps = {
  landing: ReactNode;
};

export function HomeGate({ landing }: HomeGateProps) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(getStoredUser());
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-background">
        <div
          className="size-8 animate-spin rounded-full border-2 border-border border-t-primary"
          aria-label="Loading"
        />
      </div>
    );
  }

  if (user) {
    return <AppHome user={user} />;
  }

  return <>{landing}</>;
}
