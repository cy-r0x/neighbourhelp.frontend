"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { LandingReveal } from "@/components/landing/landing-reveal";
import Link from "next/link";

export function LandingFinalCta() {
  const t = useT();

  return (
    <section className="px-6 py-24 sm:px-8 sm:py-28">
      <LandingReveal className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-primary px-8 py-14 text-on-primary sm:px-12 sm:py-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                "linear-gradient(135deg, transparent 0%, transparent 46%, #fff 46.5%, #fff 47%, transparent 47.5%), linear-gradient(to right, color-mix(in oklab, #000 18%, transparent), transparent 55%)",
            }}
          />
          <div className="relative max-w-xl">
            <h2 className="font-display text-4xl leading-[1.1] tracking-tight sm:text-5xl">
              {t("landing.ctaTitle")}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-on-primary/85 sm:text-lg">
              {t("landing.ctaBody")}
            </p>
            <Link
              href="/register"
              className="mt-9 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg bg-white px-7 text-base font-semibold text-[var(--landing-ink)] transition-colors duration-200 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t("landing.ctaButton")}
            </Link>
          </div>
        </div>
      </LandingReveal>
    </section>
  );
}
