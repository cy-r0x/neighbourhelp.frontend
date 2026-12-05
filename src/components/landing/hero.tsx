import { AppLogo } from "@/components/brand/app-logo";
import Image from "next/image";
import Link from "next/link";

export function LandingHero() {
  return (
    <section className="relative isolate flex min-h-[100svh] w-full flex-col justify-end overflow-hidden">
      <Image
        src="/images/hero.jpg"
        alt="A quiet residential street where neighbours live side by side"
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-[#111827]/88 via-[#111827]/45 to-[#111827]/20"
      />
      <div
        aria-hidden
        className="landing-hero-veil pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,79,254,0.35),transparent_55%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 pb-16 pt-28 sm:pb-20 sm:pt-32">
        <div className="landing-fade-up max-w-2xl">
          <div className="flex items-center gap-3 sm:gap-4">
            <AppLogo size={56} className="size-12 rounded-2xl sm:size-14" priority />
            <p className="text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
              NeighbourHelp
            </p>
          </div>
          <h1 className="mt-5 text-2xl font-medium leading-snug text-white/95 sm:text-3xl md:text-[2rem]">
            Help is closer than you think.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/80 sm:text-lg">
            Ask nearby neighbours for help — or offer yours — without posting into
            the void of social media.
          </p>
        </div>

        <div className="landing-fade-up-delay flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/register"
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-on-primary transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Join NeighbourHelp
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-white/35 bg-white/10 px-6 text-base font-semibold text-white backdrop-blur-[2px] transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}
