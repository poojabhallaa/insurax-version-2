import type { Metadata } from "next";
import { ArrowLink, PageIntro } from "@/components/ui";
import { solutions } from "@/lib/site";

export const metadata: Metadata = { title: "Insurance Solutions", description: "Life, health, property, auto and business insurance from Insurax." };

const tones = ["bg-teal", "bg-blue text-white", "bg-yellow text-umber", "bg-coral text-white", "night text-white"];

export default function Solutions() {
  return (
    <>
      <PageIntro title={<>Cover for every part of your <strong className="wave">life</strong></>}>
        <p>Our team can help you find the right combination of coverage to protect all aspects of your life and assets.</p>
      </PageIntro>
      <section className="shell grid gap-8 md:grid-cols-2 lg:grid-cols-6">
        {solutions.map((s, i) => (
          <article key={s.id} id={s.id} className={`flex min-h-[320px] flex-col justify-between gap-10 rounded-[14px] p-7.5 md:p-9 ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"} ${i === 4 ? "md:col-span-2" : ""} ${tones[i]}`}>
            <div>
              <h2 className="display text-[36px] leading-[1.1] md:text-[42px]">{s.title}</h2>
              <p className="mt-4 max-w-[46ch] text-lg leading-relaxed">{s.text}</p>
            </div>
            <ArrowLink href="/quote">Get a quote</ArrowLink>
          </article>
        ))}
      </section>
    </>
  );
}
