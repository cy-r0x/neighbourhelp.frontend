import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_top,rgba(11,110,105,0.16),transparent_70%)]"
      />
      <div className="relative mx-auto flex w-full max-w-md flex-col px-6 py-10 sm:py-16">
        <Link
          href="/"
          className="inline-flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-primary transition-colors duration-200 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          NeighbourHelp
        </Link>

        <h1 className="mt-10 text-3xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {subtitle}
        </p>

        <div className="mt-8">{children}</div>
        <div className="mt-8 text-sm text-muted-foreground">{footer}</div>
      </div>
    </main>
  );
}
