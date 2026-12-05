export type TrustTier = "trusted" | "reliable" | "rated" | "developing";

export type TrustBadgeInfo = {
  tier: TrustTier;
  label: string;
  avg: number;
  count: number;
};

/** Trust badge from feedback received as a helper. */
export function getTrustBadge(
  ratingAvg: number | null | undefined,
  ratingCount: number | null | undefined,
): TrustBadgeInfo | null {
  const count = ratingCount ?? 0;
  const avg = ratingAvg ?? null;
  if (count <= 0 || avg == null) return null;

  if (avg >= 4.5) {
    return { tier: "trusted", label: "Trusted neighbour", avg, count };
  }
  if (avg >= 4.0) {
    return { tier: "reliable", label: "Reliable helper", avg, count };
  }
  if (avg >= 3.0) {
    return { tier: "rated", label: "Community rated", avg, count };
  }
  return { tier: "developing", label: "Building trust", avg, count };
}

export function trustBadgeClass(tier: TrustTier): string {
  switch (tier) {
    case "trusted":
      return "border-success/30 bg-success/10 text-success";
    case "reliable":
      return "border-primary/25 bg-primary/10 text-primary";
    case "rated":
      return "border-border bg-muted/50 text-muted-foreground";
    default:
      return "border-urgent/30 bg-urgent/10 text-urgent";
  }
}
