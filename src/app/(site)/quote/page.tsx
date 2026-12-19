import type { Metadata } from "next";
import { QuoteForm } from "@/components/quote-form";
import { site, tel } from "@/lib/site";

export const metadata: Metadata = { title: "Get a Quote", description: "Request a personalized insurance quote from Insurax." };

export default function Quote() {
  return (
    <section className="shell grid gap-14 pt-14 md:pt-20 lg:grid-cols-[1fr_600px]">
      <div>
        <h1 className="display text-[46px] leading-[1.06] md:text-[72px]">Get your <strong className="wave">quote</strong></h1>
        <p className="mt-7 max-w-[44ch] text-lg leading-relaxed text-ink/80">Fill out the form to receive your personalized insurance quote. We will call you back on the number you give us.</p>
        <p className="mt-10 text-lg">Prefer to talk?</p>
        {site.phones.map((p) => <a key={p} href={tel(p)} className="mt-1 block w-fit text-2xl hover:underline">{p}</a>)}
      </div>
      <QuoteForm />
    </section>
  );
}
