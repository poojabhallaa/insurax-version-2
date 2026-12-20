/** Policy types and matching, shared by the server and the admin page in the browser. */
export type Policy = {
  policy_no: string;
  title: string;
  category: string;
  effective_date: string;
  file_id: string;
  view_url: string;
  preview_url: string;
};

/** Drive file IDs are letters, digits, "-" and "_". Anything else is dropped. */
export const isFileId = (id: string) => /^[A-Za-z0-9_-]{10,100}$/.test(id);

/** Builds the Drive links here from the file ID rather than trusting URLs from elsewhere. */
export const driveLinks = (id: string) => ({
  view_url: `https://drive.google.com/file/d/${id}/view`,
  preview_url: `https://drive.google.com/file/d/${id}/preview`,
});

const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * The standard file name: "<POLICY_NO> - <Title>.pdf", e.g. "POL-0042 - Leave Policy.pdf".
 * Same rules as NAME_PATTERN in both Apps Scripts (keep them in step).
 */
export const POLICY_MAX_MB = 4; // Vercel accepts at most 4.5 MB per request.

/** "pol 0042", "pol0042" or "POL-0042" become "POL-0042". Null when it is not a policy number. */
export function normalizePolicyNo(input: string): string | null {
  const m = /^\s*([A-Za-z]{2,10})[\s_-]*(\d{3,10})\s*$/.exec(input);
  return m ? `${m[1].toUpperCase()}-${m[2]}` : null;
}

/** A title that is safe in a file name: no slashes or other awkward characters, single spaces. */
export const cleanTitle = (input: string) =>
  input.trim().replace(/\.pdf$/i, "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);

/** "HR" or "HR/Leave", with each folder name cleaned. Empty means the top Policies folder. */
export const cleanCategory = (input: string) =>
  input.split("/").map((part) => part.replace(/[\\:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60)).filter(Boolean).slice(0, 3).join("/");

export const policyFileName = (policyNo: string, title: string) => `${policyNo} - ${title}.pdf`;

/** Reads the policy number and title from a file name when it already follows the standard. */
export function guessFromFileName(name: string): { policy_no: string; title: string } {
  const base = name.replace(/\.pdf$/i, "");
  // Only a clear "ABC-123 - Title" (dash in the number) counts, so "scan_2026_final" is not read as a policy number.
  const m = /^([A-Za-z]{2,10}-\d{3,10})\s*[-–]\s*(.+)$/.exec(base);
  if (m && normalizePolicyNo(m[1])) return { policy_no: normalizePolicyNo(m[1])!, title: cleanTitle(m[2]) };
  // Otherwise nothing is filled in, so a name like "scan_2026_final" is never kept by accident.
  return { policy_no: "", title: "" };
}

/**
 * Same matching as the Apps Script (keep the two in step): policy number or title contains q,
 * ignoring case, and ignoring spaces and dashes in the policy number.
 */
export function matchesPolicy(p: Policy, q: string, category: string) {
  if (category && p.category.toLowerCase() !== category.toLowerCase()) return false;
  if (!q) return true;
  const ql = q.toLowerCase();
  const qc = compact(q);
  return p.policy_no.toLowerCase().includes(ql) || p.title.toLowerCase().includes(ql) || (qc.length > 0 && compact(p.policy_no).includes(qc));
}
