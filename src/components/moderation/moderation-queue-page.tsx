"use client";

import { AppHomeHeader } from "@/components/home/app-home-header";
import { ModerationQueuePanel } from "@/components/moderation/moderation-queue-panel";
import { Button } from "@/components/ui/button";
import { getStoredUser, type PublicUser } from "@/lib/auth";
import { isAdmin, isStaff } from "@/lib/roles";
import { LoaderCircle, Shield } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function ModerationQueuePage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      window.location.assign("/login");
      return;
    }
    if (isAdmin(stored.role)) {
      router.replace("/admin/queue");
      return;
    }
    setUser(stored);
  }, [router]);

  if (!user) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <LoaderCircle
          className="size-6 animate-spin text-muted-foreground"
          aria-label="Loading"
        />
      </div>
    );
  }

  if (!isStaff(user.role)) {
    return (
      <div className="min-h-svh bg-background">
        <AppHomeHeader user={user} />
        <main className="mx-auto max-w-lg px-4 py-16 text-center">
          <Shield className="mx-auto size-10 text-muted-foreground" aria-hidden />
          <h1 className="mt-4 text-xl font-semibold text-foreground">
            Moderators only
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account does not have access to the review queue.
          </p>
          <Button
            render={<Link href="/" />}
            className="mt-6 h-11 cursor-pointer rounded-xl"
          >
            Back home
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-background">
      <AppHomeHeader user={user} />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:px-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Review queue
          </h1>
          <p className="text-sm text-muted-foreground">
            Posts flagged by neighbours. Dismiss to restore, or remove to cancel
            the request.
          </p>
        </div>
        <ModerationQueuePanel />
      </main>
    </div>
  );
}
