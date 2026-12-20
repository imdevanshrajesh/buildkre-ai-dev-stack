# [Project Name]

[One-sentence description of what this project does and who it is for.]

## Features

- [Feature 1]
- [Feature 2]
- [Feature 3]

## Tech Stack

- **Framework**: Next.js (App Router), React, TypeScript
- **Database & Auth**: Supabase
- **Styling**: Tailwind CSS, shadcn/ui
- **Deployment**: Vercel

## Prerequisites

- macOS / Linux
- Node.js `>= 22.x`
- Package manager (`npm` / `pnpm`)
- Supabase CLI (if running local database)

## Installation

```bash
git clone https://github.com/[org]/[repo].git
cd [repo]
npm install
cp .env.example .env.local
```

## Environment Variables

| Variable | Required | Scope | Description |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Client | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Client | Supabase publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server only | Privileged server key (never expose to client) |

## Development

```bash
npm run dev       # Start local development server
npm run lint      # Run ESLint
npm run test      # Run unit/integration tests
npm run build     # Create production build
```

## Documentation

- [Architecture](ARCHITECTURE.md)
- [API Reference](API.md)
- [Security Policy](SECURITY.md)
- [Contributing](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

## License

[License Name — e.g. MIT]
