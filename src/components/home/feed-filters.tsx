"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CATEGORY_LABELS,
  DEFAULT_FEED_FILTERS,
  FEED_RADIUS_KM,
  HELP_CATEGORIES,
  REQUEST_STATUSES,
  STATUS_LABELS,
  URGENCY_LABELS,
  URGENCY_LEVELS,
  type FeedFilters,
  type FeedRadiusKm,
  type HelpCategory,
  type RequestStatus,
  type Urgency,
} from "@/lib/help-request";
import { List, MapPinned, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { useId, useState } from "react";

export type FeedViewMode = "list" | "map";

type FeedFiltersBarProps = {
  filters: FeedFilters;
  view: FeedViewMode;
  onChange: (filters: FeedFilters) => void;
  onViewChange: (view: FeedViewMode) => void;
};

const selectClassName =
  "h-9 w-full cursor-pointer appearance-none rounded-xl border border-border bg-background px-3 pr-8 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";

function activeFilterCount(filters: FeedFilters) {
  let count = 0;
  if (filters.category) count += 1;
  if (filters.urgency) count += 1;
  if (filters.status) count += 1;
  if (filters.radiusKm !== DEFAULT_FEED_FILTERS.radiusKm) count += 1;
  return count;
}

function filterSummary(filters: FeedFilters) {
  const parts: string[] = [];
  if (filters.category) parts.push(CATEGORY_LABELS[filters.category]);
  if (filters.urgency) parts.push(URGENCY_LABELS[filters.urgency]);
  if (filters.status === "ALL") parts.push("All statuses");
  else if (filters.status) parts.push(STATUS_LABELS[filters.status]);
  if (filters.radiusKm !== DEFAULT_FEED_FILTERS.radiusKm) {
    parts.push(`${filters.radiusKm} km`);
  }
  return parts;
}

export function FeedFiltersBar({
  filters,
  view,
  onChange,
  onViewChange,
}: FeedFiltersBarProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const dirtyCount = activeFilterCount(filters);
  const summary = filterSummary(filters);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center rounded-full border border-border bg-card p-1">
          <Button
            type="button"
            variant={view === "list" ? "default" : "ghost"}
            size="sm"
            className="h-8 cursor-pointer gap-1.5 rounded-full px-3"
            onClick={() => onViewChange("list")}
            aria-pressed={view === "list"}
          >
            <List className="size-3.5" aria-hidden />
            List
          </Button>
          <Button
            type="button"
            variant={view === "map" ? "default" : "ghost"}
            size="sm"
            className="h-8 cursor-pointer gap-1.5 rounded-full px-3"
            onClick={() => onViewChange("map")}
            aria-pressed={view === "map"}
          >
            <MapPinned className="size-3.5" aria-hidden />
            Map
          </Button>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          {dirtyCount > 0 && !open ? (
            <p className="hidden max-w-[180px] truncate text-xs text-muted-foreground sm:block">
              {summary.join(" · ")}
            </p>
          ) : null}

          {dirtyCount > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 cursor-pointer gap-1.5 rounded-full px-2.5 text-muted-foreground"
              onClick={() => onChange(DEFAULT_FEED_FILTERS)}
            >
              <RotateCcw className="size-3.5" aria-hidden />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          ) : null}

          <Button
            type="button"
            variant={open || dirtyCount > 0 ? "default" : "outline"}
            size="sm"
            className="h-8 cursor-pointer gap-1.5 rounded-full px-3"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
          >
            <SlidersHorizontal className="size-3.5" aria-hidden />
            Filters
            {dirtyCount > 0 ? (
              <Badge className="h-5 min-w-5 justify-center rounded-full px-1.5">
                {dirtyCount}
              </Badge>
            ) : null}
          </Button>
        </div>
      </div>

      {open ? (
        <div
          id={panelId}
          className="rounded-2xl border border-border bg-card/80 p-3 backdrop-blur-sm sm:p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-foreground">Refine nearby</p>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-8 cursor-pointer text-muted-foreground"
              aria-label="Hide filters"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" aria-hidden />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Category
              </span>
              <div className="relative">
                <select
                  className={selectClassName}
                  value={filters.category}
                  onChange={(e) =>
                    onChange({
                      ...filters,
                      category: e.target.value as HelpCategory | "",
                    })
                  }
                >
                  <option value="">All categories</option>
                  {HELP_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {CATEGORY_LABELS[category]}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Urgency
              </span>
              <select
                className={selectClassName}
                value={filters.urgency}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    urgency: e.target.value as Urgency | "",
                  })
                }
              >
                <option value="">All urgencies</option>
                {URGENCY_LEVELS.map((urgency) => (
                  <option key={urgency} value={urgency}>
                    {URGENCY_LABELS[urgency]}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Status
              </span>
              <select
                className={selectClassName}
                value={filters.status}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    status: e.target.value as RequestStatus | "ALL" | "",
                  })
                }
              >
                <option value="">Active only</option>
                <option value="ALL">All statuses</option>
                {REQUEST_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Distance
              </span>
              <select
                className={selectClassName}
                value={filters.radiusKm}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    radiusKm: Number(e.target.value) as FeedRadiusKm,
                  })
                }
              >
                {FEED_RADIUS_KM.map((km) => (
                  <option key={km} value={km}>
                    Within {km} km
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      ) : null}
    </div>
  );
}
