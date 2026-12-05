import { FaApple, FaGoogle } from "react-icons/fa";

type SocialAuthButtonsProps = {
  compact?: boolean;
};

export function SocialAuthButtons({ compact = false }: SocialAuthButtonsProps) {
  const buttonClass = compact
    ? "inline-flex min-h-10 w-full cursor-default items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
    : "inline-flex min-h-11 w-full cursor-default items-center justify-center gap-2.5 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted";

  return (
    <div className={compact ? "space-y-3" : "space-y-4"}>
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Or continue with
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <button type="button" className={buttonClass} aria-disabled="true">
          <FaGoogle className="size-4 shrink-0" aria-hidden />
          Google
        </button>
        <button type="button" className={buttonClass} aria-disabled="true">
          <FaApple className="size-4 shrink-0" aria-hidden />
          Apple
        </button>
      </div>
    </div>
  );
}
