export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <p className="text-sm font-medium tracking-wide text-muted-foreground">
        NeighbourHelp
      </p>
      <h1 className="mt-3 max-w-md text-center text-3xl font-semibold tracking-tight text-foreground">
        Help is closer than you think.
      </h1>
      <p className="mt-3 max-w-sm text-center text-base text-muted-foreground">
        Scaffold cleaned. Design tokens ready.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <span className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary">
          Primary
        </span>
        <span className="rounded-md bg-urgent px-4 py-2 text-sm font-medium text-on-urgent">
          Urgent
        </span>
        <span className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-on-destructive">
          Emergency
        </span>
        <span className="rounded-md bg-success px-4 py-2 text-sm font-medium text-on-success">
          Resolved
        </span>
      </div>
    </main>
  );
}
