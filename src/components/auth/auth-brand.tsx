import { HandHelping } from "lucide-react";
import Link from "next/link";

export function AuthBrand() {
  return (
    <Link
      href="/"
      className="inline-flex w-fit cursor-pointer items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-on-primary">
        <HandHelping className="size-4" aria-hidden />
      </span>
      <span className="text-lg font-semibold tracking-tight text-foreground">
        NeighbourHelp
      </span>
    </Link>
  );
}
