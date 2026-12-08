# Shop type from config — 31/10/2026

Main doc: `ibb_shop_backend/docs/31102026/shop_type_from_config.md`.

- Removed the `/setup` page, `SetupRoute`, the setup redirect in `ProtectedRoute` and the setup/shop-types hooks. `Branch` now carries `shopType` (read-only, from backend config).
- Build passes; lint clean for touched files.
