import { HandHelping, MapPin, MessageCircle } from "lucide-react";

const steps = [
  {
    icon: MapPin,
    title: "Share what’s nearby",
    body: "Post a request with an approximate location. Exact addresses stay private.",
  },
  {
    icon: HandHelping,
    title: "Reach people close by",
    body: "Neighbours in range get notified — not strangers across the city.",
  },
  {
    icon: MessageCircle,
    title: "Coordinate safely",
    body: "Chat in-app, track status from open to resolved, and leave feedback.",
  },
] as const;

export function LandingHowItWorks() {
  return (
    <section className="bg-background px-6 py-20 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          From asking to helped — in three steps
        </h2>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
          Built for local problems that need local hands, not distant likes.
        </p>

        <ol className="mt-14 grid gap-12 sm:grid-cols-3 sm:gap-10">
          {steps.map(({ icon: Icon, title, body }, index) => (
            <li key={title} className="relative">
              <div className="flex items-center gap-3 text-primary">
                <Icon className="size-6 shrink-0" aria-hidden />
                <span className="text-sm font-semibold tracking-wide text-muted-foreground">
                  Step {index + 1}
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
