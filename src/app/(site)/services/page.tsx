import type { Metadata } from "next";
import { ArrowLink, PageIntro } from "@/components/ui";
import { services } from "@/lib/site";

export const metadata: Metadata = { title: "Services", description: "Insurance solutions, consultancy and claims assistance from Insurax." };

const extra: Record<string, { tone: string; points: string[]; link: { href: string; label: string } }> = {
  insurance: { tone: "bg-blue text-white", points: ["Life and health insurance", "Property and auto insurance", "Business insurance"], link: { href: "/solutions", label: "Explore solutions" } },
  consultancy: { tone: "bg-yellow text-umber", points: ["Complimentary policy reviews", "Risk assessment", "Employee benefits planning"], link: { href: "/contact", label: "Speak to a consultant" } },
  claims: { tone: "bg-teal", points: ["Step-by-step guidance", "Help with documentation", "Advocacy for a fair settlement"], link: { href: "/contact", label: "Get help with a claim" } },
};

export default function Services() {
  return (
    <>
      <PageIntro title={<>Comprehensive solutions for your <strong className="wave">peace</strong> of mind</>}>
        <p>We offer a full spectrum of insurance and consultancy services designed to protect and empower you at every stage of life.</p>
      </PageIntro>
      <section className="shell space-y-8">
        {services.map((s) => {
          const { tone, points, link } = extra[s.id];
          return (
            <article key={s.id} id={s.id} className={`grid gap-10 rounded-[14px] p-7.5 md:p-12 lg:grid-cols-[1.4fr_1fr] ${tone}`}>
              <div>
                <h2 className="display text-[38px] leading-tight md:text-[52px]">{s.title}</h2>
                <p className="mt-4 max-w-[56ch] text-lg leading-relaxed">{s.text}</p>
                <ArrowLink href={link.href} className="mt-8">{link.label}</ArrowLink>
              </div>
              <ul className="self-center text-xl">
                {points.map((p) => <li key={p} className="border-t border-current/25 py-4 last:border-b">{p}</li>)}
              </ul>
            </article>
          );
        })}
      </section>
    </>
  );
}
