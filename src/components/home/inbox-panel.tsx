"use client";

import {
  InboxConversationList,
  type InboxConversationListHandle,
} from "@/components/home/inbox-conversation-list";
import { InboxThread } from "@/components/home/inbox-thread";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiError, openConversation, type Conversation } from "@/lib/api";
import { MessageSquare, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type Ref,
} from "react";

type InboxPanelProps = {
  currentUserId: string;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  openPeerId?: string | null;
  onOpenPeerHandled?: () => void;
  onUserBlocked?: (peerId: string) => void;
  onOffersChanged?: (payload: {
    helpRequestId: string;
    offerId: string;
    action: "accept" | "deny";
    helperName: string;
  }) => void;
};

export function InboxPanel({
  currentUserId,
  mobileOpen = false,
  onMobileClose,
  openPeerId = null,
  onOpenPeerHandled,
  onUserBlocked,
  onOffersChanged,
}: InboxPanelProps) {
  const [active, setActive] = useState<Conversation | null>(null);
  const [lastActiveId, setLastActiveId] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const listHandleRef = useRef<InboxConversationListHandle | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!openPeerId) return;

    let cancelled = false;
    setOpening(true);
    setOpenError(null);

    void (async () => {
      try {
        const conversation = await openConversation(openPeerId);
        if (cancelled) return;
        listHandleRef.current?.upsert(conversation);
        setLastActiveId(conversation.id);
        setActive(conversation);
      } catch (err) {
        if (cancelled) return;
        setOpenError(
          err instanceof ApiError
            ? err.message
            : "Could not open conversation.",
        );
      } finally {
        if (!cancelled) {
          setOpening(false);
          onOpenPeerHandled?.();
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [openPeerId, onOpenPeerHandled]);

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

  function handleConversationUpdate(conversation: Conversation) {
    listHandleRef.current?.upsert(conversation);
    setActive((prev) =>
      prev?.id === conversation.id ? { ...prev, ...conversation } : prev,
    );
  }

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
          {!active ? (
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
          ) : (
            <span id={titleId} className="sr-only">
              Conversation with {active.peer.name}
            </span>
          )}

          {openError ? (
            <p
              className="border-b border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              role="alert"
            >
              {openError}
            </p>
          ) : null}
          {opening ? (
            <p className="border-b border-border px-3 py-2 text-xs text-muted-foreground">
              Opening conversation…
            </p>
          ) : null}

          {active ? (
            <InboxThread
              conversation={active}
              currentUserId={currentUserId}
              onBack={() => setActive(null)}
              onConversationUpdate={handleConversationUpdate}
              onBlocked={(conversation) => {
                const next = {
                  ...conversation,
                  youBlocked: true,
                };
                listHandleRef.current?.upsert(next);
                setActive(next);
                onUserBlocked?.(conversation.peer.id);
              }}
              onUnblocked={(conversation) => {
                listHandleRef.current?.upsert(conversation);
                setActive(conversation);
                onUserBlocked?.(conversation.peer.id);
              }}
              onOffersChanged={onOffersChanged}
            />
          ) : (
            <InboxConversationList
              activeId={lastActiveId}
              listRef={listHandleRef}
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
      variant="ghost"
      size="icon"
      onClick={onClick}
      aria-label="Open inbox"
      className="size-10 cursor-pointer rounded-full text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
    >
      <MessageSquare className="size-4" aria-hidden />
    </Button>
  );
}
