"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import type { SkillEntry } from "@buildkre/catalogue";

export function SkillsBrowser({ skills }: { skills: SkillEntry[] }) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const order = ["planning", "design", "engineering", "security", "documentation", "animation"];
    const found = new Set(skills.map((s) => s.category));
    return ["all", ...order.filter((c) => found.has(c))];
  }, [skills]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter((s) => {
      if (category !== "all" && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.purpose.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });
  }, [skills, category, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-[6px] border px-2.5 py-1.5 font-mono text-xs capitalize transition-colors ${
                category === cat
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                  : "border-[var(--border)] bg-[var(--surface-1)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-tertiary)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills..."
            aria-label="Search skills"
            className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface-1)] py-1.5 pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-tertiary)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((skill) => (
          <Link
            key={skill.id}
            href={`/skills/${skill.id}`}
            className="group flex flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface-1)] p-5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-[4px] bg-[var(--surface-3)] px-2 py-0.5 font-mono text-[11px] capitalize text-[var(--ink-secondary)]">
                  {skill.category}
                </span>
                <span className="font-mono text-[11px] text-[var(--ink-tertiary)]">
                  {skill.install_method === "local-copy" ? "custom" : "upstream"}
                </span>
              </div>
              <h2 className="text-sm font-medium text-[var(--ink)]">{skill.name}</h2>
              <p className="font-mono text-[11px] text-[var(--ink-tertiary)]">{skill.id}</p>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{skill.purpose}</p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
              <span className="font-mono text-[11px] text-[var(--ink-tertiary)]">{skill.license}</span>
              <span className="inline-flex items-center gap-1 font-medium text-[var(--accent)]">
                <span>Inspect</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
