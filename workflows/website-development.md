# Workflow B: Website Development

Use this workflow for marketing sites, landing pages, portfolios, and content-driven web interfaces in Next.js + React + TypeScript.

## Recommended Skills & Tools
- Skills: `/frontend-design`, `/ui-ux-pro-max`, `/impeccable`, `/scroll-product-showcase` (for scroll-driven 3D product previews)
- Tools: `shadcn/ui`, `Magic UI` / `React Bits` (check licenses), `GSAP` / `Three.js` / `Rive` (client-only), `Playwright`, `Lighthouse`
- MCP: `chrome-devtools-mcp` (or Antigravity `/browser`)

## Steps

1. **Establish Visual Direction (`/frontend-design` + `/ui-ux-pro-max`)**
   - Ground aesthetic choices in the actual brand and content (no generic SaaS templates).
   - Define the **design system**: 4-6 named color tokens (light/dark if required), typography scale and font pairings, spacing rhythm, and elevation/border rules.
   - Initialize `PRODUCT.md` and `DESIGN.md` via `/impeccable init` and `/impeccable document`.
2. **Component Architecture**
   - Scaffold accessible primitives with `shadcn/ui` (`components/ui/`).
   - Keep static/editorial sections as React Server Components; isolate interactive animations (GSAP `useGSAP()`, Three.js WebGL, Rive) inside `"use client"` boundaries.
   - Define **responsive behavior** explicitly for mobile (`375px`), tablet (`768px`), and desktop (`1280px+`).
3. **Build & Refine (`/impeccable`)**
   - Run targeted critique passes: `/impeccable critique <section>`, `/impeccable audit <page>`, and deterministic checks (`npx impeccable detect src/`).
   - Verify keyboard navigation, focus states, semantic headings, and color contrast (WCAG >= 4.5:1).
4. **Visual & Performance Verification**
   - Inspect live rendered pages across breakpoints using Antigravity `/browser` (`chrome-devtools-mcp`) or Playwright screenshots.
   - Run `lighthouse` against a production build (`npm run build && npm start`) to verify Performance, Accessibility, Best Practices, and SEO scores.
