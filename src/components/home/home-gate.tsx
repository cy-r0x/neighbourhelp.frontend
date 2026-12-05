"use client";

import { AppHome } from "@/components/home/app-home";
import { getStoredUser, type PublicUser } from "@/lib/auth";
import { isAdmin } from "@/lib/roles";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";

type HomeGateProps = {
  landing: ReactNode;
};

export function HomeGate({ landing }: HomeGateProps) {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    if (stored && isAdmin(stored.role)) {
      router.replace("/admin");
      return;
    }
    setUser(stored);
    setReady(true);
  }, [router]);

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
