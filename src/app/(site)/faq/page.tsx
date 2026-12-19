import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { PageIntro, Pill } from "@/components/ui";
import { faqs } from "@/lib/site";

export const metadata: Metadata = { title: "FAQs", description: "Answers to common questions about Insurax insurance and consultancy services." };

export default function Faq() {
  return (
    <>
      <PageIntro title={<>Frequently asked <strong className="wave">questions</strong></>}>
        <p>Find answers to common questions about our insurance and consultancy services.</p>
      </PageIntro>
      <section className="shell">
        <div className="border-t border-line">
          {faqs.map((f, i) => (
            <details key={f.q} open={i === 0} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-7 [&::-webkit-details-marker]:hidden">
                <h2 className="display text-[25px] leading-snug md:text-[32px]">{f.q}</h2>
                <ChevronDown className="size-6 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="max-w-[72ch] pb-8 text-lg leading-relaxed text-ink/80">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-12"><Pill href="/contact">Ask Us Anything</Pill></div>
      </section>
    </>
  );
}
