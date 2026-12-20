"use client";

import { useState } from "react";
import { CopyCommand } from "./copy-command";

interface AgentCommand {
  agentId: string;
  agentName: string;
  projectCmd: string | null;
  globalCmd: string | null;
}

export function SkillInstallBox({
  skillId,
  agentCommands,
}: {
  skillId: string;
  agentCommands: AgentCommand[];
}) {
  const [selectedAgent, setSelectedAgent] = useState(agentCommands[0]?.agentId || "antigravity");
  const [scope, setScope] = useState<"project" | "global">("project");

  const active = agentCommands.find((a) => a.agentId === selectedAgent) || agentCommands[0];
  const buildkreCmd = `buildkre install --skill ${skillId} --agent ${selectedAgent} --scope ${scope}`;
  const bootstrapCmd = `curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.sh | bash -s -- install --skill ${skillId} --agent ${selectedAgent} --scope ${scope}`;
  const upstreamCmd = scope === "project" ? active?.projectCmd : active?.globalCmd;

  return (
    <div className="space-y-5 border-y border-[var(--line)] py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--fg)]">
            Install via Buildkre CLI
          </h2>
          <p className="text-sm text-[var(--fg-muted)]">
            Choose your target coding agent and installation scope to copy the exact command.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-[var(--line)] p-1">
          {(["project", "global"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={`cursor-pointer rounded-full px-3 py-1 font-mono text-xs capitalize transition-colors ${
                scope === s
                  ? "bg-[var(--invert)] font-medium text-[var(--invert-fg)]"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {agentCommands.map((a) => (
          <button
            key={a.agentId}
            type="button"
            onClick={() => setSelectedAgent(a.agentId)}
            className={`cursor-pointer rounded-[2px] border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedAgent === a.agentId
                ? "border-[var(--line-strong)] bg-[var(--surface-hover)] text-[var(--fg)]"
                : "border-[var(--line)] text-[var(--fg-muted)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
            }`}
          >
            {a.agentName}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        <CopyCommand
          command={buildkreCmd}
          label="If buildkre CLI is installed globally"
        />
        <CopyCommand
          command={bootstrapCmd}
          label="One-line install + run (no repo clone, excludes apps/web)"
          compact
        />
        {upstreamCmd ? (
          <CopyCommand
            command={upstreamCmd}
            label="Direct upstream command"
            compact
          />
        ) : null}
      </div>
    </div>
  );
}
