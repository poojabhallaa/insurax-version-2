import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export function Logo({ className = "", mark = "text-blue" }: { className?: string; mark?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-serif text-[34px] font-medium leading-none tracking-[-0.04em] ${className}`}>
      <svg viewBox="-16 -16 32 32" className={`size-9 ${mark}`} fill="currentColor" aria-hidden>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
          <path key={r} transform={`rotate(${r})`} d="M-3.6-15.2 3.6-15.2 1.1-4.2-1.1-4.2Z" />
        ))}
      </svg>
      Insurax
    </span>
  );
}

/** Navy pill with the white arrow disc. */
export function Pill({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="group inline-flex h-15 items-center gap-6 rounded-full bg-navy pl-7.5 pr-1.5 text-[17px] text-white">
      <span className="whitespace-nowrap">{children}</span>
      <span className="grid size-12 place-items-center rounded-full bg-white text-ink transition-transform group-hover:translate-x-0.5">
        <ChevronRight className="size-5" aria-hidden />
      </span>
    </Link>
  );
}

export function ArrowLink({ href, children, plain, className = "" }: { href: string; children: ReactNode; plain?: boolean; className?: string }) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-2 text-[17px] ${className}`}>
      <span className={plain ? "group-hover:underline underline-offset-4" : "underline underline-offset-4 decoration-1"}>{children}</span>
      <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

/** The small viewfinder corners drawn on the cards. */
export function Corners({ top = true, bottom = true, className = "" }: { top?: boolean; bottom?: boolean; className?: string }) {
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {top && <i className="absolute right-3.5 top-3.5 size-4.5 rounded-tr-[3px] border-r-[1.5px] border-t-[1.5px] border-current" />}
      {bottom && <i className="absolute bottom-3.5 left-3.5 size-4.5 rounded-bl-[3px] border-b-[1.5px] border-l-[1.5px] border-current" />}
    </span>
  );
}

export function PageIntro({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <section className="shell pb-14 pt-14 md:pt-20">
      <h1 className="display max-w-[17ch] text-[44px] leading-[1.06] md:text-[72px]">{title}</h1>
      {children && <div className="mt-7 max-w-[62ch] text-lg leading-relaxed text-ink/80">{children}</div>}
    </section>
  );
}
