import "server-only";
import { FILE_TYPES } from "./uploads";

/**
 * Data storage. The website runs on Vercel; its data stays in Cloudflare:
 * - DB: the D1 database "insurax-db" (quotes, admins, sign-in attempt counts)
 * - FILES: the Workers KV namespace "insurax-files" (files uploaded with quotes)
 *
 * On the live site these are reached through Cloudflare's web API, using CLOUDFLARE_ACCOUNT_ID,
 * CLOUDFLARE_API_TOKEN, D1_DATABASE_ID and KV_NAMESPACE_ID (Vercel > Settings > Environment Variables).
 * During `npm run dev` a local copy is used instead (as created by `npm run db:local`),
 * so testing never touches live data.
 */

type Value = string | number | null;
type Meta = { changes: number };

export interface Statement {
  bind(...values: Value[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: Meta }>;
}
export interface Db {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<{ results: unknown[] }[]>;
}
export interface FileStore {
  put(key: string, value: ArrayBuffer | string, options?: { metadata?: FileInfo; expirationTtl?: number }): Promise<unknown>;
  delete(key: string): Promise<unknown>;
  getWithMetadata<M>(key: string, type: "stream"): Promise<{ value: ReadableStream | null; metadata: M | null }>;
}

/** What is kept alongside each stored file. KV allows 1 KB of this per file. */
export type FileInfo = { type: string; name: string };

type Env = { DB: Db; FILES: FileStore; SESSION_SECRET?: string; POLICY_API_URL?: string; POLICY_API_KEY?: string };

// ---- Live: Cloudflare's web API --------------------------------------------------------

function apiSettings() {
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token, D1_DATABASE_ID: db, KV_NAMESPACE_ID: kv } = process.env;
  if (!account || !token || !db || !kv) throw new Error("Set CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, D1_DATABASE_ID and KV_NAMESPACE_ID.");
  return { base: `https://api.cloudflare.com/client/v4/accounts/${account}`, token, db, kv };
}

async function api(path: string, init: RequestInit = {}) {
  const { base, token } = apiSettings();
  return fetch(base + path, { ...init, cache: "no-store", headers: { Authorization: `Bearer ${token}`, ...init.headers } });
}

async function query(sql: string, params: Value[]) {
  const { db } = apiSettings();
  const response = await api(`/d1/database/${db}/query`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sql, params }) });
  const data = (await response.json()) as { success: boolean; errors?: { message: string }[]; result?: { results: unknown[]; meta: Meta }[] };
  if (!data.success || !data.result?.[0]) throw new Error(`D1: ${data.errors?.map((e) => e.message).join("; ") || response.status}`);
  return data.result[0];
}

class ApiStatement implements Statement {
  constructor(readonly sql: string, readonly values: Value[] = []) {}
  bind(...values: Value[]) {
    return new ApiStatement(this.sql, values);
  }
  async first<T>() {
    return ((await query(this.sql, this.values)).results[0] as T) ?? null;
  }
  async all<T>() {
    return { results: (await query(this.sql, this.values)).results as T[] };
  }
  async run() {
    return { meta: (await query(this.sql, this.values)).meta };
  }
}

const apiDb: Db = {
  prepare: (sql) => new ApiStatement(sql),
  batch: (statements) => Promise.all(statements.map((s) => (s as ApiStatement).all())),
};

const kvPath = (key: string) => `/storage/kv/namespaces/${apiSettings().kv}/values/${encodeURIComponent(key)}`;

const apiFiles: FileStore = {
  async put(key, value, options = {}) {
    const form = new FormData();
    form.set("value", new Blob([value]));
    form.set("metadata", JSON.stringify(options.metadata ?? {}));
    const ttl = options.expirationTtl ? `?expiration_ttl=${options.expirationTtl}` : "";
    const response = await api(kvPath(key) + ttl, { method: "PUT", body: form });
    if (!response.ok) throw new Error(`KV: could not save ${key} (${response.status})`);
  },
  async delete(key) {
    await api(kvPath(key), { method: "DELETE" });
  },
  async getWithMetadata<M>(key: string) {
    const [value, meta] = await Promise.all([api(kvPath(key)), api(kvPath(key).replace("/values/", "/metadata/"))]);
    if (!value.ok) return { value: null, metadata: null };
    const metadata = meta.ok ? (((await meta.json()) as { result?: M }).result ?? null) : null;
    return { value: value.body, metadata };
  },
};

// ---- On this computer: the local copy (wrangler) ---------------------------------------

let local: Promise<{ DB: Db; FILES: FileStore }> | undefined;

function localCopy() {
  // Loaded only in development, so the live site never includes wrangler.
  local ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "wrangler").then(async ({ getPlatformProxy }) => {
    const { env } = await getPlatformProxy<{ DB: Db; FILES: FileStore }>();
    return { DB: env.DB, FILES: env.FILES };
  });
  return local;
}

/** The database (DB), file storage (FILES) and secrets. */
export async function cloudflare(): Promise<Env> {
  const { SESSION_SECRET, POLICY_API_URL, POLICY_API_KEY } = process.env;
  const stores = process.env.NODE_ENV === "development" ? await localCopy() : { DB: apiDb, FILES: apiFiles };
  return { ...stores, SESSION_SECRET, POLICY_API_URL, POLICY_API_KEY };
}

// ---- Helpers ---------------------------------------------------------------------------

const LIMIT_PER_MINUTE = 5;

/** The visitor's address: Vercel sets x-real-ip and x-forwarded-for. */
const visitor = (headers: Headers) => headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

/** True when this visitor has made more than 5 attempts of this kind in the current minute. */
export async function isLimited(kind: "login" | "quote", headers: Headers) {
  const { DB } = await cloudflare();
  const minute = Math.floor(Date.now() / 60_000);
  const row = await DB.prepare("INSERT INTO rate_limits (key, count, expires) VALUES (?, 1, ?) ON CONFLICT (key) DO UPDATE SET count = count + 1 RETURNING count")
    .bind(`${kind}:${visitor(headers)}:${minute}`, (minute + 2) * 60)
    .first<{ count: number }>();
  // Now and then, clear out counts from earlier minutes.
  if (Math.random() < 0.05) await DB.prepare("DELETE FROM rate_limits WHERE expires < ?").bind(Math.floor(Date.now() / 1000)).run().catch(console.error);
  return (row?.count ?? 0) > LIMIT_PER_MINUTE;
}

/** Saves a file as <folder>/<name>.<ext> in Workers KV and returns that location. */
export async function saveFile(store: FileStore, file: File, folder: string, name: string) {
  const location = `${folder}/${name}.${FILE_TYPES[file.type]}`;
  const info: FileInfo = { type: file.type, name: encodeURIComponent(file.name).slice(0, 800) };
  await store.put(location, await file.arrayBuffer(), { metadata: info });
  return location;
}

export const deleteFiles = (store: FileStore, locations: string[]) => Promise.all(locations.map((l) => store.delete(l)));
