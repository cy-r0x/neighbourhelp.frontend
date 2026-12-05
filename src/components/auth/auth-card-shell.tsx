import { AuthBrand } from "@/components/auth/auth-brand";
import { AuthPreview } from "@/components/auth/auth-preview";
import Link from "next/link";
import type { ReactNode } from "react";

type AuthCardShellProps = {
  title: string;
  subtitle: string;
  panelTitle: string;
  panelSubtitle: string;
  children: ReactNode;
  footerPrompt: string;
  footerHref: string;
  footerLabel: string;
  panel?: ReactNode;
  compact?: boolean;
};

export function AuthCardShell({
  title,
  subtitle,
  panelTitle,
  panelSubtitle,
  children,
  footerPrompt,
  footerHref,
  footerLabel,
  panel,
  compact = false,
}: AuthCardShellProps) {
  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-[#eef0f4] px-3 py-4 sm:px-6 sm:py-8">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[24px] bg-card shadow-[0_24px_60px_rgba(17,24,39,0.1)] lg:min-h-[min(720px,calc(100svh-4rem))] lg:grid-cols-2">
        <section
          className={`flex flex-col ${
            compact
              ? "px-5 py-5 sm:px-8 sm:py-7 lg:px-9 lg:py-8"
              : "px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12"
          }`}
        >
          <AuthBrand />

          <div className={compact ? "mt-5" : "mt-8 sm:mt-10"}>
            <h1
              className={`font-semibold tracking-tight text-foreground ${
                compact ? "text-2xl sm:text-[1.75rem]" : "text-3xl sm:text-[2rem]"
              }`}
            >
              {title}
            </h1>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          </div>

          <div className={compact ? "mt-5 flex-1" : "mt-8 flex-1"}>{children}</div>

          <p className={`${compact ? "mt-5" : "mt-8"} text-sm text-muted-foreground`}>
            {footerPrompt}{" "}
            <Link
              href={footerHref}
              className="cursor-pointer font-semibold text-primary transition-colors hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {footerLabel}
            </Link>
          </p>
        </section>

        <aside className="relative hidden min-h-0 flex-col overflow-hidden bg-primary text-on-primary lg:flex">
          {panel ? (
            panel
          ) : (
            <>
              <div
                aria-hidden
                className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full border border-white/15"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute top-28 -right-10 size-56 rounded-full border border-white/10"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute bottom-16 -left-20 size-64 rounded-full border border-white/10"
              />

              <div className="relative flex flex-1 flex-col justify-between px-8 py-10 lg:px-10 lg:py-12">
                <div className="max-w-md">
                  <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    {panelTitle}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-on-primary/85">
                    {panelSubtitle}
                  </p>
                </div>
                <div className="relative mt-10">
                  <AuthPreview />
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
