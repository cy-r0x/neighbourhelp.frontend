import { AppLogo } from "@/components/brand/app-logo";
import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="bg-foreground px-6 py-10 text-on-primary">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <AppLogo size={28} className="size-7" />
            <p className="text-lg font-semibold">NeighbourHelp</p>
          </div>
          <p className="mt-1 text-sm text-white/65">
            Location-based community assistance
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link
            href="/register"
            className="cursor-pointer text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Join
          </Link>
          <Link
            href="/login"
            className="cursor-pointer text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Sign in
          </Link>
        </nav>
      </div>
    </footer>
  );
}
