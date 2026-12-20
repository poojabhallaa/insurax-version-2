"use server";

import { updateTag } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { deletePolicyFile, POLICY_TAG, searchInsidePolicies, uploadPolicy } from "@/lib/policies";
import { isFileId, POLICY_MAX_MB } from "@/lib/policy-match";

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

export type UploadState = { error?: string; done?: string; file_id?: string } | null;

const UPLOAD_ERRORS: Record<string, string> = {
  "not-configured": "Policy uploads are not set up yet.",
  // An older Drive script answers the new upload this way: its code has not been updated yet.
  "bad name": "Uploading needs the latest code in Google Drive. See “Switching on uploads” in apps-script/README.md.",
  "bad file": "That file does not look like a PDF.",
  busy: "Another upload is in progress. Please try again in a minute.",
  "not-authorized": "Google Drive has not given the upload permission yet. See “Switching on uploads” in apps-script/README.md (run authorizeUploads).",
  "no index": "The Policy Index sheet has no “Index” tab. Open it and click Policies → Sync now.",
  unavailable: "Google Drive could not be reached. Please try again in a minute.",
  "not-deployed": "Uploading is not switched on in Google Drive yet. See “Switching on uploads” in apps-script/README.md.",
};

/** Saves a PDF to the Google Drive Policies folder as "<next policy number> - <its file name>.pdf". */
export async function uploadPolicyDocument(_: UploadState, form: FormData): Promise<UploadState> {
  if (!(await isAdmin())) return { error: "You have been signed out. Please sign in again." };

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Please choose a PDF to upload." };
  if (file.type !== "application/pdf" || !/\.pdf$/i.test(file.name)) return { error: "Please upload a PDF file. Only PDFs can be searched and previewed." };
  if (file.size > POLICY_MAX_MB * 1024 * 1024) return { error: `This PDF is too large. Please keep it under ${POLICY_MAX_MB} MB.` };
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (String.fromCharCode(...head) !== "%PDF-") return { error: "That file does not look like a PDF." };

  // Only the file is needed: Drive names it "<next policy number> - <file name>.pdf".
  const result = await uploadPolicy(file);
  if (result.error) return { error: UPLOAD_ERRORS[result.error] ?? "The upload did not work. Please try again in a minute." };

  updateTag(POLICY_TAG);
  return { done: `Uploaded as “${result.file_name}”. Search for it by its name.`, file_id: result.file_id };
}

const DELETE_ERRORS: Record<string, string> = {
  "not found": "This policy is no longer in the list. Click “Refresh list”.",
  "not-authorized": "Google Drive has not given the delete permission yet. See “Switching on uploads” in apps-script/README.md (run authorizeUploads).",
  busy: "Another change is in progress. Please try again in a minute.",
  unavailable: "Google Drive could not be reached. Please try again in a minute.",
};

/** Moves a policy PDF to the Google Drive bin (restorable for 30 days) and takes it off the list. */
export async function deletePolicy(fileId: string): Promise<{ error?: string; done?: boolean }> {
  if (!(await isAdmin())) return { error: "You have been signed out. Please sign in again." };
  const id = String(fileId);
  if (!isFileId(id)) return { error: "That policy could not be found." };
  const result = await deletePolicyFile(id);
  if (result.error) {
    // Drive has no doPost delete yet (older script): its answer is an upload error.
    if (result.error === "bad name") return { error: "Deleting is not switched on in Google Drive yet. See “Switching on uploads” in apps-script/README.md." };
    return { error: DELETE_ERRORS[result.error] ?? "The policy could not be deleted. Please try again in a minute." };
  }
  updateTag(POLICY_TAG);
  return { done: true };
}
