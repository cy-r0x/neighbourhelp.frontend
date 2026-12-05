import { AppLogo } from "@/components/brand/app-logo";
import Link from "next/link";

export function AuthBrand() {
  return (
    <Link
      href="/"
      className="inline-flex w-fit cursor-pointer items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <AppLogo size={36} className="size-9" priority />
      <span className="text-lg font-semibold tracking-tight text-foreground">
        NeighbourHelp
      </span>
    </Link>
  );
}
