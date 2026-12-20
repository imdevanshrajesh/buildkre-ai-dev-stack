import { StackExplorer } from "@/components/stack-explorer";
import { buildDevelopmentStackItems, getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

export default function DevelopmentStackPage() {
  const catalogue = getSharedCatalogue();
  const items = buildDevelopmentStackItems(catalogue);

  return (
    <div className="space-y-8">
      <header className="max-w-3xl space-y-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
          Development Stack
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          Every verified resource in the Buildkre ecosystem, classified into{" "}
          <strong className="font-medium text-[var(--ink)]">Agent Skills</strong>,{" "}
          <strong className="font-medium text-[var(--ink)]">MCP Servers</strong>,{" "}
          <strong className="font-medium text-[var(--ink)]">CLI Tools</strong>,{" "}
          <strong className="font-medium text-[var(--ink)]">Applications</strong>, and{" "}
          <strong className="font-medium text-[var(--ink)]">Frameworks / Libraries</strong>. Loaded
          directly from the shared <code className="font-mono text-[var(--ink)]">catalog/*.json</code> registry.
        </p>
      </header>

      <StackExplorer items={items} />
    </div>
  );
}
