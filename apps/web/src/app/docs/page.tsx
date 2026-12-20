import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

const DOC_SECTIONS = [
  { id: "architecture", label: "Architecture" },
  { id: "cli-usage", label: "CLI Usage" },
  { id: "install-scopes", label: "Global & Project Installs" },
  { id: "docker-sandboxes", label: "Docker Sandboxes (sbx)" },
  { id: "supported-agents", label: "Supported Agents" },
  { id: "website-dev", label: "Running & Deploying Website" },
  { id: "extending", label: "Adding Skills, MCP & Apps" },
];

export default function DocumentationPage() {
  const catalogue = getSharedCatalogue();

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Sidebar TOC */}
      <aside className="lg:col-span-3">
        <div className="sticky top-20 space-y-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-4">
          <div className="font-mono text-xs font-semibold text-[var(--ink)]">Documentation</div>
          <nav aria-label="Documentation sections" className="flex flex-col gap-1.5">
            {DOC_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)]"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="space-y-12 lg:col-span-9">
        <header className="space-y-3 border-b border-[var(--border)] pb-6">
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
            Buildkre Documentation
          </h1>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            Complete guide to the Buildkre repository architecture, cross-platform{" "}
            <code className="font-mono text-[var(--ink)]">buildkre</code> CLI, Docker Sandboxes
            integration, and Vercel deployment.
          </p>
        </header>

        {/* Architecture */}
        <section id="architecture" className="scroll-mt-20 space-y-4">
          <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">
            1. Project Architecture &amp; Shared Catalogue
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            Both the CLI and this website read from one validated source of truth in{" "}
            <code className="font-mono text-[var(--ink)]">catalog/*.json</code> via{" "}
            <code className="font-mono text-[var(--ink)]">packages/catalogue</code>. Invalid entries
            fail validation loudly before breaking the UI or installer.
          </p>
          <pre className="overflow-x-auto rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-4 font-mono text-xs leading-relaxed text-[var(--ink)]">
{`buildkre-ai-dev-stack/
├── buildkre                 # macOS / Linux / Git Bash interactive CLI
├── buildkre.cmd / .ps1      # Windows CMD & PowerShell launchers
├── apps/web/                # Vercel-ready Next.js App Router website
├── packages/
│   ├── catalogue/           # Shared JSON loader + strict schema validator
│   ├── adapters/            # Agent path & CLI adapters (Antigravity, Codex, OpenCode, Claude Code)
│   └── core/                # Manifest helpers + Docker Sandboxes (sbx) module
├── catalog/                 # Single source of truth (skills, tools, mcp, compatibility, applications)
├── skills/                  # Custom Buildkre SKILL.md bundles
├── scripts/                 # Cross-platform Node CLI (buildkre.mjs) + Bash 3.2+ fallback scripts
├── tools/ & mcp/ & workflows/
└── docs/ & tests/`}
          </pre>
        </section>

        {/* CLI Usage */}
        <section id="cli-usage" className="scroll-mt-20 space-y-4 border-t border-[var(--border)] pt-8">
          <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">
            2. CLI Installation &amp; Usage (No Website Clone Needed)
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            Install the <code className="font-mono text-[var(--ink)]">buildkre</code> CLI globally
            into <code className="font-mono text-[var(--ink)]">~/.buildkre</code> (skipping{" "}
            <code className="font-mono text-[var(--ink)]">apps/web</code>), then run it from any
            project directory:
          </p>
          <div className="space-y-2.5">
            <CopyCommand
              command="curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.sh | bash"
              label="macOS / Linux standalone CLI install (excludes apps/web)"
              compact
            />
            <CopyCommand
              command="irm https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.ps1 | iex"
              label="Windows PowerShell standalone CLI install (excludes apps/web)"
              compact
            />
            <CopyCommand command="buildkre" label="Interactive Developer Environment menu" compact />
            <CopyCommand command="buildkre --dry-run" label="Preview any interactive install safely" compact />
            <CopyCommand command="buildkre verify" label="Verify host tools, shared catalogs, and installed skills" compact />
            <CopyCommand command="buildkre self-update" label="Update global buildkre CLI runtime" compact />
          </div>
        </section>

        {/* Global vs Project */}
        <section id="install-scopes" className="scroll-mt-20 space-y-4 border-t border-[var(--border)] pt-8">
          <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">
            3. Global &amp; Project Installations
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            Buildkre tracks managed skills in{" "}
            <code className="font-mono text-[var(--ink)]">.buildkre-manifest.json</code>, passes{" "}
            <code className="font-mono text-[var(--ink)]">--copy</code> to prevent Antigravity
            symlink discovery issues, and never overwrites unmanaged skills.
          </p>
          <div className="space-y-2.5">
            <CopyCommand
              command="buildkre install --category design --scope project --project-dir /path/to/repo"
              label="Project-specific installation"
              compact
            />
            <CopyCommand
              command="buildkre install --skill manim-development --agent antigravity --scope global"
              label="Global installation"
              compact
            />
          </div>
        </section>

        {/* Docker Sandboxes */}
        <section id="docker-sandboxes" className="scroll-mt-20 space-y-4 border-t border-[var(--border)] pt-8">
          <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">
            4. Docker Sandboxes (sbx CLI) Setup
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            Docker Sandboxes (<code className="font-mono text-[var(--ink)]">sbx</code>) runs
            isolated microVMs for AI coding agents without requiring Docker Desktop. Local microVMs
            require hardware virtualization, while cloud sandboxes run remotely after{" "}
            <code className="font-mono text-[var(--ink)]">sbx login</code>.
          </p>

          <div className="overflow-x-auto rounded-[12px] border border-[var(--border)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-2)] font-mono text-[var(--ink)]">
                <tr>
                  <th className="px-4 py-2.5">Platform</th>
                  <th className="px-4 py-2.5">Local Sandbox Requirements</th>
                  <th className="px-4 py-2.5">Official Install Command</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] bg-[var(--surface-1)] text-[var(--ink-secondary)]">
                <tr>
                  <td className="px-4 py-3 font-medium text-[var(--ink)]">macOS</td>
                  <td className="px-4 py-3">macOS Sonoma 14+, Apple Silicon (arm64), Homebrew</td>
                  <td className="px-4 py-3 font-mono text-[var(--ink)]">
                    brew trust docker/tap &amp;&amp; brew install docker/tap/sbx
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[var(--ink)]">Windows</td>
                  <td className="px-4 py-3">
                    Windows 11 (x64), HypervisorPlatform enabled, WinGet
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--ink)]">winget install Docker.sbx</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[var(--ink)]">Ubuntu / Linux</td>
                  <td className="px-4 py-3">
                    Ubuntu 24.04+, KVM (<code className="font-mono">/dev/kvm</code>), user in{" "}
                    <code className="font-mono">kvm</code> group
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--ink)]">
                    curl -fsSL https://get.docker.com | sudo SBX=1 sh
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-2.5">
            <CopyCommand command="buildkre docker-sandbox install" label="Run interactive OS check, confirmation & install" compact />
            <CopyCommand command="buildkre docker-sandbox verify" label="Verify sbx binary & host prerequisites" compact />
            <CopyCommand command="sbx login" label="Authenticate manually (opens Docker OAuth in your browser)" compact />
          </div>
        </section>

        {/* Supported Agents */}
        <section id="supported-agents" className="scroll-mt-20 space-y-4 border-t border-[var(--border)] pt-8">
          <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">
            5. Supported Agents
          </h2>
          <div className="overflow-x-auto rounded-[12px] border border-[var(--border)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-2)] font-mono text-[var(--ink)]">
                <tr>
                  <th className="px-4 py-2.5">Agent</th>
                  <th className="px-4 py-2.5">Flag</th>
                  <th className="px-4 py-2.5">Project Path</th>
                  <th className="px-4 py-2.5">Global Path</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] bg-[var(--surface-1)] text-[var(--ink-secondary)]">
                {Object.entries(catalogue.compatibility.agents).map(([id, agent]) => (
                  <tr key={id}>
                    <td className="px-4 py-2.5 font-medium text-[var(--ink)]">{agent.name}</td>
                    <td className="px-4 py-2.5 font-mono text-[var(--ink)]">--agent {id}</td>
                    <td className="px-4 py-2.5 font-mono">{agent.project_skills_dir}</td>
                    <td className="px-4 py-2.5 font-mono">{agent.global_skills_dir}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Website Dev & Vercel */}
        <section id="website-dev" className="scroll-mt-20 space-y-4 border-t border-[var(--border)] pt-8">
          <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">
            6. Running &amp; Deploying the Website (Vercel)
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            The public website lives in <code className="font-mono text-[var(--ink)]">apps/web</code>{" "}
            and pre-renders every catalogue route statically using Next.js App Router.
          </p>
          <div className="space-y-2.5">
            <CopyCommand command="npm install && npm run dev" label="Run locally (http://localhost:3000)" compact />
            <CopyCommand command="npm run build" label="Create production Next.js build" compact />
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
            <strong className="text-[var(--ink)]">Deploying on Vercel:</strong> Connect this
            repository in Vercel. Either use the included root{" "}
            <code className="font-mono text-[var(--ink)]">vercel.json</code> (runs workspace build
            for <code className="font-mono text-[var(--ink)]">apps/web</code>) or set Vercel&apos;s
            Root Directory to <code className="font-mono text-[var(--ink)]">apps/web</code> with
            &ldquo;Include source files outside of the Root Directory&rdquo; enabled so{" "}
            <code className="font-mono text-[var(--ink)]">catalog/*.json</code> is available at
            build time.
          </p>
        </section>

        {/* Extending */}
        <section id="extending" className="scroll-mt-20 space-y-4 border-t border-[var(--border)] pt-8">
          <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">
            7. Adding Skills, Integrations &amp; Applications
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--ink-secondary)]">
            <li>
              <strong className="font-medium text-[var(--ink)]">Adding a Skill:</strong> Add a
              verified entry to <code className="font-mono">catalog/skills.json</code> (or a custom{" "}
              <code className="font-mono">SKILL.md</code> under <code className="font-mono">skills/</code>).
            </li>
            <li>
              <strong className="font-medium text-[var(--ink)]">Adding an Integration:</strong> Add
              verified MCP server metadata and <code className="font-mono">mcp_config</code> to{" "}
              <code className="font-mono">catalog/mcp-servers.json</code>.
            </li>
            <li>
              <strong className="font-medium text-[var(--ink)]">Adding an Application:</strong> Add
              an entry with verified <code className="font-mono">platforms</code> and{" "}
              <code className="font-mono">platform_verified: true</code> to{" "}
              <code className="font-mono">catalog/applications.json</code>.
            </li>
            <li>
              <strong className="font-medium text-[var(--ink)]">Validate everything:</strong>{" "}
              <Link href="/stack" className="text-[var(--accent)] hover:underline">
                Inspect stack
              </Link>{" "}
              or execute <code className="font-mono">npm run validate:catalogue</code> and{" "}
              <code className="font-mono">./tests/run_tests.sh</code>.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
