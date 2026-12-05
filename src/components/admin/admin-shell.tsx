"use client";

import { AppLogo } from "@/components/brand/app-logo";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useT } from "@/components/i18n/i18n-provider";
import { Button } from "@/components/ui/button";
import { clearAuthSession, type PublicUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ShieldAlert,
  Siren,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type AdminShellProps = {
  user: PublicUser;
  title: string;
  description?: string;
  children: ReactNode;
};

export function AdminShell({
  user,
  title,
  description,
  children,
}: AdminShellProps) {
  const t = useT();
  const pathname = usePathname();
  const displayName =
    user.name?.trim() || user.email.split("@")[0] || "Admin";

  const nav = [
    {
      href: "/admin",
      label: t("admin.navOverview"),
      icon: LayoutDashboard,
      exact: true as const,
    },
    { href: "/admin/users", label: t("admin.navUsers"), icon: Users },
    {
      href: "/admin/emergencies",
      label: t("admin.navEmergencies"),
      icon: Siren,
    },
    {
      href: "/admin/audits",
      label: t("admin.navAudits"),
      icon: ClipboardList,
    },
    {
      href: "/admin/queue",
      label: t("admin.navQueue"),
      icon: ShieldAlert,
    },
  ];

  function onLogout() {
    clearAuthSession();
    window.location.assign("/login");
  }

  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-20 border-b border-border/80 bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <AppLogo size={32} className="size-8" priority />
            <span className="text-sm font-semibold tracking-tight text-foreground">
              {t("brand.adminName")}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle variant="ghost" />
            <span className="hidden max-w-[12rem] truncate text-sm text-muted-foreground sm:inline">
              {displayName}
            </span>
            <Button
              type="button"
              variant="outline"
              className="h-9 cursor-pointer gap-2 rounded-xl"
              onClick={onLogout}
            >
              <LogOut className="size-4" aria-hidden />
              {t("common.logOut")}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav
          aria-label={t("brand.adminName")}
          className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible"
        >
          {nav.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <main className="min-w-0 space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
