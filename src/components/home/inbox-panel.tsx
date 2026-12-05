"use client";

import { InboxConversationList } from "@/components/home/inbox-conversation-list";
import { InboxThread } from "@/components/home/inbox-thread";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { Conversation } from "@/lib/inbox-mock";
import { MessageSquare, X } from "lucide-react";
import { useState } from "react";

type InboxPanelProps = {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
};

export function InboxPanel({ mobileOpen = false, onMobileClose }: InboxPanelProps) {
  const [active, setActive] = useState<Conversation | null>(null);

  const panel = (
    <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden py-0 shadow-sm">
      <CardHeader className="flex-row items-center justify-between border-b px-4 py-3">
        <CardTitle className="text-base font-semibold">Inbox</CardTitle>
        {onMobileClose ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onMobileClose}
            className="cursor-pointer lg:hidden"
            aria-label="Close inbox"
          >
            <X aria-hidden />
          </Button>
        ) : null}
      </CardHeader>

      {active ? (
        <InboxThread conversation={active} onBack={() => setActive(null)} />
      ) : (
        <InboxConversationList
          activeId={null}
          onSelect={(conversation) => setActive(conversation)}
        />
      )}
    </Card>
  );

  return (
    <>
      <aside className="hidden h-[calc(100svh-3.5rem-2rem)] sticky top-[calc(3.5rem+1rem)] lg:block">
        {panel}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-foreground/40"
            aria-label="Dismiss inbox"
            onClick={onMobileClose}
          />
          <div className="absolute inset-x-0 bottom-0 top-14 flex flex-col bg-[#f0f2f5] p-3">
            <div className="min-h-0 flex-1">{panel}</div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function InboxMobileTrigger({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onClick}
      className="cursor-pointer lg:hidden"
    >
      <MessageSquare data-icon="inline-start" aria-hidden />
      Inbox
    </Button>
  );
}
