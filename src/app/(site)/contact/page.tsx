import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { PageIntro, Pill } from "@/components/ui";
import { mapsUrl, site, tel } from "@/lib/site";

export const metadata: Metadata = { title: "Contact Us", description: "Call, email or visit Insurax in Rohini, New Delhi." };

export default function Contact() {
  const card = "flex min-h-[260px] flex-col justify-between gap-10 rounded-[14px] p-7.5 md:p-9";
  return (
    <>
      <PageIntro title={<>Talk to an insurance <strong className="wave">expert</strong></>}>
        <p>Call, write or visit. We can help you choose a policy, review the one you have, or guide you through a claim.</p>
      </PageIntro>
      <section className="shell grid gap-8 lg:grid-cols-3">
        <div className={`${card} bg-blue text-white`}>
          <h2 className="flex items-center gap-3 text-lg"><Phone className="size-5.5" aria-hidden />Call us, 24/7</h2>
          <p className="text-2xl leading-relaxed">{site.phones.map((p) => <a key={p} href={tel(p)} className="block hover:underline">{p}</a>)}</p>
        </div>
        <div className={`${card} bg-yellow text-umber`}>
          <h2 className="flex items-center gap-3 text-lg"><Mail className="size-5.5" aria-hidden />Email us</h2>
          <a href={`mailto:${site.email}`} className="text-2xl hover:underline">{site.email}</a>
        </div>
        <div className={`${card} bg-teal`}>
          <h2 className="flex items-center gap-3 text-lg"><MapPin className="size-5.5" aria-hidden />Visit us</h2>
          <div>
            <address className="text-2xl not-italic leading-snug">{site.address.map((l) => <span key={l} className="block">{l}</span>)}</address>
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block text-[17px] underline underline-offset-4">Open in Google Maps</a>
          </div>
        </div>
      </section>
      <section className="shell flex flex-wrap items-center justify-between gap-8 pt-20">
        <h2 className="display text-[40px] leading-tight md:text-[56px]">Looking for a price?</h2>
        <Pill href="/quote">Get a Quote</Pill>
      </section>
    </>
  );
}
