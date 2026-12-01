<p align="center"><img src="docs/showcase/redthread-hero.jpg" alt="Redthread app screens, design render" width="520"></p>

<p align="center"><sub>Design render built from the app's own screenshots. All data shown is sample data.</sub></p>

# Redthread (study build)

A streetwear shopping app for Android and iOS (React Native 0.88), built by Abdelrahman Walaa as a portfolio study of a public fashion-app design. See CREDITS.md for the reference, fonts and photos.

**It is local only.** No store, no payment provider, no courier, no real accounts. Everything below runs on the device and says so on screen.

## What works
- Onboarding, then Join the club / Sign in. Accounts are stored on the device only. The password is kept as a simple non-cryptographic hash and checked locally. There is no reset.
- Explore: category circles (Men, Women, Winter; Kids is an honest empty state because no licensed kids photography was used), New in, Shop by type, all pieces.
- Search with live text matching, and a Make it yours filter sheet: size, price range, colour, in stock only, new in only. Sold-out sizes are ignored by the size filter.
- Product page with colour and size. A size is required and sold-out sizes cannot be chosen.
- Bag with quantity steppers (max 5 per line), remove, promo code (THREAD10, 10%), free shipping from $150 otherwise $9.
- Checkout: shipping address with per-field errors, payment goes through a test-mode gateway that makes no real charge. No card is asked for.
- Order confirmation and tracking. There is no courier, so status moves only when you press "Advance status (simulation)".
- Favourites, profile, order list, reset of local data. Data persists in SQLite on the device (orders, order lines and addresses are real tables). Redux Toolkit holds the app state.

## What is not real
- Prices, stock, sizes and colour options are sample data. Other colours are options only: the photo always shows the first colour, and the app says so.
- No emails, receipts, payments, delivery or push notifications.

## Differences from the reference
This is my own implementation, not a copy. The reference is photo-led with cut-out models on coloured circles. Redthread uses licensed street and fashion photos in circles and arches on tinted rings, so the look is similar but not identical. The reference's Kids range, per-product model shots and its exact illustrations are not reproduced. The type is Syne and Archivo, not the reference's typeface. Screens drawn from small thumbnails (filter sheet, order tracking, confirmation, orders list, favourites empty state) are my interpretation. Nothing here claims an exact match.

## Run
```
npm install
npx react-native start
npx react-native run-android
```
Tests: `npm test` (25 tests: catalogue, filters, bag, promo maths, checkout validation, order stages, local account, and screen flows through the rendered component tree).

## Verification status
Verified: unit and component tests; headless-browser renders of every screen at 390x844 and 360x640, including scroll ends (docs/screens); per-text-node contrast measured on those renders (every text node 4.5:1 or better except the dimmed label of a sold-out size, a disabled control); a release APK builds.
Not verified: any real device or emulator, iOS, store submission, system font scaling, a screen reader, landscape. Screenshots come from the React Native Web preview of the same components, not from an Android device.

## Showcase

<p align="center">
<img src="docs/showcase/redthread-series1.jpg" alt="Redthread screen render" width="320">
<img src="docs/showcase/redthread-series2.jpg" alt="Redthread screen render" width="320">
</p>

### Tests and structure

<p align="center"><img src="docs/showcase/redthread-evidence.jpg" alt="Redthread source structure and automated test results" width="640"></p>

<sub>The test counts in the image come from a real run of this repo's test suite. See COVERAGE.md for what is and is not covered. Personal portfolio build, sample data only.</sub>
