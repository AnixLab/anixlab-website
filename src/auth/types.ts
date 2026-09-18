export type Role = "user" | "moderator" | "admin" | "superadmin";

export interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
  role?: string;
  emailVerified?: boolean;
}

export interface Session {
  user: User;
  accessToken?: string;
  expiresAt?: number;
}

export type AuthSessionClient = Session;
export type AuthSessionServer = Session;
