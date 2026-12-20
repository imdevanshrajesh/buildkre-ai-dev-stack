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
      <div className="flex flex-col gap-3 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-xs capitalize transition-colors ${
                category === cat
                  ? "border-[var(--invert)] bg-[var(--invert)] text-[var(--invert-fg)]"
                  : "border-[var(--line)] text-[var(--fg-muted)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-faint)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills..."
            aria-label="Search skills"
            className="w-full rounded-[2px] border border-[var(--line)] bg-[var(--bg-elevated)] py-1.5 pl-8 pr-3 text-xs text-[var(--fg)] placeholder:text-[var(--fg-faint)]"
          />
        </div>
      </div>

      <div className="divide-y divide-[var(--line)] border-b border-[var(--line)]">
        {filtered.map((skill, idx) => (
          <Link
            key={skill.id}
            href={`/skills/${skill.id}`}
            className="group grid grid-cols-1 gap-3 py-5 transition-colors hover:bg-[var(--surface)] md:grid-cols-12 md:items-center md:px-3"
          >
            <div className="flex items-baseline gap-4 md:col-span-4">
              <span className="font-mono text-xs text-[var(--fg-faint)]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--fg)]">
                  {skill.name}
                </h2>
                <p className="font-mono text-xs text-[var(--fg-faint)]">{skill.id}</p>
              </div>
            </div>

            <div className="md:col-span-5">
              <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{skill.purpose}</p>
            </div>

            <div className="flex items-center justify-between gap-3 md:col-span-3 md:justify-end">
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--fg-faint)]">
                {skill.category} · {skill.license}
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--fg-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--fg)]" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
