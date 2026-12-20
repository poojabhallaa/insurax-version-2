import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminFrame } from "@/components/admin/frame";
import { PolicyBrowser } from "@/components/admin/policy-browser";
import { PolicyUpload } from "@/components/admin/policy-upload";
import { isAdmin } from "@/lib/auth";
import { listPolicies } from "@/lib/policies";

export const metadata: Metadata = { title: "Policies" };

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function Policies({ searchParams }: PageProps<"/admin/policies">) {
  if (!(await isAdmin())) redirect("/admin");
  const params = await searchParams;
  const { results, error } = await listPolicies();

  return (
    <AdminFrame current="/admin/policies">
      <h1 className="display text-[42px] leading-tight">Policies</h1>
      <p className="mt-2 text-lg text-ink/75">Type a policy number (for example POL-0042) or a word from the title. Results appear as you type.</p>
      <section className="mt-6">
        <PolicyUpload categories={[...new Set(results.map((p) => p.category).filter(Boolean))].sort()} />
      </section>
      <section className="mt-8">
        <PolicyBrowser
          all={results}
          error={error}
          initial={{ q: one(params.q).trim().slice(0, 100), category: one(params.category).trim().slice(0, 100), open: one(params.open) }}
        />
      </section>
    </AdminFrame>
  );
}
