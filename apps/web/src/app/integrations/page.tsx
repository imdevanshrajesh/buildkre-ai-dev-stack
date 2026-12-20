import Link from "next/link";
import { ArrowUpRight, Boxes, Plug, ShieldAlert } from "lucide-react";
import type { McpServerEntry } from "@buildkre/catalogue";
import { CopyCommand } from "@/components/copy-command";
import { getSharedCatalogue } from "@/lib/catalogue";

export const dynamic = "force-static";

export default function IntegrationsPage() {
  const catalogue = getSharedCatalogue();
  const servers = catalogue.mcp.servers as McpServerEntry[];
  const sbxTool = catalogue.tools.tools.find((t) => t.id === "docker-sandboxes");

  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
          MCP &amp; Ecosystem Integrations
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          Model Context Protocol (MCP) servers and environment integrations are configured via{" "}
          <code className="font-mono text-[var(--ink)]">mcp_config.json</code> or dedicated host
          CLIs, never mixed into agent skill directories.
        </p>
      </header>

      {/* Config Paths */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-4">
          <div className="font-mono text-xs font-medium text-[var(--ink)]">
            Antigravity Project MCP Config
          </div>
          <div className="mt-1 font-mono text-xs text-[var(--ink-secondary)]">
            {catalogue.mcp.antigravity_config_paths.project}
          </div>
        </div>
        <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-4">
          <div className="font-mono text-xs font-medium text-[var(--ink)]">
            Antigravity Global MCP Config
          </div>
          <div className="mt-1 font-mono text-xs text-[var(--ink-secondary)]">
            {catalogue.mcp.antigravity_config_paths.global}
          </div>
        </div>
      </section>

      {/* MCP Servers */}
      <section className="space-y-4">
        <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">MCP Servers</h2>

        <div className="space-y-4">
          {servers.map((server) => {
            const configJson = JSON.stringify({ mcpServers: server.mcp_config }, null, 2);
            const supported = (server.supported_agents || ["antigravity"]).map(
              (id) => catalogue.compatibility.agents[id]?.name || id
            );

            return (
              <article
                key={server.id}
                className="space-y-4 rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-5"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Plug className="h-4 w-4 text-[var(--accent)]" />
                      <h3 className="text-base font-medium text-[var(--ink)]">{server.name}</h3>
                      <span className="rounded-[4px] bg-[var(--surface-3)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]">
                        {server.category}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {server.antigravity_note ||
                        server.latest_version ||
                        "Verified MCP server integration."}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <a
                      href={server.repository}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono font-medium text-[var(--accent)] hover:underline"
                    >
                      <span>Repository</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    {server.official_docs ? (
                      <a
                        href={server.official_docs}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                      >
                        <span>Official docs</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="space-y-3 text-xs text-[var(--ink-secondary)]">
                    <div>
                      <span className="font-medium text-[var(--ink)]">Supported agents: </span>
                      {supported.join(", ")}
                    </div>
                    <div>
                      <span className="font-medium text-[var(--ink)]">Setup requirements: </span>
                      <span className="font-mono">{server.dependencies.join(", ")}</span>
                    </div>
                    <div>
                      <span className="font-medium text-[var(--ink)]">Licence: </span>
                      {server.license}
                    </div>
                    {server.setup_steps && server.setup_steps.length > 0 ? (
                      <div className="space-y-1.5 pt-1">
                        <div className="font-medium text-[var(--ink)]">Configuration steps:</div>
                        <ol className="list-decimal space-y-1 pl-4">
                          {server.setup_steps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <div className="font-mono text-xs font-medium text-[var(--ink)]">
                      mcp_config.json snippet
                    </div>
                    <pre className="overflow-x-auto rounded-[8px] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--ink)]">
                      {configJson}
                    </pre>
                  </div>
                </div>

                {server.security_notes ? (
                  <div className="flex items-start gap-2.5 border-l-2 border-[var(--warning)] bg-[var(--bg)] px-3 py-2.5 text-xs text-[var(--ink-secondary)]">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
                    <span>{server.security_notes}</span>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      {/* Docker Sandboxes Integration */}
      {sbxTool ? (
        <section className="space-y-4 border-t border-[var(--border)] pt-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Boxes className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">
                Docker Sandboxes (sbx CLI)
              </h2>
            </div>
            <Link
              href="/docs#docker-sandboxes"
              className="font-mono text-xs font-medium text-[var(--accent)] hover:underline"
            >
              Full OS setup matrix →
            </Link>
          </div>

          <div className="space-y-4 pt-1">
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              {sbxTool.security_notes}
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <CopyCommand command="./buildkre docker-sandbox status" label="1. Check host compatibility" compact />
              <CopyCommand command="./buildkre docker-sandbox install" label="2. Install sbx CLI" compact />
              <CopyCommand command="sbx login" label="3. Authenticate Docker manually" compact />
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
