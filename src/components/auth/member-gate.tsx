"use client";

import { getStoredUser } from "@/lib/auth";
import { isAdmin } from "@/lib/roles";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";

type MemberGateProps = {
  children: ReactNode;
};

/** Ensures a signed-in non-admin user for member app pages. */
export function MemberGate({ children }: MemberGateProps) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace("/login");
      return;
    }
    if (isAdmin(stored.role)) {
      router.replace("/admin");
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <LoaderCircle
          className="size-6 animate-spin text-muted-foreground"
          aria-label="Loading"
        />
      </div>
    );
  }

  return <>{children}</>;
}
