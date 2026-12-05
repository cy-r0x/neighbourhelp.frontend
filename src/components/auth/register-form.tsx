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
  ShieldCheck,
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

type Step = "details" | "otp";

export function RegisterForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [location, setLocation] = useState<MapLocation | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const otpTarget = phone.trim() || email.trim();
  const otpChannel = phone.trim() ? "phone" : "email";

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

  function goToOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!email.trim() && !phone.trim()) {
      setError("Enter an email or phone number for OTP verification.");
      return;
    }

    if (!email.trim()) {
      setError("Email is required for your account login.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!location) {
      setError("Location is required. Use my location or select on map.");
      return;
    }

    setStep("otp");
  }

  async function onVerifyAndRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!location) {
      setError("Location is required.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        latitude: location.latitude,
        longitude: location.longitude,
        otp: otp.trim(),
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
        title={step === "details" ? "Create an Account" : "Verify OTP"}
        subtitle={
          step === "details"
            ? "Join now so nearby neighbours can reach you when help is needed."
            : `Enter the code sent to your ${otpChannel} (${otpTarget}). Capstone OTP is 123456.`
        }
        panelTitle="Help that starts on your street."
        panelSubtitle="Drop your area pin, then ask for help or offer it — privately, locally, and without posting into a crowded feed."
        footerPrompt="Already have an account?"
        footerHref="/login"
        footerLabel="Sign In."
        compact
      >
        {step === "details" ? (
          <form onSubmit={goToOtp} className="space-y-3.5">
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
              <span className="text-sm font-medium text-foreground">Name</span>
              <input
                type="text"
                required
                maxLength={80}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClassName}
                placeholder="Your name"
              />
            </label>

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
                  (optional — used for OTP if provided)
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
                <span className="text-sm font-medium text-foreground">
                  Confirm
                </span>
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
              className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Continue to OTP
            </button>

            <SocialAuthButtons compact />
          </form>
        ) : (
          <form onSubmit={onVerifyAndRegister} className="space-y-3.5">
            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                <p>{error}</p>
              </div>
            ) : null}

            <div className="rounded-xl border border-border bg-muted/50 px-3 py-3 text-sm text-muted-foreground">
              <p className="inline-flex items-center gap-2 font-medium text-foreground">
                <ShieldCheck className="size-4 text-primary" aria-hidden />
                Capstone OTP
              </p>
              <p className="mt-1">
                No SMS/email provider in this project. Use{" "}
                <span className="font-semibold text-foreground">123456</span>.
              </p>
            </div>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-foreground">
                One-time code
              </span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className={inputClassName}
                placeholder="123456"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition-colors duration-200 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {submitting ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
              ) : null}
              {submitting ? "Creating account..." : "Verify & register"}
            </button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep("details");
              }}
              className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Back
            </button>
          </form>
        )}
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
