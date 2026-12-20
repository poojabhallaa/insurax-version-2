"use client";

import { ExternalLink, Upload, X } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { uploadPolicyDocument } from "@/app/admin/policies/actions";
import { driveLinks, POLICY_MAX_MB } from "@/lib/policy-match";

const button = "inline-flex h-13 items-center gap-2 rounded-full bg-navy px-8 text-[17px] text-white transition-colors hover:bg-blue disabled:opacity-60";

/**
 * Uploads a policy PDF to Google Drive: just choose the file. It is saved as
 * "<POLICY_NO> - <its own name>.pdf" with the next free policy number, and can be searched by its name.
 */
export function PolicyUpload() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(uploadPolicyDocument, null);
  const [file, setFile] = useState<File | null>(null);
  const [formKey, setFormKey] = useState(0);

  const fileProblem = file && (!/\.pdf$/i.test(file.name) ? "Please choose a PDF file." : file.size > POLICY_MAX_MB * 1024 * 1024 ? `This PDF is too large. Please keep it under ${POLICY_MAX_MB} MB.` : null);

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
          <p className="mt-1 text-base text-ink/75">Choose a PDF. It is saved in Google Drive and can be searched by its file name.</p>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close upload" className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-teal/40"><X className="size-5" aria-hidden /></button>
      </div>

      <label htmlFor="policy-file" className="mt-5 block text-base font-medium">PDF file (up to {POLICY_MAX_MB} MB)</label>
      <input id="policy-file" name="file" type="file" accept=".pdf,application/pdf" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-2 block w-full rounded-xl border border-ink/25 bg-white p-3 text-base file:mr-4 file:rounded-full file:border-0 file:bg-teal/50 file:px-4 file:py-2" />
      {fileProblem && <p role="alert" className="mt-3 text-base text-[#8a2a20]">{fileProblem}</p>}

      {state?.error && <p role="alert" className="mt-4 rounded-xl bg-coral/15 p-3.5 text-base text-[#8a2a20]">{state.error}</p>}
      {state?.done && !pending && (
        <p role="status" className="mt-4 rounded-xl bg-teal/40 p-3.5 text-base">
          {state.done}
          {state.file_id && <> <a href={driveLinks(state.file_id).view_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4">Open in Google Drive <ExternalLink className="size-4" aria-hidden /></a></>}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-5">
        <button disabled={!file || !!fileProblem || pending} className={button}>
          <Upload className="size-5" aria-hidden /> {pending ? "Uploading…" : "Upload to Google Drive"}
        </button>
        {state?.done && !pending && <button type="button" onClick={() => { setFile(null); setFormKey((k) => k + 1); }} className="underline underline-offset-4">Upload another</button>}
      </div>
    </form>
  );
}
