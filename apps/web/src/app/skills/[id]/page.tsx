import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ShieldAlert } from "lucide-react";
import type { SkillEntry } from "@buildkre/catalogue";
import { SkillInstallBox } from "@/components/skill-install-box";
import {
  getSharedCatalogue,
  getSkillAgentCommands,
  getSkillUsageGuidance,
} from "@/lib/catalogue";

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
    <div className="space-y-8">
      <div>
        <Link
          href="/skills"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to skills</span>
        </Link>
      </div>

      <header className="space-y-3 border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-[4px] bg-[var(--surface-2)] px-2.5 py-0.5 font-mono text-xs capitalize text-[var(--ink-secondary)]">
            {skill.category}
          </span>
          <span className="rounded-[4px] bg-[var(--success-soft)] px-2.5 py-0.5 font-mono text-xs text-[var(--success)]">
            {skill.status}
          </span>
          <span className="font-mono text-xs text-[var(--ink-tertiary)]">{skill.id}</span>
        </div>

        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
          {skill.name}
        </h1>
        <p className="max-w-3xl text-base text-[var(--ink-secondary)]">{skill.purpose}</p>
      </header>

      <SkillInstallBox skillId={skill.id} agentCommands={agentCommands} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="space-y-2 rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-5">
          <h2 className="text-sm font-medium text-[var(--ink)]">What it does</h2>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{skill.purpose}</p>
          <div className="pt-2 font-mono text-xs text-[var(--ink-tertiary)]">
            Entry file: {skill.skill_md_path}
          </div>
        </section>

        <section className="space-y-2 rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-5">
          <h2 className="text-sm font-medium text-[var(--ink)]">When to use it</h2>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{whenToUse}</p>
        </section>

        <section className="space-y-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-5">
          <h2 className="text-sm font-medium text-[var(--ink)]">
            Supported Agents &amp; Dependencies
          </h2>
          <div className="space-y-2 text-xs text-[var(--ink-secondary)]">
            <div>
              <span className="font-medium text-[var(--ink)]">Agents: </span>
              {agentCommands.map((a) => a.agentName).join(", ")}
            </div>
            <div>
              <span className="font-medium text-[var(--ink)]">Dependencies: </span>
              {skill.dependencies.length > 0 ? (
                <span className="font-mono">{skill.dependencies.join(", ")}</span>
              ) : (
                <span>None (pure local Markdown skill)</span>
              )}
            </div>
            <div>
              <span className="font-medium text-[var(--ink)]">Install Method: </span>
              <span className="font-mono">{skill.install_method}</span>
            </div>
          </div>
        </section>

        <section className="space-y-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-5">
          <h2 className="text-sm font-medium text-[var(--ink)]">
            Source &amp; Licence Information
          </h2>
          <div className="space-y-2 text-xs text-[var(--ink-secondary)]">
            <div>
              <span className="font-medium text-[var(--ink)]">Licence: </span>
              <span>{skill.license}</span>
            </div>
            {skill.latest_verified_ref ? (
              <div>
                <span className="font-medium text-[var(--ink)]">Verified ref: </span>
                <span className="font-mono">{skill.latest_verified_ref}</span>
              </div>
            ) : null}
            <div>
              <span className="font-medium text-[var(--ink)]">Source: </span>
              {isExternalRepo ? (
                <a
                  href={skill.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[var(--accent)] hover:underline"
                >
                  <span>{skill.repository}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="font-mono">{skill.repository}</span>
              )}
            </div>
          </div>
        </section>
      </div>

      {skill.security_notes ? (
        <aside className="flex items-start gap-3 border-l-2 border-[var(--warning)] bg-[var(--surface-1)] px-4 py-3">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
          <div className="space-y-1 text-xs">
            <div className="font-medium text-[var(--ink)]">Operational &amp; Security Notes</div>
            <p className="text-[var(--ink-secondary)]">{skill.security_notes}</p>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
