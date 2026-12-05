"use client";

import { AppLogo } from "@/components/brand/app-logo";
import { NotificationsBell } from "@/components/home/notifications-bell";
import { Button } from "@/components/ui/button";
import { clearAuthSession, type PublicUser } from "@/lib/auth";
import { dicebearUrl } from "@/lib/dicebear";
import { FileText, HandHelping, LogOut, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type AppHomeHeaderProps = {
  user: PublicUser;
  trailing?: ReactNode;
};

export function AppHomeHeader({ user, trailing }: AppHomeHeaderProps) {
  const pathname = usePathname();

  function onLogout() {
    clearAuthSession();
    window.location.assign("/");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <AppLogo size={32} className="size-8" priority />
          <span className="text-base font-semibold tracking-tight text-foreground">
            NeighbourHelp
          </span>
        </Link>

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {trailing}
          <NotificationsBell />
          <Link
            href="/offers"
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              pathname === "/offers"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <HandHelping className="size-4" aria-hidden />
            <span className="hidden sm:inline">Offers</span>
          </Link>
          <Link
            href="/my-posts"
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              pathname === "/my-posts"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <FileText className="size-4" aria-hidden />
            <span className="hidden sm:inline">My posts</span>
          </Link>
          <Link
            href="/profile"
            className="inline-flex min-w-0 items-center gap-2 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Image
              src={dicebearUrl(user.id, 64)}
              alt=""
              width={32}
              height={32}
              unoptimized
              className="size-8 rounded-full bg-muted"
            />
            <span className="hidden truncate text-sm font-medium text-foreground sm:inline">
              Profile
            </span>
            <UserRound className="size-4 text-muted-foreground sm:hidden" aria-hidden />
          </Link>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onLogout}
            className="cursor-pointer"
          >
            <LogOut data-icon="inline-start" aria-hidden />
            <span className="hidden sm:inline">Log out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
