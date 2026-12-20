import type { Metadata } from "next";
import "./globals.css";
import type { ApplicationEntry, McpServerEntry, SkillEntry } from "@buildkre/catalogue";
import type { PaletteItem } from "@/components/command-palette";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSharedCatalogue } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Buildkre — Complete Developer Ecosystem",
  description:
    "Curated development environment, verified agent skills, MCP integrations, Docker Sandboxes setup, and official applications directory.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const catalogue = getSharedCatalogue();

  const paletteItems: PaletteItem[] = [
    { id: "nav-home", title: "Home", subtitle: "Ecosystem overview & CLI quickstart", group: "Pages", href: "/" },
    { id: "nav-stack", title: "Development Stack", subtitle: "All agents, skills, tools & MCP servers", group: "Pages", href: "/stack" },
    { id: "nav-skills", title: "Agent Skills", subtitle: "Browse skills by category", group: "Pages", href: "/skills" },
    { id: "nav-int", title: "Integrations", subtitle: "MCP servers & Docker Sandboxes (sbx)", group: "Pages", href: "/integrations" },
    { id: "nav-apps", title: "Applications Directory", subtitle: "27 curated desktop & web applications", group: "Pages", href: "/applications" },
    { id: "nav-docs", title: "Documentation", subtitle: "Architecture, CLI, Docker Sandboxes & Vercel", group: "Pages", href: "/docs" },
    ...(catalogue.skills.skills as SkillEntry[]).map((s) => ({
      id: `skill-${s.id}`,
      title: s.name,
      subtitle: `${s.category} · ${s.purpose}`,
      group: "Skills" as const,
      href: `/skills/${s.id}`,
    })),
    ...(catalogue.mcp.servers as McpServerEntry[]).map((m) => ({
      id: `mcp-${m.id}`,
      title: m.name,
      subtitle: m.antigravity_note || m.latest_version || "MCP integration",
      group: "Integrations" as const,
      href: "/integrations",
    })),
    ...(catalogue.applications.applications as ApplicationEntry[]).map((a) => ({
      id: `app-${a.id}`,
      title: a.name,
      subtitle: `${a.category} · ${a.platforms.join(", ")}`,
      group: "Applications" as const,
      href: a.url,
      external: true,
    })),
  ];

  return (
    <html lang="en" data-theme="dark">
      <body className="linear-spotlight min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased">
        <SiteHeader paletteItems={paletteItems} />
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
