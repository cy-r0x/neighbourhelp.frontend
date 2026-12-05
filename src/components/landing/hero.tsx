"use client";

import { AppLogo } from "@/components/brand/app-logo";
import { useT } from "@/components/i18n/i18n-provider";
import Image from "next/image";
import Link from "next/link";

export function LandingHero() {
  const t = useT();

  return (
    <section className="relative isolate flex min-h-[100svh] w-full flex-col justify-end overflow-hidden">
      <Image
        src="/images/hero.jpg"
        alt={t("landing.heroAlt")}
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-[#111827]/88 via-[#111827]/45 to-[#111827]/20"
      />
      <div
        aria-hidden
        className="landing-hero-veil pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,79,254,0.35),transparent_55%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div className="landing-fade-up max-w-2xl">
          <div className="flex items-center gap-3 sm:gap-4">
            <AppLogo
              size={56}
              className="size-12 rounded-2xl sm:size-14"
              priority
            />
            <p className="text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
              {t("brand.name")}
            </p>
          </div>
          <h1 className="mt-5 text-2xl font-medium leading-snug text-white/95 sm:text-3xl md:text-[2rem]">
            {t("landing.headline")}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/80 sm:text-lg">
            {t("landing.subcopy")}
          </p>
        </div>

        <div className="landing-fade-up-delay flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/register"
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-on-primary transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t("landing.join")}
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-white/35 bg-white/10 px-6 text-base font-semibold text-white backdrop-blur-[2px] transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {t("landing.signIn")}
          </Link>
        </div>
      </div>
    </section>
  );
}
