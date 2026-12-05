"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ApiError,
  createHelpRequest,
  fetchCurrentUser,
} from "@/lib/api";
import type { PublicUser } from "@/lib/auth";
import {
  CATEGORY_LABELS,
  HELP_CATEGORIES,
  type HelpCategory,
  type HelpRequest,
} from "@/lib/help-request";
import {
  AlertCircle,
  LoaderCircle,
  Phone,
  Siren,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

const QUICK_EMERGENCY_DESCRIPTION =
  "Emergency help requested. Call 999 for police, ambulance, or fire first. This post alerts nearby neighbours on NeighbourHelp.";

const selectClassName =
  "h-11 w-full cursor-pointer rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

type EmergencyQuickDialogProps = {
  open: boolean;
  user: PublicUser;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (post: HelpRequest) => void;
};

export function EmergencyQuickDialog({
  open,
  user,
  onOpenChange,
  onSuccess,
}: EmergencyQuickDialogProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<HelpCategory>("MEDICAL");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setCategory("MEDICAL");
    setError(null);
  }, [open]);

  function handleOpenChange(next: boolean) {
    if (submitting) return;
    onOpenChange(next);
  }

  async function resolveProfileLocation(): Promise<{
    latitude: number;
    longitude: number;
    label?: string;
  }> {
    const fromProp = user.location;
    if (fromProp) {
      return {
        latitude: fromProp.latitude,
        longitude: fromProp.longitude,
        label: fromProp.label ?? undefined,
      };
    }

    const fresh = await fetchCurrentUser();
    if (!fresh.location) {
      throw new ApiError(
        400,
        "Set your profile location first so neighbours can find this emergency.",
      );
    }

    return {
      latitude: fresh.location.latitude,
      longitude: fresh.location.longitude,
      label: fresh.location.label ?? undefined,
    };
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmed = title.trim();
    if (!trimmed) {
      setError("Add a short title for this emergency.");
      return;
    }

    setSubmitting(true);
    try {
      const location = await resolveProfileLocation();
      const created = await createHelpRequest({
        title: trimmed,
        description: QUICK_EMERGENCY_DESCRIPTION,
        category,
        urgency: "URGENT",
        latitude: location.latitude,
        longitude: location.longitude,
        label: location.label,
        isEmergency: true,
      });
      onSuccess?.(created);
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not post emergency request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <DialogHeader className="space-y-3 px-5 pt-5 pb-4 pr-12">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-destructive text-white shadow-sm">
              <Siren className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 space-y-1 pt-0.5">
              <DialogTitle className="text-lg font-semibold tracking-tight text-foreground">
                Emergency
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                If someone is in danger, call{" "}
                <a
                  href="tel:999"
                  className="font-semibold text-destructive underline underline-offset-2"
                >
                  999
                </a>{" "}
                now. Then alert neighbours nearby.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={onSubmit} className="flex flex-col">
          <div className="space-y-4 border-t border-border px-5 py-5">
            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                <p>{error}</p>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="emergency-title">Title</Label>
              <Input
                id="emergency-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={120}
                placeholder="What is the emergency?"
                className="h-11 rounded-xl px-3.5 focus-visible:ring-2"
                disabled={submitting}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergency-category">Category</Label>
              <select
                id="emergency-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as HelpCategory)}
                className={selectClassName}
                disabled={submitting}
              >
                {HELP_CATEGORIES.map((value) => (
                  <option key={value} value={value}>
                    {CATEGORY_LABELS[value]}
                  </option>
                ))}
              </select>
            </div>

            <a
              href="tel:999"
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-destructive px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-destructive/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Phone className="size-4" aria-hidden />
              Call 999
            </a>
          </div>

          <DialogFooter className="mx-0 mb-0 gap-2 border-t border-border bg-muted/30 px-5 py-3.5 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="h-11 min-h-11 cursor-pointer rounded-xl"
              disabled={submitting}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-11 min-h-11 cursor-pointer gap-2 rounded-xl bg-destructive text-white hover:bg-destructive/90 focus-visible:border-destructive/40 focus-visible:ring-destructive/20"
              disabled={submitting || !title.trim()}
            >
              {submitting ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
              ) : null}
              {submitting ? "Posting…" : "Alert neighbours"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
