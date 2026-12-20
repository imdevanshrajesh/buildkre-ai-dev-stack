"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

interface AgentTarget {
  id: string;
  name: string;
  projectDir: string;
  globalDir: string;
}

export function HeroTerminal({ agents }: { agents: AgentTarget[] }) {
  const [mode, setMode] = useState<"bootstrap" | "skills">("bootstrap");
  const [osKind, setOsKind] = useState<"unix" | "windows">("unix");
  const [agentId, setAgentId] = useState(agents[0]?.id || "antigravity");
  const [scope, setScope] = useState<"project" | "global">("global");
  const [copied, setCopied] = useState(false);

  const active = agents.find((a) => a.id === agentId) || agents[0];
  const targetPath = scope === "project" ? active?.projectDir : active?.globalDir;
  const skillCmd = `buildkre install --category design --agent ${agentId} --scope ${scope}`;
  const bootstrapCmd =
    osKind === "unix"
      ? `curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.sh | bash -s -- install --category design --agent ${agentId} --scope ${scope}`
      : `irm https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.ps1 | iex`;
  const cmd = mode === "bootstrap" ? bootstrapCmd : skillCmd;

  async function copyCmd() {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)]">
      {/* Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-secondary)]">
          <Terminal className="h-3.5 w-3.5 text-[var(--accent)]" />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMode("bootstrap")}
              className={`cursor-pointer rounded-[4px] px-2 py-0.5 text-[11px] transition-colors ${
                mode === "bootstrap"
                  ? "bg-[var(--surface-3)] text-[var(--ink)]"
                  : "text-[var(--ink-tertiary)] hover:text-[var(--ink)]"
              }`}
            >
              1-line install (no clone)
            </button>
            <button
              type="button"
              onClick={() => setMode("skills")}
              className={`cursor-pointer rounded-[4px] px-2 py-0.5 text-[11px] transition-colors ${
                mode === "skills"
                  ? "bg-[var(--surface-3)] text-[var(--ink)]"
                  : "text-[var(--ink-tertiary)] hover:text-[var(--ink)]"
              }`}
            >
              buildkre CLI
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {mode === "bootstrap" ? (
            <div className="flex items-center gap-1">
              {(
                [
                  ["unix", "macOS / Linux"],
                  ["windows", "Windows"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setOsKind(k)}
                  className={`cursor-pointer rounded-[4px] px-2 py-0.5 font-mono text-[11px] transition-colors ${
                    osKind === k
                      ? "bg-[var(--accent-soft)] text-[var(--ink)]"
                      : "text-[var(--ink-tertiary)] hover:text-[var(--ink)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}

          <div className="flex items-center gap-1">
            {(["project", "global"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScope(s)}
                className={`cursor-pointer rounded-[4px] px-2 py-0.5 font-mono text-[11px] capitalize transition-colors ${
                  scope === s
                    ? "bg-[var(--accent-soft)] text-[var(--ink)]"
                    : "text-[var(--ink-tertiary)] hover:text-[var(--ink)]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Agent Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border)] px-4 py-2.5">
        {agents.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAgentId(a.id)}
            className={`cursor-pointer rounded-[6px] px-2.5 py-1 text-xs font-medium transition-colors ${
              agentId === a.id
                ? "bg-[var(--surface-3)] text-[var(--ink)]"
                : "text-[var(--ink-secondary)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
            }`}
          >
            {a.name}
          </button>
        ))}
      </div>

      {/* Terminal Body */}
      <div className="space-y-3 p-4 font-mono text-xs">
        <div className="flex items-center justify-between gap-3 rounded-[6px] bg-[var(--surface-3)] px-3.5 py-2.5 text-[var(--ink)]">
          <div className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
            <span className="mr-2 select-none text-[var(--accent)]">$</span>
            <span>{cmd}</span>
          </div>
          <button
            type="button"
            onClick={copyCmd}
            aria-label="Copy install command"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[4px] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-1)]"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[var(--success)]" />
                <span className="text-[var(--success)]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 text-[var(--ink-secondary)]" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-1.5 text-[11px] text-[var(--ink-secondary)] sm:grid-cols-2">
          <div>
            <span className="text-[var(--ink-tertiary)]">target:</span>{" "}
            <span className="text-[var(--ink)]">{targetPath}</span>
          </div>
          <div className="sm:text-right">
            <span className="text-[var(--success)]">●</span> verified · --copy safe · manifest tracked
          </div>
        </div>
      </div>
    </div>
  );
}
