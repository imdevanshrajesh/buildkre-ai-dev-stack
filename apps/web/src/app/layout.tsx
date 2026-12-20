import type { Metadata } from "next";
import "./globals.css";
import type { ApplicationEntry, McpServerEntry, SkillEntry } from "@buildkre/catalogue";
import type { PaletteItem } from "@/components/command-palette";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSharedCatalogue } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Buildkre Skills — Developer Stack, Skills & Tools",
  description:
    "Curated agent skills, MCP integrations, Docker Sandboxes setup, and official applications directory by BuildKRE.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const catalogue = getSharedCatalogue();

  const paletteItems: PaletteItem[] = [
    { id: "nav-home", title: "Home", subtitle: "Buildkre Skills overview & CLI quickstart", group: "Pages", href: "/" },
    { id: "nav-stack", title: "Development Stack", subtitle: "All agents, skills, tools & MCP servers", group: "Pages", href: "/stack" },
    { id: "nav-skills", title: "Skills", subtitle: "Browse skills by category", group: "Pages", href: "/skills" },
    { id: "nav-int", title: "Integrations", subtitle: "MCP servers & Docker Sandboxes (sbx)", group: "Pages", href: "/integrations" },
    { id: "nav-apps", title: "Applications", subtitle: "27 curated desktop & web applications", group: "Pages", href: "/applications" },
    { id: "nav-docs", title: "Documentation", subtitle: "Architecture, CLI, Docker Sandboxes & Vercel", group: "Pages", href: "/docs" },
    { id: "ext-buildkre", title: "buildkre.com", subtitle: "Official BuildKRE website", group: "Pages", href: "https://www.buildkre.com", external: true },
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Source+Sans+3:ital,wght@0,400;0,500;0,600;1,400&family=Source+Serif+4:wght@400;500;600&family=Syne:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--fg)] antialiased">
        <SiteHeader paletteItems={paletteItems} />
        <main className="mx-auto max-w-[1180px] px-5 pb-20 pt-8 sm:px-10 sm:pt-14">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
