"use client";

import { Badge } from "@/components/ui/badge";
import { dicebearUrl } from "@/lib/dicebear";
import {
  fetchConversationsPage,
  formatInboxTime,
  type Conversation,
} from "@/lib/inbox-mock";
import { LoaderCircle } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type InboxConversationListProps = {
  activeId: string | null;
  onSelect: (conversation: Conversation) => void;
};

export function InboxConversationList({
  activeId,
  onSelect,
}: InboxConversationListProps) {
  const [items, setItems] = useState<Conversation[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const cursorRef = useRef<string | null>(null);
  const hasMoreRef = useRef(true);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;
    loadingRef.current = true;
    setLoading(true);

    try {
      const page = await fetchConversationsPage({
        cursor: cursorRef.current,
        limit: 8,
      });
      setItems((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        return [...prev, ...page.items.filter((item) => !seen.has(item.id))];
      });
      cursorRef.current = page.nextCursor;
      hasMoreRef.current = page.nextCursor !== null;
      setHasMore(page.nextCursor !== null);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (started) return;
    setStarted(true);
    void loadMore();
  }, [started, loadMore]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore();
      },
      { rootMargin: "160px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, items.length]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 py-2">
        {items.map((conversation) => {
          const active = conversation.id === activeId;
          return (
            <li key={conversation.id}>
              <button
                type="button"
                onClick={() => onSelect(conversation)}
                className={`flex w-full cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors ${
                  active ? "bg-primary/10" : "hover:bg-muted"
                }`}
              >
                <Image
                  src={dicebearUrl(conversation.peer.id, 72)}
                  alt=""
                  width={40}
                  height={40}
                  unoptimized
                  className="size-10 shrink-0 rounded-full bg-muted"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {conversation.peer.name}
                    </p>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {formatInboxTime(conversation.updatedAt)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {conversation.requestTitle}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                      {conversation.lastMessage}
                    </p>
                    {conversation.unread > 0 ? (
                      <Badge className="h-5 min-w-5 justify-center rounded-full px-1.5">
                        {conversation.unread}
                      </Badge>
                    ) : null}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
        <div ref={sentinelRef} className="flex justify-center py-3">
          {loading ? (
            <LoaderCircle
              className="size-4 animate-spin text-muted-foreground"
              aria-label="Loading conversations"
            />
          ) : null}
          {!loading && !hasMore && items.length > 0 ? (
            <p className="text-xs text-muted-foreground">End of inbox</p>
          ) : null}
        </div>
      </ul>
    </div>
  );
}
