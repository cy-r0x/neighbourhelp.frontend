"use client";

import { AdminGate } from "@/components/admin/admin-gate";
import { AdminShell } from "@/components/admin/admin-shell";
import { ModerationQueuePanel } from "@/components/moderation/moderation-queue-panel";

export function AdminQueuePage() {
  return (
    <AdminGate>
      {(user) => (
        <AdminShell
          user={user}
          title="Review queue"
          description="Posts flagged by neighbours. Dismiss to restore, or remove to cancel the request."
        >
          <ModerationQueuePanel />
        </AdminShell>
      )}
    </AdminGate>
  );
}
