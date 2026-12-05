"use client";

import { MessageThreadSkeleton } from "@/components/home/inbox-skeletons";
import { Button } from "@/components/ui/button";
import { dicebearUrl } from "@/lib/dicebear";
import {
  fetchMessagesPage,
  formatInboxTime,
  VIEWER_ID,
  type ChatMessage,
  type Conversation,
} from "@/lib/inbox-mock";
import { ArrowLeft, Send } from "lucide-react";
import Image from "next/image";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

type InboxThreadProps = {
  conversation: Conversation;
  onBack: () => void;
};

export function InboxThread({ conversation, onBack }: InboxThreadProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState("");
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
      const page = await fetchMessagesPage({
        conversationId: conversation.id,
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
    backRef.current?.focus();

    void (async () => {
      loadingRef.current = true;
      setLoading(true);
      try {
        const page = await fetchMessagesPage({
          conversationId: conversation.id,
          cursor: null,
          limit: 10,
        });
        setMessages(page.items);
        cursorRef.current = page.nextCursor;
        hasMoreRef.current = page.nextCursor !== null;
        setHasMore(page.nextCursor !== null);
        bootstrapped.current = true;
        requestAnimationFrame(() => {
          if (scrollerRef.current) {
            scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
          }
        });
      } finally {
        setLoading(false);
        loadingRef.current = false;
      }
    })();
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

  function onSend(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;

    const next: ChatMessage = {
      id: `${conversation.id}_local_${Date.now()}`,
      conversationId: conversation.id,
      senderId: VIEWER_ID,
      body,
      createdAt: new Date().toISOString(),
      cursor: `${conversation.id}_local_${Date.now()}`,
    };
    setMessages((prev) => [...prev, next]);
    setDraft("");
    requestAnimationFrame(() => {
      if (scrollerRef.current) {
        scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
      }
    });
  }

  const initialLoading = loading && messages.length === 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
        <Button
          ref={backRef}
          type="button"
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="size-11 cursor-pointer"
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
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {conversation.peer.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {conversation.requestTitle}
          </p>
        </div>
      </div>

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
            <ul className="space-y-2.5">
              {messages.map((message) => {
                const mine = message.senderId === VIEWER_ID;
                return (
                  <li
                    key={message.id}
                    className={`flex ${mine ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                        mine
                          ? "rounded-br-md bg-primary text-on-primary"
                          : "rounded-bl-md bg-muted text-foreground"
                      }`}
                    >
                      <p>{message.body}</p>
                      <p
                        className={`mt-1 text-[10px] ${
                          mine ? "text-on-primary/80" : "text-muted-foreground"
                        }`}
                      >
                        {formatInboxTime(message.createdAt)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <form
        onSubmit={onSend}
        className="flex items-center gap-2 border-t border-border px-3 py-2.5"
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Write a message…"
          className="min-h-11 flex-1 rounded-full border border-border bg-muted/40 px-3 text-sm text-foreground outline-none transition-colors duration-200 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!draft.trim()}
          className="size-11 cursor-pointer transition-colors duration-200"
          aria-label="Send message"
        >
          <Send aria-hidden />
        </Button>
      </form>
    </div>
  );
}
