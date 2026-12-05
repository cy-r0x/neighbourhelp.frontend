import { Skeleton } from "@/components/ui/skeleton";

export function ConversationRowSkeleton() {
  return (
    <div className="flex items-start gap-3 px-2.5 py-2.5" aria-hidden>
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex justify-between gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-8" />
        </div>
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  );
}

export function ConversationListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="space-y-1 px-2 py-2" aria-busy="true" aria-label="Loading inbox">
      {Array.from({ length: count }, (_, index) => (
        <ConversationRowSkeleton key={index} />
      ))}
    </div>
  );
}

export function MessageThreadSkeleton() {
  return (
    <div className="space-y-3 px-3 py-4" aria-busy="true" aria-label="Loading messages">
      <div className="flex justify-start">
        <Skeleton className="h-14 w-2/3 rounded-2xl" />
      </div>
      <div className="flex justify-end">
        <Skeleton className="h-12 w-1/2 rounded-2xl" />
      </div>
      <div className="flex justify-start">
        <Skeleton className="h-16 w-3/4 rounded-2xl" />
      </div>
      <div className="flex justify-end">
        <Skeleton className="h-10 w-2/5 rounded-2xl" />
      </div>
    </div>
  );
}
