"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { CommandPalette, type PaletteItem } from "./command-palette";
import { ThemeToggle } from "./theme-toggle";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/stack", label: "Development Stack" },
  { href: "/skills", label: "Skills" },
  { href: "/integrations", label: "Integrations" },
  { href: "/applications", label: "Applications" },
  { href: "/docs", label: "Documentation" },
];

export function SiteHeader({ paletteItems }: { paletteItems: PaletteItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--border)] backdrop-blur-md"
      style={{ backgroundColor: "var(--header-bg)" }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-[-0.02em] text-[var(--ink)]"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-[6px] bg-[var(--accent)] font-mono text-[11px] font-bold text-white">
            bk
          </span>
          <span>Buildkre</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 md:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-[6px] px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-[var(--surface-2)] text-[var(--ink)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--surface-1)] hover:text-[var(--ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <CommandPalette items={paletteItems} />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle navigation menu"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--surface-1)] text-[var(--ink)] md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-[6px] px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-[var(--surface-2)] text-[var(--ink)]"
                      : "text-[var(--ink-secondary)] hover:bg-[var(--surface-1)] hover:text-[var(--ink)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
