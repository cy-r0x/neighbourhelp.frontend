"use client";

import { Badge } from "@/components/ui/badge";
import { getTrustBadge, trustBadgeClass } from "@/lib/trust";
import { BadgeCheck, Star } from "lucide-react";

type TrustBadgeProps = {
  ratingAvg?: number | null;
  ratingCount?: number | null;
  isVerified?: boolean;
  className?: string;
  showOtpVerified?: boolean;
};

export function TrustBadge({
  ratingAvg,
  ratingCount,
  isVerified = false,
  className,
  showOtpVerified = true,
}: TrustBadgeProps) {
  const trust = getTrustBadge(ratingAvg, ratingCount);

  if (!trust && !(showOtpVerified && isVerified)) {
    return null;
  }

  return (
    <span className={`inline-flex flex-wrap items-center gap-1 ${className ?? ""}`}>
      {showOtpVerified && isVerified && !trust ? (
        <Badge
          variant="outline"
          className="gap-1 border-primary/25 bg-primary/10 text-primary"
        >
          <BadgeCheck className="size-3" aria-hidden />
          Verified
        </Badge>
      ) : null}
      {trust ? (
        <Badge
          variant="outline"
          className={`gap-1 ${trustBadgeClass(trust.tier)}`}
          title={`${trust.count} rating${trust.count === 1 ? "" : "s"}`}
        >
          <Star className="size-3 fill-current" aria-hidden />
          {trust.label} · {trust.avg.toFixed(1)}
        </Badge>
      ) : null}
    </span>
  );
}
