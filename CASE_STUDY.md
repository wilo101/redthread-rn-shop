# Redthread: case study

It is my own code and has no client.

**Goal.** Rebuild the main shopping loop as a working local app: browse, search, filter, choose size and colour, bag, checkout, track.

**Decisions.**
- Logic is plain TypeScript in src/logic.ts, separate from screens, so the filter, bag and checkout rules are testable without a UI. 31 tests cover them and the main screen flows.
- Money is rounded to cents at every step and tested (promo, shipping threshold).
- card and wallet options are shown as not available and say why), and a review step before placing.
- Order tracking has no fake courier.
- Photography: the reference's own images could not be used, so I used CC0 photos from Wikimedia Commons and named each one. Product names describe what the photo shows. Other colours are options only and the app says the photo shows the first colour.
- Kids is empty on purpose: I did not use photos of identifiable children.

**Problems found while testing.** The size filter first counted sold-out sizes as available. Tests now cover it. A mid-sentence text join broke test lookups, fixed by building labels as one string.

The screenshots are from the web preview of the same components.
