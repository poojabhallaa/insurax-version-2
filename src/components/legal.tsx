import { PageIntro } from "./ui";

export function Legal({ title, sections }: { title: string; sections: { h: string; p: string }[] }) {
  return (
    <>
      <PageIntro title={title} />
      <div className="shell space-y-10">
        {sections.map((s) => (
          <section key={s.h} className="max-w-[72ch]">
            <h2 className="display text-[30px] leading-tight">{s.h}</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink/80">{s.p}</p>
          </section>
        ))}
      </div>
    </>
  );
}
