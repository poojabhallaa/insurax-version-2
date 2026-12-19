import { AdminFrame } from "@/components/admin/frame";

/** Shown at once while the policy list loads, so the tab never looks stuck. */
export default function Loading() {
  return (
    <AdminFrame current="/admin/policies">
      <h1 className="display text-[42px] leading-tight">Policies</h1>
      <p role="status" className="mt-8 text-lg text-ink/70">Loading policies…</p>
      <div aria-hidden className="mt-6 space-y-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-white" />)}
      </div>
    </AdminFrame>
  );
}
