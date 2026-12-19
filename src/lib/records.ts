import "server-only";
import { cloudflare } from "./cloudflare";

export const PAGE_SIZE = 50;

export type Quote = {
  reference: string;
  submitted_at_ist: string;
  mobile_number: string;
  has_claim: "Yes" | "No";
  vehicle_rc_name: string | null;
  vehicle_rc_location: string | null;
  policy_name: string | null;
  policy_location: string | null;
};

type Page<T> = { rows: T[]; total: number };

export async function listQuotes(page: number): Promise<Page<Quote>> {
  const { DB } = await cloudflare();
  const [rows, count] = await DB.batch([
    DB.prepare("SELECT * FROM quotes ORDER BY id DESC LIMIT ? OFFSET ?").bind(PAGE_SIZE, (page - 1) * PAGE_SIZE),
    DB.prepare("SELECT count(*) AS total FROM quotes"),
  ]);
  return { rows: rows.results as Quote[], total: (count.results[0] as { total: number }).total };
}
