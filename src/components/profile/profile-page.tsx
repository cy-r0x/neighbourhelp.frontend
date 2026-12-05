"use client";

import type { MapLocation } from "@/components/auth/location-map-picker";
import { AppHomeHeader } from "@/components/home/app-home-header";
import { useT } from "@/components/i18n/i18n-provider";
import { TrustBadge } from "@/components/trust-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, fetchCurrentUser, updateCurrentUser } from "@/lib/api";
import {
  getStoredUser,
  saveAuthSession,
  type AuthResponse,
  type PublicUser,
} from "@/lib/auth";
import { dicebearUrl } from "@/lib/dicebear";
import {
  AlertCircle,
  CheckCircle2,
  Crosshair,
  Eye,
  EyeOff,
  LoaderCircle,
  MapPinned,
} from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

const LocationMapModalDynamic = dynamic(
  () =>
    import("@/components/auth/location-map-modal").then(
      (mod) => mod.LocationMapModal,
    ),
  { ssr: false },
);

function persistUser(nextUser: PublicUser) {
  const accessToken = localStorage.getItem("nh_access_token") ?? "";
  const refreshToken = localStorage.getItem("nh_refresh_token") ?? "";
  const session: AuthResponse = {
    accessToken,
    refreshToken,
    user: nextUser,
  };
  saveAuthSession(session);
}

export function ProfilePage() {
  const t = useT();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState<MapLocation | null>(null);
  const [locationLabel, setLocationLabel] = useState<string | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [notifyNearbyPosts, setNotifyNearbyPosts] = useState(true);
  const [notifyOffers, setNotifyOffers] = useState(true);
  const [notifyMessages, setNotifyMessages] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      window.location.assign("/login");
      return;
    }
    setUser(stored);
    setPhone(stored.phone ?? "");
    setName(stored.name ?? "");
    setEmail(stored.email);
    setNotifyNearbyPosts(stored.notifyNearbyPosts ?? true);
    setNotifyOffers(stored.notifyOffers ?? true);
    setNotifyMessages(stored.notifyMessages ?? true);

    let cancelled = false;
    (async () => {
      try {
        const fresh = await fetchCurrentUser();
        if (cancelled) return;
        persistUser(fresh);
        setUser(fresh);
        setPhone(fresh.phone ?? "");
        setName(fresh.name);
        setEmail(fresh.email);
        setNotifyNearbyPosts(fresh.notifyNearbyPosts ?? true);
        setNotifyOffers(fresh.notifyOffers ?? true);
        setNotifyMessages(fresh.notifyMessages ?? true);
        if (fresh.location) {
          setLocation({
            latitude: fresh.location.latitude,
            longitude: fresh.location.longitude,
          });
          setLocationLabel(fresh.location.label);
        }
      } catch {
        // keep stored session fields
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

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
        setLocationLabel(null);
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
    if (!user) return;

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("A valid email is required.");
      return;
    }
    if (!location) {
      setError("Set your home location.");
      return;
    }
    if (newPassword && newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    const emailChanged = email.trim().toLowerCase() !== user.email.toLowerCase();
    const passwordChanged = !!newPassword;
    if ((emailChanged || passwordChanged) && !currentPassword) {
      setError("Enter your current password to change email or password.");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const nextUser = await updateCurrentUser({
        name: name.trim(),
        phone: phone.trim() || null,
        email: email.trim().toLowerCase(),
        latitude: location.latitude,
        longitude: location.longitude,
        label: locationLabel,
        notifyNearbyPosts,
        notifyOffers,
        notifyMessages,
        ...(emailChanged || passwordChanged
          ? { currentPassword }
          : {}),
        ...(passwordChanged ? { newPassword } : {}),
      });
      persistUser(nextUser);
      setUser(nextUser);
      setName(nextUser.name);
      setEmail(nextUser.email);
      setPhone(nextUser.phone ?? "");
      setNotifyNearbyPosts(nextUser.notifyNearbyPosts ?? true);
      setNotifyOffers(nextUser.notifyOffers ?? true);
      setNotifyMessages(nextUser.notifyMessages ?? true);
      if (nextUser.location) {
        setLocation({
          latitude: nextUser.location.latitude,
          longitude: nextUser.location.longitude,
        });
        setLocationLabel(nextUser.location.label);
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Profile updated.");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not save profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (!user || loading) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-background">
        <div
          className="size-8 animate-spin rounded-full border-2 border-border border-t-primary"
          aria-label="Loading"
        />
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-background">
      <AppHomeHeader user={user} />
      <main className="mx-auto w-full max-w-xl space-y-4 px-4 py-6 sm:py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-semibold">
              {t("profile.title")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6 flex items-center gap-4">
              <Image
                src={dicebearUrl(user.id, 96)}
                alt=""
                width={72}
                height={72}
                unoptimized
                className="size-[72px] rounded-full bg-muted"
              />
              <div className="min-w-0 space-y-1.5">
                <p className="font-semibold text-foreground">{user.name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {user.email}
                </p>
                <TrustBadge
                  ratingAvg={user.ratingAvg}
                  ratingCount={user.ratingCount}
                  isVerified={user.isVerified}
                />
              </div>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <p>{error}</p>
                </div>
              ) : null}
              {message ? (
                <div className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/10 px-3 py-2.5 text-sm text-success">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <p>{message}</p>
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={80}
                  placeholder="How neighbours see you"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Changing email requires your current password below.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880..."
                />
              </div>

              <div className="space-y-2">
                <Label>Home location</Label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 cursor-pointer gap-2"
                    disabled={locating}
                    onClick={useMyLocation}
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
                    className="h-10 cursor-pointer gap-2"
                    onClick={() => setMapOpen(true)}
                  >
                    <MapPinned className="size-4" aria-hidden />
                    {location ? "Adjust on map" : "Pick on map"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {location
                    ? locationLabel
                      ? locationLabel
                      : `Set · ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                    : "No location selected yet"}
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
                <p className="text-sm font-medium text-foreground">
                  {t("profile.notifications")}
                </p>
                <label className="flex cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 cursor-pointer accent-primary"
                    checked={notifyNearbyPosts}
                    onChange={(e) => setNotifyNearbyPosts(e.target.checked)}
                  />
                  <span>
                    <span className="font-medium text-foreground">
                      {t("profile.nearbyPosts")}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {t("profile.nearbyPostsHint")}
                    </span>
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 cursor-pointer accent-primary"
                    checked={notifyOffers}
                    onChange={(e) => setNotifyOffers(e.target.checked)}
                  />
                  <span>
                    <span className="font-medium text-foreground">
                      {t("profile.offers")}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {t("profile.offersHint")}
                    </span>
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 cursor-pointer accent-primary"
                    checked={notifyMessages}
                    onChange={(e) => setNotifyMessages(e.target.checked)}
                  />
                  <span>
                    <span className="font-medium text-foreground">
                      {t("profile.messages")}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {t("profile.messagesHint")}
                    </span>
                  </span>
                </label>
              </div>

              <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
                <p className="text-sm font-medium text-foreground">
                  Password
                </p>
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current password</Label>
                  <div className="relative">
                    <Input
                      id="current-password"
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      autoComplete="current-password"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground"
                      onClick={() => setShowCurrentPassword((v) => !v)}
                      aria-label={
                        showCurrentPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="size-4" aria-hidden />
                      ) : (
                        <Eye className="size-4" aria-hidden />
                      )}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">New password</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      autoComplete="new-password"
                      minLength={8}
                      className="pr-10"
                      placeholder="Leave blank to keep current"
                    />
                    <button
                      type="button"
                      className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground"
                      onClick={() => setShowNewPassword((v) => !v)}
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showNewPassword ? (
                        <EyeOff className="size-4" aria-hidden />
                      ) : (
                        <Eye className="size-4" aria-hidden />
                      )}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm new password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer"
                >
                  {saving ? (
                    <LoaderCircle className="size-4 animate-spin" aria-hidden />
                  ) : null}
                  {saving ? "Saving…" : "Save changes"}
                </Button>
                <Link
                  href="/"
                  className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium transition-colors hover:bg-muted"
                >
                  Back to feed
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>

      <LocationMapModalDynamic
        open={mapOpen}
        initialValue={location}
        onClose={() => setMapOpen(false)}
        onConfirm={(next) => {
          setLocation(next);
          setLocationLabel(null);
          setMapOpen(false);
        }}
      />
    </div>
  );
}
