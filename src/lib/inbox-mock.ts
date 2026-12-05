export type ConversationPeer = {
  id: string;
  name: string;
};

export type Conversation = {
  id: string;
  peer: ConversationPeer;
  lastMessage: string;
  updatedAt: string;
  unread: number;
  requestTitle: string;
  cursor: string;
};

export type ChatMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
  cursor: string;
};

export type ConversationPage = {
  items: Conversation[];
  nextCursor: string | null;
};

export type MessagePage = {
  items: ChatMessage[];
  nextCursor: string | null;
};

/** Current viewer id used in dummy threads */
export const VIEWER_ID = "me";

const PEERS: ConversationPeer[] = [
  { id: "a1", name: "Nusrat Rahman" },
  { id: "a2", name: "Karim Hossain" },
  { id: "a3", name: "Ayesha Khan" },
  { id: "a4", name: "Rahim Uddin" },
  { id: "a5", name: "Farhana Islam" },
  { id: "a6", name: "Tanvir Ahmed" },
  { id: "a7", name: "Sadia Akter" },
  { id: "a8", name: "Imran Chowdhury" },
  { id: "a9", name: "Laila Begum" },
  { id: "a10", name: "Mahmud Hasan" },
];

const PREVIEWS = [
  "I can help after 6pm — does that work?",
  "On my way, about 10 minutes.",
  "Do you still need a B+ donor?",
  "I have a drill you can borrow.",
  "Thanks so much for offering!",
  "Where should we meet?",
  "I can take the groceries upstairs.",
  "Still looking for help with this?",
  "Marked myself as available nearby.",
  "Let me know if anything else comes up.",
];

const REQUESTS = [
  "Blood donor nearby",
  "Fridge move upstairs",
  "Grocery run",
  "Borrow a drill",
  "Flat tire help",
  "Watch kids briefly",
  "Lost cat search",
  "Bookshelf assembly",
];

function buildConversations(count: number): Conversation[] {
  const now = Date.now();
  return Array.from({ length: count }, (_, index) => {
    const peer = PEERS[index % PEERS.length];
    const id = `conv_${String(index + 1).padStart(3, "0")}`;
    return {
      id,
      peer: {
        id: `${peer.id}_${index}`,
        name: peer.name,
      },
      lastMessage: PREVIEWS[index % PREVIEWS.length],
      updatedAt: new Date(now - (index + 1) * 1000 * 60 * 19).toISOString(),
      unread: index % 4 === 0 ? (index % 3) + 1 : 0,
      requestTitle: REQUESTS[index % REQUESTS.length],
      cursor: id,
    };
  });
}

const ALL_CONVERSATIONS = buildConversations(28);

const MESSAGE_LINES = [
  "Hi — I saw your request nearby.",
  "Yes, still open. Can you help today?",
  "I can come by around 5:30.",
  "That works. Meet near the corner shop?",
  "Sounds good. I’ll bring what I need.",
  "Thank you — really appreciate it.",
  "No problem. Happy to help a neighbour.",
  "I’m downstairs now.",
  "Perfect, coming out.",
  "All done on my side. Take care!",
];

function buildMessages(conversation: Conversation): ChatMessage[] {
  const count = 8 + (conversation.id.charCodeAt(conversation.id.length - 1) % 6);
  const now = new Date(conversation.updatedAt).getTime();
  return Array.from({ length: count }, (_, index) => {
    const fromPeer = index % 2 === 0;
    const id = `${conversation.id}_msg_${index + 1}`;
    return {
      id,
      conversationId: conversation.id,
      senderId: fromPeer ? conversation.peer.id : VIEWER_ID,
      body: MESSAGE_LINES[index % MESSAGE_LINES.length],
      createdAt: new Date(now - (count - index) * 1000 * 60 * 7).toISOString(),
      cursor: id,
    };
  });
}

const MESSAGES_BY_CONV = new Map(
  ALL_CONVERSATIONS.map((conversation) => [
    conversation.id,
    buildMessages(conversation),
  ]),
);

export async function fetchConversationsPage(options: {
  cursor?: string | null;
  limit?: number;
}): Promise<ConversationPage> {
  const limit = options.limit ?? 8;
  await new Promise((resolve) => setTimeout(resolve, 350));

  let start = 0;
  if (options.cursor) {
    const idx = ALL_CONVERSATIONS.findIndex(
      (item) => item.cursor === options.cursor,
    );
    start = idx >= 0 ? idx + 1 : 0;
  }

  const items = ALL_CONVERSATIONS.slice(start, start + limit);
  const last = items[items.length - 1];
  const nextCursor =
    last && start + items.length < ALL_CONVERSATIONS.length
      ? last.cursor
      : null;

  return { items, nextCursor };
}

export async function fetchMessagesPage(options: {
  conversationId: string;
  cursor?: string | null;
  limit?: number;
}): Promise<MessagePage> {
  const limit = options.limit ?? 12;
  await new Promise((resolve) => setTimeout(resolve, 280));

  const all = MESSAGES_BY_CONV.get(options.conversationId) ?? [];
  // Newest at bottom: paginate older messages upward via cursor on older end
  let end = all.length;
  if (options.cursor) {
    const idx = all.findIndex((item) => item.cursor === options.cursor);
    end = idx >= 0 ? idx : all.length;
  }

  const start = Math.max(0, end - limit);
  const items = all.slice(start, end);
  const nextCursor = start > 0 ? items[0]?.cursor ?? null : null;

  return { items, nextCursor };
}

export function getConversationById(id: string): Conversation | undefined {
  return ALL_CONVERSATIONS.find((item) => item.id === id);
}

export function formatInboxTime(iso: string, now = Date.now()): string {
  const diffMs = Math.max(0, now - new Date(iso).getTime());
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(iso).toLocaleDateString();
}
