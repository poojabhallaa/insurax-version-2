// Creates an admin, or sets a new password for one. Use it to make the master account
// and to get back in if the master password is forgotten.
//
//   npm run admin -- --local  --email someone@example.com [--master]
//   npm run admin -- --remote --email someone@example.com [--master]
//
// The password is asked for without showing it (or read from ADMIN_NEW_PASSWORD).
// Hashing matches src/lib/password.ts: keep the two in step.
import { execFileSync } from "node:child_process";
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { createInterface } from "node:readline";

const args = process.argv.slice(2);
const where = args.includes("--remote") ? "--remote" : args.includes("--local") ? "--local" : null;
const email = (args[args.indexOf("--email") + 1] ?? "").trim().toLowerCase();
const master = args.includes("--master");
if (!where || !/^[^\s@'"]+@[^\s@'"]+\.[^\s@'"]+$/.test(email)) {
  console.error("Usage: npm run admin -- --local|--remote --email someone@example.com [--master]");
  process.exit(1);
}

async function ask(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  rl._writeToOutput = (text) => rl.output.write(text.startsWith(question) ? text : "");
  const answer = await new Promise((done) => rl.question(question, done));
  rl.close();
  process.stdout.write("\n");
  return answer;
}

const password = process.env.ADMIN_NEW_PASSWORD ?? (await ask(`Password for ${email}: `));
if (password.length < 8) {
  console.error("Please use at least 8 characters.");
  process.exit(1);
}

const iterations = 50_000;
const salt = randomBytes(16);
const hash = `pbkdf2$${iterations}$${salt.toString("hex")}$${pbkdf2Sync(password, salt, iterations, 32, "sha256").toString("hex")}`;

const sql = [
  master ? "UPDATE admins SET is_master = 0;" : "",
  `INSERT INTO admins (email, password_hash, is_master, added_by) VALUES ('${email}', '${hash}', ${master ? 1 : 0}, 'setup')
   ON CONFLICT (email) DO UPDATE SET password_hash = excluded.password_hash,
     session_version = session_version + 1, is_master = MAX(is_master, excluded.is_master);`,
].join("\n");

execFileSync("npx", ["wrangler", "d1", "execute", "insurax-db", where, "--command", sql], { stdio: ["ignore", "ignore", "inherit"] });
console.log(`${email} can now sign in at /admin${master ? " as the master account" : ""}.`);
