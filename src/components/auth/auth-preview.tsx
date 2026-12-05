import { CheckCircle2, Clock3, MapPin } from "lucide-react";

const previewItems = [
  {
    title: "Need a blood donor nearby",
    meta: "0.4 km · Urgent",
    tone: "urgent" as const,
  },
  {
    title: "Help moving a fridge upstairs",
    meta: "0.8 km · Open",
    tone: "open" as const,
  },
  {
    title: "Grocery run for elderly neighbour",
    meta: "1.1 km · Help offered",
    tone: "progress" as const,
  },
];

export function AuthPreview() {
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="rounded-2xl border border-white/20 bg-white p-4 text-foreground shadow-[0_24px_60px_rgba(17,24,39,0.28)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Nearby feed</p>
            <p className="mt-1 text-sm font-semibold">Within 2 km</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-success/10 px-2 py-1 text-xs font-semibold text-success">
            <CheckCircle2 className="size-3.5" aria-hidden />
            Live
          </span>
        </div>

        <ul className="mt-4 space-y-3">
          {previewItems.map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-border bg-background px-3 py-3"
            >
              <p className="text-sm font-semibold leading-snug">{item.title}</p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                {item.tone === "urgent" ? (
                  <Clock3 className="size-3.5 text-urgent" aria-hidden />
                ) : (
                  <MapPin className="size-3.5 text-primary" aria-hidden />
                )}
                {item.meta}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
