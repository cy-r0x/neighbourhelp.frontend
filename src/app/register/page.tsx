import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-[100svh] w-full max-w-md flex-col justify-center px-6 py-16">
      <Link
        href="/"
        className="mb-8 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
      >
        ← NeighbourHelp
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">
        Join NeighbourHelp
      </h1>
      <p className="mt-3 text-muted-foreground">
        Registration form coming next.
      </p>
    </main>
  );
}
