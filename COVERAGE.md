# Redthread: reference coverage

How each board of the reference design (15 boards, fashion e-commerce case study by another designer, see CREDITS.md) maps to this build. "Reproduced" means a working local screen, not a mockup. Sample data is labelled in the app.

| # | Board | In this build |
|---|-------|---------------|
| 01 | Cover hero (hand holding phone) | Presentation only. Not an app screen; not reproduced. |
| 02 | "Zara Fashion" project intro | Presentation only. Not reproduced. |
| 03 | Main page: Product Details, Explore "Dress for the week.", grid "Good finds." | Reproduced: `product` (size selector, colour options, Add to bag), `explore` (category circles, edits, category list), `list` (grid with filter & sort chips). Like count (49) is not reproduced: no fake social metrics. |
| 04 | Sign in / Join the club / Reset password | Reproduced: `signin`, `signup` with local device-only accounts. Reset password is not possible without a server; the app says so instead of pretending. "Continue with Apple" is marked not available. |
| 05 | Problems / solutions write-up | Presentation only. Not reproduced. |
| 06 | "Make it yours." filter & sort bottom sheet | Reproduced: `Filter` sheet (category, kind, size, colour, price, only new, sort) driven by tested `filterProducts`. |
| 07 | Onboarding "Discover your style, own every moment" | Reproduced: `onboarding` with the same tagline and a local-study notice. |
| 08 | Checkout: bag "Your picks.", review "One last look.", delivery "Send it here.", new address "A new destination.", payment "Your way to pay." | Reproduced as the real 3-step checkout (this batch). Bag has per-line qty, remove and Move to wishlist, promo code (THREAD10), totals. Delivery step has a device-only address book (labels Home/Studio/Other, default address, delete, add form with validation, set-as-default). Review shows pieces, address with Change, totals, Place order. Not reproduced, deliberately: the reference's saved VISA card UI and "Add a credit or debit card" - this build has no payment provider and never asks for card data. Card/Apple Pay/PayPal rows are shown but marked "Not available" and explain why on tap. Payment is labelled as a test gateway (simulated). Also not reproduced: tax line (no tax rules in sample data), "Edit bag"/"Edit" quick links, delivery-date estimate, "Secure checkout / free returns" caption, Terms of Sale link. |
| 09 | Wishlist "Love it? Save it." + My orders "Your style, tracked." | Reproduced: `favs` (heart from any piece, Move to wishlist from bag). `orders` lists orders with stage; the status advances only via a visible simulation button, no fake courier. "Move to bag" from wishlist and order filtering tabs (All / On the way / Delivered) are not reproduced. |
| 10 | Process of order: confirmation "Great style incoming.", orders list, order detail with timeline and receipt | Reproduced: `ordered` confirmation (order number, "Nothing was charged and nothing will ship"), `order` detail with stage timeline, pieces, totals. Not reproduced: email confirmation ("We've sent the details"), carrier tracking number, "View receipt", "Need help with this order?", arrival date estimate. |
| 11 | Product Details with colour thumbnails + My account "Hey, Alex." (Orders / Wishlist / Addresses stats, account rows, Make it personal, Sign out) | Product detail reproduced (colour picker shows swatches; the app states the photo shows the first colour only). `profile` reproduced with real counts (Orders, Saved, In bag), My orders, Favourites, Reset local data, Sign out. Not reproduced: Personal details / Payment methods / Settings rows (no server account), "Make it personal" promo card, Addresses stat (addresses live inside checkout). |
| 12 | Outcome statement | Presentation only. Not reproduced. |
| 13 | Explore variants + Search (recently searched, trending chips, promo card) + grid | `explore` and grid reproduced. `search` reproduces live search across the catalogue. Recently searched (local, last 6, clearable) and "Browse by type" chips (catalogue types, labelled as not live trends) are now built. Not reproduced: "Colour outside the lines" promo card. |
| 14 | Home hero (ZARA logo, category circles, featured product carousel with Add to cart) | Partially reproduced: `explore` carries the category circles and edits. A Featured carousel with size pills and inline Add to bag is now on `explore` (size required, sold-out sizes struck through). Not reproduced: the logo hero artwork; the inline add uses the first colour and asks for a size, colour choice stays on the product screen. Notifications bell is not reproduced (no notifications exist). |
| 15 | "Thanks for watching" | Presentation only. Not reproduced. |

## Honesty notes
- No fake clients, reviews, ratings or metrics anywhere in the app.
- Payment is sample-only: test gateway only (simulated); card and wallets visibly unavailable. No screen asks for card or bank data.
- The reference's photography could not be reused; CC0 photos are credited per file in CREDITS.md. Product names describe what the photo shows.
- Presentation boards (01, 02, 05, 12, 15) are design-case framing, not app screens.

## Platform layer (added)
- Redux Toolkit holds app data (`src/redux.ts`). TypeScript throughout.
- SQLite via op-sqlite (`src/db.ts`): orders, order lines and addresses are real tables, the rest key/value rows, writes in a transaction with rollback. The SQLite file is not encrypted. Jest runs the same code on Node's built-in SQLite. The web preview uses AsyncStorage.
- Payment: `PaymentGateway` interface and `TestGateway` (`src/gateway.ts`). Checkout charges the order total through it before the order is saved. It approves, declines totals ending in .13, limits at $5,000, and is idempotent. No real provider, card data or network is involved.
- Tests: 39 Jest tests (4 new platform tests against real SQLite). There is no UI test for a declined payment.
- Not present: React Navigation (the app has its own stack in App.tsx), push or local notifications, tablet layout, Firebase or other real accounts. Nothing is tested on a device.
