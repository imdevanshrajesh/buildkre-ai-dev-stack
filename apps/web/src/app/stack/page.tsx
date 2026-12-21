import { StackExplorer } from "@/components/stack-explorer";
import { buildDevelopmentStackItems, getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

export default function DevelopmentStackPage() {
  const catalogue = getSharedCatalogue();
  const items = buildDevelopmentStackItems(catalogue);

  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-4 border-b border-[var(--line)] pb-8">
        <div className="eyebrow">01 / Development Stack</div>
        <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] font-bold leading-[0.96] tracking-[-0.045em] text-[var(--fg)]">
          Development Stack
        </h1>
        <p className="text-base leading-relaxed text-[var(--fg-muted)]">
          BuildKRE&apos;s selection of tools, skills, and integrations from across the ecosystem—each
          developed and maintained by its respective upstream creator, and classified into{" "}
          <strong className="font-medium text-[var(--fg)]">Agent Skills</strong>,{" "}
          <strong className="font-medium text-[var(--fg)]">MCP Servers</strong>,{" "}
          <strong className="font-medium text-[var(--fg)]">CLI Tools</strong>,{" "}
          <strong className="font-medium text-[var(--fg)]">Applications</strong>, and{" "}
          <strong className="font-medium text-[var(--fg)]">Frameworks / Libraries</strong>.
        </p>
      </header>

      <StackExplorer items={items} />
    </div>
  );
}
