export type UserRole = "admin" | "doctor" | "patient";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string | null;
}
