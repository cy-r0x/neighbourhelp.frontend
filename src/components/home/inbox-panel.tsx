"use client";

import { InboxConversationList } from "@/components/home/inbox-conversation-list";
import { InboxThread } from "@/components/home/inbox-thread";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Conversation } from "@/lib/inbox-mock";
import { MessageSquare, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type Ref } from "react";

type InboxPanelProps = {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
};

export function InboxPanel({
  mobileOpen = false,
  onMobileClose,
}: InboxPanelProps) {
  const [active, setActive] = useState<Conversation | null>(null);
  const [lastActiveId, setLastActiveId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const panel = panelRef.current;
    const focusable = panel?.querySelector<HTMLElement>(
      'button, [href], input, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusable?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onMobileClose?.();
        return;
      }

      if (event.key !== "Tab" || !panel) return;

      const nodes = panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (nodes.length === 0) return;

      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const current = document.activeElement as HTMLElement | null;

      if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, onMobileClose]);

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 cursor-pointer bg-foreground/40 lg:hidden"
          aria-label="Dismiss inbox"
          onClick={onMobileClose}
        />
      ) : null}

      <aside
        ref={panelRef}
        className={
          mobileOpen
            ? "fixed inset-x-3 bottom-3 top-[calc(3.5rem+0.75rem)] z-40 flex lg:static lg:inset-auto lg:z-auto lg:block lg:h-[calc(100svh-3.5rem-2rem)] lg:sticky lg:top-[calc(3.5rem+1rem)]"
            : "sticky top-[calc(3.5rem+1rem)] hidden h-[calc(100svh-3.5rem-2rem)] lg:block"
        }
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen || undefined}
        aria-labelledby={titleId}
      >
        <Card className="flex h-full min-h-0 w-full flex-col gap-0 overflow-hidden py-0 shadow-sm">
          <CardHeader className="items-center border-b px-4 py-3">
            <CardTitle id={titleId} className="text-base font-semibold">
              Inbox
            </CardTitle>
            {onMobileClose ? (
              <CardAction className="self-center lg:hidden">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={onMobileClose}
                  className="cursor-pointer transition-colors duration-200"
                  aria-label="Close inbox"
                >
                  <X aria-hidden />
                </Button>
              </CardAction>
            ) : null}
          </CardHeader>

          {active ? (
            <InboxThread
              conversation={active}
              onBack={() => setActive(null)}
            />
          ) : (
            <InboxConversationList
              activeId={lastActiveId}
              onSelect={(conversation) => {
                setLastActiveId(conversation.id);
                setActive(conversation);
              }}
            />
          )}
        </Card>
      </aside>
    </>
  );
}

export function InboxMobileTrigger({
  onClick,
  ref,
}: {
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
}) {
  return (
    <Button
      ref={ref}
      type="button"
      variant="outline"
      size="sm"
      onClick={onClick}
      className="h-11 min-h-11 cursor-pointer transition-colors duration-200 lg:hidden"
    >
      <MessageSquare data-icon="inline-start" aria-hidden />
      Inbox
    </Button>
  );
}
