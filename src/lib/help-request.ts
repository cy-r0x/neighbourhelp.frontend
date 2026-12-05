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

export type HelpCategory = (typeof HELP_CATEGORIES)[number];
export type Urgency = (typeof URGENCY_LEVELS)[number];

export type HelpRequestMedia = {
  id: string;
  objectKey: string;
  url: string;
  mimeType: string;
  kind: "IMAGE" | "VIDEO";
  sizeBytes: number;
  createdAt: string;
};

export type HelpRequest = {
  id: string;
  title: string;
  description: string;
  category: HelpCategory;
  urgency: Urgency;
  status: string;
  authorId: string;
  location: {
    id: string;
    latitude: number;
    longitude: number;
    label: string | null;
  };
  media: HelpRequestMedia[];
  createdAt: string;
  updatedAt: string;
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
