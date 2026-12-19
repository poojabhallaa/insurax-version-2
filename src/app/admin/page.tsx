import type { Metadata } from "next";
import { AdminFrame, fileUrl, pageNumber, Pager, td, th } from "@/components/admin/frame";
import { LoginForm } from "@/components/admin/login-form";
import { isAdmin } from "@/lib/auth";
import { listQuotes } from "@/lib/records";

export const metadata: Metadata = { title: "Quotes" };

function FileLink({ name, location }: { name: string | null; location: string | null }) {
  if (!location) return <span className="text-ink/60">None</span>;
  return <a href={fileUrl(location)} target="_blank" rel="noreferrer" className="break-all text-blue underline underline-offset-4">{name}</a>;
}

export default async function Quotes({ searchParams }: PageProps<"/admin">) {
  if (!(await isAdmin())) return <LoginForm />;
  const page = pageNumber((await searchParams).page);
  const { rows, total } = await listQuotes(page);

  return (
    <AdminFrame current="/admin">
      <h1 className="display text-[42px] leading-tight">Quote requests</h1>
      <p className="mt-1 text-lg text-ink/75">{total === 1 ? "1 request" : `${total} requests`}, newest first</p>

      {rows.length === 0 ? (
        <p className="mt-8 rounded-[14px] bg-white p-8 text-lg">No quote requests yet. They appear here as soon as someone sends the Get a Quote form.</p>
      ) : (
        <div className="relative mt-8 overflow-x-auto rounded-[14px] bg-white">
          <table className="w-full min-w-[820px] text-left text-base">
            <thead className="border-b border-line text-ink/75">
              <tr><th className={th}>Reference</th><th className={th}>Received (IST)</th><th className={th}>Mobile number</th><th className={th}>Claim</th><th className={th}>Vehicle RC</th><th className={th}>Current policy</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((q) => (
                <tr key={q.reference}>
                  <td className={`${td} whitespace-nowrap font-medium`}>{q.reference}</td>
                  <td className={`${td} whitespace-nowrap tabular-nums`}>{q.submitted_at_ist}</td>
                  <td className={`${td} whitespace-nowrap tabular-nums`}><a href={`tel:+91${q.mobile_number}`} className="hover:underline">+91 {q.mobile_number}</a></td>
                  <td className={td}>{q.has_claim}</td>
                  <td className={td}><FileLink name={q.vehicle_rc_name} location={q.vehicle_rc_location} /></td>
                  <td className={td}><FileLink name={q.policy_name} location={q.policy_location} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} total={total} href={(p) => `/admin?page=${p}`} />
    </AdminFrame>
  );
}
