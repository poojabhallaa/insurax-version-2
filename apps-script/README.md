# Policy documents (Google Drive)

Policy PDFs live in Google Drive, in the Google account that owns the policies (the **policy owner account**).
The website searches them and shows them, but does not store them anywhere else.

- **Folder:** `Policies` in My Drive, with optional subfolders such as `HR`, `Finance`, `IT`.
  The subfolder name becomes the policy's category.
  Open it from Google Drive in the policy owner account. Its ID is `FOLDER_ID` in both `Code.gs` files.
- **Index:** the Google Sheet `Policy Index`, tab `Index`. Problems are listed on the tab `Errors`.
  Open it from Google Drive in the policy owner account.
- **Sharing:** every policy PDF is viewable by anyone with its link, so the website can show it.
  Don't put anything in the folder that shouldn't be public.

---

## One-time setup

> If the scripts are already installed and the website has `POLICY_API_URL` and `POLICY_API_KEY`,
> skip to **Adding a new policy**. Keep these steps for rebuilding the setup in another account.

The folder and the sheet already exist. Do the parts below **in order**. The terminal commands
are run from the project folder (`Insurax version 2`).

### Before you start: use a window with only the policy owner account

Google's script editor fails with *"Sorry, unable to open the file at present"* when several
Google accounts are signed in and the policy owner account isn't the first. To avoid it:

1. In Chrome, press **⌘ + Shift + N** to open an **Incognito window**.
2. Go to https://accounts.google.com and sign in with the **policy owner account**.
3. Do all of Parts 1 to 3 in this window.

### Part 1: the sync script inside the sheet (about 5 minutes)

1. **Copy the sync code.** It's the file `apps-script/policy-index-sync/Code.gs` in this project.
   In VS Code, open that file, click inside it, then press **⌘ + A** and **⌘ + C**.
   (Or, in a terminal opened in the project folder, run `pbcopy < "apps-script/policy-index-sync/Code.gs"`.)
2. **Open the `Policy Index` sheet** in Google Drive.
3. In the menu bar, click **Extensions → Apps Script**. The script editor opens in a new tab.
4. At the top left, click **Untitled project**, type `Policy Index Sync` and click **Rename**.
5. In the editor (file `Code.gs`), select everything (**⌘ + A**), press **Delete**, then paste (**⌘ + V**).
6. Press **⌘ + S** to save.
7. **Run the first sync:**
   1. In the toolbar, open the function dropdown (just right of **Debug**) and choose **syncIndex**.
   2. Click **Run**.
   3. Google asks for permission. Click **Review permissions** and choose the policy owner account.
   4. You'll see "Google hasn't verified this app". That's expected, since it's your own script.
      Click **Advanced**, then **Go to Policy Index Sync (unsafe)**.
   5. Click **Select all** (or tick each box), then **Continue** / **Allow**.
   6. The Execution log at the bottom should end with **Execution completed**.
8. **Turn on the daily sync:** choose **installDailyTrigger** in the dropdown and click **Run**.
9. Click the **clock icon (Triggers)** in the left bar.
   **Check:** there's one trigger, `syncIndex`, Time-based, Day timer, 2am to 3am.
10. Go back to the sheet tab and **reload the page**. After a few seconds a **Policies** menu appears
    next to Help, with **Sync now** and **Turn on daily sync**.
    **Check:** the `Index` tab now has the bold headers `policy_no | title | category | tags | effective_date | version | file_id | file_name | last_updated`,
    and there's a new `Errors` tab.

### Part 2: add policies and sync (about 3 minutes)

1. Open the **Policies** folder in Google Drive.
2. Optional: make category subfolders inside it (**New → New folder**), for example `HR`, `Finance`, `IT`.
3. **Upload the sample policy:**
   1. Open the `HR` folder, or stay in `Policies`.
   2. Click **New → File upload**.
   3. Pick `apps-script/sample/POL-0042 - Leave Policy.pdf` from this project.
4. Back in the sheet, click **Policies → Sync now**. A message at the bottom right says
   "1 policies indexed, 0 file(s) on the Errors tab".

**Check:**
- The `Index` tab has a row with `POL-0042 | Leave Policy | HR | … | <file_id> | POL-0042 - Leave Policy.pdf`.
- In Drive, right-click the PDF and choose **Share**. General access says **Anyone with the link: Viewer**
  (the sync sets this).

### Part 3: the search API (about 10 minutes)

1. Go to https://script.google.com and click **New project** (top left).
2. Click **Untitled project**, type `Policy Search API` and click **Rename**.
3. **Paste the code:**
   1. Copy the search API code. It's the file `apps-script/policy-search-api/Code.gs` in this project.
      In VS Code, open it, click inside, then press **⌘ + A** and **⌘ + C**.
      (Or run `pbcopy < "apps-script/policy-search-api/Code.gs"` in a terminal opened in the project folder.)
   2. In the editor, press **⌘ + A**, **Delete**, **⌘ + V**, then **⌘ + S**.
4. **Add the secret key** (it's already generated in `.env.local` and is never shown on screen):
   1. In the terminal, run
      `grep '^POLICY_API_KEY=' .env.local | cut -d= -f2- | tr -d '\n' | pbcopy`
      This copies the key to your clipboard.
   2. In the editor's left bar, click the **gear icon (Project Settings)** and scroll to the bottom.
   3. Click **Add script property**.
   4. Property: `API_KEY`. Value: paste (**⌘ + V**).
   5. Click **Save script properties**.
5. **Give it permission:**
   1. Click the **< > icon (Editor)** in the left bar.
   2. In the function dropdown choose **doGet**, then click **Run**.
   3. Approve it the same way as in Part 1, step 7: Review permissions → your account → Advanced →
      Go to Policy Search API (unsafe) → Allow.
   4. The run finishes with no errors. It returns nothing useful from the editor, and that's fine.
6. **Publish it as a web app:**
   1. Click the blue **Deploy** button (top right), then **New deployment**.
   2. Next to "Select type", click the **gear icon** and choose **Web app**.
   3. Description: `v1`.
   4. Execute as: **Me** (the policy owner account).
   5. Who has access: **Anyone**.
   6. Click **Deploy**. If asked, click **Authorize access** and approve again.
   7. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfy…/exec`.
7. **Save the URL for the website:**
   1. Open `.env.local` in the project.
   2. Paste the URL after `POLICY_API_URL=`. The line is `POLICY_API_URL=https://script.google.com/macros/s/…/exec`.
   3. Save the file.
8. **Check** (in the terminal, from the project folder):
   ```bash
   source <(grep '^POLICY_API_' .env.local)
   curl -sL "$POLICY_API_URL?q=POL-0042&key=$POLICY_API_KEY"; echo
   curl -sL "$POLICY_API_URL?q=leave&key=$POLICY_API_KEY"; echo
   curl -sL "$POLICY_API_URL?q=leave&key=wrong"; echo
   ```
   The first two print a list with `"policy_no":"POL-0042","title":"Leave Policy"` and its
   `view_url` / `preview_url`. The last prints `{"error":"unauthorized"}`.

You can close the Incognito window now.

### Part 4: try it on your computer

1. Stop the dev server if one is running: press **Ctrl + C** in its terminal.
2. Run `npm run dev` and open http://localhost:3000/admin/policies (sign in first).

**Check:**
- Type `POL-0042`: "Leave Policy" is listed as you type.
- Do the same with `leave`.
- Click the result: the PDF opens in a preview on the page, with an **Open in Google Drive** link.

### Part 5: put it on the live site

1. In Vercel > Project > Settings > Environment Variables, add `POLICY_API_URL` (the same
   `…/exec` URL) and `POLICY_API_KEY` (the same value as in `.env.local`).
2. Redeploy the website in Vercel (Deployments > ⋯ > Redeploy).
3. **Check:** open your site's `/admin/policies` (sign in first), type `POL-0042` and then
   `leave`, and open the PDF.

**Setup is finished.** Delete the sample PDF from Drive whenever you like, then click **Policies → Sync now**.

### If something goes wrong

| What you see | What to do |
| --- | --- |
| "Sorry, unable to open the file at present" | Use an Incognito window with only the policy owner account (see *Before you start*). |
| No **Policies** menu in the sheet | Reload the sheet. Still missing? Check Part 1 was saved in the sheet's own script (Extensions → Apps Script). |
| A PDF is missing from the website | Look at the sheet's `Errors` tab. Usually the name is wrong: rename the file, then **Sync now**. |
| curl prints `{"error":"unauthorized"}` with the real key | Make sure `API_KEY` in the API's Script Properties matches `POLICY_API_KEY` in `.env.local`. Redo Part 3, step 4. |
| curl prints an HTML page | The deployment's access isn't **Anyone**. Deploy → Manage deployments → pencil → Who has access: Anyone → Deploy. |
| Website says "Policy search is not set up yet" | `POLICY_API_URL` or `POLICY_API_KEY` is empty (`.env.local` locally, Part 5 for live). Restart `npm run dev` after editing `.env.local`. |
| Preview stays blank | Click **Open in Google Drive**. If that asks for access, the file isn't shared by link: run **Sync now**. |

---

## Adding a new policy (everyday use)

**Easiest: upload it on the website.** On `/admin/policies`, click **Upload a policy**, choose the PDF
(up to 4 MB) and click **Upload to Google Drive**. Nothing else to fill in. It is saved in Drive as
`<next policy number> - <file name>.pdf`, for example `Leave Policy.pdf` becomes `POL-0043 - Leave Policy.pdf`
(a file already named like `POL-0050 - Travel.pdf` keeps its number if it is free). It is shared by link and
listed on the website straight away, where it can be searched by its name.
(Uploading needs the one-time step in **Switching on uploads** below.)

**To delete a policy on the website:** open it on `/admin/policies`, click **Delete**, then **Yes, delete**.
The PDF goes to the Google Drive bin (restorable there for 30 days) and leaves the list at once.

**Or by hand in Google Drive:**

1. **Rename the PDF** to `<POLICY_NO> - <Title>.pdf`, for example `POL-0042 - Leave Policy.pdf`.
   - The policy number is letters, a dash, then at least 3 digits with leading zeros (`POL-0042`, not `POL-42`).
   - There's a space, a dash and a space between the number and the title.
2. **Upload it** to the `Policies` folder in Google Drive, or to the right subfolder (`HR`, `Finance`, ...).
3. **Open the `Policy Index` sheet** and click **Policies → Sync now** in the menu bar.
   Or wait: the sheet syncs itself once a day, between 2 and 3 am.

After the sync, the policy appears on the website's Policies page.
If it doesn't, look at the **Errors** tab. It says which file has a problem and why.
Rename the file in Drive, then click **Sync now** again.

You can type **tags**, **effective_date** (for example `2026-04-01`) and **version** into the
Index tab yourself. Syncing keeps them. Don't edit the other columns: they come from Drive and are
overwritten on every sync.

To **replace** a policy with a new version, upload the new PDF and move the old one to the bin
(or use *Manage versions* in Drive, which keeps the same link). To **remove** a policy, move it to the bin
and click **Sync now**.

### Switching on uploads (one time, about 3 minutes)

Uploads from the website use the `doPost` part of the search API script, so the new code must be published:

1. In an Incognito window signed in to the **policy owner account** (see *Before you start*), open
   https://script.google.com and open **Policy Search API**.
2. Copy `apps-script/policy-search-api/Code.gs` from this project (`pbcopy < "apps-script/policy-search-api/Code.gs"`),
   then in the editor press **⌘ + A**, **Delete**, **⌘ + V**, **⌘ + S**.
3. **Give the upload permission:** in the function dropdown choose **authorizeUploads** and click **Run**.
   Approve it as in Part 1, step 7 (Review permissions → your account → Advanced → Go to Policy Search API (unsafe) → Allow).
   The log ends with "Uploads are authorized". This is needed because redeploying does not ask for new permissions.
4. Click **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**. The URL stays the same.
5. **Check:** on `/admin/policies`, upload a test PDF. It appears in the list and in the Drive folder with the standard name.

If the website says "Uploading is not switched on in Google Drive yet", step 4 hasn't been done.
If it says Google Drive "has not given the upload permission yet", do step 3.

---

## For developers

| Part | Code | Where it runs |
| --- | --- | --- |
| Sync (`syncIndex`, menu, daily trigger) | `policy-index-sync/Code.gs` | Inside the Policy Index sheet: Extensions → Apps Script ("Policy Index Sync") |
| Search API (`doGet`) | `policy-search-api/Code.gs` | Standalone Apps Script project "Policy Search API", deployed as a web app |
| Website page | `src/app/admin/policies/page.tsx`, `src/lib/policies.ts` | Vercel (calls the API from the server, keeps the list for 5 minutes) |

The copies here are the source of truth: after changing one, paste it into the Apps Script editor.
For the search API, also publish it again with **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**.
That keeps the same URL.

**Search API:**
`GET https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec?q=<text>&category=<optional>&key=<secret>`
returns `[{policy_no, title, category, effective_date, file_id, view_url, preview_url}]`,
or `{"error":"unauthorized"}` for a wrong key. An empty `q` lists every policy.
- Matching: `q` is checked against policy_no and title, ignoring case, and also matches part of a word.
- Fallback: if nothing matches, it runs a Drive full-text search over the Policies folder and all its subfolders.

**Upload API:** `POST <same URL>` with JSON `{key, file_name, data}` (`data` is the PDF in base64)
returns `{file_id, file_name}` or `{"error": "..."}` (`unauthorized`, `bad file`, `busy`, `not-authorized`, `upload failed`).
The website (`uploadPolicyDocument` in `src/app/admin/policies/actions.ts`) checks the admin and the file first.
The script names the file `<POLICY_NO> - <Title>.pdf` (title from the file name, number from `nextPolicyNo_`), saves it in the
Policies folder, shares it by link and appends the row to the Index tab, so the daily sync keeps it.

**Delete API:** `POST <same URL>` with JSON `{key, action: "delete", file_id}` returns `{ok: true}` or `{"error": "..."}`
(`not found`, `bad id`, `busy`, `delete failed`). Only files listed in the Index can be deleted; the PDF is moved to the bin
and its Index row removed.

**Secrets:**
- `API_KEY` is in the API project's **Project Settings → Script Properties**.
- On the website, the key is `POLICY_API_KEY`: in `.env.local` locally, and in Vercel's Environment Variables live.
- The web app URL is `POLICY_API_URL`, set the same two ways.

**Changing the key:**
1. Run `openssl rand -hex 32 | pbcopy` to copy a new key.
2. Paste it as `API_KEY` in Script Properties, as `POLICY_API_KEY` in Vercel's Environment
   Variables (then redeploy), and in `.env.local`.

**Quotas (free Gmail account, no card):** these are hard limits, so nothing is ever charged.
- Scripts run for at most 6 minutes each, which syncs several thousand files.
- Triggers run for at most 90 minutes a day in total, and one sync a day uses seconds.
- Up to 30 searches can run at the same time.

Nothing pauses or expires when the site is idle.
The one thing to watch: if the owner's password changes or the script's access is removed, run **Sync now** once and approve access again.
