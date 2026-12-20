"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Compass,
  FileText,
  Music,
  Palette,
  Search,
  Video,
  Wrench,
} from "lucide-react";
import type { ApplicationEntry } from "@buildkre/catalogue";

const PLATFORMS: Array<"All" | "macOS" | "Windows" | "Linux" | "Web"> = [
  "All",
  "macOS",
  "Windows",
  "Linux",
  "Web",
];

function CategoryIcon({ category }: { category: string }) {
  const cls = "h-4 w-4 text-[var(--fg)]";
  switch (category) {
    case "Browsing & Life":
      return <Compass className={cls} />;
    case "Coding & AI":
      return <Code2 className={cls} />;
    case "Tools & Utilities":
      return <Wrench className={cls} />;
    case "Research":
      return <BookOpen className={cls} />;
    case "Drawing & Animation":
      return <Palette className={cls} />;
    case "Recording & Editing":
      return <Video className={cls} />;
    case "Music":
      return <Music className={cls} />;
    case "Notes & Productivity":
      return <FileText className={cls} />;
    default:
      return <Code2 className={cls} />;
  }
}

export function ApplicationsDirectory({
  categories,
  applications,
}: {
  categories: string[];
  applications: ApplicationEntry[];
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPlatform, setSelectedPlatform] = useState<
    "All" | "macOS" | "Windows" | "Linux" | "Web"
  >("All");
  const [sortOrder, setSortOrder] = useState<"az" | "za" | "category">("category");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = applications.filter((app) => {
      if (selectedCategory !== "All" && app.category !== selectedCategory) return false;
      if (selectedPlatform !== "All" && !app.platforms.includes(selectedPlatform)) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.domain.toLowerCase().includes(q)
      );
    });

    if (sortOrder === "az") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortOrder === "za") {
      return [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    return list;
  }, [applications, query, selectedCategory, selectedPlatform, sortOrder]);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="space-y-4 border-b border-[var(--line)] pb-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-faint)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search applications by name, category, or purpose..."
              aria-label="Search applications"
              className="w-full rounded-[2px] border border-[var(--line)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-sm text-[var(--fg)] placeholder:text-[var(--fg-faint)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-[var(--line)] p-1">
              {PLATFORMS.map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setSelectedPlatform(plat)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-xs transition-colors ${
                    selectedPlatform === plat
                      ? "bg-[var(--invert)] text-[var(--invert-fg)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  {plat}
                </button>
              ))}
            </div>

            <select
              aria-label="Sort applications"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "az" | "za" | "category")}
              className="cursor-pointer rounded-[2px] border border-[var(--line)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-xs text-[var(--fg)]"
            >
              <option value="category">Sort: Category</option>
              <option value="az">Sort: A – Z</option>
              <option value="za">Sort: Z – A</option>
            </select>
          </div>
        </div>

        {/* Category Filter Nav */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              selectedCategory === "All"
                ? "border-[var(--invert)] bg-[var(--invert)] text-[var(--invert-fg)]"
                : "border-[var(--line)] text-[var(--fg-muted)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
            }`}
          >
            All ({applications.length})
          </button>
          {categories.map((cat) => {
            const count = applications.filter((a) => a.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? "border-[var(--invert)] bg-[var(--invert)] text-[var(--invert-fg)]"
                    : "border-[var(--line)] text-[var(--fg-muted)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[var(--fg-faint)]">
        <span className="font-mono">
          Showing {filtered.length} of {applications.length} verified directory entries
        </span>
        <span>External links open official vendor download pages</span>
      </div>

      {/* Hairline Grid */}
      {filtered.length === 0 ? (
        <div className="border-y border-[var(--line)] py-10 text-center">
          <p className="text-sm font-medium text-[var(--fg)]">No applications match your search.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
              setSelectedPlatform("All");
            }}
            className="mt-4 cursor-pointer rounded-full border border-[var(--line-strong)] px-4 py-1.5 text-xs font-medium text-[var(--fg)]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-px overflow-hidden border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((app) => (
            <a
              key={app.id}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between bg-[var(--bg)] p-5 transition-colors hover:bg-[var(--surface-hover)]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] bg-[var(--surface)]">
                      <CategoryIcon category={app.category} />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-[var(--fg)]">{app.name}</h2>
                      <p className="font-mono text-[11px] text-[var(--fg-faint)]">{app.domain}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--fg-faint)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--fg)]" />
                </div>

                <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{app.description}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--fg-faint)]">
                  {app.category}
                </span>
                <div className="flex flex-wrap gap-1">
                  {app.platforms.map((p) => (
                    <span
                      key={p}
                      className="rounded-[2px] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
