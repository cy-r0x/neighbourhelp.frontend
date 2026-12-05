export type PublicUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  isVerified: boolean;
  locationId: string;
  ratingAvg?: number | null;
  ratingCount?: number;
  notifyNearbyPosts?: boolean;
  notifyOffers?: boolean;
  notifyMessages?: boolean;
  location?: {
    id: string;
    latitude: number;
    longitude: number;
    label: string | null;
  };
  createdAt: string;
  updatedAt: string;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: PublicUser;
};

const ACCESS_KEY = "nh_access_token";
const REFRESH_KEY = "nh_refresh_token";
const USER_KEY = "nh_user";

export function saveAuthSession(data: AuthResponse): void {
  localStorage.setItem(ACCESS_KEY, data.accessToken);
  localStorage.setItem(REFRESH_KEY, data.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
}

export function clearAuthSession(): void {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_KEY);
}

export function getStoredUser(): PublicUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PublicUser;
  } catch {
    return null;
  }
}
