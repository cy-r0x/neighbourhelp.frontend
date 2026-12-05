"use client";

import type { MapLocation } from "@/components/auth/location-map-picker";
import { useT } from "@/components/i18n/i18n-provider";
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
  updateHelpRequest,
} from "@/lib/api";
import {
  HELP_CATEGORIES,
  URGENCY_LEVELS,
  type HelpCategory,
  type HelpRequest,
  type Urgency,
} from "@/lib/help-request";
import {
  AlertCircle,
  CheckCircle2,
  Crosshair,
  Film,
  ImagePlus,
  LoaderCircle,
  MapPinned,
  Plus,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import { FormEvent, useEffect, useRef, useState } from "react";

const LocationMapModalDynamic = dynamic(
  () =>
    import("@/components/auth/location-map-modal").then(
      (mod) => mod.LocationMapModal,
    ),
  { ssr: false },
);

type MediaPreview = {
  id: string;
  file: File;
  url: string;
  isVideo: boolean;
};

const selectClassName =
  "h-10 w-full cursor-pointer rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

export type HelpRequestFormDialogProps = {
  open: boolean;
  mode: "create" | "edit";
  displayName: string;
  initialPost?: HelpRequest | null;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (post: HelpRequest) => void;
};

export function HelpRequestFormDialog({
  open,
  mode,
  displayName,
  initialPost = null,
  onOpenChange,
  onSuccess,
}: HelpRequestFormDialogProps) {
  const t = useT();
  const pickingFileRef = useRef(false);
  const wasOpenRef = useRef(false);
  const isEdit = mode === "edit";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<HelpCategory>("OTHER");
  const [urgency, setUrgency] = useState<Urgency>("MEDIUM");
  const [isEmergency, setIsEmergency] = useState(false);
  const [location, setLocation] = useState<MapLocation | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [mapOpen, setMapOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [previews, setPreviews] = useState<MediaPreview[]>([]);

  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    wasOpenRef.current = open;
    if (!justOpened) return;

    if (isEdit && initialPost) {
      setTitle(initialPost.title);
      setDescription(initialPost.description);
      setCategory(initialPost.category as HelpCategory);
      setUrgency(initialPost.urgency as Urgency);
      setIsEmergency(Boolean(initialPost.isEmergency));
      setLocation({
        latitude: initialPost.location.latitude,
        longitude: initialPost.location.longitude,
      });
      setFiles([]);
    } else {
      setTitle("");
      setDescription("");
      setCategory("OTHER");
      setUrgency("MEDIUM");
      setIsEmergency(false);
      setLocation(null);
      setFiles([]);
    }
    setError(null);
    setSuccess(null);
  }, [open, isEdit, initialPost]);

  useEffect(() => {
    const next = files.map((file, index) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${index}`,
      file,
      url: URL.createObjectURL(file),
      isVideo: file.type.startsWith("video/"),
    }));
    setPreviews(next);
    return () => {
      for (const preview of next) {
        URL.revokeObjectURL(preview.url);
      }
    };
  }, [files]);

  useEffect(() => {
    if (!open) return;
    const endPicking = () => {
      // Native file dialog restores window focus when it closes.
      window.setTimeout(() => {
        pickingFileRef.current = false;
      }, 0);
    };
    window.addEventListener("focus", endPicking);
    return () => window.removeEventListener("focus", endPicking);
  }, [open]);

  function handleOpenChange(next: boolean) {
    // Keep dialog open while native file picker / map modal has focus.
    if (!next && (submitting || mapOpen || pickingFileRef.current)) return;
    onOpenChange(next);
  }

  function useMyLocation() {
    setError(null);
    if (!navigator.geolocation) {
      setError("Geolocation is not supported in this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocating(false);
      },
      () => {
        setError("Could not read your location. Select on the map instead.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }

  function onPickFiles(list: FileList | null) {
    if (!list || isEdit) return;
    setFiles((prev) => [...prev, ...Array.from(list)].slice(0, 5));
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!location) {
      setError("Pick a location for this request.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && initialPost) {
        const updated = await updateHelpRequest(initialPost.id, {
          title: title.trim(),
          description: description.trim(),
          category,
          urgency,
          latitude: location.latitude,
          longitude: location.longitude,
          isEmergency,
        });
        setSuccess("Help request updated.");
        onSuccess?.(updated);
      } else {
        const created = await createHelpRequest({
          title: title.trim(),
          description: description.trim(),
          category,
          urgency,
          latitude: location.latitude,
          longitude: location.longitude,
          isEmergency,
          media: files,
        });
        setSuccess("Help request posted.");
        onSuccess?.(created);
      }

      window.setTimeout(() => {
        onOpenChange(false);
      }, 700);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : isEdit
            ? "Could not update request."
            : "Could not create request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const existingMedia = isEdit ? (initialPost?.media ?? []) : [];

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={handleOpenChange}
        // Prevent dismiss while native file picker / nested map steals focus.
        disablePointerDismissal
      >
        <DialogContent
          className="flex max-h-[min(92svh,760px)] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl"
          showCloseButton={!submitting}
        >
          <DialogHeader className="shrink-0 space-y-1 border-b border-border px-5 py-4 pr-12">
            <DialogTitle className="text-lg font-semibold tracking-tight">
              {isEdit ? "Edit help request" : "Create help request"}
            </DialogTitle>
            <DialogDescription>
              Share what you need nearby. Exact address stays private.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="inbox-scroll min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <p>{error}</p>
                </div>
              ) : null}
              {success ? (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-success/25 bg-success/10 px-3.5 py-3 text-sm text-success"
                >
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden
                  />
                  <p>{success}</p>
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="help-title">Title</Label>
                <Input
                  id="help-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={120}
                  placeholder="Short summary of what you need"
                  className="h-11 rounded-xl px-3.5 focus-visible:ring-2"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="help-description">Description</Label>
                <textarea
                  id="help-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={4}
                  maxLength={5000}
                  placeholder={`What's going on near you, ${displayName}?`}
                  className="min-h-28 w-full resize-none rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                />
              </div>

              <div className="space-y-3">
                {!isEdit ? (
                  <>
                    {/*
                      Keep input out of overflow:hidden ancestors and drive it via
                      <label htmlFor> — programmatic .click() fails inside Base UI dialogs
                      after the first pick.
                    */}
                    <input
                      id="help-request-media"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
                      multiple
                      className="fixed top-0 left-0 h-px w-px opacity-0"
                      tabIndex={-1}
                      onChange={(e) => {
                        pickingFileRef.current = false;
                        onPickFiles(e.target.files);
                        e.target.value = "";
                      }}
                      onClick={() => {
                        pickingFileRef.current = true;
                      }}
                    />
                    {files.length === 0 ? (
                      <label
                        htmlFor="help-request-media"
                        aria-disabled={submitting || undefined}
                        className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground ${
                          submitting ? "pointer-events-none opacity-50" : ""
                        }`}
                        onClick={() => {
                          pickingFileRef.current = true;
                        }}
                      >
                        <ImagePlus className="size-4" aria-hidden />
                        Add media
                      </label>
                    ) : null}

                    {previews.length > 0 ? (
                      <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                        {previews.map((preview, index) => (
                          <li
                            key={preview.id}
                            className="group relative aspect-square overflow-hidden rounded-xl bg-muted ring-1 ring-border"
                          >
                            {preview.isVideo ? (
                              <>
                                <video
                                  src={preview.url}
                                  muted
                                  playsInline
                                  preload="metadata"
                                  className="size-full object-cover"
                                />
                                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-1 bg-linear-to-t from-black/65 to-transparent px-2 pb-1.5 pt-6 text-[10px] font-medium text-white">
                                  <Film className="size-3" aria-hidden />
                                  Video
                                </span>
                              </>
                            ) : (
                              <img
                                src={preview.url}
                                alt={preview.file.name}
                                className="size-full object-cover"
                              />
                            )}
                            <button
                              type="button"
                              onClick={() => removeFile(index)}
                              disabled={submitting}
                              className="absolute top-1.5 right-1.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white opacity-100 shadow-sm transition-opacity hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                              aria-label={`Remove ${preview.file.name}`}
                            >
                              <X className="size-3.5" aria-hidden />
                            </button>
                          </li>
                        ))}

                        {files.length < 5 ? (
                          <li>
                            <label
                              htmlFor="help-request-media"
                              aria-disabled={submitting || undefined}
                              className={`flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-muted/30 text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring ${
                                submitting
                                  ? "pointer-events-none opacity-50"
                                  : ""
                              }`}
                              onClick={() => {
                                pickingFileRef.current = true;
                              }}
                            >
                              <Plus className="size-5" aria-hidden />
                              <span className="text-[11px] font-medium">
                                Add
                              </span>
                            </label>
                          </li>
                        ) : null}
                      </ul>
                    ) : null}
                  </>
                ) : existingMedia.length > 0 ? (
                  <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                    {existingMedia.map((item) => (
                      <li
                        key={item.id}
                        className="relative aspect-square overflow-hidden rounded-xl bg-muted ring-1 ring-border"
                      >
                        {item.kind === "VIDEO" ? (
                          <>
                            <video
                              src={item.url}
                              muted
                              playsInline
                              preload="metadata"
                              className="size-full object-cover"
                            />
                            <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-1 bg-linear-to-t from-black/65 to-transparent px-2 pb-1.5 pt-6 text-[10px] font-medium text-white">
                              <Film className="size-3" aria-hidden />
                              Video
                            </span>
                          </>
                        ) : (
                          <img
                            src={item.url}
                            alt=""
                            className="size-full object-cover"
                          />
                        )}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="help-category">{t("feed.category")}</Label>
                  <select
                    id="help-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as HelpCategory)
                    }
                    className={selectClassName}
                  >
                    {HELP_CATEGORIES.map((value) => (
                      <option key={value} value={value}>
                        {t(`categories.${value}`)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="help-urgency">{t("feed.urgency")}</Label>
                  <select
                    id="help-urgency"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as Urgency)}
                    className={selectClassName}
                  >
                    {URGENCY_LEVELS.map((value) => (
                      <option key={value} value={value}>
                        {t(`urgency.${value}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div
                className={`space-y-3 rounded-2xl p-4 ring-1 ${
                  isEmergency
                    ? "bg-destructive/8 ring-destructive/25"
                    : "bg-muted/45 ring-border/60"
                }`}
              >
                <label className="flex cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 cursor-pointer accent-destructive"
                    checked={isEmergency}
                    onChange={(e) => setIsEmergency(e.target.checked)}
                    disabled={submitting}
                  />
                  <span>
                    <span className="font-medium text-foreground">
                      This is a life-threatening emergency
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      NeighbourHelp is not emergency dispatch.
                    </span>
                  </span>
                </label>
                {isEmergency ? (
                  <p className="rounded-xl bg-destructive/10 px-3 py-2.5 text-xs leading-relaxed text-destructive ring-1 ring-destructive/20">
                    Call{" "}
                    <a
                      href="tel:999"
                      className="font-semibold underline underline-offset-2"
                    >
                      999
                    </a>{" "}
                    first for police, ambulance, or fire. You can still post so
                    neighbours are aware, and optionally file a{" "}
                    <span className="font-medium">test</span> emergency report
                    later.
                  </p>
                ) : null}
              </div>

              <section className="space-y-3 rounded-2xl bg-muted/45 p-4 ring-1 ring-border/60">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    Approximate location
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Exact address stays private. Override your profile pin for
                    this request if needed.
                  </p>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 cursor-pointer justify-center rounded-xl bg-background"
                    onClick={useMyLocation}
                    disabled={locating || submitting}
                  >
                    {locating ? (
                      <LoaderCircle
                        className="size-4 animate-spin"
                        aria-hidden
                      />
                    ) : (
                      <Crosshair className="size-4" aria-hidden />
                    )}
                    {locating ? "Detecting…" : "Use my location"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 cursor-pointer justify-center rounded-xl bg-background"
                    onClick={() => setMapOpen(true)}
                    disabled={submitting}
                  >
                    <MapPinned className="size-4" aria-hidden />
                    Select on map
                  </Button>
                </div>

                <div
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs ${
                    location
                      ? "bg-success/10 text-success ring-1 ring-success/20"
                      : "bg-background/70 text-muted-foreground ring-1 ring-border/50"
                  }`}
                >
                  {location ? (
                    <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
                  ) : (
                    <MapPinned className="size-3.5 shrink-0" aria-hidden />
                  )}
                  <span className="min-w-0 truncate">
                    {location
                      ? `Location set · ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                      : "No location selected yet"}
                  </span>
                </div>
              </section>
            </div>

            <DialogFooter className="mx-0 mb-0 shrink-0 flex-row items-center justify-end gap-3 rounded-none border-t border-border bg-background px-5 py-3.5">
              <Button
                type="submit"
                className="h-11 min-w-28 cursor-pointer rounded-xl"
                disabled={
                  submitting ||
                  !title.trim() ||
                  !description.trim() ||
                  !location
                }
              >
                {submitting ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                ) : null}
                {submitting
                  ? isEdit
                    ? "Saving…"
                    : "Posting…"
                  : isEdit
                    ? "Save"
                    : "Post"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <LocationMapModalDynamic
        open={mapOpen}
        initialValue={location}
        onClose={() => setMapOpen(false)}
        onConfirm={setLocation}
      />
    </>
  );
}
