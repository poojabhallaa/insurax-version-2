import { isAdmin } from "@/lib/auth";
import { cloudflare, type FileInfo } from "@/lib/cloudflare";

/** Opens a stored file, for signed-in admins only. */
export async function GET(_: Request, { params }: RouteContext<"/admin/files/[...key]">) {
  if (!(await isAdmin())) return new Response("Please sign in at /admin.", { status: 401 });

  const { FILES } = await cloudflare();
  const { value, metadata } = await FILES.getWithMetadata<FileInfo>((await params).key.join("/"), "stream");
  if (!value) return new Response("File not found.", { status: 404 });

  return new Response(value, {
    headers: {
      "Content-Type": metadata?.type ?? "application/octet-stream",
      "Content-Disposition": `inline; filename*=UTF-8''${metadata?.name ?? "document"}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
