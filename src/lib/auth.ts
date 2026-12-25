import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type Role = "superadmin" | "admin" | "editor";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "moneynaama-dev-secret-change-me"
);
const COOKIE_NAME = "moneynaama_token";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export async function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({ id: user.id, name: user.name, email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(SECRET);
}

export async function verifySession(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    if (typeof payload.id !== "number" || typeof payload.role !== "string") return null;
    return {
      id: payload.id,
      name: String(payload.name ?? ""),
      email: String(payload.email ?? ""),
      role: payload.role as Role,
    };
  } catch {
    return null;
  }
}

/** Read session from cookies (server components / API routes). */
export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

export function authCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  };
}

export const COOKIE_NAME_EXPORT = COOKIE_NAME;

/**
 * Role rank for RBAC checks.
 * editor: create/edit content in sections only (no delete, no settings, no users)
 * admin:   full content CRUD + settings
 * superadmin: everything incl. user management
 */
const RANK: Record<Role, number> = { editor: 1, admin: 2, superadmin: 3 };

export function hasRole(user: SessionUser | null, min: Role): boolean {
  return !!user && RANK[user.role] >= RANK[min];
}

export const ROLE_LABELS: Record<Role, string> = {
  superadmin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
};
