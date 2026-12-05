"use client";

import Silk from "@/components/Silk";
import { useT } from "@/components/i18n/i18n-provider";
import Link from "next/link";
import { useEffect, useState } from "react";

export function LandingFinalCta() {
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
    <section className="px-6 py-24 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#1e2a8a] text-white">
          <div
            className="pointer-events-none absolute inset-0 z-0"
            aria-hidden
          >
            <div className="h-full min-h-[22rem] w-full">
              <Silk
                color="#3B4FFE"
                sheenColor="#C5CDFF"
                speed={reduceMotion ? 0 : 3.6}
                scale={1.05}
                noiseIntensity={0.35}
                rotation={12}
                sheen={0.55}
                depth={0.45}
                glow={0.15}
                ripple={0.4}
                wave={0.85}
                variation={0.45}
                mouseInteraction={!reduceMotion}
                interactionStrength={0.45}
                clickRipple={!reduceMotion}
                intro={!reduceMotion}
                fade={0.04}
                paused={reduceMotion}
                className="h-full w-full"
              />
            </div>
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[1] bg-linear-to-r from-[#0b1024]/70 via-[#0b1024]/25 to-[#0b1024]/10"
          />

          <div className="relative z-[2] px-8 py-14 sm:px-12 sm:py-16">
            <div className="max-w-xl">
              <h2 className="font-display text-4xl leading-[1.1] tracking-tight sm:text-5xl">
                {t("landing.ctaTitle")}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-white/85 sm:text-lg">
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
        </div>
      </div>
    </section>
  );
}
