"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { LandingReveal } from "@/components/landing/landing-reveal";
import { HandHelping, MapPin, MessageCircle } from "lucide-react";

export function LandingHowItWorks() {
  const t = useT();
  const steps = [
    {
      icon: MapPin,
      title: t("landing.howStep1Title"),
      body: t("landing.howStep1Body"),
    },
    {
      icon: HandHelping,
      title: t("landing.howStep2Title"),
      body: t("landing.howStep2Body"),
    },
    {
      icon: MessageCircle,
      title: t("landing.howStep3Title"),
      body: t("landing.howStep3Body"),
    },
  ] as const;

  return (
    <section className="px-6 py-24 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <LandingReveal className="max-w-2xl">
          <h2 className="font-display text-4xl leading-[1.1] tracking-tight text-[var(--landing-ink)] sm:text-5xl">
            {t("landing.howTitle")}
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-[var(--landing-ink)]/65 sm:text-lg">
            {t("landing.howSubtitle")}
          </p>
        </LandingReveal>

        <ol className="landing-reveal-stagger mt-16 grid gap-0 border-t border-[var(--landing-ink)]/12 sm:mt-20 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, body }, index) => (
            <LandingReveal
              key={title}
              as="li"
              className="border-b border-[var(--landing-ink)]/12 py-10 sm:border-r sm:border-b-0 sm:px-8 sm:py-12 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0"
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-display text-5xl leading-none text-primary/85 tabular-nums sm:text-6xl">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Icon
                  className="size-6 shrink-0 text-primary"
                  aria-hidden
                />
              </div>
              <h3 className="mt-8 text-xl font-semibold tracking-tight text-[var(--landing-ink)]">
                {title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[var(--landing-ink)]/65">
                {body}
              </p>
            </LandingReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
