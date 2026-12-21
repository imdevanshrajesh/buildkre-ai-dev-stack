"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BuildkreSymbol } from "./buildkre-logo";
import { HalftoneWordmark } from "./halftone-wordmark-footer";

export function SiteFooter() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    function syncTheme() {
      const attr = document.documentElement.getAttribute("data-theme");
      setTheme(attr === "light" ? "light" : "dark");
    }
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <footer className="mt-24 border-t border-[var(--line)] bg-[var(--bg)] pt-16">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[1.2fr_1fr] md:items-start md:gap-16">
          <div className="grid max-w-[22rem] gap-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-[var(--fg)]">
              <BuildkreSymbol className="h-7 w-7" />
              <span className="font-display text-[1.02rem] font-bold tracking-[-0.03em]">
                Buildkre
              </span>
              <span className="font-mono text-xs font-medium tracking-[0.04em] text-[var(--fg-muted)]">
                Skills
              </span>
            </Link>
            <p className="font-serif-editorial text-[1.35rem] leading-[1.35] text-[var(--fg-muted)]">
              Building what comes next.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <p className="mb-3.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-[var(--fg-faint)]">
                Navigate
              </p>
              <ul className="grid gap-2 text-sm text-[var(--fg-muted)]">
                <li>
                  <Link href="/" className="transition-colors hover:text-[var(--fg)]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/stack" className="transition-colors hover:text-[var(--fg)]">
                    Development Stack
                  </Link>
                </li>
                <li>
                  <Link href="/skills" className="transition-colors hover:text-[var(--fg)]">
                    Skills
                  </Link>
                </li>
                <li>
                  <Link href="/integrations" className="transition-colors hover:text-[var(--fg)]">
                    Integrations
                  </Link>
                </li>
                <li>
                  <Link href="/applications" className="transition-colors hover:text-[var(--fg)]">
                    Applications
                  </Link>
                </li>
                <li>
                  <Link href="/docs" className="transition-colors hover:text-[var(--fg)]">
                    Documentation
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="mb-3.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-[var(--fg-faint)]">
                Build
              </p>
              <ul className="grid gap-2 text-sm text-[var(--fg-muted)]">
                <li>
                  <a
                    href="https://www.buildkre.com/products"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--fg)]"
                  >
                    Products
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.buildkre.com/communities"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--fg)]"
                  >
                    Communities
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.buildkre.com/open-source"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--fg)]"
                  >
                    Open Source
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.buildkre.com/labs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--fg)]"
                  >
                    Labs
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="mb-3.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-[var(--fg-faint)]">
                Elsewhere
              </p>
              <ul className="grid gap-2 text-sm text-[var(--fg-muted)]">
                <li>
                  <a
                    href="https://www.buildkre.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--fg)]"
                  >
                    buildkre.com
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/imdevanshrajesh/buildkre-ai-dev-stack"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--fg)]"
                  >
                    Skills GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/buildkre"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--fg)]"
                  >
                    BuildKRE GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://discord.gg/uGFcuqmn6u"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--fg)]"
                  >
                    Discord
                  </a>
                </li>
                <li>
                  <a
                    href="https://labs.buildkre.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[var(--fg)]"
                  >
                    Labs
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-2 border-t border-[var(--line)] pt-5 text-[0.88rem] text-[var(--fg-faint)] md:flex-row">
          <p>© 2026 BuildKRE</p>
          <p>Curated selection of third-party &amp; open-source developer tools · MIT CLI</p>
        </div>
      </div>

      <div className="relative mt-6 w-full overflow-hidden leading-[0]">
        <HalftoneWordmark
          wordmark="buildkre"
          preset={theme === "light" ? "paper" : "night"}
          palette={
            theme === "light"
              ? { background: "transparent", ink: "#161513", warm: "#c2361c" }
              : { background: "transparent", ink: "#f0ede6", warm: "#e9762b" }
          }
        />
      </div>
    </footer>
  );
}
