import { ApplicationsDirectory } from "@/components/applications-directory";
import { getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

export default function ApplicationsPage() {
  const catalogue = getSharedCatalogue();

  return (
    <div className="space-y-8">
      <header className="max-w-3xl space-y-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
          Applications Directory
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          A curated reference directory of desktop and web applications for everyday engineering,
          research, drawing, 3D, and media work. Clicking any card opens its official vendor site
          directly. Buildkre does not package, host, or auto-install desktop applications.
        </p>
      </header>

      <ApplicationsDirectory
        categories={catalogue.applications.categories}
        applications={catalogue.applications.applications}
      />
    </div>
  );
}
