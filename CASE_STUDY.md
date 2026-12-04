# Redthread: case study

**What it is.** A portfolio study of a streetwear shopping app, built from a public Behance design by other designers (see CREDITS.md). It is my own code and has no client.

**Goal.** Rebuild the main shopping loop as a working local app: browse, search, filter, choose size and colour, bag, checkout, track.

**Decisions.**
- Logic is plain TypeScript in src/logic.ts, separate from screens, so the filter, bag and checkout rules are testable without a UI. 31 tests cover them and the main screen flows.
- Money is rounded to cents at every step and tested (promo, shipping threshold).
- Checkout is three steps: a device-only address book with validation and a default address, a payment step with a local gateway by default ("Test gateway (simulated)") and a Tap Payments sandbox option. The app never asks for card details: with Tap, the card is entered on Tap's hosted page. Card and wallet rows are shown as not available in local mode and say why, and a review step before placing.
- Order tracking has no fake courier. The status advances only by a visible simulation button.
- Photography: the reference's own images could not be used, so I used CC0 photos from Wikimedia Commons and named each one. Product names describe what the photo shows. Other colours are options only and the app says the photo shows the first colour.
- Kids is empty on purpose: I did not use photos of identifiable children.

**Problems found while testing.** The size filter first counted sold-out sizes as available. Tests now cover it. A mid-sentence text join broke test lookups, fixed by building labels as one string.

**Not tested.** Real devices, emulators, iOS, screen readers, font scaling, other browsers. The screenshots are from the web preview of the same components.

**Payments (Tap Payments, sandbox).** The payment step talks to a `PaymentGateway` interface. Besides the local gateway there is a Tap implementation: a small Node server creates the charge with the secret key kept in env (`.env.example` lists names only), the app opens the hosted checkout and polls until the charge is captured, declined, cancelled, times out or fails. Idempotency keys stop double charges. Tap Payments integration (sandbox) is covered by automated tests (12 client and server tests, Tap's API faked). Evidence: a sandbox charge against Tap's real API (test card, token API, 3-D Secure test page) reached CAPTURED, recorded in `docs/evidence/tap-captured-charge.json`. Limits: it used Tap's shared sandbox merchant and was not driven through the app's own screens; the app's hosted-checkout flow was not completed end to end. The `docs/screens/tap-*.png` images show app states against a local stand-in server.
