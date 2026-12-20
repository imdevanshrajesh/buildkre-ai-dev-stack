# Performance Tooling

## Lighthouse (`GoogleChrome/lighthouse`)
- **License**: Apache-2.0 | **Latest Verified**: `v13.9.0` (2026-12-17)
- **Install**: `npm install -g lighthouse` (requires local Google Chrome / Chromium)
- **Example Audit**:
  ```bash
  lighthouse http://localhost:3000 --output html --output json --output-path ./lighthouse-report
  ```
- Always run Lighthouse against a **production build** (`npm run build && npm start`), never `next dev`.
