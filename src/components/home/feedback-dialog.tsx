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
import { Label } from "@/components/ui/label";
import { ApiError, submitFeedback } from "@/lib/api";
import { LoaderCircle, Star } from "lucide-react";
import { useEffect, useState } from "react";

type FeedbackDialogProps = {
  open: boolean;
  helpRequestId: string | null;
  helperName?: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmitted?: () => void;
};

export function FeedbackDialog({
  open,
  helpRequestId,
  helperName,
  onOpenChange,
  onSubmitted,
}: FeedbackDialogProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setRating(0);
    setHoverRating(0);
    setComment("");
    setBusy(false);
    setError(null);
  }, [open, helpRequestId]);

  async function handleSubmit() {
    if (!helpRequestId || rating < 1) return;
    setBusy(true);
    setError(null);
    try {
      await submitFeedback(helpRequestId, {
        rating,
        comment: comment.trim() || undefined,
      });
      onOpenChange(false);
      onSubmitted?.();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not submit feedback.",
      );
    } finally {
      setBusy(false);
    }
  }

  const displayName = helperName?.trim() || "your helper";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>Rate {displayName}</DialogTitle>
          <DialogDescription>
            How did this help go? Your feedback is one-time and stays with this
            request.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Rating</Label>
            <div
              className="flex items-center gap-1"
              role="radiogroup"
              aria-label="Rating from 1 to 5"
            >
              {[1, 2, 3, 4, 5].map((value) => {
                const active = (hoverRating || rating) >= value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    disabled={busy}
                    className="cursor-pointer rounded-md p-1 text-muted-foreground transition-colors hover:text-urgent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed"
                    onMouseEnter={() => setHoverRating(value)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(value)}
                  >
                    <Star
                      className={`size-7 ${active ? "fill-urgent text-urgent" : ""}`}
                      aria-hidden
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="feedback-comment">Comment (optional)</Label>
            <textarea
              id="feedback-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={3}
              maxLength={500}
              disabled={busy}
              placeholder="What went well?"
              className="min-h-24 w-full resize-none rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50"
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            className="cursor-pointer"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            Skip for now
          </Button>
          <Button
            type="button"
            className="cursor-pointer gap-2"
            disabled={busy || rating < 1}
            onClick={() => void handleSubmit()}
          >
            {busy ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
            ) : null}
            Submit feedback
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
