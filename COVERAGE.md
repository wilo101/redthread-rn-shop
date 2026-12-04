# Redthread: reference coverage

How each board of the reference design (15 boards, fashion e-commerce case study by another designer, see CREDITS.md) maps to this build. "Reproduced" means a working local screen, not a mockup. Sample data is labelled in the app. Board copy from the reference is described here, not quoted.

| # | Board | In this build |
|---|-------|---------------|
| 01 | Cover hero (hand holding phone) | Presentation only. Not an app screen; not reproduced. |
| 02 | Project intro board | Presentation only. Not reproduced. |
| 03 | Main page: product details, explore grid, category list | Reproduced: `product` (size selector, colour options, Add to bag), `explore` (category circles, edits, category list), `list` (grid with filter and sort chips). The reference's like count is not reproduced: no fake social metrics. |
| 04 | Sign in / join / reset password | Reproduced: `signin`, `signup` with local device-only accounts. Reset password is not possible without a server; the app says so instead of pretending. "Continue with Apple" is marked not available. |
| 05 | Problems / solutions write-up | Presentation only. Not reproduced. |
| 06 | Filter and sort bottom sheet | Reproduced: `Filter` sheet (category, kind, size, colour, price, only new, sort) driven by tested `filterProducts`. |
| 07 | Onboarding tagline screen | Reproduced: `onboarding` with the reference's tagline and a local-study notice. |
| 08 | Checkout: bag, review, delivery, new address, payment | Reproduced as the real 3-step checkout (this batch), with a heading on each step. Bag has per-line qty, remove and Move to wishlist, promo code (THREAD10), totals. Delivery step has a device-only address book (labels Home/Studio/Other, default address, delete, add form with validation, set-as-default). Review shows pieces, address with Change, totals, Place order. Not reproduced, deliberately: the reference's saved card UI and its add-a-card form - this build never asks for card data in the app; the optional Tap sandbox path uses Tap's hosted page. Card/Apple Pay/PayPal rows are shown but marked "Not available" and explain why on tap. Payment is labelled as a test gateway (simulated). Also not reproduced: tax line (no tax rules in sample data), quick edit links, delivery-date estimate, secure-checkout and free-returns caption, terms link. |
| 09 | Wishlist and my orders | Reproduced: `favs` (heart from any piece, Move to wishlist from bag). `orders` lists orders with stage; the status advances only via a visible simulation button, no fake courier. Moving an item back to the bag from the wishlist and the order filtering tabs (All / On the way / Delivered) are not reproduced. |
| 10 | Order confirmation, orders list, order detail with timeline and receipt | Reproduced: `ordered` confirmation (order number, "Nothing was charged and nothing will ship"), `order` detail with stage timeline, pieces, totals. Not reproduced: email confirmation, carrier tracking number, receipt view, help link, arrival date estimate. |
| 11 | Product details with colour thumbnails + my account | Product detail reproduced (colour picker shows swatches; the app states the photo shows the first colour only). `profile` reproduced with real counts (Orders, Saved, In bag), My orders, Favourites, Reset local data, Sign out. Not reproduced: personal details / payment methods / settings rows (no server account), the promo card, the addresses stat (addresses live inside checkout). |
| 12 | Outcome statement | Presentation only. Not reproduced. |
| 13 | Explore variants, search and grid | `explore` and grid reproduced. `search` reproduces live search across the catalogue. Recently searched (local, last 6, clearable) and "Browse by type" chips (catalogue types, labelled as not live trends) are now built. Not reproduced: the reference's promo card. |
| 14 | Home hero (logo, category circles, featured product carousel) | Partially reproduced: `explore` carries the category circles and edits. A featured carousel with size pills and inline Add to bag is now on `explore` (size required, sold-out sizes struck through). Not reproduced: the logo hero artwork; the inline add uses the first colour and asks for a size, colour choice stays on the product screen. The notifications bell is not reproduced (no notifications exist). |
| 15 | Closing board | Presentation only. Not reproduced. |

## Honesty notes
- No fake clients, reviews, ratings or metrics anywhere in the app.
- Payment: local test gateway by default (simulated), plus an optional Tap Payments sandbox path (automated tests, plus one sandbox charge on Tap's shared test merchant that reached CAPTURED, run outside the app screens; see docs/evidence). No app screen asks for card or bank data.
- The reference's photography could not be reused; CC0 photos are credited per file in CREDITS.md. Product names describe what the photo shows.
- Presentation boards (01, 02, 05, 12, 15) are design-case framing, not app screens.

## Platform layer (added)
- Redux Toolkit holds app data (`src/redux.ts`). TypeScript throughout.
- SQLite via op-sqlite (`src/db.ts`): orders, order lines and addresses are real tables, the rest key/value rows, writes in a transaction with rollback. The SQLite file is not encrypted. Jest runs the same code on Node's built-in SQLite. The web preview uses AsyncStorage.
- Payment: `PaymentGateway` interface and `TestGateway` (`src/gateway.ts`). Checkout charges the order total through it before the order is saved. It approves, declines totals ending in .13, limits at $5,000, and is idempotent. `TapGateway` (`src/tapGateway.ts`) with `server/` adds a Tap sandbox path; only the local gateway is the default.
- Tests: 55 Jest tests across app, logic, platform and Tap files (12 Tap client/server tests, 4 Tap checkout UI tests, run per file).
- Not present: React Navigation (the app has its own stack in App.tsx), push or local notifications, tablet layout, Firebase or other real accounts. Nothing is tested on a device.
