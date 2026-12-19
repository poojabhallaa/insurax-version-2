import { cloudflare, deleteFiles, isLimited, saveFile } from "@/lib/cloudflare";
import { site } from "@/lib/site";
import { checkFiles, parseMobile, QUOTE_MAX_MB, tooLarge } from "@/lib/uploads";

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (tooLarge(request, QUOTE_MAX_MB)) return fail(`Your files are too large. Please keep them under ${QUOTE_MAX_MB} MB in total.`, 413);

  const env = await cloudflare();
  if (await isLimited("quote", request.headers)) return fail(`Too many requests. Please wait a minute, or call ${site.phones[0]}.`, 429);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Invalid request.", 400);
  }
  if (form.get("website")) return Response.json({ ok: true });

  const mobile = parseMobile(String(form.get("mobile") ?? ""));
  if (!mobile) return fail("Please enter a valid 10-digit mobile number.", 400);

  const upload = (name: string) => {
    const value = form.get(name);
    return value instanceof File && value.size > 0 ? value : null;
  };
  const rc = upload("rc");
  const policy = upload("policy");
  const problem = checkFiles([rc, policy].filter((f) => f !== null), QUOTE_MAX_MB);
  if (problem) return fail(problem, 400);

  let id: number | undefined;
  const saved: string[] = [];
  try {
    const row = await env.DB.prepare("INSERT INTO quotes (mobile_number, has_claim, vehicle_rc_name, policy_name) VALUES (?, ?, ?, ?) RETURNING id, reference")
      .bind(mobile, form.get("claim") === "yes" ? "Yes" : "No", rc?.name ?? null, policy?.name ?? null)
      .first<{ id: number; reference: string }>();
    if (!row) throw new Error("Quote was not saved");
    id = row.id;

    // Files sit in a folder named after the quote, e.g. quotes/Q-00012/vehicle-rc.pdf
    const store = async (file: File | null, name: string) => {
      if (!file) return null;
      const location = await saveFile(env.FILES, file, `quotes/${row.reference}`, name);
      saved.push(location);
      return location;
    };
    const rcLocation = await store(rc, "vehicle-rc");
    const policyLocation = await store(policy, "current-policy");
    if (saved.length) {
      await env.DB.prepare("UPDATE quotes SET vehicle_rc_location = ?, policy_location = ? WHERE id = ?").bind(rcLocation, policyLocation, id).run();
    }
    return Response.json({ ok: true, reference: row.reference });
  } catch (error) {
    console.error("Quote form: could not save request.", error);
    // Leave nothing half-saved: the visitor is asked to try again or call.
    if (id) await env.DB.prepare("DELETE FROM quotes WHERE id = ?").bind(id).run().catch(console.error);
    if (saved.length) await deleteFiles(env.FILES, saved).catch(console.error);
    return fail(`We could not save your request. Please try again, or call ${site.phones[0]}.`, 502);
  }
}
