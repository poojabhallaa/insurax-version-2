import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChangeMyPassword } from "@/components/admin/admin-forms";
import { AdminFrame } from "@/components/admin/frame";
import { currentAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "My password" };

export default async function Account() {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin");
  return (
    <AdminFrame current="/admin/account">
      <h1 className="display text-[42px] leading-tight">My password</h1>
      <p className="mt-1 text-lg text-ink/75">Signed in as {admin.email}</p>
      <ChangeMyPassword />
    </AdminFrame>
  );
}
