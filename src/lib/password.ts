/**
 * Password hashing shared by the site and scripts/set-admin.mjs (keep the two in step).
 * Stored as pbkdf2$<iterations>$<salt hex>$<hash hex>. 50,000 rounds of PBKDF2-SHA256
 * take about 4 ms, which keeps sign-in inside the Workers free plan's CPU limit.
 */
const ITERATIONS = 50_000;
export const MIN_PASSWORD = 8;

const hex = (bytes: ArrayBuffer | Uint8Array) => Buffer.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)).toString("hex");

async function derive(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations }, key, 256));
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITERATIONS}$${hex(salt)}$${hex(await derive(password, salt, ITERATIONS))}`;
}

/** Constant-time check. With no stored hash it still does the work, so timing does not reveal unknown emails. */
export async function checkPassword(password: string, stored: string | null | undefined) {
  const [scheme, rounds, salt, hash] = (stored ?? "").split("$");
  const valid = scheme === "pbkdf2" && !!salt && !!hash;
  const actual = await derive(password, valid ? Buffer.from(salt, "hex") : new Uint8Array(16), valid ? Number(rounds) : ITERATIONS);
  const expected = valid ? Buffer.from(hash, "hex") : new Uint8Array(32);
  let diff = actual.length ^ expected.length;
  for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ (expected[i] ?? 0);
  return valid && diff === 0;
}

export function passwordProblem(password: string) {
  if (password.length < MIN_PASSWORD) return `Please use at least ${MIN_PASSWORD} characters.`;
  if (password.length > 200) return "That password is too long.";
  return null;
}

export const cleanEmail = (value: unknown) => String(value ?? "").trim().toLowerCase();
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 200;
