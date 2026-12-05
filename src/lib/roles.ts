export function isAdmin(role: string | undefined | null): boolean {
  return role === "ADMIN";
}

export function isStaff(role: string | undefined | null): boolean {
  return role === "MODERATOR" || role === "ADMIN";
}

export function postLoginPath(role: string): string {
  return isAdmin(role) ? "/admin" : "/";
}
