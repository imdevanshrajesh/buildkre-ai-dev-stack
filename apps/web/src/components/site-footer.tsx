import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-[var(--border)] bg-[var(--surface-1)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-[-0.02em] text-[var(--ink)]">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-[4px] bg-[var(--accent)] font-mono text-[10px] font-bold text-white">
              bk
            </span>
            <span>Buildkre</span>
            <span className="text-[var(--ink-tertiary)]">·</span>
            <span className="text-xs font-normal text-[var(--ink-secondary)]">
              Developer Ecosystem
            </span>
          </div>
          <p className="text-xs text-[var(--ink-tertiary)]">
            Shared validated catalogue · Managed locally via{" "}
            <code className="font-mono text-[var(--ink-secondary)]">buildkre</code> · MIT License
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--ink-secondary)]">
          <Link href="/stack" className="hover:text-[var(--ink)]">
            Development Stack
          </Link>
          <Link href="/skills" className="hover:text-[var(--ink)]">
            Skills
          </Link>
          <Link href="/integrations" className="hover:text-[var(--ink)]">
            Integrations
          </Link>
          <Link href="/applications" className="hover:text-[var(--ink)]">
            Applications
          </Link>
          <Link href="/docs" className="hover:text-[var(--ink)]">
            Documentation
          </Link>
          <a
            href="https://github.com/imdevanshrajesh/buildkre-ai-dev-stack"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--ink)]"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
