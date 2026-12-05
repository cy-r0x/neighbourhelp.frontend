import {
  getAccessToken,
  type AuthResponse,
  type PublicUser,
} from "@/lib/auth";
import type {
  HelpCategory,
  HelpOffer,
  HelpRequest,
  Urgency,
} from "@/lib/help-request";
import { notifyHelpDataChanged } from "@/lib/invalidation";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

type ApiErrorBody = {
  message?: string | string[];
  error?: string;
  statusCode?: number;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  let message = "Something went wrong";
  try {
    const body = (await response.json()) as ApiErrorBody;
    if (Array.isArray(body.message)) {
      message = body.message.join(", ");
    } else if (typeof body.message === "string") {
      message = body.message;
    }
  } catch {
    // keep default message
  }
  return new ApiError(response.status, message);
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  latitude: number;
  longitude: number;
  otp: string;
}): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<AuthResponse>;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<AuthResponse>;
}

export async function createHelpRequest(payload: {
  title: string;
  description: string;
  category: HelpCategory;
  urgency: Urgency;
  latitude: number;
  longitude: number;
  label?: string;
  isEmergency?: boolean;
  media?: File[];
}): Promise<HelpRequest> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in to post.");
  }

  const form = new FormData();
  form.set("title", payload.title);
  form.set("description", payload.description);
  form.set("category", payload.category);
  form.set("urgency", payload.urgency);
  form.set("latitude", String(payload.latitude));
  form.set("longitude", String(payload.longitude));
  form.set("isEmergency", String(Boolean(payload.isEmergency)));
  if (payload.label?.trim()) {
    form.set("label", payload.label.trim());
  }
  for (const file of payload.media ?? []) {
    form.append("media", file);
  }

  const response = await fetch(`${API_URL}/help-requests`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const created = (await response.json()) as HelpRequest;
  notifyHelpDataChanged({ reason: "create", helpRequestId: created.id });
  return created;
}

export type HelpRequestPage = {
  items: HelpRequest[];
  nextCursor: string | null;
};

export type NearbyFeedPost = HelpRequest & {
  distanceKm: number;
  author: {
    id: string;
    name: string;
    isVerified?: boolean;
    ratingAvg?: number | null;
    ratingCount?: number;
  };
  cursor: string;
};

export type NearbyFeedPage = {
  items: NearbyFeedPost[];
  nextCursor: string | null;
  viewerLocation: {
    latitude: number;
    longitude: number;
  };
};

export async function fetchNearbyHelpRequests(options?: {
  cursor?: string | null;
  limit?: number;
  category?: string;
  urgency?: string;
  status?: string;
  radiusKm?: number;
}): Promise<NearbyFeedPage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const params = new URLSearchParams();
  if (options?.cursor) params.set("cursor", options.cursor);
  if (options?.limit) params.set("limit", String(options.limit));
  if (options?.category) params.set("category", options.category);
  if (options?.urgency) params.set("urgency", options.urgency);
  if (options?.status) params.set("status", options.status);
  if (options?.radiusKm) params.set("radiusKm", String(options.radiusKm));
  const query = params.toString();

  const response = await fetch(
    `${API_URL}/help-requests${query ? `?${query}` : ""}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<NearbyFeedPage>;
}

export async function blockUser(userId: string): Promise<void> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/users/${userId}/block`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw await parseError(response);
  }
}

export async function unblockUser(userId: string): Promise<void> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/users/${userId}/block`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw await parseError(response);
  }
}

export async function fetchMyHelpRequests(options?: {
  cursor?: string | null;
  limit?: number;
}): Promise<HelpRequestPage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const params = new URLSearchParams();
  if (options?.cursor) params.set("cursor", options.cursor);
  if (options?.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  const response = await fetch(
    `${API_URL}/help-requests/me${query ? `?${query}` : ""}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<HelpRequestPage>;
}

export async function updateHelpRequest(
  id: string,
  payload: {
    title: string;
    description: string;
    category: HelpCategory;
    urgency: Urgency;
    latitude: number;
    longitude: number;
    isEmergency?: boolean;
  },
): Promise<HelpRequest> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/help-requests/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...payload,
      isEmergency: Boolean(payload.isEmergency),
    }),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const updated = (await response.json()) as HelpRequest;
  notifyHelpDataChanged({ reason: "update", helpRequestId: id });
  return updated;
}

export async function submitEmergencyReport(
  id: string,
  payload?: { notes?: string },
): Promise<HelpRequest> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(
    `${API_URL}/help-requests/${id}/emergency-report`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        notes: payload?.notes?.trim() || undefined,
      }),
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  const updated = (await response.json()) as HelpRequest;
  notifyHelpDataChanged({ reason: "emergency-report", helpRequestId: id });
  return updated;
}

export async function deleteHelpRequest(id: string): Promise<void> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/help-requests/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  notifyHelpDataChanged({ reason: "delete", helpRequestId: id });
}

export async function resolveHelpRequest(id: string): Promise<HelpRequest> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/help-requests/${id}/resolve`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const updated = (await response.json()) as HelpRequest;
  notifyHelpDataChanged({ reason: "resolve", helpRequestId: id });
  return updated;
}

export async function cancelHelpRequest(id: string): Promise<HelpRequest> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/help-requests/${id}/cancel`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const updated = (await response.json()) as HelpRequest;
  notifyHelpDataChanged({ reason: "cancel", helpRequestId: id });
  return updated;
}

export async function submitFeedback(
  id: string,
  payload: { rating: number; comment?: string },
): Promise<HelpRequest> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/help-requests/${id}/feedback`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      rating: payload.rating,
      comment: payload.comment?.trim() || undefined,
    }),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const updated = (await response.json()) as HelpRequest;
  notifyHelpDataChanged({ reason: "feedback", helpRequestId: id });
  return updated;
}

export const REPORT_REASONS = [
  "SPAM",
  "HARASSMENT",
  "MISINFORMATION",
  "INAPPROPRIATE",
  "OTHER",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  SPAM: "Spam",
  HARASSMENT: "Harassment",
  MISINFORMATION: "Misinformation",
  INAPPROPRIATE: "Inappropriate content",
  OTHER: "Other",
};

export async function reportHelpRequest(
  id: string,
  payload: { reason: ReportReason; details?: string },
): Promise<void> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/help-requests/${id}/report`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  notifyHelpDataChanged({ reason: "report", helpRequestId: id });
}

export type ModerationQueueReport = {
  id: string;
  reason: ReportReason;
  details: string | null;
  status: string;
  createdAt: string;
  reporter: { id: string; name: string };
};

export type ModerationQueueItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  urgency: string;
  status: string;
  isEmergency: boolean;
  createdAt: string;
  updatedAt: string;
  pendingReportCount: number;
  author: { id: string; name: string };
  reports: ModerationQueueReport[];
  cursor: string;
};

export type ModerationQueuePage = {
  items: ModerationQueueItem[];
  nextCursor: string | null;
};

export type ModerationActionResult = {
  helpRequestId: string;
  status: string;
  decision: "DISMISS" | "REMOVE";
};

export async function fetchModerationQueue(options?: {
  cursor?: string | null;
  limit?: number;
}): Promise<ModerationQueuePage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const params = new URLSearchParams();
  if (options?.cursor) params.set("cursor", options.cursor);
  if (options?.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  const response = await fetch(
    `${API_URL}/moderation/queue${query ? `?${query}` : ""}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<ModerationQueuePage>;
}

export async function dismissModerationPost(
  id: string,
  payload?: { note?: string },
): Promise<ModerationActionResult> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/moderation/posts/${id}/dismiss`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ note: payload?.note?.trim() || undefined }),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const result = (await response.json()) as ModerationActionResult;
  notifyHelpDataChanged({ reason: "moderation", helpRequestId: id });
  return result;
}

export async function removeModerationPost(
  id: string,
  payload?: { note?: string },
): Promise<ModerationActionResult> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/moderation/posts/${id}/remove`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ note: payload?.note?.trim() || undefined }),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const result = (await response.json()) as ModerationActionResult;
  notifyHelpDataChanged({ reason: "moderation", helpRequestId: id });
  return result;
}

export type AdminStats = {
  users: number;
  postsByStatus: Record<string, number>;
  pendingReports: number;
  emergencySimulations: number;
  moderationAudits: number;
};

export type AdminUserRole = "MEMBER" | "MODERATOR" | "ADMIN";

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  isVerified: boolean;
  createdAt: string;
  cursor: string;
};

export type AdminUserPage = {
  items: AdminUserRow[];
  nextCursor: string | null;
};

export type AdminEmergencyRow = {
  id: string;
  isTest: boolean;
  notes: string | null;
  createdAt: string;
  helpRequest: { id: string; title: string; status: string };
  reporter: { id: string; name: string; email: string };
  cursor: string;
};

export type AdminEmergencyPage = {
  items: AdminEmergencyRow[];
  nextCursor: string | null;
};

export type AdminAuditRow = {
  id: string;
  decision: "DISMISS" | "REMOVE";
  note: string | null;
  createdAt: string;
  helpRequest: { id: string; title: string; status: string };
  actor: { id: string; name: string; email: string };
  cursor: string;
};

export type AdminAuditPage = {
  items: AdminAuditRow[];
  nextCursor: string | null;
};

export async function fetchAdminStats(): Promise<AdminStats> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/admin/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw await parseError(response);
  }
  return response.json() as Promise<AdminStats>;
}

export async function fetchAdminUsers(options?: {
  cursor?: string | null;
  limit?: number;
}): Promise<AdminUserPage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const params = new URLSearchParams();
  if (options?.cursor) params.set("cursor", options.cursor);
  if (options?.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  const response = await fetch(
    `${API_URL}/admin/users${query ? `?${query}` : ""}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!response.ok) {
    throw await parseError(response);
  }
  return response.json() as Promise<AdminUserPage>;
}

export async function updateAdminUserRole(
  id: string,
  role: AdminUserRole,
): Promise<AdminUserRow> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/admin/users/${id}/role`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ role }),
  });
  if (!response.ok) {
    throw await parseError(response);
  }
  return response.json() as Promise<AdminUserRow>;
}

export async function fetchAdminEmergencies(options?: {
  cursor?: string | null;
  limit?: number;
}): Promise<AdminEmergencyPage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const params = new URLSearchParams();
  if (options?.cursor) params.set("cursor", options.cursor);
  if (options?.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  const response = await fetch(
    `${API_URL}/admin/emergency-simulations${query ? `?${query}` : ""}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!response.ok) {
    throw await parseError(response);
  }
  return response.json() as Promise<AdminEmergencyPage>;
}

export async function fetchAdminAudits(options?: {
  cursor?: string | null;
  limit?: number;
}): Promise<AdminAuditPage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const params = new URLSearchParams();
  if (options?.cursor) params.set("cursor", options.cursor);
  if (options?.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  const response = await fetch(
    `${API_URL}/admin/audits${query ? `?${query}` : ""}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!response.ok) {
    throw await parseError(response);
  }
  return response.json() as Promise<AdminAuditPage>;
}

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
  youBlocked: boolean;
  blockedByPeer: boolean;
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

export async function fetchConversations(options?: {
  cursor?: string | null;
  limit?: number;
}): Promise<ConversationPage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const params = new URLSearchParams();
  if (options?.cursor) params.set("cursor", options.cursor);
  if (options?.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  const response = await fetch(
    `${API_URL}/conversations${query ? `?${query}` : ""}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<ConversationPage>;
}

export async function openConversation(peerId: string): Promise<Conversation> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/conversations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ peerId }),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<Conversation>;
}

export async function fetchMessages(
  conversationId: string,
  options?: { cursor?: string | null; limit?: number },
): Promise<MessagePage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const params = new URLSearchParams();
  if (options?.cursor) params.set("cursor", options.cursor);
  if (options?.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  const response = await fetch(
    `${API_URL}/conversations/${conversationId}/messages${query ? `?${query}` : ""}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<MessagePage>;
}

export async function sendMessage(
  conversationId: string,
  body: string,
): Promise<ChatMessage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(
    `${API_URL}/conversations/${conversationId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ body }),
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<ChatMessage>;
}

export type HelpOfferPage = {
  items: HelpOffer[];
  nextCursor: string | null;
};

export async function createOffer(helpRequestId: string): Promise<HelpOffer> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(
    `${API_URL}/help-requests/${helpRequestId}/offers`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  const offer = (await response.json()) as HelpOffer;
  notifyHelpDataChanged({ reason: "offer", helpRequestId });
  return offer;
}

export async function withdrawOffer(helpRequestId: string): Promise<void> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(
    `${API_URL}/help-requests/${helpRequestId}/offers/me`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  notifyHelpDataChanged({ reason: "withdraw", helpRequestId });
}

export async function listReceivedOffers(options?: {
  cursor?: string | null;
  limit?: number;
}): Promise<HelpOfferPage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const params = new URLSearchParams();
  if (options?.cursor) params.set("cursor", options.cursor);
  if (options?.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  const response = await fetch(
    `${API_URL}/help-requests/offers/received${query ? `?${query}` : ""}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<HelpOfferPage>;
}

export async function listOffersFromPeer(
  peerId: string,
): Promise<HelpOffer[]> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(
    `${API_URL}/help-requests/offers/from/${peerId}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<HelpOffer[]>;
}

export async function acceptOffer(
  helpRequestId: string,
  offerId: string,
): Promise<HelpOffer> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(
    `${API_URL}/help-requests/${helpRequestId}/offers/${offerId}/accept`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  const offer = (await response.json()) as HelpOffer;
  notifyHelpDataChanged({ reason: "accept", helpRequestId });
  return offer;
}

export async function denyOffer(
  helpRequestId: string,
  offerId: string,
): Promise<HelpOffer> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(
    `${API_URL}/help-requests/${helpRequestId}/offers/${offerId}/deny`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  const offer = (await response.json()) as HelpOffer;
  notifyHelpDataChanged({ reason: "deny", helpRequestId });
  return offer;
}

export async function fetchCurrentUser(): Promise<PublicUser> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<PublicUser>;
}

export type AppNotificationType =
  | "NEARBY_HELP_REQUEST"
  | "OFFER_RECEIVED"
  | "OFFER_ACCEPTED"
  | "FEEDBACK_RECEIVED";

export type AppNotification = {
  id: string;
  type: AppNotificationType;
  title: string;
  body: string;
  helpRequestId: string | null;
  actorId: string | null;
  actorName: string | null;
  readAt: string | null;
  createdAt: string;
  cursor: string;
};

export type AppNotificationPage = {
  items: AppNotification[];
  nextCursor: string | null;
};

export async function fetchNotifications(options?: {
  cursor?: string | null;
  limit?: number;
}): Promise<AppNotificationPage> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const params = new URLSearchParams();
  if (options?.cursor) params.set("cursor", options.cursor);
  if (options?.limit) params.set("limit", String(options.limit));
  const query = params.toString();

  const response = await fetch(
    `${API_URL}/notifications${query ? `?${query}` : ""}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<AppNotificationPage>;
}

export async function fetchUnreadNotificationCount(): Promise<number> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/notifications/unread-count`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const body = (await response.json()) as { count: number };
  return body.count;
}

export async function markNotificationRead(
  id: string,
): Promise<AppNotification> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/notifications/${id}/read`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<AppNotification>;
}

export async function markAllNotificationsRead(): Promise<void> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const response = await fetch(`${API_URL}/notifications/read-all`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw await parseError(response);
  }
}

export async function updateCurrentUser(payload: {
  name: string;
  phone?: string | null;
  email?: string;
  currentPassword?: string;
  newPassword?: string;
  latitude?: number;
  longitude?: number;
  label?: string | null;
  notifyNearbyPosts?: boolean;
  notifyOffers?: boolean;
  notifyMessages?: boolean;
}): Promise<PublicUser> {
  const token = readAccessTokenSafe();
  if (!token) {
    throw new ApiError(401, "You must be signed in.");
  }

  const body: Record<string, unknown> = {
    name: payload.name,
    phone: payload.phone ?? "",
  };
  if (payload.email !== undefined) body.email = payload.email;
  if (payload.currentPassword !== undefined) {
    body.currentPassword = payload.currentPassword;
  }
  if (payload.newPassword !== undefined) body.newPassword = payload.newPassword;
  if (payload.latitude !== undefined) body.latitude = payload.latitude;
  if (payload.longitude !== undefined) body.longitude = payload.longitude;
  if (payload.label !== undefined) body.label = payload.label;
  if (payload.notifyNearbyPosts !== undefined) {
    body.notifyNearbyPosts = payload.notifyNearbyPosts;
  }
  if (payload.notifyOffers !== undefined) {
    body.notifyOffers = payload.notifyOffers;
  }
  if (payload.notifyMessages !== undefined) {
    body.notifyMessages = payload.notifyMessages;
  }

  const response = await fetch(`${API_URL}/users/me`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return response.json() as Promise<PublicUser>;
}

function readAccessTokenSafe(): string | null {
  return getAccessToken();
}
