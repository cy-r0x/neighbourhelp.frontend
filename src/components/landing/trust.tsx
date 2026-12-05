"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { LandingReveal } from "@/components/landing/landing-reveal";

export function LandingTrust() {
  const t = useT();
  const items = [
    t("landing.trustItem1"),
    t("landing.trustItem2"),
    t("landing.trustItem3"),
  ];

  return (
    <section className="border-y border-[var(--landing-ink)]/10 bg-white/55 px-6 py-24 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-20">
        <LandingReveal>
          <h2 className="font-display text-4xl leading-[1.1] tracking-tight text-[var(--landing-ink)] sm:text-5xl">
            {t("landing.trustTitle")}
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--landing-ink)]/65 sm:text-lg">
            {t("landing.trustBodyBefore")}{" "}
            <a
              href="tel:999"
              className="font-semibold text-destructive underline decoration-destructive/35 underline-offset-4 transition-colors hover:decoration-destructive"
            >
              999
            </a>
            . {t("landing.trustBodyAfter")}
          </p>
          <p className="font-display mt-10 text-[5.5rem] leading-none tracking-tight text-destructive/90 sm:text-[7rem]">
            999
          </p>
        </LandingReveal>

        <LandingReveal>
          <ul className="space-y-0">
            {items.map((item) => (
              <li
                key={item}
                className="border-t border-[var(--landing-ink)]/12 py-5 text-base leading-relaxed text-[var(--landing-ink)] first:border-t-0 first:pt-0 last:pb-0 sm:text-[1.05rem]"
              >
                {item}
              </li>
            ))}
          </ul>
        </LandingReveal>
      </div>
    </section>
  );
}
