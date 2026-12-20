"use client";

import { ExternalLink, Upload, X } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { uploadPolicyDocument } from "@/app/admin/policies/actions";
import { cleanCategory, cleanTitle, driveLinks, guessFromFileName, normalizePolicyNo, policyFileName, POLICY_MAX_MB } from "@/lib/policy-match";

const input = "mt-2 h-13 w-full rounded-xl border border-ink/25 bg-white px-4 text-lg";
const button = "inline-flex h-13 items-center gap-2 rounded-full bg-navy px-8 text-[17px] text-white transition-colors hover:bg-blue disabled:opacity-60";

/**
 * Uploads a policy PDF to Google Drive. Whatever the file is called, it is saved as
 * "<POLICY_NO> - <Title>.pdf" so the index picks it up.
 */
export function PolicyUpload({ categories }: { categories: string[] }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(uploadPolicyDocument, null);
  const [file, setFile] = useState<File | null>(null);
  const [policyNo, setPolicyNo] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [formKey, setFormKey] = useState(0);

  const number = normalizePolicyNo(policyNo);
  const cleanName = cleanTitle(title);
  const fileProblem = file && (!/\.pdf$/i.test(file.name) ? "Please choose a PDF file." : file.size > POLICY_MAX_MB * 1024 * 1024 ? `This PDF is too large. Please keep it under ${POLICY_MAX_MB} MB.` : null);
  const ready = file && !fileProblem && number && cleanName;

  const choose = (f: File | null) => {
    setFile(f);
    if (!f) return;
    // Fill in what the file name already says, without overwriting what was typed.
    const guess = guessFromFileName(f.name);
    if (!policyNo && guess.policy_no) setPolicyNo(guess.policy_no);
    if (!title && guess.title) setTitle(guess.title);
  };

  const reset = () => {
    setFile(null); setPolicyNo(""); setTitle(""); setCategory(""); setFormKey((k) => k + 1);
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={button}>
        <Upload className="size-5" aria-hidden /> Upload a policy
      </button>
    );
  }

  return (
    <form
      key={formKey}
      // Sent by hand rather than with action=, so React does not clear the chosen file after an error.
      onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); startTransition(() => action(form)); }}
      className="rounded-[14px] bg-white p-6 md:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="display text-[28px]">Upload a policy</h2>
          <p className="mt-1 text-base text-ink/75">The PDF is saved in the Google Drive Policies folder and renamed to the standard name, whatever it is called now.</p>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close upload" className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-teal/40"><X className="size-5" aria-hidden /></button>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label htmlFor="policy-file" className="text-base font-medium">PDF file (up to {POLICY_MAX_MB} MB)</label>
          <input id="policy-file" name="file" type="file" accept=".pdf,application/pdf" required onChange={(e) => choose(e.target.files?.[0] ?? null)} className="mt-2 block w-full rounded-xl border border-ink/25 bg-white p-3 text-base file:mr-4 file:rounded-full file:border-0 file:bg-teal/50 file:px-4 file:py-2" />
        </div>
        <div>
          <label htmlFor="policy-no" className="text-base font-medium">Policy number</label>
          <input id="policy-no" name="policy_no" value={policyNo} onChange={(e) => setPolicyNo(e.target.value.slice(0, 20))} onBlur={() => number && setPolicyNo(number)} placeholder="POL-0042" autoComplete="off" required className={input} />
        </div>
        <div>
          <label htmlFor="policy-title" className="text-base font-medium">Title</label>
          <input id="policy-title" name="title" value={title} onChange={(e) => setTitle(e.target.value.slice(0, 120))} placeholder="Leave Policy" autoComplete="off" required className={input} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="policy-category" className="text-base font-medium">Category (optional)</label>
          <input id="policy-category" name="category" list="policy-categories" value={category} onChange={(e) => setCategory(e.target.value.slice(0, 120))} placeholder="HR, Finance, IT… or leave empty" autoComplete="off" className={input} />
          <datalist id="policy-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          <p className="mt-1.5 text-base text-ink/70">A new category makes a new subfolder in Drive.</p>
        </div>
      </div>

      <p className="mt-5 rounded-xl bg-teal/20 px-4 py-3 text-base" aria-live="polite">
        {fileProblem ? <span className="text-[#8a2a20]">{fileProblem}</span>
          : policyNo && !number ? <span className="text-[#8a2a20]">Policy number must be letters, a dash, then at least 3 digits, for example POL-0042.</span>
          : number && cleanName ? <>Will be saved as <strong className="font-medium">{policyFileName(number, cleanName)}</strong>{cleanCategory(category) ? <> in <strong className="font-medium">{cleanCategory(category)}</strong></> : null}</>
          : "Enter the policy number and title to see the file name."}
      </p>

      {state?.error && <p role="alert" className="mt-4 rounded-xl bg-coral/15 p-3.5 text-base text-[#8a2a20]">{state.error}</p>}
      {state?.done && !pending && (
        <p role="status" className="mt-4 rounded-xl bg-teal/40 p-3.5 text-base">
          {state.done}
          {state.file_id && <> <a href={driveLinks(state.file_id).view_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">Open in Google Drive <ExternalLink className="size-4" aria-hidden /></a></>}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-5">
        <button disabled={!ready || pending} className={button}>
          <Upload className="size-5" aria-hidden /> {pending ? "Uploading…" : "Upload to Google Drive"}
        </button>
        {state?.done && !pending && <button type="button" onClick={reset} className="underline underline-offset-4">Upload another</button>}
      </div>
    </form>
  );
}
