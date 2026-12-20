"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Github, Menu, X } from "lucide-react";
import { BuildkreSymbol } from "./buildkre-logo";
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 18);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-2.5 z-40 mx-auto w-[min(calc(100%-1.5rem),1320px)]">
      <div
        className={`flex h-16 items-center justify-between gap-4 px-4 transition-all duration-200 sm:px-6 ${
          scrolled
            ? "rounded-full border border-[var(--line)] shadow-[0_10px_40px_rgba(0,0,0,0.28)] backdrop-blur-[18px]"
            : "rounded-full border border-transparent bg-transparent"
        }`}
        style={scrolled ? { backgroundColor: "var(--bg-nav)" } : undefined}
      >
        <Link href="/" className="inline-flex shrink-0 items-center gap-2.5 text-[var(--fg)]">
          <BuildkreSymbol className="h-7 w-7" />
          <span className="font-display text-[1.02rem] font-bold tracking-[-0.03em]">
            Buildkre
          </span>
          <span className="font-mono text-xs font-medium tracking-[0.04em] text-[var(--fg-muted)]">
            Skills
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap px-2.5 py-1.5 text-[0.86rem] font-medium transition-colors ${
                  active ? "text-[var(--fg)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href="https://www.buildkre.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1.5 text-[0.86rem] font-medium text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
          >
            <span>buildkre.com</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <CommandPalette items={paletteItems} />
          <a
            href="https://github.com/imdevanshrajesh/buildkre-ai-dev-stack"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Buildkre Skills on GitHub"
            title="GitHub Repository"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--fg-muted)] transition-colors hover:border-[var(--line-strong)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] sm:inline-flex"
          >
            <Github className="h-4 w-4" />
          </a>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] text-[var(--fg)] lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="mt-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg-elevated)] px-4 py-3 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-[4px] px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-[var(--surface-hover)] text-[var(--fg)]"
                      : "text-[var(--fg-muted)] hover:bg-[var(--surface)] hover:text-[var(--fg)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href="https://www.buildkre.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[4px] px-3 py-2 text-sm font-medium text-[var(--fg-muted)] hover:bg-[var(--surface)] hover:text-[var(--fg)]"
            >
              <span>buildkre.com</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
