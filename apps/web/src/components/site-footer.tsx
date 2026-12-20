import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BuildkreSymbol } from "./buildkre-logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 overflow-hidden border-t border-[var(--line)] bg-[var(--bg)]">
      <div className="mx-auto max-w-[1180px] px-5 pt-16 sm:px-10">
        <div className="grid grid-cols-1 gap-12 pb-16 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-[var(--fg)]">
              <BuildkreSymbol className="h-6 w-6" />
              <span className="font-display text-sm font-bold tracking-[-0.03em]">Buildkre</span>
              <span className="font-mono text-xs text-[var(--fg-muted)]">Skills</span>
            </div>
            <p className="font-serif-editorial text-xl tracking-[-0.02em] text-[var(--fg)]">
              Building what comes next.
            </p>
            <p className="max-w-xs text-sm text-[var(--fg-muted)]">
              Curated skills, MCP integrations, Docker Sandboxes, and tools—managed locally with{" "}
              <code className="font-mono text-[var(--fg)]">buildkre</code>.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div className="space-y-3">
              <div className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[var(--fg-faint)]">
                Navigate
              </div>
              <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
                <li>
                  <Link href="/" className="hover:text-[var(--fg)]">Home</Link>
                </li>
                <li>
                  <Link href="/stack" className="hover:text-[var(--fg)]">Development Stack</Link>
                </li>
                <li>
                  <Link href="/skills" className="hover:text-[var(--fg)]">Skills</Link>
                </li>
                <li>
                  <Link href="/integrations" className="hover:text-[var(--fg)]">Integrations</Link>
                </li>
                <li>
                  <Link href="/applications" className="hover:text-[var(--fg)]">Applications</Link>
                </li>
                <li>
                  <Link href="/docs" className="hover:text-[var(--fg)]">Documentation</Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[var(--fg-faint)]">
                BuildKRE
              </div>
              <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
                <li>
                  <a
                    href="https://www.buildkre.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--fg)]"
                  >
                    <span>buildkre.com</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.buildkre.com/products"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--fg)]"
                  >
                    Products
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.buildkre.com/communities"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--fg)]"
                  >
                    Communities
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.buildkre.com/open-source"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--fg)]"
                  >
                    Open Source
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.buildkre.com/labs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--fg)]"
                  >
                    Labs
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[var(--fg-faint)]">
                Elsewhere
              </div>
              <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
                <li>
                  <a
                    href="https://github.com/imdevanshrajesh/buildkre-ai-dev-stack"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--fg)]"
                  >
                    <span>Skills Repo</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/buildkre"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--fg)]"
                  >
                    BuildKRE GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://discord.gg/uGFcuqmn6u"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--fg)]"
                  >
                    Discord
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] py-6 text-xs text-[var(--fg-faint)]">
          <span>MIT License · Buildkre Skills</span>
          <span className="font-mono">Part of buildkre.com</span>
        </div>

        <div
          aria-hidden="true"
          className="font-display select-none overflow-hidden whitespace-nowrap pt-4 text-center text-[clamp(3.2rem,14vw,10.5rem)] font-extrabold leading-[0.76] tracking-[-0.055em] text-[var(--line)]"
        >
          buildkre skills
        </div>
      </div>
    </footer>
  );
}
