"use client";

import { useI18n } from "@/components/i18n/i18n-provider";
import { Button } from "@/components/ui/button";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type LanguageToggleProps = {
  className?: string;
  variant?: "segmented" | "ghost";
};

export function LanguageToggle({
  className,
  variant = "segmented",
}: LanguageToggleProps) {
  const { locale, setLocale, t } = useI18n();

  if (variant === "ghost") {
    const other: Locale = locale === "en" ? "bn" : "en";
    return (
      <Button
        type="button"
        variant="ghost"
        className={cn("h-9 cursor-pointer rounded-lg px-2.5 text-sm", className)}
        onClick={() => setLocale(other)}
        aria-label={t("common.language")}
      >
        {LOCALE_LABELS[other]}
      </Button>
    );
  }

  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-xl bg-muted/70 p-1 ring-1 ring-border/60",
        className,
      )}
    >
      {LOCALES.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            className={cn(
              "h-8 cursor-pointer rounded-lg px-2.5 text-xs font-medium transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-background hover:text-foreground",
            )}
            aria-pressed={active}
          >
            {LOCALE_LABELS[code]}
          </button>
        );
      })}
    </div>
  );
}

/** Fixed control for guest landing (over dark hero). */
export function LanguageToggleFloating() {
  const { locale, setLocale, t } = useI18n();
  const other: Locale = locale === "en" ? "bn" : "en";

  return (
    <div className="pointer-events-none fixed top-4 right-4 z-30 sm:top-6 sm:right-6">
      <button
        type="button"
        className="pointer-events-auto inline-flex h-10 cursor-pointer items-center rounded-full border border-white/35 bg-black/35 px-3.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        onClick={() => setLocale(other)}
        aria-label={t("common.language")}
      >
        {LOCALE_LABELS[other]}
      </button>
    </div>
  );
}
