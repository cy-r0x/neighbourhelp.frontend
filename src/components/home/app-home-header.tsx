"use client";

import { AppLogo } from "@/components/brand/app-logo";
import { NotificationsBell } from "@/components/home/notifications-bell";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useT } from "@/components/i18n/i18n-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clearAuthSession, type PublicUser } from "@/lib/auth";
import { dicebearUrl } from "@/lib/dicebear";
import {
  FileText,
  HandHelping,
  LogOut,
  Shield,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

type AppHomeHeaderProps = {
  user: PublicUser;
  trailing?: ReactNode;
};

function navLinkClass(active: boolean) {
  return [
    "inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    active
      ? "bg-primary text-primary-foreground shadow-sm"
      : "text-muted-foreground hover:bg-background hover:text-foreground",
  ].join(" ");
}

export function AppHomeHeader({ user, trailing }: AppHomeHeaderProps) {
  const t = useT();
  const pathname = usePathname();
  const router = useRouter();
  const displayName =
    user.name?.trim() || user.email.split("@")[0] || "Neighbour";
  const isStaff = user.role === "MODERATOR";

  function onLogout() {
    clearAuthSession();
    window.location.assign("/");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-border/80 bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-3 sm:gap-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <AppLogo size={36} className="size-9" priority />
          <span className="hidden text-[15px] font-semibold tracking-tight text-foreground sm:inline">
            {t("brand.name")}
          </span>
        </Link>

        <nav
          aria-label={t("nav.primary")}
          className="ml-1 flex min-w-0 flex-1 items-center"
        >
          <div className="inline-flex items-center gap-1 rounded-xl bg-muted/70 p-1 ring-1 ring-border/60">
            <Link
              href="/offers"
              className={navLinkClass(pathname === "/offers")}
              aria-current={pathname === "/offers" ? "page" : undefined}
            >
              <HandHelping className="size-4 shrink-0" aria-hidden />
              <span className="hidden sm:inline">{t("nav.offers")}</span>
            </Link>
            <Link
              href="/my-posts"
              className={navLinkClass(pathname === "/my-posts")}
              aria-current={pathname === "/my-posts" ? "page" : undefined}
            >
              <FileText className="size-4 shrink-0" aria-hidden />
              <span className="hidden sm:inline">{t("nav.myPosts")}</span>
            </Link>
            {isStaff ? (
              <Link
                href="/mod"
                className={navLinkClass(pathname === "/mod")}
                aria-current={pathname === "/mod" ? "page" : undefined}
              >
                <Shield className="size-4 shrink-0" aria-hidden />
                <span className="hidden sm:inline">{t("nav.mod")}</span>
              </Link>
            ) : null}
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {trailing}
          <LanguageToggle variant="ghost" className="hidden sm:inline-flex" />
          <NotificationsBell />

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  className="h-10 max-w-[11rem] cursor-pointer gap-2 rounded-full py-1 pr-2.5 pl-1 hover:bg-muted"
                  aria-label={t("nav.accountMenu", { name: displayName })}
                />
              }
            >
              <Image
                src={dicebearUrl(user.id, 64)}
                alt=""
                width={32}
                height={32}
                unoptimized
                className="size-8 shrink-0 rounded-full bg-muted ring-1 ring-border"
              />
              <span className="hidden min-w-0 truncate text-sm font-medium text-foreground md:inline">
                {displayName}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="font-normal">
                  <p className="truncate text-sm font-medium text-foreground">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  className="cursor-pointer gap-2"
                  onClick={() => router.push("/profile")}
                >
                  <UserRound className="size-4" aria-hidden />
                  {t("common.profile")}
                </DropdownMenuItem>
                {isStaff ? (
                  <DropdownMenuItem
                    className="cursor-pointer gap-2"
                    onClick={() => router.push("/mod")}
                  >
                    <Shield className="size-4" aria-hidden />
                    {t("nav.reviewQueue")}
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant="destructive"
                  className="cursor-pointer gap-2"
                  onClick={onLogout}
                >
                  <LogOut className="size-4" aria-hidden />
                  {t("common.logOut")}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
