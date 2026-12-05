"use client";

import { AdminGate } from "@/components/admin/admin-gate";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { ApiError, fetchAdminStats, type AdminStats } from "@/lib/api";
import type { PublicUser } from "@/lib/auth";
import { STATUS_LABELS, type RequestStatus } from "@/lib/help-request";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl bg-card p-4 shadow-sm ring-1 ring-border/70">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  );
}

export function AdminOverviewPage() {
  return (
    <AdminGate>
      {(user) => <AdminOverviewInner user={user} />}
    </AdminGate>
  );
}

function AdminOverviewInner({ user }: { user: PublicUser }) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setStats(await fetchAdminStats());
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load stats.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <AdminShell
      user={user}
      title="Overview"
      description="Platform totals for users, posts, reports, and emergency records."
    >
      {loading ? (
        <div className="flex justify-center py-16">
          <LoaderCircle
            className="size-6 animate-spin text-muted-foreground"
            aria-label="Loading stats"
          />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-6 text-center text-sm text-destructive"
        >
          <div className="flex items-center justify-center gap-2">
            <AlertCircle className="size-4" aria-hidden />
            <p>{error}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="mt-4 h-10 cursor-pointer rounded-xl"
            onClick={() => void load()}
          >
            Retry
          </Button>
        </div>
      ) : stats ? (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Users" value={stats.users} />
            <StatCard label="Pending reports" value={stats.pendingReports} />
            <StatCard
              label="Emergency simulations"
              value={stats.emergencySimulations}
            />
            <StatCard
              label="Moderation audits"
              value={stats.moderationAudits}
            />
          </div>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">
              Posts by status
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(stats.postsByStatus).map(([status, count]) => (
                <StatCard
                  key={status}
                  label={STATUS_LABELS[status as RequestStatus] ?? status}
                  value={count}
                />
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </AdminShell>
  );
}
