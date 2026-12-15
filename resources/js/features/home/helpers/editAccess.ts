import type { AuthUser } from "@/shared/hooks/useAuth";

export function canEditPage(
  user: AuthUser | null,
  ownerId: number | null,
): boolean {
  return user !== null && ownerId !== null && user.id === ownerId;
}
