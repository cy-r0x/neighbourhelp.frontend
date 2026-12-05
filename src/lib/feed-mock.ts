export type FeedAuthor = {
  id: string;
  name: string;
};

export type FeedPost = {
  id: string;
  author: FeedAuthor;
  body: string;
  category: string;
  urgency: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  distanceKm: number;
  createdAt: string;
  cursor: string;
};

export type FeedPage = {
  items: FeedPost[];
  nextCursor: string | null;
};

const AUTHORS: FeedAuthor[] = [
  { id: "a1", name: "Nusrat Rahman" },
  { id: "a2", name: "Karim Hossain" },
  { id: "a3", name: "Ayesha Khan" },
  { id: "a4", name: "Rahim Uddin" },
  { id: "a5", name: "Farhana Islam" },
  { id: "a6", name: "Tanvir Ahmed" },
  { id: "a7", name: "Sadia Akter" },
  { id: "a8", name: "Imran Chowdhury" },
];

const BODIES = [
  "Need a blood donor nearby for B+ this evening. Hospital is close — please message if you can help.",
  "Looking for two people to help move a fridge upstairs. Happy to offer tea and snacks!",
  "Can someone do a short grocery run for an elderly neighbour on our street?",
  "Borrow a power drill for about an hour? Returning it tonight.",
  "Flat tire near the corner market — need a jack if anyone has one.",
  "Anyone free to watch kids for 45 minutes while I pick up medicine?",
  "Lost cat: grey tabby with a blue collar. Last seen around the park gate.",
  "Need help assembling a small bookshelf — tools ready, just another set of hands.",
  "Looking for a neighbour who can check on my plants while I am away for two days.",
  "Urgent: need a ride to the clinic for a relative who cannot walk far.",
];

const CATEGORIES = [
  "Medical",
  "Moving",
  "Errands",
  "Tools",
  "Transport",
  "Pets",
  "Other",
];

const URGENCIES: FeedPost["urgency"][] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function buildMockPosts(count: number): FeedPost[] {
  const now = Date.now();
  return Array.from({ length: count }, (_, index) => {
    const author = AUTHORS[index % AUTHORS.length];
    const createdAt = new Date(now - (index + 1) * 1000 * 60 * 37).toISOString();
    const id = `post_${String(index + 1).padStart(3, "0")}`;
    return {
      id,
      author,
      body: BODIES[index % BODIES.length],
      category: CATEGORIES[index % CATEGORIES.length],
      urgency: URGENCIES[index % URGENCIES.length],
      distanceKm: Number((0.3 + (index % 15) * 0.12).toFixed(2)),
      createdAt,
      cursor: id,
    };
  });
}

const ALL_POSTS = buildMockPosts(40);

/**
 * Client-side stand-in for a future cursor-paginated feed API.
 * Shape matches what the backend should return later.
 */
export async function fetchFeedPage(options: {
  cursor?: string | null;
  limit?: number;
}): Promise<FeedPage> {
  const limit = options.limit ?? 5;
  await new Promise((resolve) => setTimeout(resolve, 450));

  let start = 0;
  if (options.cursor) {
    const idx = ALL_POSTS.findIndex((post) => post.cursor === options.cursor);
    start = idx >= 0 ? idx + 1 : 0;
  }

  const items = ALL_POSTS.slice(start, start + limit);
  const last = items[items.length - 1];
  const nextCursor =
    last && start + items.length < ALL_POSTS.length ? last.cursor : null;

  return { items, nextCursor };
}

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const diffMs = Math.max(0, now - new Date(iso).getTime());
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(iso).toLocaleDateString();
}
