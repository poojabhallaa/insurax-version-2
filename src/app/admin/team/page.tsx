import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AddAdmin, RemoveAdmin, SetPassword } from "@/components/admin/admin-forms";
import { AdminFrame, td, th } from "@/components/admin/frame";
import { currentAdmin } from "@/lib/auth";
import { cloudflare } from "@/lib/cloudflare";

export const metadata: Metadata = { title: "Admins" };

type Row = { id: number; email: string; is_master: number; added_by: string | null; added_at_ist: string; last_sign_in_ist: string | null };

export default async function Team() {
  const admin = await currentAdmin();
  if (!admin?.is_master) redirect("/admin");
  const { DB } = await cloudflare();
  const { results } = await DB.prepare("SELECT id, email, is_master, added_by, added_at_ist, last_sign_in_ist FROM admins ORDER BY is_master DESC, email").all<Row>();

  return (
    <AdminFrame current="/admin/team">
      <h1 className="display text-[42px] leading-tight">Admins</h1>
      <p className="mt-1 text-lg text-ink/75">Everyone who can sign in here. Only the master account can see this page.</p>
      <AddAdmin />
      <div className="relative mt-8 overflow-x-auto rounded-[14px] bg-white">
        <table className="w-full min-w-[820px] text-left text-base">
          <thead className="border-b border-line text-ink/75">
            <tr><th className={th}>Email</th><th className={th}>Role</th><th className={th}>Added (IST)</th><th className={th}>Last sign-in (IST)</th><th className={th}><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {results.map((a) => (
              <tr key={a.id}>
                <td className={`${td} break-all font-medium`}>{a.email}</td>
                <td className={td}>{a.is_master ? "Master" : "Admin"}</td>
                <td className={`${td} whitespace-nowrap tabular-nums`}>{a.added_at_ist}{a.added_by && <span className="block text-ink/60">by {a.added_by}</span>}</td>
                <td className={`${td} whitespace-nowrap tabular-nums`}>{a.last_sign_in_ist ?? "Never"}</td>
                <td className={td}>
                  {a.is_master ? (
                    <span className="text-ink/60">Change under “My password”</span>
                  ) : (
                    <div className="flex flex-wrap gap-x-6 gap-y-2"><SetPassword id={a.id} email={a.email} /><RemoveAdmin id={a.id} email={a.email} /></div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminFrame>
  );
}
