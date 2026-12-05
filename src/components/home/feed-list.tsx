"use client";

import { FeedPostCard } from "@/components/home/feed-post-card";
import { fetchFeedPage, type FeedPost } from "@/lib/feed-mock";
import { LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export function FeedList() {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const cursorRef = useRef<string | null>(null);
  const hasMoreRef = useRef(true);

  useEffect(() => {
    cursorRef.current = cursor;
  }, [cursor]);

  useEffect(() => {
    hasMoreRef.current = hasMore;
  }, [hasMore]);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const page = await fetchFeedPage({
        cursor: cursorRef.current,
        limit: 5,
      });
      setPosts((prev) => {
        const seen = new Set(prev.map((post) => post.id));
        const next = page.items.filter((post) => !seen.has(post.id));
        return [...prev, ...next];
      });
      cursorRef.current = page.nextCursor;
      setCursor(page.nextCursor);
      hasMoreRef.current = page.nextCursor !== null;
      setHasMore(page.nextCursor !== null);
    } catch {
      setError("Could not load more posts.");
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
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "240px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, posts.length]);

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <FeedPostCard key={post.id} post={post} />
      ))}

      <div ref={sentinelRef} className="flex justify-center py-4">
        {loading ? (
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
            Loading more…
          </p>
        ) : null}
        {!loading && !hasMore && posts.length > 0 ? (
          <p className="text-sm text-muted-foreground">You’re all caught up.</p>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>
    </div>
  );
}
