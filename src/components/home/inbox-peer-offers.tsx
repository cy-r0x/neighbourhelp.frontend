"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  acceptOffer,
  denyOffer,
  listOffersFromPeer,
} from "@/lib/api";
import {
  OFFER_STATUS_LABELS,
  type HelpOffer,
  type OfferStatus,
} from "@/lib/help-request";
import { HandHelping, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

type InboxPeerOffersProps = {
  peerId: string;
  peerName: string;
  onChanged?: (payload: {
    helpRequestId: string;
    offerId: string;
    action: "accept" | "deny";
    helperName: string;
  }) => void;
};

function statusBadgeClass(status: OfferStatus) {
  switch (status) {
    case "PENDING":
      return "border-primary/25 bg-primary/10 text-primary";
    case "ACCEPTED":
      return "border-success/30 bg-success/10 text-success";
    case "DENIED":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

export function InboxPeerOffers({
  peerId,
  peerName,
  onChanged,
}: InboxPeerOffersProps) {
  const [offers, setOffers] = useState<HelpOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await listOffersFromPeer(peerId);
      setOffers(items);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load offers.",
      );
      setOffers([]);
    } finally {
      setLoading(false);
    }
  }, [peerId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onAccept(offer: HelpOffer) {
    setBusyId(offer.id);
    setError(null);
    try {
      const updated = await acceptOffer(offer.helpRequestId, offer.id);
      setOffers((prev) =>
        prev.map((item) => {
          if (item.id === updated.id) return updated;
          if (
            item.helpRequestId === offer.helpRequestId &&
            item.status === "PENDING"
          ) {
            return { ...item, status: "DENIED" as const };
          }
          return item;
        }),
      );
      onChanged?.({
        helpRequestId: offer.helpRequestId,
        offerId: offer.id,
        action: "accept",
        helperName: offer.helper.name,
      });
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not accept offer.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function onDeny(offer: HelpOffer) {
    setBusyId(offer.id);
    setError(null);
    try {
      const updated = await denyOffer(offer.helpRequestId, offer.id);
      setOffers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      onChanged?.({
        helpRequestId: offer.helpRequestId,
        offerId: offer.id,
        action: "deny",
        helperName: offer.helper.name,
      });
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not deny offer.",
      );
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center border-b border-border px-3 py-3 text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
      </div>
    );
  }

  if (offers.length === 0 && !error) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2 border-b border-border bg-muted/20 px-3 py-3">
      <div className="flex items-center gap-1.5">
        <HandHelping className="size-3.5 text-primary" aria-hidden />
        <p className="text-xs font-semibold text-foreground">
          Offers from {peerName}
        </p>
      </div>

      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <ul className="flex flex-col gap-2">
        {offers.map((offer) => {
          const busy = busyId === offer.id;
          return (
            <li
              key={offer.id}
              className="rounded-xl border border-border bg-card px-2.5 py-2"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 truncate text-xs font-medium text-foreground">
                  {offer.post.title}
                </p>
                <Badge
                  variant="outline"
                  className={`shrink-0 ${statusBadgeClass(offer.status)}`}
                >
                  {OFFER_STATUS_LABELS[offer.status]}
                </Badge>
              </div>
              {offer.status === "PENDING" ? (
                <div className="mt-2 flex gap-1.5">
                  <Button
                    type="button"
                    size="xs"
                    className="h-7 cursor-pointer"
                    disabled={busy}
                    onClick={() => void onAccept(offer)}
                  >
                    Accept
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    className="h-7 cursor-pointer"
                    disabled={busy}
                    onClick={() => void onDeny(offer)}
                  >
                    Deny
                  </Button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
