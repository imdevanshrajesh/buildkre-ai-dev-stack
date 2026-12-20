# Website Development & Vercel Deployment (`apps/web`)

The public companion website lives in `apps/web` and is built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Running Locally

From the repository root:

```bash
npm install
npm run validate:catalogue
npm run dev
```

Open `http://localhost:3000`.

## Building & Typechecking

```bash
npm run lint
npm run build
npm run start
```

All routes (`/`, `/stack`, `/skills`, `/skills/[id]`, `/integrations`, `/applications`, `/docs`) are statically pre-rendered at build time using `packages/catalogue`.

## Deploying to Vercel

Two supported Vercel project configurations work out of the box:

1. **Repository Root (Default — uses `vercel.json`)**:
   - Import the repository into Vercel with Root Directory `.`.
   - Root `vercel.json` runs `npm install`, `npm run build --workspace=apps/web`, and serves `apps/web/.next`.
2. **Workspace Root (`apps/web`)**:
   - Set Vercel's Root Directory to `apps/web` and keep **"Include source files outside of the Root Directory"** enabled so `apps/web` can read `catalog/*.json` and `packages/*` during `next build`.

## Extending the Website Catalogue

- **Add a Skill**: Add a validated entry to `catalog/skills.json` (and custom `SKILL.md` under `skills/` if local).
- **Add an Integration**: Add an MCP server entry to `catalog/mcp-servers.json`.
- **Add an Application**: Add a verified entry with `url`, `domain`, `platforms`, and `platform_verified: true` to `catalog/applications.json`.
- Run `npm run validate:catalogue && npm run build` to verify schema and static generation before committing.
