import { ApplicationsDirectory } from "@/components/applications-directory";
import { getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

export default function ApplicationsPage() {
  const catalogue = getSharedCatalogue();

  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-4 border-b border-[var(--line)] pb-8">
        <div className="eyebrow">04 / Applications Directory</div>
        <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] font-bold leading-[0.96] tracking-[-0.045em] text-[var(--fg)]">
          Applications
        </h1>
        <p className="text-base leading-relaxed text-[var(--fg-muted)]">
          A curated reference directory of desktop and web applications for everyday engineering,
          research, drawing, 3D, and media work. Clicking any entry opens its official vendor
          website directly. Buildkre Skills does not package, host, or auto-install desktop apps.
        </p>
      </header>

      <ApplicationsDirectory
        categories={catalogue.applications.categories}
        applications={catalogue.applications.applications}
      />
    </div>
  );
}
