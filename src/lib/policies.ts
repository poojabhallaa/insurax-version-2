import "server-only";
import { unstable_cache } from "next/cache";
import { driveLinks, isFileId, type Policy } from "./policy-match";

/**
 * Policy documents live in Google Drive. They are searched through the "Policy Search API"
 * Apps Script web app (apps-script/policy-search-api). Its address and key are secrets:
 * POLICY_API_URL and POLICY_API_KEY, in .env.local on this computer and in Vercel's
 * Environment Variables on the live site. They are only read here, on the server.
 *
 * Each Apps Script call takes about 2 seconds, so the full list is kept in Next's data cache
 * (shared by every server on Vercel). After 5 minutes the saved list is still shown at once
 * while a fresh one is fetched in the background. "Refresh list" fetches it straight away.
 */
export type PolicySearch = { results: Policy[]; error?: string };
export const POLICY_TAG = "policies";

/** Asks the Apps Script. An empty q returns every indexed policy; otherwise it also searches inside the PDFs. */
async function callApi(q: string, category = ""): Promise<PolicySearch> {
  const { POLICY_API_URL, POLICY_API_KEY } = process.env;
  if (!POLICY_API_URL || !POLICY_API_KEY) return { results: [], error: "not-configured" };

  const url = new URL(POLICY_API_URL);
  url.search = new URLSearchParams({ q, category, key: POLICY_API_KEY }).toString();
  try {
    // Apps Script answers with a redirect to googleusercontent.com, which fetch follows.
    const response = await fetch(url, { redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(20_000) });
    const data: unknown = await response.json();
    if (!Array.isArray(data)) {
      console.error("Policies: search API refused the request.", (data as { error?: string })?.error);
      return { results: [], error: "unavailable" };
    }
    const results = (data as Partial<Policy>[])
      .filter((p): p is Policy => typeof p.file_id === "string" && isFileId(p.file_id))
      .map((p) => ({
        policy_no: String(p.policy_no ?? ""),
        title: String(p.title ?? ""),
        category: String(p.category ?? ""),
        effective_date: String(p.effective_date ?? ""),
        file_id: p.file_id,
        ...driveLinks(p.file_id),
      }));
    return { results };
  } catch (error) {
    console.error("Policies: could not reach the search API.", error);
    return { results: [], error: "unavailable" };
  }
}

// Throws on failure so that a failed call is never saved: the next visit simply tries again.
const cachedList = unstable_cache(
  async () => {
    const list = await callApi("");
    if (list.error) throw new Error(list.error);
    return list.results;
  },
  ["policy-list"],
  { revalidate: 300, tags: [POLICY_TAG] },
);

/** Every indexed policy, usually straight from the cache. */
export async function listPolicies(): Promise<PolicySearch> {
  try {
    return { results: await cachedList() };
  } catch (error) {
    return { results: [], error: error instanceof Error && error.message === "not-configured" ? "not-configured" : "unavailable" };
  }
}

/** Searches the text inside the PDFs (Drive full-text search). Slow, so only used when the list has no match. */
export const searchInsidePolicies = (q: string, category: string) => callApi(q, category);
