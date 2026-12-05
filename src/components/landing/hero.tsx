"use client";

import Silk from "@/components/Silk";
import { AppLogo } from "@/components/brand/app-logo";
import { useT } from "@/components/i18n/i18n-provider";
import Link from "next/link";
import { useEffect, useState } from "react";

export function LandingHero() {
  const t = useT();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return (
    <section className="relative isolate flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#0a1024]">
      <div className="absolute inset-0" aria-hidden>
        <Silk
          color="#3B4FFE"
          sheenColor="#A8B4FF"
          speed={reduceMotion ? 0 : 4.2}
          scale={1.15}
          noiseIntensity={0.55}
          rotation={-8}
          sheen={0.4}
          depth={0.5}
          glow={0.2}
          ripple={0.3}
          wave={0.75}
          variation={0.5}
          mouseInteraction={!reduceMotion}
          interactionStrength={0.55}
          clickRipple={!reduceMotion}
          intro={!reduceMotion}
          fade={0.08}
          paused={reduceMotion}
          className="h-full w-full"
        />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#070b16]/80 via-[#070b16]/20 to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pt-28 pb-16 sm:px-8 sm:pt-32 sm:pb-20 lg:pb-24">
        <div className="landing-fade-up max-w-3xl">
          <div className="flex items-center gap-3.5 sm:gap-4">
            <AppLogo
              size={64}
              className="size-14 rounded-2xl sm:size-16"
              priority
            />
            <p className="font-display text-[2.75rem] leading-none tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[5.25rem]">
              {t("brand.name")}
            </p>
          </div>

          <h1 className="mt-7 max-w-xl text-xl font-medium leading-snug text-white/95 sm:mt-8 sm:text-2xl md:text-[1.75rem] md:leading-snug">
            {t("landing.headline")}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/75 sm:text-lg">
            {t("landing.subcopy")}
          </p>
        </div>

        <div className="landing-fade-up-delay flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/register"
            className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg bg-primary px-7 text-base font-semibold text-on-primary transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t("landing.join")}
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-white/40 bg-white/8 px-7 text-base font-semibold text-white transition-colors duration-200 hover:bg-white/16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {t("landing.signIn")}
          </Link>
        </div>
      </div>
    </section>
  );
}
