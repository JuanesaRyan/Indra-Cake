import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { db } from "./db";

const COOKIE = "ic_admin";
const MAX_AGE = 60 * 60 * 8; // 8 hours

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (min 32 chars).");
  return new TextEncoder().encode(s);
}

export type AdminSession = { id: string; email: string; name: string; role: "OWNER" | "STAFF" };

export async function verifyCredentials(email: string, password: string) {
  const user = await db.adminUser.findUnique({ where: { email: email.toLowerCase().trim() } });
  // Compare against a dummy hash when the user is missing to keep timing similar.
  const ok = await bcrypt.compare(password, user?.passwordHash ?? "$2a$12$C6UzMDM.H6dfI/f/IKcEeO5D6sQ6dQ0J2u1n8sZ2yKk6hB1D5mF1a");
  return user && ok ? user : null;
}

export async function createSession(user: AdminSession) {
  const token = await new SignJWT({ email: user.email, name: user.name, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { id: payload.sub!, email: String(payload.email), name: String(payload.name), role: payload.role as AdminSession["role"] };
  } catch {
    return null;
  }
}

/** Call at the top of every admin page and server action. */
export async function requireAdmin(role?: "OWNER"): Promise<AdminSession> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (role && session.role !== role) throw new Error("Hanya pemilik yang boleh melakukan aksi ini.");
  return session;
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
