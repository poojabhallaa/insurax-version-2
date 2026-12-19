"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { checkFiles, FILE_ACCEPT, parseMobile, QUOTE_MAX_MB } from "@/lib/uploads";
import { site } from "@/lib/site";
import { MOBILE_KEY } from "./quick-quote";

const fileInput =
  "mt-2.5 block w-full rounded-xl border border-ink/25 bg-white p-2 text-base file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-teal file:px-4 file:py-2.5 file:text-ink";

export function QuoteForm() {
  const mobileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(MOBILE_KEY);
      sessionStorage.removeItem(MOBILE_KEY);
      if (saved && mobileRef.current && !mobileRef.current.value) mobileRef.current.value = saved;
    } catch {
      // Storage blocked: nothing to prefill.
    }
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const files = [data.get("rc"), data.get("policy")].filter((f): f is File => f instanceof File && f.size > 0);

    const problem = parseMobile(String(data.get("mobile"))) ? checkFiles(files, QUOTE_MAX_MB) : "Please enter a valid 10-digit mobile number.";
    setError(problem ?? "");
    if (problem) return;

    setStatus("sending");
    try {
      const res = await fetch("/api/quote", { method: "POST", body: data });
      const body = (await res.json().catch(() => null)) as { error?: string; reference?: string } | null;
      if (res.ok) {
        setReference(body?.reference ?? "");
        return setStatus("sent");
      }
      setError(body?.error ?? `We could not send your request. Please call ${site.phones[0]}.`);
    } catch {
      setError(`We could not send your request. Check your connection, or call ${site.phones[0]}.`);
    }
    setStatus("idle");
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-[14px] bg-teal p-9 md:p-12">
        <h2 className="display text-[40px] leading-tight">Quote requested</h2>
        <p className="mt-4 text-lg">Thank you. We will get back to you shortly.</p>
        {reference && <p className="mt-2 text-lg">Your reference is <strong className="font-semibold">{reference}</strong>.</p>}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-8 rounded-[14px] bg-[#f4f6fa] p-6 md:p-10">
      <div>
        <label htmlFor="mobile" className="text-lg font-medium">Mobile number</label>
        <input ref={mobileRef} id="mobile" name="mobile" type="tel" inputMode="tel" autoComplete="tel-national" required placeholder="Enter your 10-digit mobile number" className="mt-2.5 h-14 w-full rounded-xl border border-ink/25 bg-white px-4 text-lg placeholder:text-ink/60" />
      </div>

      <fieldset>
        <legend className="text-lg font-medium">Add claim?</legend>
        <div className="mt-2.5 grid grid-cols-2 gap-4">
          {["No", "Yes"].map((v) => (
            <label key={v} className="flex h-14 cursor-pointer items-center gap-3 rounded-xl border border-ink/25 bg-white px-4 text-lg has-checked:border-blue has-checked:ring-1 has-checked:ring-blue">
              <input type="radio" name="claim" value={v.toLowerCase()} defaultChecked={v === "No"} className="size-4.5 accent-blue" />{v}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="rc" className="text-lg font-medium">Vehicle RC <span className="font-normal text-ink/70">(optional)</span></label>
        <input id="rc" name="rc" type="file" accept={FILE_ACCEPT} className={fileInput} />
      </div>
      <div>
        <label htmlFor="policy" className="text-lg font-medium">Current year insurance policy <span className="font-normal text-ink/70">(optional)</span></label>
        <input id="policy" name="policy" type="file" accept={FILE_ACCEPT} className={fileInput} />
        <p className="mt-2.5 text-base text-ink/75">PDF, JPG or PNG. Up to {QUOTE_MAX_MB} MB in total.</p>
      </div>

      {/* Hidden from people; bots that fill it are ignored. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      {error && <p role="alert" className="rounded-xl bg-coral/15 p-4 text-lg text-[#8a2a20]">{error}</p>}

      <button disabled={status === "sending"} className="h-15 w-full rounded-full bg-navy text-lg text-white transition-colors hover:bg-blue disabled:opacity-60">
        {status === "sending" ? "Sending…" : "Request My Quote"}
      </button>
    </form>
  );
}
