"use client";

import { ChevronDown, ChevronRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { services, solutions } from "@/lib/site";
import { Logo } from "./ui";

const nav: { label: string; href: string; items?: { label: string; href: string }[] }[] = [
  { label: "Services", href: "/services", items: services.map((s) => ({ label: s.title, href: `/services#${s.id}` })) },
  { label: "Support", href: "/contact" },
  { label: "Solutions", href: "/solutions", items: solutions.map((s) => ({ label: s.title, href: `/solutions#${s.id}` })) },
  { label: "About Us", href: "/about" },
  { label: "FAQs", href: "/faq" },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="relative z-40">
      <div className="shell">
        <div className="flex h-25 items-center justify-between border-b border-line">
          <Link href="/" aria-label="Insurax home" onClick={() => setOpen(false)}>
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-10.5 text-[17px]">
              {nav.map((n) => (
                <li key={n.label} className="group relative">
                  <Link href={n.href} className="flex items-center gap-2 py-3 hover:text-blue">
                    {n.label}
                    {n.items && <ChevronDown className="size-4" aria-hidden />}
                  </Link>
                  {n.items && (
                    <ul className="invisible absolute -left-5 top-full w-66 rounded-xl border border-line bg-white p-2 opacity-0 shadow-[0_18px_40px_-18px_rgb(23_34_77/0.35)] transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      {n.items.map((i) => (
                        <li key={i.href}>
                          <Link href={i.href} className="block rounded-lg px-3.5 py-2.5 text-base hover:bg-teal/40">{i.label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <Link href="/quote" className="hidden h-12.5 items-center gap-2.5 rounded-full border-[1.5px] border-navy px-7 text-[17px] transition-colors hover:bg-navy hover:text-white lg:flex">
            Get a Quote <ChevronRight className="size-4" aria-hidden />
          </Link>

          <button type="button" className="-mr-2 grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="absolute inset-x-0 top-full bg-white px-5 pb-8 pt-2 shadow-xl md:px-8 lg:hidden">
          <ul onClick={() => setOpen(false)}>
            {nav.map((n) => (
              <li key={n.label} className="border-b border-line">
                <Link href={n.href} className="block py-4 text-xl">{n.label}</Link>
              </li>
            ))}
            <li className="pt-6">
              <Link href="/quote" className="block rounded-full bg-navy py-4 text-center text-lg text-white">Get a Quote</Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
