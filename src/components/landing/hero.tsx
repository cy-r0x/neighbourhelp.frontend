"use client";

import Aurora from "@/components/Aurora";
import LightRays from "@/components/LightRays";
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
    <section className="relative isolate flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#060914]">
      <div className="absolute inset-0" aria-hidden>
        <Aurora
          colorStops={["#1a2480", "#3b4ffe", "#8b9bff"]}
          amplitude={1}
          blend={0.7}
          speed={0.75}
          height={0.95}
          scale={1.1}
          glow={0.45}
          brightness={1.15}
          layers={2}
          direction="top"
          mouseInteraction={!reduceMotion}
          intro={!reduceMotion}
          opacity={0.95}
          paused={reduceMotion}
          className="h-full w-full"
        />
      </div>
      <div className="absolute inset-0 opacity-70 mix-blend-screen" aria-hidden>
        <LightRays
          raysOrigin="top-center"
          raysColor="#7B8CFF"
          raysSpeed={reduceMotion ? 0 : 0.9}
          lightSpread={0.6}
          rayLength={1.6}
          rayDensity={1.2}
          raySharpness={0.6}
          glow={0.4}
          haze={0.15}
          atmosphere={0.35}
          intensity={1.1}
          pulsating={false}
          fadeDistance={0.95}
          saturation={0.95}
          followMouse={!reduceMotion}
          mouseInfluence={0.14}
          cursorShadow={false}
          clickPulse={false}
          noiseAmount={0.03}
          distortion={0.18}
          intro={!reduceMotion}
          opacity={0.85}
          className="h-full w-full"
        />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#060914]/92 via-[#060914]/35 to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pt-28 pb-16 sm:px-8 sm:pt-32 sm:pb-20 lg:pb-24">
        <div className="landing-fade-up max-w-3xl">
          <div className="flex items-center gap-3.5 sm:gap-4">
            <AppLogo
              clear
              size={64}
              className="size-14 sm:size-16"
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
