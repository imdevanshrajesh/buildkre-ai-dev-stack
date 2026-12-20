# Code Quality Tools

## ESLint (`eslint/eslint`)
- **License**: MIT | **Latest Verified**: `v10.17.0` (2026-12)
- **Install**: `npm install --save-dev eslint`
- **Notes**: Uses flat config (`eslint.config.*`). Verify plugin compatibility (`@typescript-eslint`, Next.js ESLint plugins) before upgrading from v9 to v10.

## Prettier (`prettier/prettier`)
- **License**: MIT | **Latest Verified**: `3.10.3` (2026-12-15)
- **Install**: `npm install --save-dev --save-exact prettier`
- **Notes**: Pair with `eslint-config-prettier` so ESLint and Prettier never fight over formatting rules.
