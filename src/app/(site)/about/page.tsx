import type { Metadata } from "next";
import { PageIntro, Pill } from "@/components/ui";
import { stats } from "@/lib/site";

export const metadata: Metadata = { title: "About Us", description: "Insurax is a team of insurance brokers in New Delhi with over 15 years of industry experience." };

const values = [
  { title: "Integrity", text: "Honest, transparent dealings", tone: "bg-teal" },
  { title: "Excellence", text: "Best-in-class solutions", tone: "bg-yellow text-umber" },
  { title: "Client-First", text: "Your needs, our priority", tone: "bg-blue text-white" },
  { title: "Innovation", text: "Modern insurance approach", tone: "bg-coral text-white" },
];

export default function About() {
  return (
    <>
      <PageIntro title={<>Your <strong className="wave">trusted</strong> partner in insurance</>}>
        <p>At Insurax, we believe that everyone deserves access to reliable insurance solutions. With over 15 years of industry experience, our team of certified professionals is dedicated to protecting what matters most to you.</p>
        <p className="mt-5">We are insurance brokers. We help you choose and buy the right policy, and we advise you on getting your claim settled when you need to make one. From individuals to businesses, we’re here to guide you through every step of your insurance journey.</p>
      </PageIntro>

      <section className="shell">
        <dl className="night grid grid-cols-2 gap-y-10 rounded-[14px] px-7.5 py-12 text-white lg:grid-cols-4 lg:px-12">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-2">
              <dt className="text-lg text-white/80">{s.label}</dt>
              <dd className="display text-[50px] leading-none md:text-[68px]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="why" className="shell pt-24">
        <h2 className="display text-[42px] leading-tight md:text-[60px]">Why clients choose us</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className={`flex h-[220px] flex-col justify-between rounded-[14px] p-7 ${v.tone}`}>
              <h3 className="display text-[34px] leading-tight">{v.title}</h3>
              <p className="text-lg">{v.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-12"><Pill href="/contact">Talk to Us</Pill></div>
      </section>
    </>
  );
}
