"use client";

import { AdminGate, useAdminUser } from "@/components/admin/admin-gate";
import { AdminShell } from "@/components/admin/admin-shell";
import { useT } from "@/components/i18n/i18n-provider";
import { ModerationQueuePanel } from "@/components/moderation/moderation-queue-panel";

export function AdminQueuePage() {
  return (
    <AdminGate>
      <AdminQueueInner />
    </AdminGate>
  );
}

function AdminQueueInner() {
  const t = useT();
  const user = useAdminUser();
  return (
    <AdminShell
      user={user}
      title={t("admin.queue")}
      description={t("admin.queueDesc")}
    >
      <ModerationQueuePanel />
    </AdminShell>
  );
}
