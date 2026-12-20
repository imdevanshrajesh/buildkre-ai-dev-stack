import Link from "next/link";
import {
  AppWindow,
  ArrowRight,
  BookOpen,
  Boxes,
  Cpu,
  Layers,
  Plug,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import type { McpServerEntry, SkillEntry } from "@buildkre/catalogue";
import { HeroTerminal } from "@/components/hero-terminal";
import { getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

const FOCUS_DOMAINS = [
  {
    title: "AI-assisted development",
    detail: "Verified SKILL.md workflows across Antigravity, Codex, OpenCode, and Claude Code.",
  },
  {
    title: "Web development",
    detail: "Next.js App Router, React, TypeScript, Tailwind CSS, and live browser verification.",
  },
  {
    title: "Application development",
    detail: "Domain modeling, red-green-refactor TDD, debugging loops, and two-axis diff reviews.",
  },
  {
    title: "UI/UX design",
    detail: "Typography systems, layout critique, deterministic slop checks, and accessibility audits.",
  },
  {
    title: "Animation and 3D",
    detail: "Remotion video compositions, Manim Community Edition, GSAP, Three.js, Rive, and Blender MCP.",
  },
  {
    title: "Testing and security",
    detail: "Playwright E2E, Semgrep, OSV-Scanner, Betterleaks, Trivy, CodeQL, and Docker Sandboxes.",
  },
  {
    title: "Research and productivity",
    detail: "Structured primary-source research, documentation generators, and curated desktop tools.",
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

  const skillCount = skills.length;
  const toolCount = catalogue.tools.tools.length;
  const mcpCount = servers.length;
  const appCount = catalogue.applications.applications.length;

  return (
    <div className="space-y-20">
      {/* Linear-style Hero */}
      <section className="space-y-10">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-1)] px-3 py-1 text-xs text-[var(--ink-secondary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
            <span>macOS · Windows · Linux · Catalogue verified {catalogue.skills.last_verified}</span>
          </div>

          <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--ink)] sm:text-5xl">
            Buildkre is a purpose-built developer ecosystem.
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
            One validated catalogue powering verified agent skills, MCP integrations, security
            scanners, Docker Sandboxes (<code className="font-mono text-[var(--ink)]">sbx</code>),
            and a curated official applications directory.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/stack"
              className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              <span>Explore Development Stack</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/applications"
              className="inline-flex items-center gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--surface-1)] px-4 py-2 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]"
            >
              <span>Applications Directory</span>
            </Link>
            <span className="hidden items-center gap-1.5 pl-2 font-mono text-xs text-[var(--ink-tertiary)] sm:inline-flex">
              Press <kbd className="rounded-[4px] bg-[var(--surface-2)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">⌘K</kbd> to jump anywhere
            </span>
          </div>
        </div>

        <HeroTerminal agents={agents} />
      </section>

      {/* Linear-style Asymmetric Bento Grid */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ink)]">
              Designed for clarity across every layer
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Skills, MCP servers, host CLIs, and desktop apps stay cleanly separated.
            </p>
          </div>
          <Link
            href="/docs"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
          >
            <span>Read architecture docs</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          {/* Bento 1: Skills (span 4) */}
          <Link
            href="/skills"
            className="group flex flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-6 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] md:col-span-4"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                  <Cpu className="h-4 w-4 text-[var(--accent)]" />
                  <span>Agent Skills Catalogue</span>
                </div>
                <span className="font-mono text-xs text-[var(--ink-tertiary)]">{skillCount} verified</span>
              </div>

              <div>
                <h3 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">
                  Modular SKILL.md workflows installed safely
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Planning, UI/UX design, TDD, code review, security auditing, documentation, and
                  animation—installed with <code className="font-mono">--copy</code> and tracked via
                  manifests.
                </p>
              </div>

              <div className="divide-y divide-[var(--border)] overflow-hidden rounded-[8px] bg-[var(--bg)]">
                {skills.slice(0, 4).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--success)]" />
                      <span className="font-medium text-[var(--ink)]">{s.name}</span>
                      <span className="truncate font-mono text-[11px] text-[var(--ink-tertiary)]">
                        {s.id}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-[4px] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[10px] capitalize text-[var(--ink-secondary)]">
                      {s.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
              <span>Browse all {skillCount} skills</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {/* Bento 2: Agents (span 2) */}
          <Link
            href="/docs#supported-agents"
            className="group flex flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-6 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] md:col-span-2"
          >
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                <Layers className="h-4 w-4 text-[var(--accent)]" />
                <span>Supported Agents</span>
              </div>
              <h3 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">
                Four harnesses, one CLI
              </h3>
              <div className="space-y-2">
                {agents.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-[6px] bg-[var(--bg)] px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-[var(--ink)]">{a.id}</span>
                    <span className="font-mono text-[11px] text-[var(--ink-tertiary)]">
                      {a.projectDir}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
              <span>Compatibility matrix</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {/* Bento 3: Docker Sandboxes (span 2) */}
          <Link
            href="/docs#docker-sandboxes"
            className="group flex flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-6 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] md:col-span-2"
          >
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                <Boxes className="h-4 w-4 text-[var(--accent)]" />
                <span>Docker Sandboxes</span>
              </div>
              <h3 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">
                Isolated microVMs via <code className="font-mono">sbx</code>
              </h3>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                Platform-checked setup for macOS Sonoma 14+ (Apple Silicon), Windows 11, and Ubuntu
                24.04+ KVM without requiring Docker Desktop.
              </p>
              <div className="rounded-[6px] bg-[var(--bg)] px-3 py-2 font-mono text-[11px] text-[var(--ink-secondary)]">
                $ ./buildkre docker-sandbox install
              </div>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
              <span>Sandbox requirements</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {/* Bento 4: MCP Integrations (span 4) */}
          <Link
            href="/integrations"
            className="group flex flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-6 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] md:col-span-4"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                  <Plug className="h-4 w-4 text-[var(--accent)]" />
                  <span>MCP Integrations</span>
                </div>
                <span className="font-mono text-xs text-[var(--ink-tertiary)]">{mcpCount} servers</span>
              </div>

              <div>
                <h3 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">
                  Browser DevTools, Playwright &amp; Blender MCP
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Ready-to-paste <code className="font-mono">mcp_config.json</code> snippets and
                  verified setup steps, kept strictly outside skill folders.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {servers.map((m) => (
                  <div key={m.id} className="rounded-[8px] bg-[var(--bg)] p-3">
                    <div className="text-xs font-medium text-[var(--ink)]">{m.name}</div>
                    <div className="mt-1 font-mono text-[11px] text-[var(--ink-tertiary)]">
                      {m.category}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
              <span>View MCP setups</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {/* Bento 5: Applications Directory + Tools Summary (span 6) */}
          <div className="grid grid-cols-1 gap-4 md:col-span-6 md:grid-cols-2">
            <Link
              href="/applications"
              className="group flex flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-6 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                    <AppWindow className="h-4 w-4 text-[var(--accent)]" />
                    <span>Applications Directory</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--ink-tertiary)]">{appCount} apps</span>
                </div>
                <h3 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">
                  Curated tools for coding, research, 3D &amp; media
                </h3>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Search, filter by verified OS platform, sort alphabetically, and jump straight to
                  official vendor download pages.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
                <span>Open Applications Directory</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              href="/stack"
              className="group flex flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-6 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                    <BookOpen className="h-4 w-4 text-[var(--accent)]" />
                    <span>Full Development Stack</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--ink-tertiary)]">{toolCount} tools</span>
                </div>
                <h3 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">
                  Security scanners, UI registries &amp; animation libraries
                </h3>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Semgrep, OSV-Scanner, Betterleaks, Trivy, CodeQL, Playwright, shadcn/ui, GSAP,
                  Three.js, Rive, and infrastructure tooling.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
                <span>Explore full stack</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Hairline Wireframe Domains */}
      <section className="space-y-6 border-t border-[var(--border)] pt-12">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ink)]">
            Built for seven core engineering disciplines
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            Every skill, tool, and integration maps cleanly to real production workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-3">
          {FOCUS_DOMAINS.map((domain) => (
            <div key={domain.title} className="bg-[var(--surface-1)] p-5">
              <h3 className="text-sm font-medium text-[var(--ink)]">{domain.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {domain.detail}
              </p>
            </div>
          ))}
          <div className="flex flex-col justify-between bg-[var(--surface-2)] p-5 sm:col-span-2 lg:col-span-2">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <div className="space-y-1">
                <h3 className="text-sm font-medium text-[var(--ink)]">
                  Strict separation between website discovery and local execution
                </h3>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  The website displays verified documentation and commands. Local installs, manifest
                  tracking, and compatibility verification run exclusively through{" "}
                  <code className="font-mono text-[var(--ink)]">./buildkre</code>.
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 font-mono text-xs text-[var(--ink-tertiary)]">
              <Terminal className="h-3.5 w-3.5" />
              <span>Run ./buildkre verify anytime to audit your workspace.</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
