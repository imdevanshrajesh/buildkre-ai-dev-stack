export const SUPPORTED_AGENTS: readonly ["antigravity", "codex", "opencode", "claude-code"];

export function isSupportedAgent(agent: string): boolean;

export function resolveSkillsDir(
  scope: "project" | "global",
  projectDir: string,
  agent?: string,
  compatibility?: unknown
): string;

export function resolveLegacySkillsDir(
  scope: "project" | "global",
  projectDir: string,
  agent?: string
): string | null;

export function adaptInstallCommand(
  rawCommand: string | null | undefined,
  method: string,
  agent?: string
): string | null | undefined;
