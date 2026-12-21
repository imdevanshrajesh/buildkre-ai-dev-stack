import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

const DOC_SECTIONS = [
  { id: "architecture", label: "Architecture" },
  { id: "cli-usage", label: "CLI Installation & Usage" },
  { id: "install-scopes", label: "Global & Project Installs" },
  { id: "docker-sandboxes", label: "Docker Sandboxes (sbx)" },
  { id: "supported-agents", label: "Supported Agents" },
  { id: "website-dev", label: "Running & Deploying Website" },
  { id: "extending", label: "Adding Skills, MCP & Apps" },
];

export default function DocumentationPage() {
  const catalogue = getSharedCatalogue();

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
      {/* Sidebar TOC */}
      <aside className="lg:col-span-3">
        <div className="sticky top-24 space-y-3 border-l border-[var(--line)] pl-4">
          <div className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--fg-faint)]">
            Documentation
          </div>
          <nav aria-label="Documentation sections" className="flex flex-col gap-2">
            {DOC_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="text-xs text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="space-y-14 lg:col-span-9">
        <header className="space-y-4 border-b border-[var(--line)] pb-8">
          <div className="eyebrow">05 / Documentation</div>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] font-bold leading-[0.96] tracking-[-0.045em] text-[var(--fg)]">
            Documentation
          </h1>
          <p className="text-base leading-relaxed text-[var(--fg-muted)]">
            Complete guide to the Buildkre Skills architecture, zero-clone{" "}
            <code className="font-mono text-[var(--fg)]">buildkre</code> CLI, Docker Sandboxes
            integration, and Vercel deployment.
          </p>
        </header>

        {/* Architecture */}
        <section id="architecture" className="scroll-mt-24 space-y-4">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--fg)]">
            1. Project Architecture &amp; Shared Catalogue
          </h2>
          <p className="text-sm text-[var(--fg-muted)]">
            Both the CLI and this website read from one validated source of truth in{" "}
            <code className="font-mono text-[var(--fg)]">catalog/*.json</code> via{" "}
            <code className="font-mono text-[var(--fg)]">packages/catalogue</code>. Invalid entries
            fail validation loudly before breaking the UI or installer.
          </p>
          <pre className="overflow-x-auto rounded-[2px] border border-[var(--line)] bg-[var(--bg-elevated)] p-4 font-mono text-xs leading-relaxed text-[var(--fg)]">
{`buildkre-ai-dev-stack/
├── install.sh / install.ps1 # Zero-clone standalone CLI installers (exclude apps/web)
├── buildkre / .cmd / .ps1   # Cross-platform interactive CLI launchers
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
        <section id="cli-usage" className="scroll-mt-24 space-y-4 border-t border-[var(--line)] pt-10">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--fg)]">
            2. CLI Installation &amp; Usage (No Website Clone Needed)
          </h2>
          <p className="text-sm text-[var(--fg-muted)]">
            Install the <code className="font-mono text-[var(--fg)]">buildkre</code> CLI globally
            into <code className="font-mono text-[var(--fg)]">~/.buildkre</code> (skipping{" "}
            <code className="font-mono text-[var(--fg)]">apps/web</code>), then run it from any
            project directory:
          </p>
          <div className="space-y-3">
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
        <section id="install-scopes" className="scroll-mt-24 space-y-4 border-t border-[var(--line)] pt-10">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--fg)]">
            3. Global &amp; Project Installations
          </h2>
          <p className="text-sm text-[var(--fg-muted)]">
            Buildkre tracks managed skills in{" "}
            <code className="font-mono text-[var(--fg)]">.buildkre-manifest.json</code>, passes{" "}
            <code className="font-mono text-[var(--fg)]">--copy</code> to prevent Antigravity
            symlink discovery issues, and never overwrites unmanaged skills.
          </p>
          <div className="space-y-3">
            <CopyCommand
              command="buildkre install --all --scope project --project-dir /path/to/repo"
              label="Project-specific installation (all verified skills)"
              compact
            />
            <CopyCommand
              command="buildkre install --all --agent antigravity --scope global"
              label="Global installation (all verified skills)"
              compact
            />
          </div>
        </section>

        {/* Docker Sandboxes */}
        <section id="docker-sandboxes" className="scroll-mt-24 space-y-4 border-t border-[var(--line)] pt-10">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--fg)]">
            4. Docker Sandboxes (sbx CLI) Setup
          </h2>
          <p className="text-sm text-[var(--fg-muted)]">
            Docker Sandboxes (<code className="font-mono text-[var(--fg)]">sbx</code>) runs
            isolated microVMs for AI coding agents without requiring Docker Desktop. Local microVMs
            require hardware virtualization, while cloud sandboxes run remotely after{" "}
            <code className="font-mono text-[var(--fg)]">sbx login</code>.
          </p>

          <div className="overflow-x-auto border border-[var(--line)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--line)] bg-[var(--surface)] font-mono text-[var(--fg)]">
                <tr>
                  <th className="px-4 py-3">Platform</th>
                  <th className="px-4 py-3">Local Sandbox Requirements</th>
                  <th className="px-4 py-3">Official Install Command</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] bg-[var(--bg)] text-[var(--fg-muted)]">
                <tr>
                  <td className="px-4 py-3 font-medium text-[var(--fg)]">macOS</td>
                  <td className="px-4 py-3">macOS Sonoma 14+, Apple Silicon (arm64), Homebrew</td>
                  <td className="px-4 py-3 font-mono text-[var(--fg)]">
                    brew trust docker/tap &amp;&amp; brew install docker/tap/sbx
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[var(--fg)]">Windows</td>
                  <td className="px-4 py-3">
                    Windows 11 (x64), HypervisorPlatform enabled, WinGet
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--fg)]">winget install Docker.sbx</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[var(--fg)]">Ubuntu / Linux</td>
                  <td className="px-4 py-3">
                    Ubuntu 24.04+, KVM (<code className="font-mono">/dev/kvm</code>), user in{" "}
                    <code className="font-mono">kvm</code> group
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--fg)]">
                    curl -fsSL https://get.docker.com | sudo SBX=1 sh
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-3">
            <CopyCommand command="buildkre docker-sandbox install" label="Run interactive OS check, confirmation & install" compact />
            <CopyCommand command="buildkre docker-sandbox verify" label="Verify sbx binary & host prerequisites" compact />
            <CopyCommand command="sbx login" label="Authenticate manually (opens Docker OAuth in your browser)" compact />
          </div>
        </section>

        {/* Supported Agents */}
        <section id="supported-agents" className="scroll-mt-24 space-y-4 border-t border-[var(--line)] pt-10">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--fg)]">
            5. Supported Agents
          </h2>
          <div className="overflow-x-auto border border-[var(--line)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--line)] bg-[var(--surface)] font-mono text-[var(--fg)]">
                <tr>
                  <th className="px-4 py-3">Agent</th>
                  <th className="px-4 py-3">Flag</th>
                  <th className="px-4 py-3">Project Path</th>
                  <th className="px-4 py-3">Global Path</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] bg-[var(--bg)] text-[var(--fg-muted)]">
                {Object.entries(catalogue.compatibility.agents).map(([id, agent]) => (
                  <tr key={id}>
                    <td className="px-4 py-3 font-medium text-[var(--fg)]">{agent.name}</td>
                    <td className="px-4 py-3 font-mono text-[var(--fg)]">--agent {id}</td>
                    <td className="px-4 py-3 font-mono">{agent.project_skills_dir}</td>
                    <td className="px-4 py-3 font-mono">{agent.global_skills_dir}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Website Dev & Vercel */}
        <section id="website-dev" className="scroll-mt-24 space-y-4 border-t border-[var(--line)] pt-10">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--fg)]">
            6. Running &amp; Deploying the Website (Vercel)
          </h2>
          <p className="text-sm text-[var(--fg-muted)]">
            The public website lives in <code className="font-mono text-[var(--fg)]">apps/web</code>{" "}
            and pre-renders every catalogue route statically using Next.js App Router.
          </p>
          <div className="space-y-3">
            <CopyCommand command="npm install && npm run dev" label="Run locally (http://localhost:3000)" compact />
            <CopyCommand command="npm run build" label="Create production Next.js build" compact />
          </div>
          <p className="text-xs leading-relaxed text-[var(--fg-muted)]">
            <strong className="text-[var(--fg)]">Deploying on Vercel:</strong> Connect this
            repository in Vercel. Either leave Root Directory as{" "}
            <code className="font-mono text-[var(--fg)]">.</code> to use the included root{" "}
            <code className="font-mono text-[var(--fg)]">vercel.json</code>, or set Vercel&apos;s
            Root Directory to <code className="font-mono text-[var(--fg)]">apps/web</code> with
            &ldquo;Include source files outside of the Root Directory&rdquo; enabled.
          </p>
        </section>

        {/* Extending */}
        <section id="extending" className="scroll-mt-24 space-y-4 border-t border-[var(--line)] pt-10">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-[var(--fg)]">
            7. Adding Skills, Integrations &amp; Applications
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--fg-muted)]">
            <li>
              <strong className="font-medium text-[var(--fg)]">Adding a Skill:</strong> Add a
              verified entry to <code className="font-mono">catalog/skills.json</code> (or a custom{" "}
              <code className="font-mono">SKILL.md</code> under <code className="font-mono">skills/</code>).
            </li>
            <li>
              <strong className="font-medium text-[var(--fg)]">Adding an Integration:</strong> Add
              verified MCP server metadata and <code className="font-mono">mcp_config</code> to{" "}
              <code className="font-mono">catalog/mcp-servers.json</code>.
            </li>
            <li>
              <strong className="font-medium text-[var(--fg)]">Adding an Application:</strong> Add
              an entry with verified <code className="font-mono">platforms</code> and{" "}
              <code className="font-mono">platform_verified: true</code> to{" "}
              <code className="font-mono">catalog/applications.json</code>.
            </li>
            <li>
              <strong className="font-medium text-[var(--fg)]">Validate everything:</strong>{" "}
              <Link href="/stack" className="text-[var(--fg)] underline underline-offset-4">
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
