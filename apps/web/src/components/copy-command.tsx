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
        <div className="mb-1.5 text-xs font-medium text-[var(--ink-secondary)]">{label}</div>
      ) : null}
      <div
        className={`flex items-center justify-between gap-3 rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] font-mono text-[var(--ink)] ${
          compact ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-[13px]"
        }`}
      >
        <div className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
          <span className="mr-2 select-none text-[var(--accent)]">$</span>
          <span>{command}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy command: ${command}`}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--border)] bg-[var(--surface-3)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--success)]" />
              <span className="text-[var(--success)]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
