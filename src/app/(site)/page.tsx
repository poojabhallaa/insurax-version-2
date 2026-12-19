import { CarFront, ClipboardCheck, Eye, Globe, Phone, Scale, ShieldCheck, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Bolt, FirstAidKit, KeyShield, ShieldBadge } from "@/components/art";
import { Avatar, Slot } from "@/components/slot";
import { ArrowLink, Corners, Pill } from "@/components/ui";

const card = "relative rounded-[14px]";

export default function Home() {
  return (
    <>
      <Hero />
      <Lifestyle />
      <Safety />
      <HealthBanner />
      <Fast />
      <Everyday />
      <Business />
    </>
  );
}

function Hero() {
  return (
    <section className="shell grid gap-14 pt-12 md:pt-20 xl:grid-cols-[minmax(0,1fr)_min(628px,43.6vw)] xl:gap-10">
      <div>
        <h1 className="display text-[46px] leading-[1.04] sm:text-[64px] xl:text-[clamp(64px,5.42vw,78px)]">
          Secure your<br />
          <strong className="wave">future</strong> with<br />
          <KeyShield className="mr-[0.14em] size-[0.72em] align-[0.07em]" />expert insurance
        </h1>

        <div className="mt-11 flex items-center gap-6 text-[17px] leading-snug sm:gap-9 sm:text-[19px]">
          <p className="shrink-0">Trusted by<br /><strong className="font-semibold">10,000+ clients</strong></p>
          <span className="h-10 w-px bg-line" aria-hidden />
          <p className="max-w-[31ch]">Personalized insurance and consultancy, tailored to your needs</p>
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
          <Pill href="/quote">Get a Quote</Pill>
          <div className="flex items-center gap-4">
            <div className="relative pr-6">
              <Avatar id="expert-avatar" className="size-22 bg-teal ring-4 ring-white shadow-[0_10px_24px_-8px_rgb(23_34_77/0.35)]" />
              <span className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-coral text-white"><Phone className="size-4.5 fill-current" aria-hidden /></span>
            </div>
            <ArrowLink href="/contact">Talk to an Expert</ArrowLink>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4 sm:gap-8">
        <div className={`${card} sky h-[380px] overflow-hidden text-white sm:h-[460px]`}>
          <Slot id="hero-health" priority className="absolute bottom-0 right-0 h-[76%] w-[78%]" sizes="(max-width: 640px) 60vw, 330px" />
          <h2 className="display absolute left-5 top-6 text-[29px] leading-[1.12] sm:left-7.5 sm:text-[40px]">Cover your <strong>family’s</strong><br />health</h2>
          <p className="absolute bottom-[21%] left-5 text-base leading-snug sm:left-7.5 sm:text-lg">We speak<br />for your<br />needs!</p>
        </div>
        <div className="flex flex-col justify-between">
          <div className="text-center">
            <ShieldBadge className="mx-auto size-18 sm:size-23" />
            <p className="mt-4 text-[17px] leading-tight sm:text-[22px]"><span className="font-serif">‘Trusted’</span><br />Protection</p>
          </div>
          <Link href="/services#claims" className={`${card} block h-[215px] overflow-hidden bg-yellow text-umber sm:h-[236px]`}>
            <p className="absolute left-3.5 top-4 text-[15px] leading-tight sm:text-[17px]">Claims<br />support</p>
            <ShieldCheck className="absolute right-3 top-4 size-5.5" aria-hidden />
            <Slot id="hero-claims" className="absolute inset-x-0 bottom-0 h-[76%]" sizes="200px" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Lifestyle() {
  return (
    <section className="shell pt-24">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <h2 className="display text-[42px] leading-[1.06] md:text-[66px]">Coverage for every stage</h2>
        <Pill href="/quote">Get a Quote</Pill>
      </div>

      <div className="mt-11 grid gap-8 lg:grid-cols-3">
        <Link href="/solutions#auto" className={`${card} block h-[450px] overflow-hidden bg-coral text-white`}>
          <span className="display absolute left-1/2 top-[44%] -translate-x-1/2 bg-linear-to-b from-white from-35% to-white/0 to-95% bg-clip-text text-[190px] leading-none text-transparent" aria-hidden>Drive</span>
          <Slot id="auto-car" className="absolute inset-x-[24%] bottom-0 h-[54%]" sizes="260px" />
          <div className="relative px-7.5 pt-8">
            <p className="flex items-center gap-2.5 text-[17px]"><CarFront className="size-5.5" aria-hidden />Auto insurance</p>
            <h3 className="display mt-3 text-[38px] leading-[1.1] xl:text-[42px]">Drive free, we’ve got you covered</h3>
          </div>
          <Corners className="text-[#7c231c]" />
        </Link>

        <div className={`${card} h-[450px] overflow-hidden bg-yellow text-umber`}>
          <Slot id="business-worker" className="absolute -right-4 bottom-0 h-[77%] w-[64%]" sizes="300px" />
          <div className="relative px-7.5 pt-7">
            <p className="max-w-[20ch] text-[17px] leading-snug">Relax, your business is covered</p>
            <h3 className="display mt-5 text-[38px] leading-[1.06] xl:text-[42px]">Making your<br />workplace<br />safer</h3>
            <Link href="/services#claims" className="mt-11 inline-flex items-center gap-2.5 text-[17px] underline underline-offset-4"><Scale className="size-5" aria-hidden />Claims Help</Link>
          </div>
          <Corners />
        </div>

        <Link href="/solutions#health" className={`${card} flex h-[450px] flex-col items-center justify-between bg-blue px-8 pb-10 pt-14 text-center text-white`}>
          <FirstAidKit className="h-[226px]" />
          <h3 className="display text-[36px] leading-[1.1] xl:text-[40px]">Health cover for every chapter</h3>
          <Corners />
        </Link>
      </div>
    </section>
  );
}

function Safety() {
  return (
    <section className="shell grid gap-16 pt-24 xl:grid-cols-[530px_minmax(0,1fr)] xl:gap-[min(156px,10.8vw)]">
      <div className="relative mr-6 max-w-[620px] sm:mr-16 xl:mr-0">
        <div className="overflow-hidden rounded-[14px] border border-line">
          <div className="sky relative h-[350px]">
            <Slot id="trust-building" className="absolute bottom-0 left-[20%] h-[88%] w-[56%]" sizes="300px" />
          </div>
          <div className="flex h-25 items-center gap-3 px-4 sm:gap-4 sm:px-7.5">
            <p className="text-[34px] font-medium tracking-[-0.04em] sm:text-[42px]">10K+</p>
            <p className="whitespace-nowrap text-[15px] leading-snug sm:text-lg">Clients trust the<br />Insurax family</p>
            <span className="ml-auto hidden h-9 w-px bg-line sm:block" aria-hidden />
            <div className="ml-auto flex">
              <Avatar id="client-1" className="size-10 bg-teal ring-2 ring-white sm:size-15" />
              <Avatar id="client-2" className="-ml-3 size-10 bg-yellow ring-2 ring-white sm:size-15" />
            </div>
          </div>
        </div>
        <div className="absolute -right-6 top-[103px] h-[160px] w-[138px] overflow-hidden rounded-[10px] bg-white shadow-[0_30px_70px_-10px_rgb(23_34_77/0.28)] sm:-right-16">
          <Slot id="trust-agent" className="absolute inset-x-2 bottom-0 h-[86%]" sizes="140px" />
        </div>
      </div>

      <div>
        <h2 className="display text-[42px] leading-[1.08] md:text-[60px] xl:text-[clamp(56px,4.58vw,66px)]">The <strong className="wave">safety</strong> you need,<br />the trust you want.</h2>
        <p className="mt-5 text-lg">- Insurance and consultancy since 2009</p>
        <div className={`${card} mt-28 h-[200px] max-w-[540px] bg-teal`}>
          <Slot id="life-doctor" className="absolute bottom-0 right-2 h-[272px] w-[46%] sm:right-9" sizes="260px" />
          <div className="relative p-6 sm:p-7.5">
            <h3 className="display text-[29px] leading-[1.1] sm:text-[38px]">Your life is our<br />responsibility</h3>
            <ArrowLink href="/solutions#life" className="mt-8">Explore Plans</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function HealthBanner() {
  return (
    <section className="shell pt-24">
      <div className={`${card} night grid gap-10 overflow-hidden px-7.5 py-11 text-white xl:h-[300px] xl:grid-cols-[370px_minmax(0,1fr)_minmax(0,390px)] xl:py-0 xl:pl-0`}>
        <div className="relative h-[220px] xl:h-auto">
          <Slot id="health-heart" className="absolute inset-x-0 bottom-0 top-4 mx-auto w-[260px] xl:left-16 xl:mx-0" sizes="300px" />
        </div>
        <div className="self-center xl:pl-14">
          <h2 className="display text-[40px] leading-[1.02] md:text-[50px]">Cover for your medical needs</h2>
          <ArrowLink href="/solutions#health" className="mt-7">Explore Plans</ArrowLink>
        </div>
        <div className="space-y-11 self-center">
          <div className="flex items-center gap-4">
            <span className="grid size-13 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#7fa4ff] to-[#1d357f]"><Globe className="size-8 stroke-1" aria-hidden /></span>
            <p className="text-lg leading-relaxed">15+ years of experience,<br />certified professionals</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex">
              <Avatar id="client-1" className="size-13 bg-teal ring-2 ring-white" />
              <Avatar id="client-2" className="-ml-3 size-13 bg-yellow ring-2 ring-white" />
              <Avatar id="client-3" className="-ml-3 size-13 bg-coral ring-2 ring-white" />
            </div>
            <Link href="/about#why" className="text-[17px] leading-tight underline underline-offset-4">Why Clients<br />Choose Us</Link>
          </div>
        </div>
        <Corners />
      </div>
    </section>
  );
}

function Fast() {
  return (
    <section className="shell pt-20">
      <h2 className="display text-center text-[42px] leading-tight md:text-[68px]">Get insured<Bolt className="mx-[0.06em] inline h-[0.95em] align-[-0.16em]" />fast</h2>
      <div className="mt-12 grid gap-x-8.5 gap-y-14 xl:grid-cols-[522fr_361fr_361fr] xl:gap-y-8">
        <div className={`${card} h-[236px] overflow-hidden bg-yellow text-umber`}>
          <Slot id="property-house" className="absolute bottom-0 right-0 h-[78%] w-[42%] sm:w-[49%]" sizes="280px" />
          <div className="relative flex h-full flex-col justify-between p-7">
            <h3 className="display text-[29px] leading-[1.12] sm:text-[32px]">Protect your<br />property if fire<br />strikes</h3>
            <ArrowLink href="/solutions#property">Explore Plans</ArrowLink>
          </div>
          <Corners bottom={false} />
        </div>

        <div className={`${card} h-[236px] bg-blue text-white`}>
          <Slot id="claims-advisor" className="absolute -right-4 bottom-0 h-[108%] w-[58%] xl:-right-7" sizes="230px" />
          <div className="relative flex h-full flex-col justify-between p-7">
            <h3 className="display text-[29px] leading-[1.12] sm:text-[32px]">Every claim<br />is guided</h3>
            <Link href="/services#claims" className="group flex items-center gap-3.5 text-[17px]">
              <span className="grid size-11 place-items-center rounded-full border-[1.5px] border-white"><ArrowRight className="size-4.5" aria-hidden /></span>
              <span className="underline underline-offset-4">See How</span>
            </Link>
          </div>
        </div>

        <Link href="/solutions#auto" className={`${card} flex h-[236px] flex-col justify-between bg-coral p-7 text-white`}>
          <span className="flex items-start justify-between gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-coral-dark"><CarFront className="size-5.5" aria-hidden /></span>
            <span className="text-right text-base leading-snug">Protect your vehicle<br />from theft to accidents</span>
          </span>
          <span>
            <span className="flex gap-2">
              {["Car", "Theft", "Accident"].map((t) => <span key={t} className="rounded-full bg-coral-dark px-3.5 py-1.5 text-sm">{t}</span>)}
            </span>
            <span className="display mt-3 block text-[29px] leading-[1.1] sm:text-[32px]">Your smart auto insurance guide</span>
          </span>
          <i aria-hidden className="absolute bottom-3.5 right-3.5 size-4.5 rounded-br-[3px] border-b-[1.5px] border-r-[1.5px] border-[#7c231c]" />
        </Link>
      </div>
    </section>
  );
}

function Everyday() {
  return (
    <section className="shell pt-20">
      <div className="grid gap-12 border-t border-line pt-20 xl:grid-cols-[174px_minmax(0,450px)_minmax(0,1fr)] xl:gap-x-12 xl:gap-x-[50px]">
        <div className="flex items-center justify-around gap-8 xl:flex-col xl:justify-between xl:gap-0">
          <Link href="/solutions#property" className={`${card} block h-[220px] w-[174px] overflow-hidden bg-teal text-center`}>
            <p className="display pt-4 text-[27px] leading-[1.08]">Build big<br /><span className="font-normal underline decoration-1 underline-offset-4">dreams</span></p>
            <Slot id="home-house" className="absolute inset-x-0 bottom-0 h-[56%]" sizes="180px" />
          </Link>
          <div className="text-center">
            <Avatar id="serve-avatar" className="mx-auto size-27.5 bg-yellow/60" />
            <p className="mt-5 text-xl leading-tight">‘Confident’<br />to serve</p>
          </div>
        </div>

        <div className={`${card} flex h-[508px] flex-col overflow-hidden bg-blue p-2 text-white`}>
          <div className="px-5.5 pt-7">
            <h2 className="display text-[36px] leading-tight sm:text-[42px]">Advice you need</h2>
            <p className="mt-3 text-lg leading-snug">From your first policy to<br />big life changes.</p>
          </div>
          <Slot id="advice-meeting" className="mt-6 flex-1 overflow-hidden rounded-b-lg" sizes="450px" />
          <Corners bottom={false} />
        </div>

        <div className="relative flex flex-col justify-center xl:pr-10">
          <h2 className="display text-[40px] leading-[1.14] md:text-[50px]"><strong className="wave">Insurance</strong> for your everyday, we care deeply</h2>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-5">
            <Pill href="/solutions">Choose Cover</Pill>
            <Link href="/contact" className="flex items-center gap-4 text-[17px] hover:underline">
              <span className="grid size-14 place-items-center rounded-full bg-coral text-white"><ClipboardCheck className="size-6" aria-hidden /></span>
              Review My Policy
            </Link>
          </div>
          <div className="mt-13 flex items-center gap-6 border-t border-line pt-10">
            <Avatar id="review-avatar" className="size-15 bg-teal" />
            <div>
              <p className="text-xl">98% of claims approved</p>
              <Link href="/services#claims" className="mt-1.5 flex items-center gap-2.5 text-base text-ink/75 hover:underline"><Eye className="size-4.5" aria-hidden />See how we can help</Link>
            </div>
          </div>
          <i aria-hidden className="absolute right-0 top-0 hidden size-8 rounded-tr-md border-r-[1.5px] border-t-[1.5px] border-ink/20 xl:block" />
          <i aria-hidden className="absolute bottom-0 right-0 hidden size-8 rounded-br-md border-b-[1.5px] border-r-[1.5px] border-ink/20 xl:block" />
        </div>
      </div>
    </section>
  );
}

function Business() {
  return (
    <section className="shell grid gap-x-10 gap-y-16 pb-4 pt-28 md:grid-cols-2 xl:grid-cols-[minmax(0,480px)_minmax(0,290px)_minmax(0,417px)] xl:justify-between xl:gap-x-8">
      <div className="flex flex-col justify-between gap-10 md:col-span-2 xl:col-span-1">
        <div>
          <h2 className="display text-[38px] leading-tight sm:whitespace-nowrap sm:text-[52px]">Cover your <strong className="wave">business</strong></h2>
          <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed">Risk assessment, employee benefits and liability cover for businesses of all sizes.</p>
          <div className="mt-7 flex flex-wrap items-center gap-7">
            <Pill href="/contact">Contact Us</Pill>
            <ArrowLink href="/solutions#business" plain>Explore Cover</ArrowLink>
          </div>
        </div>
        <div className={`${card} sky h-[200px] overflow-hidden text-white`}>
          <Slot id="business-tower" className="absolute bottom-0 right-0 h-[88%] w-[42%]" sizes="220px" />
          <div className="relative flex h-full flex-col justify-between p-7">
            <h3 className="display text-[30px] leading-[1.12] sm:text-[36px]">Our expert<br />consultancy</h3>
            <ArrowLink href="/services#consultancy">Explore Services</ArrowLink>
          </div>
        </div>
      </div>

      <div className={`${card} flex h-[480px] flex-col justify-end bg-teal`}>
        <Slot id="family-nurse" className="absolute inset-x-3 bottom-[170px] h-[338px]" sizes="290px" />
        <div className="relative h-[170px] rounded-b-[14px] bg-navy px-5 pt-5 text-white">
          <h3 className="display text-[31px] leading-[1.12]">Guard your family’s future</h3>
          <ArrowLink href="/solutions#life" className="mt-4">Get Life Cover</ArrowLink>
        </div>
      </div>

      <div className={`${card} h-[480px] overflow-hidden bg-yellow text-umber`}>
        <Slot id="family-portrait" className="absolute inset-x-2 bottom-0 h-[72%]" sizes="420px" />
        <h3 className="display relative px-7.5 pt-6 text-[36px] leading-[1.14] sm:text-[40px]">Smart coverage for your <strong>family</strong></h3>
        <Corners bottom={false} />
      </div>
    </section>
  );
}
