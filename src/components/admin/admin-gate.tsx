"use client";

import { getStoredUser, type PublicUser } from "@/lib/auth";
import { isAdmin } from "@/lib/roles";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";

type AdminGateProps = {
  children: (user: PublicUser) => ReactNode;
};

export function AdminGate({ children }: AdminGateProps) {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace("/login");
      return;
    }
    if (!isAdmin(stored.role)) {
      router.replace("/");
      return;
    }
    setUser(stored);
    setReady(true);
  }, [router]);

  if (!ready || !user) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <LoaderCircle
          className="size-6 animate-spin text-muted-foreground"
          aria-label="Loading"
        />
      </div>
    );
  }

  return <>{children(user)}</>;
}
