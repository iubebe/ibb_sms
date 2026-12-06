# Security update: dependencies, Node and nginx

Date: 01122026. Main doc: `ibb_shop_backend/docs/01122026/security_update.md`. Findings: `ibb_shop_release/docs/01122026/cve_audit.md`.

- `pnpm update` (direct ranges in `package.json` raised, includes react-router 8.5.3 and newer Radix packages), `pnpm audit` now clean.
- `Dockerfile`: Node 24.22.3 (also `volta.node`), `nginx:1.27-alpine` -> `nginx:1.30.8-alpine`.
- Verified: lint, build, Docker build; container serves `/`, SPA routes, assets and `env.js`; headless Chrome renders the "cannot connect" screen (no backend attached).
- Pending: browser check of real flows against a backend (dialogs, selects, tabs and switches use the updated Radix packages), commit, release.
