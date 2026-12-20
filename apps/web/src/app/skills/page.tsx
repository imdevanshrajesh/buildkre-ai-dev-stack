import { SkillsBrowser } from "@/components/skills-browser";
import { getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

export default function SkillsPage() {
  const catalogue = getSharedCatalogue();

  return (
    <div className="space-y-8">
      <header className="max-w-3xl space-y-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
          Agent Skills
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          Browse verified <code className="font-mono text-[var(--ink)]">SKILL.md</code> workflows by
          category. Open any skill to inspect its activation scope, dependencies, licence, and
          copyable install commands for Antigravity, Codex, OpenCode, and Claude Code.
        </p>
      </header>

      <SkillsBrowser skills={catalogue.skills.skills} />
    </div>
  );
}
