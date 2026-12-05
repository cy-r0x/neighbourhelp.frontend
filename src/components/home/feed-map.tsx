"use client";

import L from "leaflet";
import type { NearbyFeedPost } from "@/lib/api";
import {
  CATEGORY_LABELS,
  URGENCY_LABELS,
  type HelpCategory,
  type Urgency,
} from "@/lib/help-request";
import { useEffect, useMemo } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

type FeedMapProps = {
  posts: NearbyFeedPost[];
  viewerLocation: { latitude: number; longitude: number } | null;
  onMessage?: (post: NearbyFeedPost) => void;
};

function createPinIcon(color: string) {
  return L.divIcon({
    className: "",
    iconSize: [26, 34],
    iconAnchor: [13, 34],
    popupAnchor: [0, -28],
    html: `<div style="width:26px;height:34px;display:flex;align-items:flex-end;justify-content:center;">
      <svg xmlns="http://www.w3.org/2000/svg" width="26" height="34" viewBox="0 0 24 36" fill="none">
        <path d="M12 0C6.48 0 2 4.48 2 10c0 7.5 10 26 10 26s10-18.5 10-26C22 4.48 17.52 0 12 0z" fill="${color}"/>
        <circle cx="12" cy="10" r="3.5" fill="#FFFFFF"/>
      </svg>
    </div>`,
  });
}

function urgencyColor(urgency: string) {
  switch (urgency) {
    case "URGENT":
      return "#DC2626";
    case "HIGH":
      return "#EA580C";
    case "MEDIUM":
      return "#3B4FFE";
    default:
      return "#64748B";
  }
}

function FitBounds({
  posts,
  viewerLocation,
}: {
  posts: NearbyFeedPost[];
  viewerLocation: { latitude: number; longitude: number } | null;
}) {
  const map = useMap();

  useEffect(() => {
    const points: [number, number][] = posts.map((post) => [
      post.location.latitude,
      post.location.longitude,
    ]);
    if (viewerLocation) {
      points.push([viewerLocation.latitude, viewerLocation.longitude]);
    }
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 14);
      return;
    }
    map.fitBounds(points, { padding: [36, 36], maxZoom: 15 });
  }, [map, posts, viewerLocation]);

  return null;
}

export function FeedMap({ posts, viewerLocation, onMessage }: FeedMapProps) {
  const center = useMemo<[number, number]>(() => {
    if (viewerLocation) {
      return [viewerLocation.latitude, viewerLocation.longitude];
    }
    if (posts[0]) {
      return [posts[0].location.latitude, posts[0].location.longitude];
    }
    return [23.8103, 90.4125];
  }, [posts, viewerLocation]);

  const youIcon = useMemo(() => createPinIcon("#111827"), []);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="h-[min(70svh,560px)] w-full">
        <MapContainer
          center={center}
          zoom={13}
          className="size-full"
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBounds posts={posts} viewerLocation={viewerLocation} />

          {viewerLocation ? (
            <Marker
              position={[viewerLocation.latitude, viewerLocation.longitude]}
              icon={youIcon}
            >
              <Popup>You are here</Popup>
            </Marker>
          ) : null}

          {posts.map((post) => (
            <Marker
              key={post.id}
              position={[post.location.latitude, post.location.longitude]}
              icon={createPinIcon(urgencyColor(post.urgency))}
            >
              <Popup>
                <div className="min-w-[180px] space-y-1.5">
                  <p className="text-sm font-semibold text-foreground">
                    {post.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {post.author.name} · {post.distanceKm} km ·{" "}
                    {CATEGORY_LABELS[post.category as HelpCategory] ??
                      post.category}{" "}
                    ·{" "}
                    {URGENCY_LABELS[post.urgency as Urgency] ?? post.urgency}
                  </p>
                  <p className="line-clamp-3 text-xs text-foreground/90">
                    {post.description}
                  </p>
                  {onMessage ? (
                    <button
                      type="button"
                      className="mt-1 cursor-pointer text-xs font-semibold text-primary"
                      onClick={() => onMessage(post)}
                    >
                      Send message
                    </button>
                  ) : null}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      {posts.length === 0 ? (
        <p className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
          No requests match these filters on the map.
        </p>
      ) : (
        <p className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
          Showing {posts.length} nearby request{posts.length === 1 ? "" : "s"}
        </p>
      )}
    </div>
  );
}
