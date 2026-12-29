# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Club golfers and disc golfers who play on weekends and carry a phone on the course. Two jobs bring them here:

- During the round: know the yardage before they swing and keep the score without paper (Golf GPS).
- After the round: turn a clip of their swing or throw into something worth sharing, with the flight drawn on it (Tracer).

Most visitors arrive from search on a guide, comparison, handicap or Sunday post page, not on the home page. Secondary readers: people deciding between tracer or GPS apps, and existing users looking for support, manual tracing help or the legal pages.

## Product Purpose

sundaystroke.com is the home of the SundayStroke brand, a family of two separate phone apps (Tracer for iPhone and Android, Golf GPS for iPhone):

- **SundayStroke Tracer** (App Store name "SundayStroke: Golf Ball Tracer", id 6821717424). Draws the flight of a golf ball or disc onto a video. It finds the strike and follows the ball on its own; the Disc golf shot type follows a disc from the frame where it is marked. No tripod needed: the line stays anchored when the phone moves. Looks, motion effects and landing effects; manual correction when tracking misses. On Android it is `com.sundaystroke.app` on Google Play, with the same features. Free with limited watermarked saves; Premium removes the watermark and unlocks more looks and effects.
- **SundayStroke Golf GPS** (App Store name "SundayStroke: GPS & Scorecard", id 6762449303, home-screen name "Golf GPS"). Yardages to the Target and the pin on a satellite map of each hole, a movable Target for layups, a scorecard that adds up, saved rounds. Free with no ads. Golf GPS Pro adds an estimated handicap, stats and shot tracking. Also has its own site at golfgps.ai.

Success: a visitor understands which app does what within seconds, sees each app working, and taps through to the right App Store listing. Search readers get a clear, trustworthy answer and find the app that does the job.

## Positioning

A family of golf apps that find things for you: Tracer finds the ball in your video, Golf GPS finds your yardage on the hole. Tracer covers golf and disc golf in one app, works handheld, and lets you try everything before paying. Golf GPS gives yardages you can correct, a round that finishes itself, and never an invented number.

## Operating Context

Visitors read on a phone more than a desktop, often from a search result, sometimes on the course. Store links carry campaign tokens (`src/data/campaigns.ts`). Content pages (learn guides, comparisons, handicap explainer and calculator, the weekly Sunday post) are generated in part by automated pipelines in this repo and must keep their structure, schema and SEO metadata.

## Capabilities and Constraints

- Astro 4 static site, Tailwind 3, deployed to GitHub Pages from `main`.
- Frozen pages (privacy, terms, support, community, manual tracing) keep their exact text; only the owner approves changes. The owner asked for fuller support, community and manual tracing pages on 2026-12-27.
- Copy rules: target "shot tracer" and "golf shot tracer" hard in titles, H1s and metadata (owner decision, 2026-12-20); no prices outside `/pricing/`, `/pricing.md` and the llms files; no "AI" claims about the apps; never claim nothing is uploaded; Tracer does not measure distance (the distance label shows the number the user types); the Golf GPS handicap is an estimate, not an official Handicap Index.
- Each app is its own free download; never present them as one app.

## Brand Commitments

- Name: SundayStroke. App names as above.
- App icon marks (binding): the same reticle brackets locked onto a cyan ball (Tracer) or a pink green with cup and ball (Golf GPS). Owner prefers the Golf GPS icon and is open to improving the Tracer one. Sources: `GolfGPS/docs/design-system/floodlit/assets/GolfGPSIcon/`, `tracer/AppIcons/`.
- Accent split: Tracer is the blue app, Golf GPS the pink one.
- Voice: short two-beat declaratives ("Ball found. Flight drawn."), second person, buttons as verbs in sentence case, no emoji.
- Imagery: real footage and real satellite holes only.
- The apps use the "Floodlit" design system (dark, volt cyan, flare pink, Unbounded/Geist). The owner chose a new visual world for the website on 2026-12-20; the site does not have to wear Floodlit, but must sit comfortably next to the icons and store art.

## Evidence on Hand

- Traced clips and stills: `public/media/learn/`, `public/media/home/`, `public/media/tracer/app-preview.mp4` (approved preview video v7), `public/media/tracer/screens/*.webp` (App Store screenshots), `public/media/tracer/{steps,features,effects}/*.webp` (app captures and effect tiles from the tracer repo), `public/media/golf-gps/features/*.webp`.
- Golf GPS app captures: `public/media/golf-gps/`.
- Final Tracer store screenshots (1320x2868): `store/screenshots/export/{iphone-6.9,disc-golf/iphone-6.9}` in the tracer repo; raw app captures: `store/screenshots/public/screenshots/apple/iphone/en`. Read both from its `origin/main`, because the local checkout is usually stale.
- Cleared raw footage: `~/my/store-footage/` (see its README for rights).
- No testimonials, ratings, press or user counts may be invented. The legacy "Ace Trace" ratings belong to a different listing and must not be shown as this app's.

## Product Principles

1. Show the app doing its job before describing it.
2. Two apps, one family: always clear which app does what.
3. Never invent a number, a claim or a review.
4. Serve the search reader first on content pages; promotion comes after the answer.
