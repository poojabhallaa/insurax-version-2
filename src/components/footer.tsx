import { ArrowRight, FileText, Mail, MapPin, Phone, PhoneCall, Send } from "lucide-react";
import Link from "next/link";
import { mapsUrl, services, site, solutions, tel } from "@/lib/site";
import { QuickQuote } from "./quick-quote";
import { Logo } from "./ui";

const actions = [
  { icon: Phone, label: "Call Us", href: tel(site.phones[0]) },
  { icon: Mail, label: "Email Us", href: `mailto:${site.email}` },
  { icon: MapPin, label: "Visit Us", href: mapsUrl },
  { icon: FileText, label: "Get a Quote", href: "/quote" },
];

const columns = [
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Why Choose Us", href: "/about#why" },
      { label: "Contact", href: "/contact" },
      { label: "FAQs", href: "/faq" },
    ],
  },
  { title: "Services", links: services.map((s) => ({ label: s.title, href: `/services#${s.id}` })) },
  { title: "Solutions", links: solutions.map((s) => ({ label: s.title, href: `/solutions#${s.id}` })) },
];

export function Footer() {
  const cell = "px-6 lg:border-l lg:border-white/12 lg:px-11 last:lg:border-r";
  return (
    <footer className="night mt-20 text-white">
      <div className="mx-auto max-w-[1376px] md:px-8">
        <div className="grid grid-cols-2 border-b border-white/12 lg:grid-cols-4">
          {actions.map(({ icon: Icon, label, href }) => (
            <a key={label} href={href} className={`group flex h-19 items-center gap-3.5 text-[17px] md:h-23 md:text-xl ${cell}`}>
              <Icon className="size-5.5 shrink-0" aria-hidden />
              {label}
              <ArrowRight className="ml-auto hidden size-5.5 transition-transform group-hover:translate-x-1 sm:block" aria-hidden />
            </a>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4">
          {columns.map((c) => (
            <div key={c.title} className={`pb-6 pt-10 ${cell}`}>
              <h2 className="text-lg font-medium">{c.title}</h2>
              <ul className="mt-5 space-y-3.5 text-base text-white/75">
                {c.links.map((l) => (
                  <li key={l.label}><Link href={l.href} className="hover:text-white">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div className={`pb-6 pt-10 ${cell}`}>
            <h2 className="text-lg font-medium">Location</h2>
            <address className="mt-5 space-y-3.5 text-base not-italic text-white/75">
              {site.address.map((line) => <p key={line}>{line}</p>)}
            </address>
          </div>
        </div>

        <div className="grid gap-y-10 pb-12 pt-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="px-6 lg:px-11">
            <Logo mark="text-[#7fa4ff]" />
            <p className="mt-4 max-w-[24ch] text-base leading-snug">Protecting what matters most since 2009.</p>
          </div>
          <ul className="space-y-4 px-6 text-[17px] lg:px-11">
            {site.phones.map((p) => (
              <li key={p}><a href={tel(p)} className="flex items-center gap-3.5 whitespace-nowrap hover:underline"><PhoneCall className="size-5 shrink-0" aria-hidden />{p}</a></li>
            ))}
            <li><a href={`mailto:${site.email}`} className="flex items-center gap-3.5 hover:underline"><Send className="size-5 shrink-0" aria-hidden />{site.email}</a></li>
          </ul>
          <div className="px-6 md:col-span-2 lg:px-11"><QuickQuote /></div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/12 px-6 py-7 text-[15px] text-white/75 md:flex-row md:items-center md:justify-between lg:px-11">
          <p>
            © Insurax. All rights reserved. Insurance is the subject matter of solicitation.
            {site.irdaiRegistration && ` IRDAI Registration No. ${site.irdaiRegistration}`}
          </p>
          <div className="flex gap-9 whitespace-nowrap">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
