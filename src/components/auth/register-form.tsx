"use client";

import { AuthCardShell } from "@/components/auth/auth-card-shell";
import type { MapLocation } from "@/components/auth/location-map-picker";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { ApiError, registerUser } from "@/lib/api";
import { saveAuthSession } from "@/lib/auth";
import {
  AlertCircle,
  CheckCircle2,
  Crosshair,
  Eye,
  EyeOff,
  LoaderCircle,
  MapPinned,
  Phone,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const LocationMapModalDynamic = dynamic(
  () =>
    import("@/components/auth/location-map-modal").then(
      (mod) => mod.LocationMapModal,
    ),
  { ssr: false },
);

const inputClassName =
  "min-h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30";

export function RegisterForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [location, setLocation] = useState<MapLocation | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        setError(
          "Could not read your location. Allow access or select on the map.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!location) {
      setError("Location is required. Use my location or select on map.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerUser({
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        latitude: location.latitude,
        longitude: location.longitude,
      });
      saveAuthSession(result);
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Registration failed. Try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <AuthCardShell
        title="Create an Account"
        subtitle="Join now so nearby neighbours can reach you when help is needed."
        panelTitle="Help that starts on your street."
        panelSubtitle="Drop your area pin, then ask for help or offer it — privately, locally, and without posting into a crowded feed."
        footerPrompt="Already have an account?"
        footerHref="/login"
        footerLabel="Sign In."
        compact
      >
        <form onSubmit={onSubmit} className="space-y-3.5">
          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <p>{error}</p>
            </div>
          ) : null}

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-foreground">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClassName}
              placeholder="you@example.com"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-foreground">
              Phone{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </span>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`${inputClassName} pr-3 pl-10`}
                placeholder="+880..."
              />
            </div>
          </label>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-foreground">
                Password
              </span>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClassName} pr-11`}
                  placeholder="Min. 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden />
                  ) : (
                    <Eye className="size-4" aria-hidden />
                  )}
                </button>
              </div>
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-foreground">Confirm</span>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`${inputClassName} pr-11`}
                  placeholder="Repeat password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-4" aria-hidden />
                  ) : (
                    <Eye className="size-4" aria-hidden />
                  )}
                </button>
              </div>
            </label>
          </div>

          <div className="space-y-2.5 rounded-xl border border-border bg-muted/50 p-3">
            <p className="text-sm font-medium text-foreground">Your area</p>
            <p className="text-xs text-muted-foreground">
              Required for nearby matching. Exact address stays private.
            </p>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={useMyLocation}
                disabled={locating}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {locating ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Crosshair className="size-4 text-primary" aria-hidden />
                )}
                {locating ? "Detecting..." : "Use my location"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMapOpen(true);
                }}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <MapPinned className="size-4 text-primary" aria-hidden />
                Select on map
              </button>
            </div>

            <div
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                location
                  ? "bg-success/10 text-success"
                  : "bg-card text-muted-foreground"
              }`}
            >
              {location ? (
                <CheckCircle2 className="size-4 shrink-0" aria-hidden />
              ) : (
                <MapPinned className="size-4 shrink-0" aria-hidden />
              )}
              {location
                ? `Selected · ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                : "No location selected yet"}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition-colors duration-200 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {submitting ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
            ) : null}
            {submitting ? "Creating account..." : "Register"}
          </button>

          <SocialAuthButtons compact />
        </form>
      </AuthCardShell>

      <LocationMapModalDynamic
        open={mapOpen}
        initialValue={location}
        onClose={() => setMapOpen(false)}
        onConfirm={setLocation}
      />
    </>
  );
}
