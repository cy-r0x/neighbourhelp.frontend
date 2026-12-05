"use client";

import { AppLogo } from "@/components/brand/app-logo";
import { useT } from "@/components/i18n/i18n-provider";
import Link from "next/link";

export function LandingFooter() {
  const t = useT();

  return (
    <footer className="border-t border-[var(--landing-ink)]/10 px-6 py-12 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <AppLogo clear size={28} className="size-7" />
            <p className="font-display text-2xl tracking-tight text-[var(--landing-ink)]">
              {t("brand.name")}
            </p>
          </div>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--landing-ink)]/60">
            {t("landing.footerTagline")}
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-2 text-sm font-medium">
          <Link
            href="/register"
            className="cursor-pointer text-[var(--landing-ink)]/75 transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t("landing.footerJoin")}
          </Link>
          <Link
            href="/login"
            className="cursor-pointer text-[var(--landing-ink)]/75 transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t("landing.signIn")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
