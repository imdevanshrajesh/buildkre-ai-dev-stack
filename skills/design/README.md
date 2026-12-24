# UI/UX & Frontend Design Skills

Third-party design skills are installed from their official upstreams via `./scripts/install.sh --category design`. Also includes the custom Buildkre `scroll-product-showcase` skill (`skills/design/scroll-product-showcase/SKILL.md`).

| Skill | Upstream Repository | License | Installer | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `frontend-design` | https://github.com/anthropics/skills | Apache-2.0 | Vercel Skills CLI (`--copy`) | `skills/frontend-design/SKILL.md` |
| `ui-ux-pro-max` | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | MIT | `npx ui-ux-pro-max-cli init --ai antigravity` | Requires Python 3 for bundled `search.py` |
| `impeccable` | https://github.com/pbakaus/impeccable | Apache-2.0 | `npx impeccable install` | Project-scoped; explicitly supports Google Antigravity |
| `scroll-product-showcase` | `skills/design/scroll-product-showcase/SKILL.md` | MIT | `buildkre install --skill scroll-product-showcase` | Native; Apple-style 3D scrollytelling product previews & stage prompts |
