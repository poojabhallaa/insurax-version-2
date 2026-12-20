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

export const POLICY_MAX_MB = 4; // Vercel accepts at most 4.5 MB per request.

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
