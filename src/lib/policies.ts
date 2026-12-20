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

export type PolicyUpload = { policy_no: string; title: string; category: string; file: File };
export type UploadResult = { file_id?: string; file_name?: string; error?: string; detail?: string };

/**
 * Sends a PDF to the Apps Script, which saves it in Drive under the standard name
 * "<POLICY_NO> - <Title>.pdf" and adds it to the index. The name is checked before this is called.
 */
export async function uploadPolicy({ policy_no, title, category, file }: PolicyUpload): Promise<UploadResult> {
  const { POLICY_API_URL, POLICY_API_KEY } = process.env;
  if (!POLICY_API_URL || !POLICY_API_KEY) return { error: "not-configured" };
  try {
    const data = Buffer.from(await file.arrayBuffer()).toString("base64");
    // Apps Script answers a POST with a redirect; fetch follows it with a GET, which returns the result.
    const response = await fetch(POLICY_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: POLICY_API_KEY, policy_no, title, category, data }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });
    const text = await response.text();
    // The deployed script is older than this code and has no doPost: Google answers with an HTML page.
    if (text.includes("doPost")) return { error: "not-deployed" };
    const result = JSON.parse(text) as UploadResult;
    if (typeof result?.file_id === "string" && isFileId(result.file_id)) return { file_id: result.file_id, file_name: String(result.file_name ?? "") };
    console.error("Policies: upload refused.", result?.error, result?.detail ?? "");
    return { error: typeof result?.error === "string" ? result.error : "upload failed" };
  } catch (error) {
    console.error("Policies: could not reach the upload API, or its answer was not JSON.", error);
    return { error: "unavailable" };
  }
}

/** Moves a policy PDF to the Drive bin (kept 30 days) and removes it from the index. */
export async function deletePolicyFile(file_id: string): Promise<{ ok?: boolean; error?: string }> {
  const { POLICY_API_URL, POLICY_API_KEY } = process.env;
  if (!POLICY_API_URL || !POLICY_API_KEY) return { error: "not-configured" };
  try {
    const response = await fetch(POLICY_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: POLICY_API_KEY, action: "delete", file_id }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
    const result = JSON.parse(await response.text()) as { ok?: boolean; error?: string; detail?: string };
    if (result?.ok === true) return { ok: true };
    console.error("Policies: delete refused.", result?.error, result?.detail ?? "");
    return { error: typeof result?.error === "string" ? result.error : "delete failed" };
  } catch (error) {
    console.error("Policies: could not reach the delete API, or its answer was not JSON.", error);
    return { error: "unavailable" };
  }
}
