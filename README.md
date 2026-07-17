# Wrestling Seat Finder

A static web app that ranks arena sections by **ROI** — view quality vs. what
you would expect at that price tier — for every WWE, AEW, and TNA event
through the end of 2026. Faction-themed by promotion.

## Getting started

Open `index.html` directly in a browser. No build step, no server, no
dependencies. Everything is vanilla HTML / CSS / JS.

## Files

- `index.html` — single-page app shell
- `style.css` — layout plus three faction themes via `body[data-faction=…]`
- `data.js` — event schedule, venues, and reusable seating templates
  (snapshot dated in `SNAPSHOT_DATE`)
- `app.js` — hash router, ROI scoring, SVG arena rendering, section table

## How ROI is scored

Every section carries curated attributes: ring distance, hard-cam side,
camera-facing side, entrance-ramp visibility, video-screen visibility,
obstructions, and a price tier (1 = nosebleed, 5 = ringside). The formula:

    view = 100 − 60·ringDistance
              + 12 if hard-cam side
              + 8  if camera-facing
              + 8  if entrance visible
              + 6  if screen visible
              − 25 if obstructed
    expected = 25 + 15·priceTier            # T1 → 40, T5 → 100
    roi      = view − expected

Positive ROI = the section punches above its price tier. Top 3 sections per
event get a **Sleeper Pick** badge.

## Data caveats

Section layouts are **illustrative templates**, not exact venue maps. Event
schedules follow public announcements as of the snapshot date in `data.js`;
some late-2026 PPVs are marked `tentative: true` where the promotion has not
yet confirmed date or venue. Always cross-check with your ticket vendor
before purchase.

## Updating the dataset

Edit `data.js`:

- Add events to the `events` array (each needs `promotion`, `type`, `date`,
  `venueId`).
- Add venues to `venues` — each references a `venueTemplates` key
  (`small_arena`, `mid_arena`, or `stadium`).
- Adjust section attributes in `venueTemplates` to override the defaults
  for a specific real venue.
- Bump `SNAPSHOT_DATE` so the footer reflects the update.
