import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { currentAdmin } from "@/lib/auth";
import { PAGE_SIZE } from "@/lib/records";
import { Logo } from "../ui";

const tabs = [
  { href: "/admin", label: "Quotes" },
  { href: "/admin/policies", label: "Policies" },
  { href: "/admin/team", label: "Admins", master: true },
  { href: "/admin/account", label: "My password" },
];

export async function AdminFrame({ current, children }: { current: string; children: React.ReactNode }) {
  const admin = await currentAdmin();
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="shell flex flex-wrap items-center gap-x-10 gap-y-1 py-3">
          <Link href="/admin" aria-label="Insurax admin"><Logo className="text-[26px]!" /></Link>
          <nav aria-label="Admin" className="order-last flex w-full flex-wrap gap-x-6 text-[17px] sm:order-none sm:w-auto">
            {tabs.filter((t) => !t.master || admin?.is_master).map((t) => (
              <Link key={t.href} href={t.href} aria-current={t.href === current ? "page" : undefined} className="border-b-2 border-transparent py-2.5 aria-[current=page]:border-blue aria-[current=page]:font-medium">
                {t.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-5">
            <span className="hidden text-base text-ink/70 lg:inline">{admin?.email}</span>
            <form action={logout}><button className="py-2.5 text-base underline underline-offset-4">Sign out</button></form>
          </div>
        </div>
      </header>
      <main className="shell py-10">{children}</main>
    </>
  );
}

export function Pager({ page, total, href }: { page: number; total: number; href: (page: number) => string }) {
  const last = Math.ceil(total / PAGE_SIZE);
  if (last <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center gap-6 text-base">
      {page > 1 && <Link href={href(page - 1)} className="underline underline-offset-4">Newer</Link>}
      <span>Page {page} of {last}</span>
      {page < last && <Link href={href(page + 1)} className="underline underline-offset-4">Older</Link>}
    </nav>
  );
}

export const pageNumber = (value: unknown) => Math.max(1, Math.trunc(Number(value)) || 1);
export const fileUrl = (location: string) => `/admin/files/${location}`;
export const th = "px-5 py-3.5 font-medium";
export const td = "px-5 py-4 align-top";
