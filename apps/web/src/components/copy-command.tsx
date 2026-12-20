"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyCommandProps {
  command: string;
  label?: string;
  compact?: boolean;
}

export function CopyCommand({ command, label, compact = false }: CopyCommandProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="w-full">
      {label ? (
        <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--fg-faint)]">
          {label}
        </div>
      ) : null}
      <div
        className={`flex items-center justify-between gap-3 rounded-[2px] border border-[var(--line)] bg-[var(--bg-elevated)] font-mono text-[var(--fg)] ${
          compact ? "px-3 py-2 text-xs" : "px-4 py-3 text-[13px]"
        }`}
      >
        <div className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
          <span className="mr-2 select-none text-[var(--fg-faint)]">$</span>
          <span>{command}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy command: ${command}`}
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
    </div>
  );
}
