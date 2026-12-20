import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { McpServerEntry, SkillEntry } from "@buildkre/catalogue";
import { HeroTerminal } from "@/components/hero-terminal";
import { WireframeCanvas } from "@/components/wireframe-canvas";
import { getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

const FOCUS_DOMAINS = [
  {
    index: "01",
    title: "AI-assisted development",
    detail: "Verified SKILL.md workflows across Antigravity, Codex, OpenCode, and Claude Code.",
  },
  {
    index: "02",
    title: "Web & app development",
    detail: "Next.js App Router, React, TypeScript, Tailwind CSS, domain modeling, and TDD.",
  },
  {
    index: "03",
    title: "UI/UX & animation",
    detail: "Design systems, accessibility audits, Remotion video, Manim CE, GSAP, Three.js, and Blender MCP.",
  },
  {
    index: "04",
    title: "Testing, security & sandboxes",
    detail: "Playwright, Semgrep, OSV-Scanner, Betterleaks, Trivy, CodeQL, and Docker Sandboxes (sbx).",
  },
];

export default function HomePage() {
  const catalogue = getSharedCatalogue();
  const skills = catalogue.skills.skills as SkillEntry[];
  const servers = catalogue.mcp.servers as McpServerEntry[];
  const agents = Object.entries(catalogue.compatibility.agents).map(([id, info]) => ({
    id,
    name: info.name,
    projectDir: info.project_skills_dir,
    globalDir: info.global_skills_dir,
  }));

  const rows = [
    {
      num: "01",
      title: "Development Stack",
      summary: `${skills.length} skills, ${catalogue.tools.tools.length} tools & libraries, and ${agents.length} supported coding agents.`,
      href: "/stack",
      cta: "Explore stack",
    },
    {
      num: "02",
      title: "Agent Skills",
      summary: "Modular SKILL.md instructions for planning, design, engineering, security, docs, and animation.",
      href: "/skills",
      cta: "Browse skills",
    },
    {
      num: "03",
      title: "MCP & Sandboxes",
      summary: `${servers.length} MCP servers (Chrome DevTools, Playwright, Blender MCP) plus Docker Sandboxes (sbx).`,
      href: "/integrations",
      cta: "View integrations",
    },
    {
      num: "04",
      title: "Applications",
      summary: `${catalogue.applications.applications.length} verified desktop and web tools for coding, research, 3D, and media.`,
      href: "/applications",
      cta: "Open directory",
    },
  ];

  return (
    <div className="space-y-24">
      {/* buildkre.com Hero Split */}
      <section className="grid grid-cols-1 items-center gap-10 pt-4 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-6">
          <div className="eyebrow">BuildKRE / Skills</div>

          <h1 className="font-display text-[clamp(2.9rem,7.2vw,5.4rem)] font-bold leading-[0.94] tracking-[-0.045em] text-[var(--fg)]">
            Buildkre
            <br />
            Skills
            <span
              aria-hidden="true"
              className="ml-2 inline-block h-[0.22em] w-[0.22em] align-baseline bg-[var(--fg)]"
            />
          </h1>

          <p className="max-w-lg text-lg leading-relaxed text-[var(--fg-muted)]">
            A curated developer environment for agent skills, MCP integrations, Docker Sandboxes,
            and essential software built by{" "}
            <a
              href="https://www.buildkre.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--fg)] underline decoration-[var(--line-strong)] underline-offset-4 hover:decoration-[var(--fg)]"
            >
              BuildKRE
            </a>
            .
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/skills"
              className="inline-flex min-h-[2.85rem] items-center gap-2 rounded-full bg-[var(--invert)] px-5 py-2.5 text-[0.92rem] font-medium text-[var(--invert-fg)] transition-opacity hover:opacity-90"
            >
              <span>Explore Skills</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="https://www.buildkre.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[2.85rem] items-center gap-2 rounded-full border border-[var(--line-strong)] px-5 py-2.5 text-[0.92rem] font-medium text-[var(--fg)] transition-colors hover:bg-[var(--surface-hover)]"
            >
              <span>buildkre.com</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href="https://github.com/imdevanshrajesh/buildkre-ai-dev-stack"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[2.85rem] items-center gap-2 rounded-full border border-[var(--line)] px-5 py-2.5 text-[0.92rem] font-medium text-[var(--fg-muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <WireframeCanvas />
        </div>
      </section>

      {/* Zero-Clone CLI Install */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="eyebrow">Install without cloning website code</div>
          <Link
            href="/docs#cli-usage"
            className="font-mono text-xs text-[var(--fg-muted)] underline-offset-4 hover:text-[var(--fg)] hover:underline"
          >
            CLI docs →
          </Link>
        </div>
        <HeroTerminal agents={agents} />
      </section>

      {/* Numbered Ecosystem Rows (buildkre.com Practice layout) */}
      <section className="space-y-8 border-t border-[var(--line)] pt-16">
        <div className="space-y-4">
          <div className="eyebrow">What Buildkre Skills includes</div>
          <h2 className="font-display max-w-2xl text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-[0.96] tracking-[-0.045em] text-[var(--fg)]">
            Four clean layers. Zero clutter.
          </h2>
        </div>

        <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {rows.map((row) => (
            <Link
              key={row.num}
              href={row.href}
              className="group grid grid-cols-1 gap-4 py-7 transition-colors hover:bg-[var(--surface-hover)] md:grid-cols-12 md:items-center md:px-4"
            >
              <div className="flex items-baseline gap-6 md:col-span-5">
                <span className="font-mono text-xs text-[var(--fg-faint)]">{row.num}</span>
                <h3 className="font-display text-[clamp(1.5rem,3vw,2.3rem)] font-bold leading-none tracking-[-0.04em] text-[var(--fg)]">
                  {row.title}
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-[var(--fg-muted)] md:col-span-5">
                {row.summary}
              </p>

              <div className="flex items-center gap-2 text-sm font-medium text-[var(--fg)] md:col-span-2 md:justify-end">
                <span>{row.cta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Core Disciplines */}
      <section className="space-y-8 border-t border-[var(--line)] pt-16">
        <div className="space-y-4">
          <div className="eyebrow">Scope &amp; workflow coverage</div>
          <h2 className="font-display max-w-2xl text-[clamp(2rem,4.5vw,3.2rem)] font-bold leading-[0.98] tracking-[-0.04em] text-[var(--fg)]">
            Built for everyday engineering work.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
          {FOCUS_DOMAINS.map((d) => (
            <div key={d.index} className="bg-[var(--bg)] p-6 sm:p-8">
              <div className="font-mono text-xs text-[var(--fg-faint)]">{d.index}</div>
              <h3 className="mt-3 text-base font-semibold text-[var(--fg)]">{d.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">{d.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
