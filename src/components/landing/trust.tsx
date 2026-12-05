"use client";

import { useT } from "@/components/i18n/i18n-provider";

export function LandingTrust() {
  const t = useT();

  return (
    <section className="border-y border-border bg-muted/60 px-6 py-20 sm:py-24">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {t("landing.trustTitle")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("landing.trustBodyBefore")}{" "}
            <span className="font-semibold text-destructive">999</span>
            {t("landing.trustBodyAfter")}
          </p>
        </div>
        <ul className="space-y-5 text-base text-foreground">
          <li className="border-l-2 border-primary pl-4">
            {t("landing.trustItem1")}
          </li>
          <li className="border-l-2 border-primary pl-4">
            {t("landing.trustItem2")}
          </li>
          <li className="border-l-2 border-primary pl-4">
            {t("landing.trustItem3")}
          </li>
        </ul>
      </div>
    </section>
  );
}
