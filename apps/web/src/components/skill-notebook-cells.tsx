"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronRight, Copy } from "lucide-react";
import type { NotebookCell } from "@/lib/web-gpu-cells";

export function SkillNotebookCells({
  cells,
  eyebrow = "Web GPU Execution Cells",
  title = "Five-Step Web GPU Runner",
  description,
}: {
  cells: NotebookCell[];
  eyebrow?: string;
  title?: string;
  description?: string;
}) {
  const [openCells, setOpenCells] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function toggleCell(id: string) {
    setOpenCells((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleCopy(cell: NotebookCell) {
    try {
      await navigator.clipboard.writeText(cell.code);
      setCopiedId(cell.id);
      setTimeout(() => {
        setCopiedId((current) => (current === cell.id ? null : current));
      }, 1800);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <section className="space-y-4 border-t border-[var(--line)] pt-8">
      <div className="space-y-1.5">
        <div className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--fg-faint)]">
          {eyebrow}
        </div>
        <h2 className="font-display text-xl font-bold tracking-[-0.025em] text-[var(--fg)]">
          {title}
        </h2>
        {description ? (
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--fg-muted)]">
            {description}
          </p>
        ) : (
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--fg-muted)]">
            Run the <code className="font-mono text-[var(--fg)]">blender-web-gpu</code> skill on
            your project first and save the repaired scripts to your mounted project storage, then
            copy and run these five cells in order. Existing completed frames are skipped
            automatically when <code className="font-mono text-[var(--fg)]">SKIP_EXISTING=1</code>{" "}
            is implemented.
          </p>
        )}
      </div>

      <div className="divide-y divide-[var(--line)] border border-[var(--line)] bg-[var(--bg)]">
        {cells.map((cell) => {
          const isOpen = Boolean(openCells[cell.id]);
          const isCopied = copiedId === cell.id;

          return (
            <div key={cell.id} className="bg-[var(--bg)]">
              <div className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--surface)]">
                <button
                  type="button"
                  onClick={() => toggleCell(cell.id)}
                  aria-expanded={isOpen}
                  aria-controls={`${cell.id}-panel`}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                >
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
                  )}
                  <span className="truncate font-mono text-xs font-medium text-[var(--fg)]">
                    {cell.title}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(cell)}
                  aria-label={`Copy ${cell.title}`}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--fg)] transition-colors hover:bg-[var(--surface-hover)]"
                >
                  {isCopied ? (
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

              {isOpen ? (
                <div
                  id={`${cell.id}-panel`}
                  className="space-y-3 border-t border-[var(--line)] bg-[var(--bg-elevated)] p-4"
                >
                  {cell.note ? (
                    <p className="text-xs leading-relaxed text-[var(--fg-muted)]">{cell.note}</p>
                  ) : null}
                  <pre className="overflow-x-auto rounded-[2px] border border-[var(--line)] bg-[var(--bg)] p-4 font-mono text-xs leading-relaxed text-[var(--fg)]">
                    <code>{cell.code}</code>
                  </pre>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
