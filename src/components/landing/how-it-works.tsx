"use client";

import { useT } from "@/components/i18n/i18n-provider";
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
    <section className="bg-background px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {t("landing.howTitle")}
        </h2>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t("landing.howSubtitle")}
        </p>

        <ol className="mt-14 grid gap-12 sm:grid-cols-3 sm:gap-10">
          {steps.map(({ icon: Icon, title, body }, index) => (
            <li key={title} className="relative">
              <div className="flex items-center gap-3 text-primary">
                <Icon className="size-6 shrink-0" aria-hidden />
                <span className="text-sm font-semibold tracking-wide text-muted-foreground">
                  {t("landing.howStep", { n: index + 1 })}
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-foreground">
                {title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                {body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
