import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ShieldAlert } from "lucide-react";
import type { SkillEntry } from "@buildkre/catalogue";
import { SkillInstallBox } from "@/components/skill-install-box";
import { SkillNotebookCells } from "@/components/skill-notebook-cells";
import {
  getSharedCatalogue,
  getSkillAgentCommands,
  getSkillUsageGuidance,
} from "@/lib/catalogue";
import { BLENDER_WEB_GPU_CELLS } from "@/lib/web-gpu-cells";
import { SCROLL_SHOWCASE_CELLS } from "@/lib/scroll-showcase-cells";

export const dynamic = "force-static";

export function generateStaticParams() {
  const catalogue = getSharedCatalogue();
  return catalogue.skills.skills.map((s: SkillEntry) => ({ id: s.id }));
}

export default async function SkillDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const catalogue = getSharedCatalogue();
  const skill = catalogue.skills.skills.find((s: SkillEntry) => s.id === id);

  if (!skill) {
    notFound();
  }

  const agentCommands = getSkillAgentCommands(skill, catalogue.compatibility);
  const whenToUse = getSkillUsageGuidance(skill);
  const isExternalRepo = skill.repository.startsWith("http");

  return (
    <div className="space-y-10">
      <div>
        <Link
          href="/skills"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--fg-muted)] hover:text-[var(--fg)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to skills</span>
        </Link>
      </div>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.12em] text-[var(--fg-faint)]">
          <span>{skill.category}</span>
          <span>/</span>
          <span className="text-[var(--success)]">{skill.status}</span>
          <span>/</span>
          <span>{skill.id}</span>
        </div>

        <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] font-bold leading-[0.96] tracking-[-0.045em] text-[var(--fg)]">
          {skill.name}
        </h1>
        <p className="max-w-3xl text-lg text-[var(--fg-muted)]">{skill.purpose}</p>
      </header>

      <SkillInstallBox skillId={skill.id} agentCommands={agentCommands} />

      <div className="grid grid-cols-1 gap-px overflow-hidden border border-[var(--line)] bg-[var(--line)] md:grid-cols-2">
        <section className="space-y-2 bg-[var(--bg)] p-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--fg-faint)]">
            What it does
          </h2>
          <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{skill.purpose}</p>
          <div className="pt-2 font-mono text-xs text-[var(--fg-faint)]">
            Entry file: {skill.skill_md_path}
          </div>
        </section>

        <section className="space-y-2 bg-[var(--bg)] p-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--fg-faint)]">
            When to use it
          </h2>
          <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{whenToUse}</p>
        </section>

        <section className="space-y-3 bg-[var(--bg)] p-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--fg-faint)]">
            Supported Agents &amp; Dependencies
          </h2>
          <div className="space-y-2 text-sm text-[var(--fg-muted)]">
            <div>
              <span className="font-medium text-[var(--fg)]">Agents: </span>
              {agentCommands.map((a) => a.agentName).join(", ")}
            </div>
            <div>
              <span className="font-medium text-[var(--fg)]">Dependencies: </span>
              {skill.dependencies.length > 0 ? (
                <span className="font-mono text-xs">{skill.dependencies.join(", ")}</span>
              ) : (
                <span>None (pure local Markdown skill)</span>
              )}
            </div>
            <div>
              <span className="font-medium text-[var(--fg)]">Install Method: </span>
              <span className="font-mono text-xs">{skill.install_method}</span>
            </div>
          </div>
        </section>

        <section className="space-y-3 bg-[var(--bg)] p-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--fg-faint)]">
            Source &amp; Licence
          </h2>
          <div className="space-y-2 text-sm text-[var(--fg-muted)]">
            <div>
              <span className="font-medium text-[var(--fg)]">Licence: </span>
              <span>{skill.license}</span>
            </div>
            {skill.latest_verified_ref ? (
              <div>
                <span className="font-medium text-[var(--fg)]">Verified ref: </span>
                <span className="font-mono text-xs">{skill.latest_verified_ref}</span>
              </div>
            ) : null}
            <div>
              <span className="font-medium text-[var(--fg)]">Source: </span>
              {isExternalRepo ? (
                <a
                  href={skill.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-[var(--fg)] underline underline-offset-4"
                >
                  <span>{skill.repository}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="font-mono text-xs">{skill.repository}</span>
              )}
            </div>
          </div>
        </section>
      </div>

      {skill.id === "blender-web-gpu" ? (
        <SkillNotebookCells cells={BLENDER_WEB_GPU_CELLS} />
      ) : null}

      {skill.id === "scroll-product-showcase" ? (
        <SkillNotebookCells
          cells={SCROLL_SHOWCASE_CELLS}
          eyebrow="Stage-by-Stage Prompts & Timing"
          title="Five-Stage Scrollytelling Workflow"
          description="Copy each prompt in sequence for its corresponding stage—from keyframe renders and transition animation to frame extraction and the final scroll-linked Next.js Canvas build."
        />
      ) : null}

      {skill.security_notes ? (
        <aside className="flex items-start gap-3 border-l-2 border-[var(--warning)] bg-[var(--surface)] px-4 py-3">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
          <div className="space-y-1 text-xs">
            <div className="font-medium text-[var(--fg)]">Operational &amp; Security Notes</div>
            <p className="text-[var(--fg-muted)]">{skill.security_notes}</p>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
