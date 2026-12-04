# Redthread (study build)

A streetwear shopping app for Android and iOS (React Native 0.88), built by Abdelrahman Walaa as a portfolio study of a public fashion-app design. See CREDITS.md for the reference, fonts and photos.

**Mostly local.** No store, no courier, no real accounts. Payments have two paths: a built-in local gateway (default) and a Tap Payments integration in sandbox (test) mode. Everything below says so on screen.

## What works
- Onboarding, then Join the club / Sign in. Accounts are stored on the device only. The password is kept as a simple non-cryptographic hash and checked locally. There is no reset.
- Explore: category circles (Men, Women, Winter; Kids is an honest empty state because no licensed kids photography was used), New in, Shop by type, all pieces.
- Search with live text matching, and a Narrow it down filter sheet: size, price range, colour, in stock only, new in only. Sold-out sizes are ignored by the size filter.
- Product page with colour and size. A size is required and sold-out sizes cannot be chosen.
- Bag with quantity steppers (max 5 per line), remove, promo code (THREAD10, 10%), free shipping from $150 otherwise $9.
- Checkout: shipping address with per-field errors. Payment goes through a gateway interface with two implementations: a local gateway that makes no charge (default), and a Tap Payments integration (sandbox mode). With Tap, a small Node server (`server/`) creates the charge, the app opens Tap's hosted checkout page, then polls the charge and shows success, declined, cancelled, timeout, network and failed states. Card details are entered on Tap's page, never in the app.
- Order confirmation and tracking. There is no courier, so status moves only when you press "Advance status (simulation)".
- Favourites, profile, order list, reset of local data. Data persists in SQLite on the device (orders, order lines and addresses are real tables). Redux Toolkit holds the app state.

## What is not real
- Prices, stock, sizes and colour options are sample data. Other colours are options only: the photo always shows the first colour, and the app says so.
- No emails, receipts, delivery or push notifications. Tap runs in sandbox mode only: no real money moves. The integration is covered by automated tests (client and server, with Tap's API faked). Separately, one sandbox charge was run against Tap's real API with Tap's test card (token API, then Tap's 3-D Secure test page) and reached status CAPTURED: see `docs/evidence/tap-captured-charge.json`. That charge was made on Tap's shared sandbox merchant, not a merchant account of mine, and not through the app's own screens. The app's hosted-checkout flow itself was not completed end to end in a browser. The `docs/screens/tap-*.png` images show the app's checkout states against a local stand-in server, not live Tap responses.

## Payments setup (Tap, sandbox)
Copy `.env.example` to `.env`, set `TAP_SECRET_KEY` to your own Tap test secret key, run `node server/index.js`, and set `PAYMENT_API_URL` in `src/config.ts` to the server address. Keys are never committed.

## Differences from the reference
This is my own implementation, not a copy. The reference is photo-led with cut-out models on coloured circles. Redthread uses licensed street and fashion photos in circles and arches on tinted rings, so the look is similar but not identical. The reference's Kids range, per-product model shots and its exact illustrations are not reproduced. The type is Syne and Archivo, not the reference's typeface. Screens drawn from small thumbnails (filter sheet, order tracking, confirmation, orders list, favourites empty state) are my interpretation. Nothing here claims an exact match.

## Run with Expo

Use Node.js 22.13+ (or 24.3+) and Expo Go compatible with Expo SDK 58.

```sh
npm ci
npm start
```

Open the QR code in Expo Go on iOS or Android. Use the same network as Metro,
or try `npm start -- --tunnel` if the phone cannot reach your computer.
Run `npm run web` for the browser, `npm run export` to export Android, iOS,
and web bundles, or `npm test -- --runInBand` to run the local tests.

Expo Go uses Expo SQLite for native persistence. The same order, order-line,
address and key/value schema is retained; data is stored in the Expo Go app
container and does not migrate from a previous standalone Android installation.
The web version stores this demo data in browser local storage. Do not enter
real credentials or payment details. Checkout uses the included test gateway
by default, and does not need a server or secrets for this demo.

### Legacy bare Android checkout

The original Android source is still available. For that target use
`npm run legacy:start` and `npm run legacy:android`. The Expo Go and export
commands do not regenerate or install a standalone native project. Do not run
`expo prebuild --clean` in this working tree because it replaces the tracked
legacy Android source.

## Verification status

The Expo SDK 58 configuration exports Android, iOS and web bundles. The web
export was exercised in Chromium: onboarding, catalogue search, choosing a
size, adding an item to the bag and restoring the bag after a page reload.
The Jest tests also cover the checkout simulation and SQL persistence. This
demo was not tested with Expo Go on a physical phone or emulator, or packaged
as a new standalone Expo build.

The legacy screenshots in `docs/screens` came from a React Native Web preview,
not a physical Android device.
