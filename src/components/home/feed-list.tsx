"use client";

import { FeedListSkeleton, FeedPostSkeleton } from "@/components/home/feed-skeletons";
import { FeedPostCard } from "@/components/home/feed-post-card";
import { Button } from "@/components/ui/button";
import { ApiError, fetchNearbyHelpRequests, type NearbyFeedPost } from "@/lib/api";
import { HandHelping } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type FeedListProps = {
  currentUserId: string;
  refreshKey?: number;
};

export function FeedList({ currentUserId, refreshKey = 0 }: FeedListProps) {
  const [posts, setPosts] = useState<NearbyFeedPost[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const cursorRef = useRef<string | null>(null);
  const hasMoreRef = useRef(true);

  const loadMore = useCallback(async (reset = false) => {
    if (loadingRef.current) return;
    if (!reset && !hasMoreRef.current) return;

    loadingRef.current = true;
    setLoading(true);
    setError(null);

    if (reset) {
      cursorRef.current = null;
      hasMoreRef.current = true;
      setHasMore(true);
      setPosts([]);
    }

    try {
      const page = await fetchNearbyHelpRequests({
        cursor: cursorRef.current,
        limit: 5,
      });
      setPosts((prev) => {
        const base = reset ? [] : prev;
        const seen = new Set(base.map((post) => post.id));
        const next = page.items.filter((post) => !seen.has(post.id));
        return [...base, ...next];
      });
      cursorRef.current = page.nextCursor;
      hasMoreRef.current = page.nextCursor !== null;
      setHasMore(page.nextCursor !== null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load more posts.",
      );
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, []);

  useEffect(() => {
    setStarted(false);
  }, [refreshKey]);

  useEffect(() => {
    if (started) return;
    setStarted(true);
    void loadMore(refreshKey > 0);
  }, [started, loadMore, refreshKey]);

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

  const initialLoading = loading && posts.length === 0;

  if (initialLoading) {
    return <FeedListSkeleton count={3} />;
  }

  if (!loading && posts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
        <HandHelping className="mx-auto size-8 text-primary" aria-hidden />
        <p className="mt-3 text-sm font-semibold text-foreground">
          No nearby requests yet
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Posts within 5 km of your location will show up here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" aria-busy={loading || undefined}>
      {posts.map((post) => (
        <FeedPostCard
          key={post.id}
          post={post}
          currentUserId={currentUserId}
        />
      ))}

      <div ref={sentinelRef} className="space-y-4 py-1">
        {loading ? (
          <div aria-busy="true" aria-label="Loading more posts">
            <FeedPostSkeleton />
          </div>
        ) : null}
        {!loading && !hasMore && posts.length > 0 ? (
          <p className="py-2 text-center text-sm text-muted-foreground">
            You’re all caught up.
          </p>
        ) : null}
        {error ? (
          <div className="flex flex-col items-center gap-2 py-2">
            <p className="text-sm text-destructive">{error}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="cursor-pointer"
              onClick={() => void loadMore()}
            >
              Try again
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
