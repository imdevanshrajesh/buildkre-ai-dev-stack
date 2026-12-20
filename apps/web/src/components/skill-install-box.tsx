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
    <div className="space-y-4 rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-medium text-[var(--ink)]">Install via Buildkre CLI</h2>
          <p className="text-xs text-[var(--ink-secondary)]">
            Choose your target coding agent and installation scope to copy the exact command.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-[6px] bg-[var(--surface-2)] p-1">
          {(["project", "global"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={`cursor-pointer rounded-[4px] px-2.5 py-1 font-mono text-xs capitalize transition-colors ${
                scope === s
                  ? "bg-[var(--accent-soft)] font-medium text-[var(--ink)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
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
            className={`cursor-pointer rounded-[6px] px-2.5 py-1.5 text-xs font-medium transition-colors ${
              selectedAgent === a.agentId
                ? "bg-[var(--surface-3)] text-[var(--ink)]"
                : "bg-[var(--surface-2)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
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
