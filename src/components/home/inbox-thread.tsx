"use client";

import { InboxPeerOffers } from "@/components/home/inbox-peer-offers";
import { MessageThreadSkeleton } from "@/components/home/inbox-skeletons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ApiError,
  blockUser,
  fetchMessages,
  sendMessage,
  unblockUser,
  type ChatMessage,
  type Conversation,
} from "@/lib/api";
import { dicebearUrl } from "@/lib/dicebear";
import { formatInboxTime } from "@/lib/inbox";
import { ArrowLeft, Ban, MoreHorizontal, Send } from "lucide-react";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

type InboxThreadProps = {
  conversation: Conversation;
  currentUserId: string;
  onBack: () => void;
  onConversationUpdate?: (conversation: Conversation) => void;
  onBlocked?: (conversation: Conversation) => void;
  onUnblocked?: (conversation: Conversation) => void;
  onOffersChanged?: (payload: {
    helpRequestId: string;
    offerId: string;
    action: "accept" | "deny";
    helperName: string;
  }) => void;
};

export function InboxThread({
  conversation,
  currentUserId,
  onBack,
  onConversationUpdate,
  onBlocked,
  onUnblocked,
  onOffersChanged,
}: InboxThreadProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [blockOpen, setBlockOpen] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [unblocking, setUnblocking] = useState(false);
  const [blockError, setBlockError] = useState<string | null>(null);
  const youBlocked = conversation.youBlocked;
  const blockedByPeer = conversation.blockedByPeer;
  const canReply = !youBlocked && !blockedByPeer;
  const cursorRef = useRef<string | null>(null);
  const hasMoreRef = useRef(true);
  const loadingRef = useRef(false);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const bootstrapped = useRef(false);
  const backRef = useRef<HTMLButtonElement | null>(null);

  const loadOlder = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;
    loadingRef.current = true;
    setLoading(true);

    const scroller = scrollerRef.current;
    const prevHeight = scroller?.scrollHeight ?? 0;

    try {
      const page = await fetchMessages(conversation.id, {
        cursor: cursorRef.current,
        limit: 10,
      });

      setMessages((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const older = page.items.filter((item) => !seen.has(item.id));
        return [...older, ...prev];
      });
      cursorRef.current = page.nextCursor;
      hasMoreRef.current = page.nextCursor !== null;
      setHasMore(page.nextCursor !== null);

      requestAnimationFrame(() => {
        if (!scroller) return;
        const nextHeight = scroller.scrollHeight;
        scroller.scrollTop = nextHeight - prevHeight;
      });
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load messages.",
      );
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, [conversation.id]);

  useEffect(() => {
    bootstrapped.current = false;
    cursorRef.current = null;
    hasMoreRef.current = true;
    setHasMore(true);
    setMessages([]);
    setDraft("");
    setError(null);
    backRef.current?.focus();

    void (async () => {
      loadingRef.current = true;
      setLoading(true);
      try {
        const page = await fetchMessages(conversation.id, {
          cursor: null,
          limit: 10,
        });
        setMessages(page.items);
        cursorRef.current = page.nextCursor;
        hasMoreRef.current = page.nextCursor !== null;
        setHasMore(page.nextCursor !== null);
        bootstrapped.current = true;
        onConversationUpdate?.({ ...conversation, unread: 0 });
        requestAnimationFrame(() => {
          if (scrollerRef.current) {
            scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
          }
        });
      } catch (err) {
        setError(
          err instanceof ApiError ? err.message : "Could not load messages.",
        );
      } finally {
        setLoading(false);
        loadingRef.current = false;
      }
    })();
    // Intentionally only re-bootstrap when conversation id changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation.id]);

  useEffect(() => {
    const node = topSentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && bootstrapped.current) {
          void loadOlder();
        }
      },
      { root: scrollerRef.current, rootMargin: "80px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadOlder, messages.length]);

  async function onSend(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;

    setSending(true);
    setError(null);
    try {
      const next = await sendMessage(conversation.id, body);
      setMessages((prev) =>
        prev.some((item) => item.id === next.id) ? prev : [...prev, next],
      );
      setDraft("");
      onConversationUpdate?.({
        ...conversation,
        lastMessage: next.body,
        updatedAt: next.createdAt,
        unread: 0,
      });
      requestAnimationFrame(() => {
        if (scrollerRef.current) {
          scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
        }
      });
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not send message.",
      );
    } finally {
      setSending(false);
    }
  }

  const initialLoading = loading && messages.length === 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-border px-3 py-3">
        <Button
          ref={backRef}
          type="button"
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="size-9 shrink-0 cursor-pointer"
          aria-label="Back to conversations"
        >
          <ArrowLeft aria-hidden />
        </Button>
        <Image
          src={dicebearUrl(conversation.peer.id, 64)}
          alt=""
          width={32}
          height={32}
          unoptimized
          className="size-8 rounded-full bg-muted"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {conversation.peer.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">Direct message</p>
        </div>
        {!youBlocked ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="size-8 cursor-pointer text-muted-foreground"
                  aria-label="Conversation actions"
                />
              }
            >
              <MoreHorizontal className="size-4" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-auto min-w-40">
              <DropdownMenuItem
                variant="destructive"
                className="cursor-pointer gap-2"
                onClick={() => {
                  setBlockError(null);
                  setBlockOpen(true);
                }}
              >
                <Ban className="size-4" aria-hidden />
                Block
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>

      {error ? (
        <p className="border-b border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <InboxPeerOffers
        peerId={conversation.peer.id}
        peerName={conversation.peer.name}
        onChanged={onOffersChanged}
      />

      {initialLoading ? (
        <MessageThreadSkeleton />
      ) : (
        <div
          ref={scrollerRef}
          className="inbox-scroll min-h-0 flex-1 overflow-y-auto px-3 py-3"
          aria-busy={loading || undefined}
        >
          <div ref={topSentinelRef} className="flex justify-center py-2">
            {loading ? (
              <div
                className="w-full space-y-2"
                aria-busy="true"
                aria-label="Loading older messages"
              >
                <div className="flex justify-start">
                  <div className="h-10 w-1/2 animate-pulse rounded-2xl bg-muted" />
                </div>
              </div>
            ) : null}
            {!loading && !hasMore ? (
              <p className="text-[11px] text-muted-foreground">Start of chat</p>
            ) : null}
          </div>

          {messages.length === 0 ? (
            <div className="px-2 py-10 text-center">
              <p className="text-sm font-semibold text-foreground">
                No messages yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Say hello and offer to help.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-1">
              {messages.map((message, index) => {
                const mine = message.senderId === currentUserId;
                const prev = messages[index - 1];
                const next = messages[index + 1];
                const sameAsPrev = prev?.senderId === message.senderId;
                const sameAsNext = next?.senderId === message.senderId;
                const showAvatar = !mine && !sameAsNext;
                const showTime = !sameAsNext;

                const bubbleRadius = mine
                  ? [
                      "rounded-2xl",
                      sameAsPrev ? "rounded-tr-md" : "rounded-tr-2xl",
                      sameAsNext ? "rounded-br-md" : "rounded-br-sm",
                    ].join(" ")
                  : [
                      "rounded-2xl",
                      sameAsPrev ? "rounded-tl-md" : "rounded-tl-2xl",
                      sameAsNext ? "rounded-bl-md" : "rounded-bl-sm",
                    ].join(" ");

                return (
                  <li
                    key={message.id}
                    className={`flex items-end gap-2 ${
                      mine ? "justify-end" : "justify-start"
                    } ${sameAsPrev ? "mt-0.5" : "mt-2.5 first:mt-0"}`}
                  >
                    {!mine ? (
                      <div className="mb-0.5 w-7 shrink-0">
                        {showAvatar ? (
                          <Image
                            src={dicebearUrl(conversation.peer.id, 56)}
                            alt=""
                            width={28}
                            height={28}
                            unoptimized
                            className="size-7 rounded-full bg-muted ring-1 ring-border"
                          />
                        ) : null}
                      </div>
                    ) : null}

                    <div
                      className={`flex max-w-[78%] flex-col ${
                        mine ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`px-3.5 py-2 text-[13px] leading-snug break-words whitespace-pre-wrap shadow-sm ${bubbleRadius} ${
                          mine
                            ? "bg-primary text-on-primary"
                            : "border border-border/70 bg-card text-foreground"
                        }`}
                      >
                        <p>{message.body}</p>
                      </div>
                      {showTime ? (
                        <time
                          dateTime={message.createdAt}
                          className="mt-1 px-1 text-[10px] tabular-nums text-muted-foreground"
                        >
                          {formatInboxTime(message.createdAt)}
                        </time>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {youBlocked ? (
        <div className="flex items-center gap-3 border-t border-border px-3 py-3">
          <p className="min-w-0 flex-1 text-sm leading-none text-muted-foreground">
            You have blocked this person
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 shrink-0 cursor-pointer rounded-full px-3"
            disabled={unblocking}
            onClick={async () => {
              setUnblocking(true);
              setError(null);
              try {
                await unblockUser(conversation.peer.id);
                const next = { ...conversation, youBlocked: false };
                onConversationUpdate?.(next);
                onUnblocked?.(next);
              } catch (err) {
                setError(
                  err instanceof ApiError
                    ? err.message
                    : "Could not unblock user.",
                );
              } finally {
                setUnblocking(false);
              }
            }}
          >
            {unblocking ? "Unblocking…" : "Unblock"}
          </Button>
        </div>
      ) : blockedByPeer ? (
        <div className="border-t border-border px-3 py-3">
          <p className="text-center text-sm leading-none text-muted-foreground">
            You can&apos;t reply to this conversation
          </p>
        </div>
      ) : (
        <form
          onSubmit={onSend}
          className="flex items-center gap-2 border-t border-border px-3 py-3"
        >
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a message…"
            maxLength={2000}
            disabled={sending || !canReply}
            className="h-9 min-h-9 flex-1 rounded-full border border-border bg-muted/40 px-3 text-sm text-foreground outline-none transition-colors duration-200 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!draft.trim() || sending || !canReply}
            className="size-9 shrink-0 cursor-pointer transition-colors duration-200"
            aria-label="Send message"
          >
            <Send aria-hidden />
          </Button>
        </form>
      )}

      <Dialog
        open={blockOpen}
        onOpenChange={(open) => {
          if (!open && !blocking) {
            setBlockOpen(false);
            setBlockError(null);
          }
        }}
      >
        <DialogContent className="gap-0 p-0 sm:max-w-md">
          <DialogHeader className="space-y-2 border-b border-border px-5 py-4">
            <DialogTitle>Block {conversation.peer.name}?</DialogTitle>
            <DialogDescription>
              Their posts will disappear from your nearby feed. You can still
              keep this chat history, but you won’t see new requests from them.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 px-5 py-5">
            {blockError ? (
              <p className="text-sm text-destructive" role="alert">
                {blockError}
              </p>
            ) : null}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="h-10 cursor-pointer rounded-xl"
                disabled={blocking}
                onClick={() => {
                  setBlockOpen(false);
                  setBlockError(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="h-10 cursor-pointer rounded-xl"
                disabled={blocking}
                onClick={async () => {
                  setBlocking(true);
                  setBlockError(null);
                  try {
                    await blockUser(conversation.peer.id);
                    setBlockOpen(false);
                    onBlocked?.(conversation);
                  } catch (err) {
                    setBlockError(
                      err instanceof ApiError
                        ? err.message
                        : "Could not block user.",
                    );
                  } finally {
                    setBlocking(false);
                  }
                }}
              >
                {blocking ? "Blocking…" : "Block user"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
