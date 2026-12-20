"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Command, Search, X } from "lucide-react";

export interface PaletteItem {
  id: string;
  title: string;
  subtitle: string;
  group: "Pages" | "Skills" | "Integrations" | "Applications";
  href: string;
  external?: boolean;
}

export function CommandPalette({ items }: { items: PaletteItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    return items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [items, query]);

  function selectItem(item: PaletteItem) {
    setOpen(false);
    setQuery("");
    if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(item.href);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open quick command menu"
        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[var(--line)] px-3 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--line-strong)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
      >
        <Search className="h-3.5 w-3.5" />
        <kbd className="inline-flex items-center gap-0.5 font-mono text-[10px]">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command menu"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-[4px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-[8px] border border-[var(--line-strong)] bg-[var(--bg-elevated)]"
            style={{ boxShadow: "var(--shadow-floating)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--fg-faint)]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to skills, MCP integrations, applications, or buildkre.com..."
                className="w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-faint)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close command menu"
                className="cursor-pointer rounded-[2px] p-1 text-[var(--fg-faint)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-xs text-[var(--fg-faint)]">
                  No matching entries in Buildkre Skills catalogue.
                </div>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectItem(item)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[4px] px-3 py-2 text-left transition-colors hover:bg-[var(--surface-hover)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-[var(--fg)]">
                          {item.title}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-faint)]">
                          {item.group}
                        </span>
                      </div>
                      <p className="truncate text-xs text-[var(--fg-muted)]">{item.subtitle}</p>
                    </div>
                    {item.external ? (
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--fg-faint)]" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--fg-faint)]" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
