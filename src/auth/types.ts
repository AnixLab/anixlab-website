import type { authClient } from "./client";
import type { roles } from "./permissions";

export type AuthSessionClient = typeof authClient.$Infer.Session;

export type Role = keyof typeof roles;
