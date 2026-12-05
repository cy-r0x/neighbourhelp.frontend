"use client";

import L from "leaflet";
import {
  Check,
  Crosshair,
  LoaderCircle,
  MapPinned,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { MapLocation } from "@/components/auth/location-map-picker";

type LocationMapModalProps = {
  open: boolean;
  initialValue: MapLocation | null;
  onClose: () => void;
  onConfirm: (location: MapLocation) => void;
};

type SearchResult = {
  placeId: number;
  label: string;
  latitude: number;
  longitude: number;
};

const DHAKA: MapLocation = {
  latitude: 23.8103,
  longitude: 90.4125,
};

function createMarkerIcon() {
  return L.divIcon({
    className: "",
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    html: `<div style="width:28px;height:36px;display:flex;align-items:flex-end;justify-content:center;">
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 24 36" fill="none">
        <path d="M12 0C6.48 0 2 4.48 2 10c0 7.5 10 26 10 26s10-18.5 10-26C22 4.48 17.52 0 12 0z" fill="#3B4FFE"/>
        <circle cx="12" cy="10" r="3.5" fill="#FFFFFF"/>
      </svg>
    </div>`,
  });
}

function MapClickHandler({
  onPick,
}: {
  onPick: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function RecenterMap({ location }: { location: MapLocation }) {
  const map = useMap();

  useEffect(() => {
    map.setView(
      [location.latitude, location.longitude],
      Math.max(map.getZoom(), 15),
      { animate: true },
    );
  }, [location.latitude, location.longitude, map]);

  return null;
}

function InvalidateSize({ open }: { open: boolean }) {
  const map = useMap();

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => map.invalidateSize(), 80);
    return () => window.clearTimeout(timer);
  }, [map, open]);

  return null;
}

export function LocationMapModal({
  open,
  initialValue,
  onClose,
  onConfirm,
}: LocationMapModalProps) {
  const [draft, setDraft] = useState<MapLocation | null>(initialValue);
  const [locating, setLocating] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const markerIcon = useMemo(() => createMarkerIcon(), []);
  const center = draft ?? DHAKA;

  useEffect(() => {
    if (open) {
      setDraft(initialValue);
      setQuery("");
      setResults([]);
      setSearchError(null);
      setShowResults(false);
    }
  }, [open, initialValue]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      setSearchError(null);

      try {
        const url = new URL("https://nominatim.openstreetmap.org/search");
        url.searchParams.set("q", trimmed);
        url.searchParams.set("format", "json");
        url.searchParams.set("limit", "6");
        url.searchParams.set("addressdetails", "0");

        const response = await fetch(url.toString(), {
          signal: controller.signal,
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Search failed");
        }

        const data = (await response.json()) as Array<{
          place_id: number;
          display_name: string;
          lat: string;
          lon: string;
        }>;

        setResults(
          data.map((item) => ({
            placeId: item.place_id,
            label: item.display_name,
            latitude: Number(item.lat),
            longitude: Number(item.lon),
          })),
        );
        setShowResults(true);
      } catch {
        if (controller.signal.aborted) return;
        setResults([]);
        setSearchError("Could not search places. Try again.");
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, query]);

  function detectLocation() {
    if (!navigator.geolocation) return;

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setDraft({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }

  function selectSearchResult(result: SearchResult) {
    setDraft({
      latitude: result.latitude,
      longitude: result.longitude,
    });
    setQuery(result.label);
    setShowResults(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close map dialog"
        className="absolute inset-0 cursor-pointer bg-foreground/45"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="map-modal-title"
        className="relative z-10 flex max-h-[min(720px,calc(100svh-2rem))] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-card shadow-[0_24px_80px_rgba(17,24,39,0.28)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <h2
              id="map-modal-title"
              className="text-lg font-semibold text-foreground"
            >
              Select on map
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Search a place, tap the map, or drag the pin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            aria-label="Close"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="space-y-3 border-b border-border px-5 py-3">
          <div ref={searchRef} className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setShowResults(true);
              }}
              onFocus={() => {
                if (results.length > 0) setShowResults(true);
              }}
              placeholder="Search area, landmark, or address"
              className="min-h-10 w-full rounded-lg border border-border bg-muted/40 pr-10 pl-10 text-sm text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
              autoComplete="off"
            />
            {searching ? (
              <LoaderCircle
                className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
                aria-hidden
              />
            ) : query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setResults([]);
                  setSearchError(null);
                  setShowResults(false);
                }}
                className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="size-4" aria-hidden />
              </button>
            ) : null}

            {showResults && (results.length > 0 || searchError) ? (
              <div className="absolute top-[calc(100%+0.35rem)] right-0 left-0 z-20 overflow-hidden rounded-xl border border-border bg-card shadow-[0_12px_40px_rgba(17,24,39,0.16)]">
                {searchError ? (
                  <p className="px-3 py-2.5 text-sm text-destructive">
                    {searchError}
                  </p>
                ) : (
                  <ul className="max-h-56 overflow-y-auto py-1">
                    {results.map((result) => (
                      <li key={result.placeId}>
                        <button
                          type="button"
                          onClick={() => selectSearchResult(result)}
                          className="flex w-full cursor-pointer items-start gap-2.5 px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-muted"
                        >
                          <MapPinned
                            className="mt-0.5 size-4 shrink-0 text-primary"
                            aria-hidden
                          />
                          <span className="line-clamp-2">{result.label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {draft
                ? `${draft.latitude.toFixed(5)}, ${draft.longitude.toFixed(5)}`
                : "No pin selected yet"}
            </p>
            <button
              type="button"
              onClick={detectLocation}
              disabled={locating}
              className="inline-flex min-h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-muted px-3 text-sm font-semibold text-foreground transition-colors hover:bg-border/60 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {locating ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
              ) : (
                <Crosshair className="size-4" aria-hidden />
              )}
              {locating ? "Locating..." : "My location"}
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 bg-muted">
          <MapContainer
            center={[center.latitude, center.longitude]}
            zoom={draft ? 15 : 12}
            className="h-[min(420px,50svh)] w-full"
            scrollWheelZoom
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <InvalidateSize open={open} />
            <MapClickHandler
              onPick={(latitude, longitude) => setDraft({ latitude, longitude })}
            />
            {draft ? (
              <>
                <Marker
                  position={[draft.latitude, draft.longitude]}
                  icon={markerIcon}
                  draggable
                  eventHandlers={{
                    dragend: (event) => {
                      const marker = event.target as L.Marker;
                      const next = marker.getLatLng();
                      setDraft({ latitude: next.lat, longitude: next.lng });
                    },
                  }}
                />
                <RecenterMap location={draft} />
              </>
            ) : null}
          </MapContainer>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-border px-5 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!draft}
            onClick={() => {
              if (!draft) return;
              onConfirm(draft);
              onClose();
            }}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {draft ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <MapPinned className="size-4" aria-hidden />
            )}
            Confirm location
          </button>
        </div>
      </div>
    </div>
  );
}
