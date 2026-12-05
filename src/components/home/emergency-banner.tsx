"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError, submitEmergencyReport } from "@/lib/api";
import type { EmergencySimulationSummary, HelpRequest } from "@/lib/help-request";
import { AlertTriangle, LoaderCircle, Phone } from "lucide-react";
import { useState } from "react";

type EmergencyBannerProps = {
  helpRequestId: string;
  isEmergency: boolean;
  status: string;
  isAuthor: boolean;
  emergencySimulation?: EmergencySimulationSummary | null;
  onEscalated?: (updated: HelpRequest) => void;
};

export function EmergencyBanner({
  helpRequestId,
  isEmergency,
  status,
  isAuthor,
  emergencySimulation = null,
  onEscalated,
}: EmergencyBannerProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isEmergency) return null;

  const alreadyFiled =
    !!emergencySimulation || status === "ESCALATED";
  const canFileReport =
    isAuthor &&
    !alreadyFiled &&
    status !== "CANCELLED" &&
    status !== "RESOLVED";

  async function onConfirm() {
    setBusy(true);
    setError(null);
    try {
      const updated = await submitEmergencyReport(helpRequestId, {
        notes: notes.trim() || undefined,
      });
      setConfirmOpen(false);
      setNotes("");
      onEscalated?.(updated);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not file simulated report.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div
        role="status"
        className="space-y-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3"
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-destructive"
            aria-hidden
          />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-semibold text-destructive">
              Life-threatening emergency
            </p>
            <p className="text-xs leading-relaxed text-destructive/90">
              Call 999 for police, ambulance, or fire. NeighbourHelp does not
              dispatch emergency services.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="tel:999"
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-destructive px-3.5 text-sm font-medium text-white transition-colors hover:bg-destructive/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Phone className="size-4" aria-hidden />
            Call 999
          </a>

          {alreadyFiled ? (
            <span className="inline-flex h-10 items-center rounded-xl border border-destructive/25 bg-background/70 px-3 text-xs font-medium text-destructive">
              Test report filed · not a real dispatch
            </span>
          ) : null}

          {canFileReport ? (
            <Button
              type="button"
              variant="outline"
              className="h-10 cursor-pointer rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10"
              onClick={() => {
                setError(null);
                setConfirmOpen(true);
              }}
            >
              File simulated report
            </Button>
          ) : null}
        </div>
      </div>

      <Dialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!open && !busy) {
            setConfirmOpen(false);
            setError(null);
          }
        }}
      >
        <DialogContent className="gap-0 p-0 sm:max-w-md">
          <DialogHeader className="space-y-2 px-5 pt-5 pb-3">
            <DialogTitle>File a simulated emergency report?</DialogTitle>
            <DialogDescription>
              This is a <span className="font-medium">test</span> record only —
              it does not contact authorities. The post will be marked Escalated.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 px-5 pb-5">
            <div className="space-y-2">
              <label
                htmlFor={`emergency-notes-${helpRequestId}`}
                className="text-sm font-medium text-foreground"
              >
                Notes (optional)
              </label>
              <textarea
                id={`emergency-notes-${helpRequestId}`}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={1000}
                rows={3}
                disabled={busy}
                placeholder="Any extra context for the test record"
                className="min-h-20 w-full resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
              />
            </div>
            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="h-10 cursor-pointer rounded-xl"
                disabled={busy}
                onClick={() => {
                  setConfirmOpen(false);
                  setError(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="h-10 cursor-pointer rounded-xl gap-2"
                disabled={busy}
                onClick={onConfirm}
              >
                {busy ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                ) : null}
                {busy ? "Filing…" : "File test report"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
