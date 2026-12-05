export function LandingTrust() {
  return (
    <section className="border-y border-border bg-muted/60 px-6 py-20 sm:py-24">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Safety is part of the product
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Phone numbers stay hidden. Suspicious posts can be reported. And when
            something looks like a real emergency, we guide you to call{" "}
            <span className="font-semibold text-destructive">999</span> — we never
            pretend police or ambulance were dispatched.
          </p>
        </div>
        <ul className="space-y-5 text-base text-foreground">
          <li className="border-l-2 border-primary pl-4">
            Approximate location only — never a public street address
          </li>
          <li className="border-l-2 border-primary pl-4">
            Private messaging between requester and helper
          </li>
          <li className="border-l-2 border-primary pl-4">
            Clear request status until the job is done
          </li>
        </ul>
      </div>
    </section>
  );
}
