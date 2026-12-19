# Insurax website

Next.js, TypeScript and Tailwind CSS.

```bash
npm install
cp .env.example .env.local       # first time only, then set SESSION_SECRET (openssl rand -hex 32)
npm run db:local                 # first time only, creates the local database
npm run admin -- --local --email you@example.com --master   # first time only
npm run dev                      # http://localhost:3000
```

- **Text, phone numbers, address, FAQs, IRDAI number:** `src/lib/site.ts`
- **Images:** see `IMAGES.md`
- **Homepage layout:** `src/app/page.tsx`

## Where the data goes

The website runs on Vercel. Its data is stored in Cloudflare on the free plan: records in a
D1 database, files in Workers KV (private). The site reaches them through Cloudflare's web
API with an API token. Both stop at their free limits instead of charging.
On your computer, a local copy is used, so testing never touches live data.

| Table | One row per | Columns |
| --- | --- | --- |
| `quotes` | Get a Quote request | `reference` (Q-00012), `submitted_at_ist`, `mobile_number`, `has_claim` (Yes/No), then the original name and stored location of the vehicle RC and current policy |
| `admins` | Person who can sign in | `email`, `is_master`, `password_hash` (never the password itself), `added_by`, `added_at_ist`, `last_sign_in_ist` |
| `rate_limits` | Visitor and minute | Counts sign-in and quote attempts (5 a minute allowed); old rows are cleared automatically |

Public **policy documents** are not stored in Cloudflare: they live in Google Drive and are
searched through a Google Apps Script. See `apps-script/README.md` (includes how to add a policy).

Customer files are stored by quote: `quotes/Q-00012/vehicle-rc.pdf`, `quotes/Q-00012/current-policy.pdf`.

## Admin

Sign in at `/admin` with an email and password. Tabs: **Quotes**, **Policies**
(search the Google Drive policies), **My password**, and for the master account **Admins**, where it can
add people, set their passwords and remove them. Sessions last 12 hours; changing a
password or removing someone signs them out everywhere.

Master account forgotten its password? Set a new one from this folder:

```bash
npm run admin -- --remote --email poojabhalla122@gmail.com --master
```

## Live site (Vercel)

The website is hosted on Vercel (your own domain can be added there). It is **not** deployed
on Cloudflare; Cloudflare only keeps the data.

1. Import this project in Vercel (Framework: Next.js; no other build settings needed).
2. In Vercel > Project > Settings > Environment Variables, add every name in `.env.example`:
   - `SESSION_SECRET`: a new value from `openssl rand -hex 32`. Changing it signs everyone out.
   - `POLICY_API_URL`, `POLICY_API_KEY`: the same values as in `.env.local`.
   - `CLOUDFLARE_ACCOUNT_ID`: Cloudflare dashboard > Workers & Pages > Account ID (right side).
   - `CLOUDFLARE_API_TOKEN`: Cloudflare dashboard > My Profile > API Tokens > Create token >
     Custom token, permissions **Account · D1 · Edit** and **Account · Workers KV Storage · Edit**.
   - `D1_DATABASE_ID`, `KV_NAMESPACE_ID`: already filled in `.env.example`.
3. Deploy. To use your own domain: Vercel > Project > Settings > Domains.

Data stores (Cloudflare account of poojabhalla122@gmail.com): D1 database `insurax-db` and
KV namespace `insurax-files` (IDs in `wrangler.jsonc`). When there is a new file in
`migrations/`, update the live database before deploying:

```bash
npm run db:live
```

Free-plan limits worth knowing: D1 5 million reads and 100,000 writes a day, KV 1,000 file
uploads a day and 1 GB of files in total.
