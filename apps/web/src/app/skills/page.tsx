import { SkillsBrowser } from "@/components/skills-browser";
import { getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

export default function SkillsPage() {
  const catalogue = getSharedCatalogue();

  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-4 border-b border-[var(--line)] pb-8">
        <div className="eyebrow">02 / Agent Skills</div>
        <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] font-bold leading-[0.96] tracking-[-0.045em] text-[var(--fg)]">
          Skills
        </h1>
        <p className="text-base leading-relaxed text-[var(--fg-muted)]">
          BuildKRE&apos;s selection of verified <code className="font-mono text-[var(--fg)]">SKILL.md</code>{" "}
          workflows from upstream authors and local references. Open any skill to inspect
          dependencies, licence terms, and copy install commands for Antigravity, Codex, OpenCode,
          and Claude Code.
        </p>
      </header>

      <SkillsBrowser skills={catalogue.skills.skills} />
    </div>
  );
}
