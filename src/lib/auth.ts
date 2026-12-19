import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { cloudflare } from "./cloudflare";
import { checkPassword } from "./password";

const COOKIE = "insurax_admin";
const HOURS = 12;
const encode = (text: string) => new TextEncoder().encode(text);

export type Admin = { id: number; email: string; is_master: number };

async function signingKey() {
  const { SESSION_SECRET } = await cloudflare();
  if (!SESSION_SECRET) throw new Error("SESSION_SECRET is not set.");
  return crypto.subtle.importKey("raw", encode(SESSION_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

/** Starts a session. Returns an error message when the email or password is not accepted. */
export async function signIn(email: string, password: string): Promise<string | null> {
  const { DB } = await cloudflare();
  const admin = await DB.prepare("SELECT id, password_hash, session_version FROM admins WHERE email = ?")
    .bind(email)
    .first<{ id: number; password_hash: string; session_version: number }>();
  // Checked even when the email is unknown, so the answer takes the same time either way.
  if (!(await checkPassword(password, admin?.password_hash)) || !admin) return "That email or password is not correct.";

  await DB.prepare("UPDATE admins SET last_sign_in_ist = strftime('%Y-%m-%d %H:%M', 'now', '+330 minutes') WHERE id = ?").bind(admin.id).run();
  const payload = `${admin.id}.${admin.session_version}.${Date.now() + HOURS * 3_600_000}`;
  const signature = await crypto.subtle.sign("HMAC", await signingKey(), encode(payload));
  (await cookies()).set(COOKIE, `${payload}.${Buffer.from(signature).toString("hex")}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: HOURS * 3600,
  });
  return null;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}

/**
 * The signed-in admin, or null. Every admin page, action and file request must check this.
 * A session stops working when its admin is removed or their password changes.
 */
export const currentAdmin = cache(async (): Promise<Admin | null> => {
  const [id, version, expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!signature || !(Number(expires) > Date.now())) return null;
  if (!(await crypto.subtle.verify("HMAC", await signingKey(), Buffer.from(signature, "hex"), encode(`${id}.${version}.${expires}`)))) return null;
  const { DB } = await cloudflare();
  return DB.prepare("SELECT id, email, is_master FROM admins WHERE id = ? AND session_version = ?").bind(Number(id), Number(version)).first<Admin>();
});

export const isAdmin = async () => !!(await currentAdmin());
