import Link from "next/link";

export function LandingFinalCta() {
  return (
    <section className="relative overflow-hidden bg-primary px-6 py-20 sm:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-white/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 -left-10 size-56 rounded-full bg-black/10"
      />
      <div className="relative mx-auto max-w-5xl">
        <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-on-primary sm:text-4xl">
          Be the neighbour someone needs today
        </h2>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-on-primary/85 sm:text-lg">
          Create an account, set your area, and start helping — or asking — within
          minutes.
        </p>
        <Link
          href="/register"
          className="mt-8 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md bg-card px-6 text-base font-semibold text-foreground transition-colors duration-200 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Get started free
        </Link>
      </div>
    </section>
  );
}
