import { SiteShell } from "@/components/site-shell";
import { PageIntro, Pill } from "@/components/ui";

export default function NotFound() {
  return (
    <SiteShell>
      <PageIntro title="Page not found"><p>The page you were looking for does not exist or has moved.</p></PageIntro>
      <div className="shell"><Pill href="/">Return Home</Pill></div>
    </SiteShell>
  );
}
