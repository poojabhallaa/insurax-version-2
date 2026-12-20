"use client";

import { ExternalLink, FileText, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { deletePolicy, refreshPolicies, searchInside } from "@/app/admin/policies/actions";
import { driveLinks, isFileId, matchesPolicy, type Policy } from "@/lib/policy-match";

type Props = { all: Policy[]; error?: string; initial: { q: string; category: string; open: string } };

/**
 * Searching by policy number or title, the category menu and the preview all happen here in the
 * browser, so they are instant. Only "Search inside the PDFs" asks the server (about 2 seconds).
 */
export function PolicyBrowser({ all, error, initial }: Props) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q);
  const [category, setCategory] = useState(initial.category);
  const [open, setOpen] = useState(initial.open);
  // Results of a search inside the PDFs, for the words they were found for.
  const [inside, setInside] = useState<{ q: string; category: string; results: Policy[]; error?: string } | null>(null);
  const [searching, startSearch] = useTransition();
  const [refreshing, startRefresh] = useTransition();
  // Delete asks once more before doing anything; the result is shown above the list.
  const [confirming, setConfirming] = useState("");
  const [deleting, startDelete] = useTransition();
  const [deleteNote, setDeleteNote] = useState<{ error?: string; done?: string } | null>(null);

  const term = q.trim();
  const categories = useMemo(() => [...new Set(all.map((p) => p.category).filter(Boolean))].sort(), [all]);
  const listed = useMemo(() => all.filter((p) => matchesPolicy(p, term, category)), [all, term, category]);
  const fromInside = inside && inside.q === term && inside.category === category ? inside : null;
  const results = listed.length || !fromInside ? listed : fromInside.results;

  // Keeps the address in step, so a search or an open preview can be shared or reloaded.
  useEffect(() => {
    const params = new URLSearchParams({ ...(term && { q: term }), ...(category && { category }), ...(open && { open }) });
    window.history.replaceState(null, "", `/admin/policies${params.size ? `?${params}` : ""}`);
  }, [term, category, open]);

  const lookInside = () => {
    if (!term || listed.length || fromInside) return;
    startSearch(async () => {
      const found = await searchInside(term, category);
      if (found.error === "signed-out") return router.refresh();
      setInside({ q: term, category, ...found });
    });
  };

  const opened = isFileId(open)
    ? (results.find((p) => p.file_id === open) ?? all.find((p) => p.file_id === open) ?? { file_id: open, title: "Policy document", policy_no: "", ...driveLinks(open) })
    : null;

  const problem = error ?? fromInside?.error;

  const remove = (p: { file_id: string; policy_no: string; title: string }) => {
    startDelete(async () => {
      const result = await deletePolicy(p.file_id);
      setConfirming("");
      if (result.error) return setDeleteNote({ error: result.error });
      setDeleteNote({ done: `Deleted “${[p.policy_no, p.title].filter(Boolean).join(" · ")}”. It is in the Google Drive bin for 30 days if you need it back.` });
      setOpen("");
      setInside(null);
      router.refresh();
    });
  };

  return (
    <>
      <form onSubmit={(e) => { e.preventDefault(); lookInside(); }} className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-72">
          <label htmlFor="q" className="text-base font-medium">Policy number or title</label>
          <input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value.slice(0, 100))} placeholder="POL-0042 or leave" autoComplete="off" className="mt-2 h-13 w-full rounded-xl border border-ink/25 bg-white px-4 text-lg" />
        </div>
        {categories.length > 0 && (
          <div className="basis-56">
            <label htmlFor="category" className="text-base font-medium">Category</label>
            <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="mt-2 h-13 w-full rounded-xl border border-ink/25 bg-white px-4 text-lg">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        )}
      </form>

      {problem ? (
        <p role="alert" className="mt-8 rounded-xl bg-teal/30 px-5 py-4 text-lg">
          {problem === "not-configured" ? "Policy search is not set up yet." : "Policy search is not available right now. Please try again in a minute."}
        </p>
      ) : (
        <p className="mt-8 text-ink/70" aria-live="polite">
          {searching
            ? "Searching inside the PDFs…"
            : results.length
              ? `${results.length} polic${results.length === 1 ? "y" : "ies"}${fromInside && !listed.length ? " found inside the PDFs" : ""}`
              : term || category
                ? fromInside ? "No policies match your search, not even inside the PDFs." : "No policy number or title matches."
                : "No policies yet."}
          {term && !listed.length && !fromInside && !searching && (
            <> · <button type="button" onClick={lookInside} className="underline underline-offset-4">Search inside the PDFs</button></>
          )}
          {(term || category) && <> · <button type="button" onClick={() => { setQ(""); setCategory(""); }} className="underline underline-offset-4">Clear search</button></>}
          {" · "}
          <button type="button" disabled={refreshing} onClick={() => startRefresh(async () => { await refreshPolicies(); setInside(null); router.refresh(); })} className="underline underline-offset-4 disabled:opacity-60">
            {refreshing ? "Refreshing…" : "Refresh list"}
          </button>
        </p>
      )}

      {deleteNote?.error && <p role="alert" className="mt-6 rounded-xl bg-coral/15 p-3.5 text-base text-[#8a2a20]">{deleteNote.error}</p>}
      {deleteNote?.done && <p role="status" className="mt-6 rounded-xl bg-teal/40 p-3.5 text-base">{deleteNote.done}</p>}

      {opened && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
            <h2 className="text-lg font-medium">{[opened.policy_no, opened.title].filter(Boolean).join(" · ")}</h2>
            <div className="flex flex-wrap items-center gap-5">
              {confirming === opened.file_id ? (
                <span className="inline-flex items-center gap-4" role="group" aria-label="Confirm delete">
                  <span>Delete this policy?</span>
                  <button type="button" autoFocus disabled={deleting} onClick={() => remove(opened)} className="font-medium text-[#a8382c] underline underline-offset-4 disabled:opacity-60">
                    {deleting ? "Deleting…" : "Yes, delete"}
                  </button>
                  <button type="button" disabled={deleting} onClick={() => setConfirming("")} className="underline underline-offset-4">Cancel</button>
                </span>
              ) : (
                <button type="button" onClick={() => { setConfirming(opened.file_id); setDeleteNote(null); }} className="inline-flex items-center gap-1.5 text-[#a8382c] underline underline-offset-4">
                  <Trash2 className="size-4" aria-hidden /> Delete
                </button>
              )}
              <a href={opened.view_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline underline-offset-4">
                Open in Google Drive <ExternalLink className="size-4" aria-hidden />
              </a>
              <button type="button" onClick={() => { setOpen(""); setConfirming(""); }} aria-label="Close preview" className="grid size-9 place-items-center rounded-full hover:bg-teal/40"><X className="size-5" aria-hidden /></button>
            </div>
          </div>
          <iframe key={opened.file_id} src={opened.preview_url} title={`Preview of ${opened.title}`} className="h-[80vh] w-full" referrerPolicy="no-referrer" allow="fullscreen" />
          <p className="border-t border-line px-5 py-3 text-ink/70">Preview not loading? Use “Open in Google Drive” above.</p>
        </div>
      )}

      <ul className="mt-4 border-t border-line">
        {results.map((p) => (
          <li key={p.file_id} className="border-b border-line">
            <button type="button" onClick={() => setOpen(p.file_id)} className={`group flex w-full gap-4 py-5 text-left ${p.file_id === open ? "text-blue" : ""}`}>
              <FileText className="mt-1 size-6 shrink-0 text-blue" aria-hidden />
              <span className="min-w-0">
                <span className="display block text-[22px] leading-snug group-hover:underline md:text-[26px]">
                  {p.policy_no && <span className="mr-3 font-sans text-[0.75em] font-medium tracking-wide text-ink/70">{p.policy_no}</span>}
                  {p.title}
                </span>
                <span className="mt-1 block text-ink/70">{[p.category, p.effective_date && `Effective ${p.effective_date}`, "PDF"].filter(Boolean).join(" · ")}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
