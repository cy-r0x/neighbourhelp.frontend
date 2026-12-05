export const HELP_CATEGORIES = [
  "MEDICAL",
  "MOVING",
  "ERRANDS",
  "TOOLS",
  "TRANSPORT",
  "PETS",
  "OTHER",
] as const;

export const URGENCY_LEVELS = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export const REQUEST_STATUSES = [
  "OPEN",
  "HELP_OFFERED",
  "IN_PROGRESS",
  "RESOLVED",
  "CANCELLED",
  "UNDER_REVIEW",
  "ESCALATED",
] as const;

export const FEED_RADIUS_KM = [1, 2, 5, 10] as const;

export type HelpCategory = (typeof HELP_CATEGORIES)[number];
export type Urgency = (typeof URGENCY_LEVELS)[number];
export type RequestStatus = (typeof REQUEST_STATUSES)[number];
export type FeedRadiusKm = (typeof FEED_RADIUS_KM)[number];

export type HelpRequestMedia = {
  id: string;
  objectKey: string;
  url: string;
  mimeType: string;
  kind: "IMAGE" | "VIDEO";
  sizeBytes: number;
  createdAt: string;
};

export const OFFER_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "DENIED",
  "WITHDRAWN",
] as const;

export type OfferStatus = (typeof OFFER_STATUSES)[number];

export type OfferSummary = {
  id: string;
  status: OfferStatus;
  helperId: string;
  helperName?: string;
};

export type FeedbackSummary = {
  id: string;
  rating: number;
  comment: string | null;
};

export type EmergencySimulationSummary = {
  id: string;
  isTest: boolean;
  createdAt: string;
};

export type HelpRequest = {
  id: string;
  title: string;
  description: string;
  category: HelpCategory;
  urgency: Urgency;
  status: string;
  isEmergency: boolean;
  authorId: string;
  location: {
    id: string;
    latitude: number;
    longitude: number;
    label: string | null;
  };
  media: HelpRequestMedia[];
  emergencySimulation?: EmergencySimulationSummary | null;
  createdAt: string;
  updatedAt: string;
  offerCount?: number;
  myOffer?: OfferSummary | null;
  acceptedOffer?: OfferSummary | null;
  myFeedback?: FeedbackSummary | null;
  feedbackPending?: boolean;
};

export type HelpOffer = {
  id: string;
  helpRequestId: string;
  status: OfferStatus;
  helper: { id: string; name: string };
  post: {
    id: string;
    title: string;
    status: string;
    feedbackPending?: boolean;
  };
  createdAt: string;
  updatedAt: string;
  cursor: string;
};

export const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  DENIED: "Denied",
  WITHDRAWN: "Withdrawn",
};

export const CATEGORY_LABELS: Record<HelpCategory, string> = {
  MEDICAL: "Medical",
  MOVING: "Moving",
  ERRANDS: "Errands",
  TOOLS: "Tools",
  TRANSPORT: "Transport",
  PETS: "Pets",
  OTHER: "Other",
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const STATUS_LABELS: Record<RequestStatus, string> = {
  OPEN: "Open",
  HELP_OFFERED: "Help offered",
  IN_PROGRESS: "In progress",
  RESOLVED: "Resolved",
  CANCELLED: "Cancelled",
  UNDER_REVIEW: "Under review",
  ESCALATED: "Escalated",
};

export type FeedFilters = {
  category: HelpCategory | "";
  urgency: Urgency | "";
  status: RequestStatus | "ALL" | "";
  radiusKm: FeedRadiusKm;
};

export const DEFAULT_FEED_FILTERS: FeedFilters = {
  category: "",
  urgency: "",
  status: "",
  radiusKm: 5,
};
