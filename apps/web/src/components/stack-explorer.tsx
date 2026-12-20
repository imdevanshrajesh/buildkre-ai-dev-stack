"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import type { ResourceKind, StackItem } from "@/lib/catalogue";

const STACK_GROUPS: Array<StackItem["stackGroup"]> = [
  "AI coding agents",
  "Development skills",
  "UI/UX skills",
  "Engineering skills",
  "Security tools",
  "Testing tools",
  "Documentation tools",
  "Animation and 3D tools",
  "MCP integrations",
  "Developer utilities",
];

const RESOURCE_KINDS: Array<"All" | ResourceKind> = [
  "All",
  "Agent Skill",
  "MCP Server",
  "CLI Tool",
  "Application",
  "Framework / Library",
];

export function StackExplorer({ items }: { items: StackItem[] }) {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string>("All");
  const [selectedKind, setSelectedKind] = useState<"All" | ResourceKind>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedGroup !== "All" && item.stackGroup !== selectedGroup) return false;
      if (selectedKind !== "All" && item.resourceKind !== selectedKind) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.stackGroup.toLowerCase().includes(q) ||
        item.resourceKind.toLowerCase().includes(q)
      );
    });
  }, [items, query, selectedGroup, selectedKind]);

  const grouped = useMemo(() => {
    return STACK_GROUPS.map((group) => ({
      group,
      entries: filtered.filter((i) => i.stackGroup === group),
    })).filter((g) => g.entries.length > 0);
  }, [filtered]);

  return (
    <div className="space-y-10">
      {/* Filter Toolbar */}
      <div className="space-y-4 border-b border-[var(--line)] pb-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-faint)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter stack by name, tool, skill, or integration..."
              aria-label="Filter development stack"
              className="w-full rounded-[2px] border border-[var(--line)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-sm text-[var(--fg)] placeholder:text-[var(--fg-faint)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {RESOURCE_KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setSelectedKind(kind)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  selectedKind === kind
                    ? "border-[var(--invert)] bg-[var(--invert)] text-[var(--invert-fg)]"
                    : "border-[var(--line)] text-[var(--fg-muted)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
                }`}
              >
                {kind}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedGroup("All")}
            className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-xs transition-colors ${
              selectedGroup === "All"
                ? "bg-[var(--surface-hover)] text-[var(--fg)]"
                : "text-[var(--fg-faint)] hover:text-[var(--fg)]"
            }`}
          >
            All groups ({items.length})
          </button>
          {STACK_GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setSelectedGroup(group)}
              className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-xs transition-colors ${
                selectedGroup === group
                  ? "bg-[var(--surface-hover)] text-[var(--fg)]"
                  : "text-[var(--fg-faint)] hover:text-[var(--fg)]"
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {grouped.length === 0 ? (
        <div className="border-y border-[var(--line)] py-10 text-center">
          <p className="text-sm font-medium text-[var(--fg)]">No stack resources match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedGroup("All");
              setSelectedKind("All");
            }}
            className="mt-4 cursor-pointer rounded-full border border-[var(--line-strong)] px-4 py-1.5 text-xs font-medium text-[var(--fg)] hover:bg-[var(--surface-hover)]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          {grouped.map(({ group, entries }, groupIdx) => (
            <section key={group} className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-3">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-[var(--fg-faint)]">
                    {String(groupIdx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-display text-xl font-bold tracking-[-0.03em] text-[var(--fg)]">
                    {group}
                  </h2>
                </div>
                <span className="font-mono text-xs text-[var(--fg-faint)]">
                  {entries.length} {entries.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="divide-y divide-[var(--line)] border-b border-[var(--line)]">
                {entries.map((item) => (
                  <article
                    key={item.id}
                    className="grid grid-cols-1 gap-4 py-5 transition-colors hover:bg-[var(--surface)] md:grid-cols-12 md:items-start md:px-3"
                  >
                    <div className="space-y-1.5 md:col-span-5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-semibold text-[var(--fg)]">{item.name}</h3>
                        <span className="rounded-[2px] border border-[var(--line)] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--fg-muted)]">
                          {item.resourceKind}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-[var(--fg-faint)]">
                        Agents: {item.supportedAgents.join(", ")}
                      </div>
                    </div>

                    <div className="space-y-1.5 md:col-span-5">
                      <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
                        {item.description}
                      </p>
                      <div className="font-mono text-[11px] text-[var(--fg-faint)]">
                        {item.installAvailability}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs md:col-span-2 md:justify-end">
                      <Link
                        href={item.docsHref}
                        className="font-medium text-[var(--fg)] underline-offset-4 hover:underline"
                      >
                        {item.detailHref ? "Details" : "Docs"}
                      </Link>
                      {item.repoUrl ? (
                        <a
                          href={item.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[var(--fg-muted)] hover:text-[var(--fg)]"
                        >
                          <span>Source</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
