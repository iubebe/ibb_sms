# First setup screen — 30/10/2026

Main doc: `ibb_shop_backend/docs/30102026/shop_type_setup.md`.

- New `/setup` page (`src/features/setup/`): pick shop type (options in `shop-types.ts`) and name the shop, then `POST /branch/setup`.
- `ProtectedRoute` (`src/features/auth/route-guards.tsx`) sends an **admin** to `/setup` while `setupCompleted` is false; this covers a fresh install and existing shops after upgrade. `SetupRoute` guards the page (admin only, redirects away once set up). Staff/cashier are not blocked.
- If the branch request fails the admin is not locked out (only a successful "not set up" answer redirects).
- Build passes; lint shows only existing warnings. Not browser-tested against the backend yet.
- Next: let admin change shop type from `/shop`; add new types to `shop-types.ts`.
