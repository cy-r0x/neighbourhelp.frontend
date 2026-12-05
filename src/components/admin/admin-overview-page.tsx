"use client";

import { AdminGate, useAdminUser } from "@/components/admin/admin-gate";
import { AdminShell } from "@/components/admin/admin-shell";
import { useT } from "@/components/i18n/i18n-provider";
import { Button } from "@/components/ui/button";
import { ApiError, fetchAdminStats, type AdminStats } from "@/lib/api";
import type { RequestStatus } from "@/lib/help-request";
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
      <AdminOverviewInner />
    </AdminGate>
  );
}

function AdminOverviewInner() {
  const t = useT();
  const user = useAdminUser();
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
      title={t("admin.overview")}
      description={t("admin.overviewDesc")}
    >
      {loading ? (
        <div className="flex justify-center py-16">
          <LoaderCircle
            className="size-6 animate-spin text-muted-foreground"
            aria-label={t("common.loading")}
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
            {t("common.retry")}
          </Button>
        </div>
      ) : stats ? (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label={t("admin.usersLabel")} value={stats.users} />
            <StatCard
              label={t("admin.pendingReports")}
              value={stats.pendingReports}
            />
            <StatCard
              label={t("admin.emergencySims")}
              value={stats.emergencySimulations}
            />
            <StatCard
              label={t("admin.moderationAudits")}
              value={stats.moderationAudits}
            />
          </div>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">
              {t("admin.postsByStatus")}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(stats.postsByStatus).map(([status, count]) => (
                <StatCard
                  key={status}
                  label={t(`status.${status as RequestStatus}`)}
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
