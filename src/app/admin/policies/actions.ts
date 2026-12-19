"use server";

import { updateTag } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { POLICY_TAG, searchInsidePolicies } from "@/lib/policies";

/** Searches inside the PDFs, for when no policy number or title matches. */
export async function searchInside(q: string, category: string) {
  if (!(await isAdmin())) return { results: [], error: "signed-out" };
  return searchInsidePolicies(String(q).trim().slice(0, 100), String(category).trim().slice(0, 100));
}

/** Drops the saved list, so the page shows a policy just added in Drive. */
export async function refreshPolicies() {
  if (!(await isAdmin())) return;
  updateTag(POLICY_TAG);
}
