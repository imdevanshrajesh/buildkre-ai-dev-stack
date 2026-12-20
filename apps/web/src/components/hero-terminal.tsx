"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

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
    <div className="border-y border-[var(--line)] py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("bootstrap")}
            className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-xs transition-colors ${
              mode === "bootstrap"
                ? "border-[var(--invert)] bg-[var(--invert)] text-[var(--invert-fg)]"
                : "border-[var(--line)] text-[var(--fg-muted)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
            }`}
          >
            1-line install (no clone)
          </button>
          <button
            type="button"
            onClick={() => setMode("skills")}
            className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-xs transition-colors ${
              mode === "skills"
                ? "border-[var(--invert)] bg-[var(--invert)] text-[var(--invert-fg)]"
                : "border-[var(--line)] text-[var(--fg-muted)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
            }`}
          >
            buildkre CLI
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
                  className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    osKind === k
                      ? "bg-[var(--surface-hover)] text-[var(--fg)]"
                      : "text-[var(--fg-faint)] hover:text-[var(--fg)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}

          <div className="flex items-center gap-1 border-l border-[var(--line)] pl-2">
            {(["project", "global"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScope(s)}
                className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] capitalize transition-colors ${
                  scope === s
                    ? "bg-[var(--surface-hover)] text-[var(--fg)]"
                    : "text-[var(--fg-faint)] hover:text-[var(--fg)]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Agent Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 pb-4">
        {agents.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAgentId(a.id)}
            className={`cursor-pointer rounded-[2px] border px-2.5 py-1 text-xs font-medium transition-colors ${
              agentId === a.id
                ? "border-[var(--line-strong)] bg-[var(--surface-hover)] text-[var(--fg)]"
                : "border-[var(--line)] text-[var(--fg-muted)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
            }`}
          >
            {a.name}
          </button>
        ))}
      </div>

      {/* Command Output */}
      <div className="flex items-center justify-between gap-3 rounded-[2px] border border-[var(--line)] bg-[var(--bg-elevated)] px-4 py-3 font-mono text-xs text-[var(--fg)]">
        <div className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
          <span className="mr-2 select-none text-[var(--fg-faint)]">$</span>
          <span>{cmd}</span>
        </div>
        <button
          type="button"
          onClick={copyCmd}
          aria-label="Copy install command"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3 py-1 text-[11px] font-medium text-[var(--fg)] transition-colors hover:bg-[var(--surface-hover)]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[var(--success)]" />
              <span className="text-[var(--success)]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 text-[var(--fg-muted)]" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--fg-faint)]">
        <span>
          target: <span className="text-[var(--fg-muted)]">{targetPath}</span>
        </span>
        <span>excludes apps/web · preserves existing unmanaged skills</span>
      </div>
    </div>
  );
}
