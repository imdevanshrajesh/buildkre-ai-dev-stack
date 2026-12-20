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

const KIND_BADGE_STYLES: Record<ResourceKind, string> = {
  "Agent Skill": "bg-[var(--accent-soft)] text-[var(--accent)]",
  "MCP Server": "bg-[rgba(139,92,246,0.14)] text-[#a78bfa]",
  "CLI Tool": "bg-[var(--surface-3)] text-[var(--ink-secondary)]",
  Application: "bg-[var(--success-soft)] text-[var(--success)]",
  "Framework / Library": "bg-[var(--warning-soft)] text-[var(--warning)]",
};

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
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="space-y-4 border-b border-[var(--border)] pb-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-tertiary)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter stack by name, tool, skill, or integration..."
              aria-label="Filter development stack"
              className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-1)] py-2 pl-9 pr-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-tertiary)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {RESOURCE_KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setSelectedKind(kind)}
                className={`cursor-pointer rounded-[6px] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedKind === kind
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                    : "border-[var(--border)] bg-[var(--surface-1)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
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
            className={`cursor-pointer rounded-[6px] px-2.5 py-1 text-xs font-medium transition-colors ${
              selectedGroup === "All"
                ? "bg-[var(--surface-3)] text-[var(--ink)]"
                : "text-[var(--ink-secondary)] hover:bg-[var(--surface-1)] hover:text-[var(--ink)]"
            }`}
          >
            All groups ({items.length})
          </button>
          {STACK_GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setSelectedGroup(group)}
              className={`cursor-pointer rounded-[6px] px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedGroup === group
                  ? "bg-[var(--surface-3)] text-[var(--ink)]"
                  : "text-[var(--ink-secondary)] hover:bg-[var(--surface-1)] hover:text-[var(--ink)]"
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {grouped.length === 0 ? (
        <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--ink)]">No stack resources match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedGroup("All");
              setSelectedKind("All");
            }}
            className="mt-3 cursor-pointer rounded-[6px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {grouped.map(({ group, entries }) => (
            <section key={group} className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-2">
                <h2 className="text-base font-medium tracking-[-0.015em] text-[var(--ink)]">{group}</h2>
                <span className="font-mono text-xs text-[var(--ink-tertiary)]">
                  {entries.length} {entries.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {entries.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium text-[var(--ink)]">{item.name}</h3>
                        <span
                          className={`shrink-0 rounded-[4px] px-2 py-0.5 font-mono text-[11px] font-medium ${
                            KIND_BADGE_STYLES[item.resourceKind]
                          }`}
                        >
                          {item.resourceKind}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-3 text-xs text-[var(--ink-secondary)]">
                      <div>
                        <strong className="font-medium text-[var(--ink)]">Agents:</strong>{" "}
                        {item.supportedAgents.join(", ")}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--ink-tertiary)]">
                        Install: {item.installAvailability}
                      </div>
                      <div className="flex items-center gap-4 pt-1">
                        <Link
                          href={item.docsHref}
                          className="font-medium text-[var(--accent)] hover:underline"
                        >
                          {item.detailHref ? "Skill details" : "Documentation"}
                        </Link>
                        {item.repoUrl ? (
                          <a
                            href={item.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                          >
                            <span>Source / Website</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : null}
                      </div>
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
