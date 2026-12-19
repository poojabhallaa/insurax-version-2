"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { currentAdmin, signIn, signOut } from "@/lib/auth";
import { cloudflare, isLimited } from "@/lib/cloudflare";
import { checkPassword, cleanEmail, hashPassword, isEmail, passwordProblem } from "@/lib/password";

/** What a form shows after it is sent: an error, or a confirmation. */
export type Result = { error?: string; done?: string; email?: string; password?: string } | null;

export async function login(_: Result, form: FormData): Promise<Result> {
  const email = cleanEmail(form.get("email"));
  if (await isLimited("login", await headers())) return { error: "Too many attempts. Please wait a minute and try again.", email };
  const error = await signIn(email, String(form.get("password") ?? ""));
  if (error) return { error, email };
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin");
}

/** Any admin: change their own password. Signs them out on other devices. */
export async function changeMyPassword(_: Result, form: FormData): Promise<Result> {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin");
  const { DB } = await cloudflare();
  if (await isLimited("login", await headers())) return { error: "Too many attempts. Please wait a minute and try again." };

  const next = String(form.get("new") ?? "");
  const problem = passwordProblem(next);
  if (problem) return { error: problem };
  if (next !== String(form.get("confirm") ?? "")) return { error: "The two new passwords do not match." };
  const row = await DB.prepare("SELECT password_hash FROM admins WHERE id = ?").bind(admin.id).first<{ password_hash: string }>();
  if (!(await checkPassword(String(form.get("current") ?? ""), row?.password_hash))) return { error: "Your current password is not correct." };

  await DB.prepare("UPDATE admins SET password_hash = ?, session_version = session_version + 1 WHERE id = ?").bind(await hashPassword(next), admin.id).run();
  // The old session is no longer valid, so sign in again with the new password.
  await signOut();
  redirect("/admin");
}

async function requireMaster() {
  const admin = await currentAdmin();
  if (!admin?.is_master) redirect("/admin");
  return admin;
}

/** Master only: give someone admin access with a password the master chooses. */
export async function addAdmin(_: Result, form: FormData): Promise<Result> {
  const master = await requireMaster();
  const email = cleanEmail(form.get("email"));
  const password = String(form.get("password") ?? "");
  const again = { email, password };
  if (!isEmail(email)) return { error: "Please enter a valid email address.", ...again };
  const problem = passwordProblem(password);
  if (problem) return { error: problem, ...again };

  const { DB } = await cloudflare();
  const { meta } = await DB.prepare("INSERT INTO admins (email, password_hash, added_by) VALUES (?, ?, ?) ON CONFLICT (email) DO NOTHING")
    .bind(email, await hashPassword(password), master.email)
    .run();
  if (!meta.changes) return { ...again, error: `${email} already has admin access. Use “Set password” in the list to change their password.` };
  revalidatePath("/admin/team");
  return { done: `${email} can now sign in at /admin with the password you chose. Send it to them privately.` };
}

/** Master only: set a new password for an admin. Signs them out everywhere. */
export async function setAdminPassword(_: Result, form: FormData): Promise<Result> {
  await requireMaster();
  const id = Number(form.get("id"));
  const password = String(form.get("password") ?? "");
  const problem = passwordProblem(password);
  if (problem) return { error: problem, password };

  const { DB } = await cloudflare();
  const row = await DB.prepare("UPDATE admins SET password_hash = ?, session_version = session_version + 1 WHERE id = ? RETURNING email")
    .bind(await hashPassword(password), id)
    .first<{ email: string }>();
  if (!row) return { error: "That admin no longer exists." };
  revalidatePath("/admin/team");
  return { done: `New password set for ${row.email}.` };
}

/** Master only: take away someone's access. The master account cannot be removed. */
export async function removeAdmin(id: number) {
  await requireMaster();
  const { DB } = await cloudflare();
  await DB.prepare("DELETE FROM admins WHERE id = ? AND is_master = 0").bind(id).run();
  revalidatePath("/admin/team");
}
