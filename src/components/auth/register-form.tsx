"use client";

import { AuthCardShell } from "@/components/auth/auth-card-shell";
import type { MapLocation } from "@/components/auth/location-map-picker";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useT } from "@/components/i18n/i18n-provider";
import { ApiError, registerUser } from "@/lib/api";
import { saveAuthSession } from "@/lib/auth";
import { postLoginPath } from "@/lib/roles";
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
  const t = useT();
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
      router.push(postLoginPath(result.user.role));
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
    <div className="relative">
      <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">
        <LanguageToggle />
      </div>
      <AuthCardShell
        title={
          step === "details" ? t("auth.registerTitle") : t("auth.verifyOtp")
        }
        subtitle={
          step === "details"
            ? t("auth.registerSubtitle")
            : t("auth.otpSubtitle", {
                channel: otpChannel,
                target: otpTarget,
              })
        }
        panelTitle={t("auth.registerPanelTitle")}
        panelSubtitle={t("auth.registerPanelSubtitle")}
        footerPrompt={t("auth.haveAccountPrompt")}
        footerHref="/login"
        footerLabel={t("auth.signInLink")}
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
              <span className="text-sm font-medium text-foreground">
                {t("auth.name")}
              </span>
              <input
                type="text"
                required
                maxLength={80}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClassName}
                placeholder={t("auth.namePlaceholder")}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-foreground">
                {t("auth.email")}
              </span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClassName}
                placeholder={t("auth.emailPlaceholder")}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-foreground">
                {t("auth.phone").split("(")[0].trim()}{" "}
                <span className="font-normal text-muted-foreground">
                  {t("auth.phoneOptionalHint")}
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
                  placeholder={t("auth.phonePlaceholder")}
                />
              </div>
            </label>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-foreground">
                  {t("auth.password")}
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
                    placeholder={t("auth.passwordPlaceholder")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    aria-label={
                      showPassword
                        ? t("auth.hidePassword")
                        : t("auth.showPassword")
                    }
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
                  {t("auth.confirmShort")}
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
                    placeholder={t("auth.confirmPlaceholder")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    aria-label={
                      showConfirmPassword
                        ? t("auth.hideConfirmPassword")
                        : t("auth.showConfirmPassword")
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
              <p className="text-sm font-medium text-foreground">
                {t("auth.yourArea")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("auth.yourAreaHint")}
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
                  {locating
                    ? t("auth.detecting")
                    : t("auth.useMyLocation")}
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
                  {t("auth.selectOnMap")}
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
                  ? t("auth.locationSelected", {
                      coords: `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`,
                    })
                  : t("auth.noLocationYet")}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition-colors duration-200 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t("auth.continueToOtp")}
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
                {t("auth.capstoneOtp")}
              </p>
              <p className="mt-1">
                {t("auth.capstoneOtpBody", { code: "123456" })}
              </p>
            </div>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-foreground">
                {t("auth.oneTimeCode")}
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
              {submitting
                ? t("auth.creatingAccount")
                : t("auth.verifyAndRegister")}
            </button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep("details");
              }}
              className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              {t("auth.back")}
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
    </div>
  );
}
