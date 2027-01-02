---
name: SundayStroke
description: Two golf iPhone apps shown working at full size, on dark stages for footage and calm light ground for reading.
colors:
  ground: "#f4f5f7"
  surface: "#ffffff"
  chip: "#e9ebef"
  chip-hover: "#dde0e6"
  line: "#dfe2e8"
  line-strong: "#c4c9d2"
  ink: "#0a0c10"
  ink-hover: "#262a33"
  ink-soft: "#505867"
  ink-body: "#2a303a"
  stage: "#060709"
  stage-raised: "#121419"
  stage-raised-hover: "#1b1e25"
  stage-line: "rgba(255, 255, 255, 0.12)"
  on-stage: "#f3f5f8"
  on-stage-soft: "#a3abb8"
  tracer: "#22ccf2"
  tracer-ink: "#006f9a"
  gps: "#ff2d8c"
  gps-ink: "#c40766"
typography:
  display-hero:
    fontFamily: "Funnel Display, ui-sans-serif, system-ui, sans-serif"
    fontSize: "76px"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  display-page:
    fontFamily: "Funnel Display, ui-sans-serif, system-ui, sans-serif"
    fontSize: "64px"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Funnel Display, ui-sans-serif, system-ui, sans-serif"
    fontSize: "48px"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  title-2:
    fontFamily: "Funnel Display, ui-sans-serif, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title-3:
    fontFamily: "Funnel Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body-lg:
    fontFamily: "Funnel Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'ss01'"
  body:
    fontFamily: "Funnel Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "'ss01'"
  subhead:
    fontFamily: "Funnel Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  chip:
    fontFamily: "Funnel Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
  caption:
    fontFamily: "Funnel Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.45
  wordmark:
    fontFamily: "Funnel Display, ui-sans-serif, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 650
    lineHeight: 1
    letterSpacing: "-0.03em"
rounded:
  sm: "12px"
  DEFAULT: "20px"
  phone: "28px"
  lg: "32px"
  pill: "999px"
spacing:
  gutter: "20px"
  gutter-md: "32px"
  section: "80px"
  section-md: "112px"
  container: "1152px"
  reading: "760px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ink-hover}"
  button-primary-stage:
    backgroundColor: "{colors.on-stage}"
    textColor: "{colors.stage}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-secondary-hover:
    backgroundColor: "{colors.chip-hover}"
  button-secondary-stage:
    backgroundColor: "{colors.stage-raised}"
    textColor: "{colors.on-stage}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-compact:
    typography: "{typography.chip}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.DEFAULT}"
  card-stage:
    backgroundColor: "{colors.stage-raised}"
    textColor: "{colors.on-stage}"
    rounded: "{rounded.DEFAULT}"
  store-call:
    backgroundColor: "{colors.stage}"
    textColor: "{colors.on-stage}"
    rounded: "{rounded.lg}"
    padding: "32px"
  tag-chip:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  nav-pill:
    backgroundColor: "{colors.stage}"
    textColor: "{colors.on-stage}"
    rounded: "{rounded.pill}"
    padding: "8px 8px 8px 20px"
  store-badge:
    rounded: "10px"
    width: "150px"
    height: "50px"
---

# Design System: SundayStroke

## Overview

**Creative North Star: "Stage and Ground"**

The site presents two golf apps the way a modern product company presents hardware. Real footage, the hero, a product showcase, paid plans, store calls and the footer sit on a near-black stage (#060709) where video and App Store screenshots carry the colour. Everything meant for reading sits on a cool near-white ground (#f4f5f7) with white surfaces, so a search visitor landing on a guide gets a calm page at a comfortable measure. The two grounds alternate down the home page and never blend.

The palette is neutral on purpose. Colour comes from the product: the Tracer cyan and Golf GPS pink appear only as the apps' own identity (their icons, small dots, the split half-discs in the brand mark), and the footage brings the rest. Headlines are large, tight Funnel Display in sentence case, often with a second clause muted to half strength instead of a coloured accent word. Forms are soft and generous: pill buttons and a floating dark glass pill nav, 20 to 32px radii on cards, frames and stage panels.

This world replaced the earlier dark-neon "Floodlit" look on the website only; the apps keep Floodlit. It rejects the dark-neon app-landing default (glowing gradients, neon type on black everywhere) and the country-club golf look (greens, serif crests, plaid).

**Key Characteristics:**
- Two grounds only: light ground for reading, dark stage for footage and conversion.
- App colours are identity markers, never decoration or UI accent fills.
- Sentence-case Funnel Display headlines at -0.035em, second clause muted.
- Pill controls, 20/28/32px rounded frames, inset 1px hairlines instead of borders.
- Real video loops and real App Store screenshots, shown large.

## Colors

A cool greyscale with two saturated identity colours held in reserve.

### Primary
- **Night Stage** (#060709): the dark ground for hero, footage panels, product showcase, the paid plan column, store calls, the closing CTA band and the footer. Also the letterbox behind every video and phone screenshot.
- **Raised Stage** (#121419): cards, secondary buttons and app lockups that sit on the stage.
- **On-Stage White** (#f3f5f8) and **On-Stage Soft** (#a3abb8): headline and body text on the stage.

### Neutral
- **Cool Ground** (#f4f5f7): the page background for reading pages and the light home sections.
- **Surface White** (#ffffff): cards, tables and source cards on the ground.
- **Chip Grey** (#e9ebef): secondary buttons and tag chips on the ground.
- **Hairline** (#dfe2e8) and **Strong Hairline** (#c4c9d2): section dividers, table rules, link underlines (strong) and table header rules.
- **Ink** (#0a0c10): headings, primary button fill, the top rule over highlight columns.
- **Body Ink** (#2a303a): long-form body text in prose and section bodies.
- **Soft Ink** (#505867): leads, captions, metadata, breadcrumbs, FAQ answers, inactive links.

### Tertiary (app identity)
- **Tracer Cyan** (#22ccf2): Tracer's identity: its icon, the cyan dot, the left half of the brand mark, and text selection. On the stage it is also the focus ring and the `accent` value.
- **Tracer Ink** (#006f9a): the readable form of cyan on the light ground; the site's `accent` for prose links, link hovers and check marks on light pages.
- **Golf GPS Pink** (#ff2d8c): Golf GPS's identity: its icon, the pink dot, the right half of the brand mark, the ring of numbered screenshot marks.
- **GPS Ink** (#c40766): the fill of numbered mark badges on screenshots.

### Named Rules

**The Two Grounds Rule.** A section is either ground or stage, switched by the `.ss-stage` class, which rebinds `--line` to a 12% white hairline, `--accent` to Tracer Cyan, the focus ring to cyan on stage, and sets `color-scheme: dark`. Never invent a third ground (no mid-grey bands, no tinted sections, no gradients between the two).

**The Identity-Only Rule.** Tracer Cyan and Golf GPS Pink mark which app something belongs to. They are never used for buttons, backgrounds, headline accent words or decorative glows. The one functional exception is `accent` (Tracer Ink on ground, Tracer Cyan on stage) for links, focus and check marks.

**The Muted Clause Rule.** Emphasis in a headline is the second clause at 52% of the current colour (`.ss-accent`, `color-mix(in srgb, currentColor 52%, transparent)`), not a colour change.

## Typography

**Display Font:** Funnel Display (variable 300-800, self-hosted, fallback ui-sans-serif, system-ui). Geometric and slightly quirky; set heavy (600) and tight so large headlines read as one shape.
**Body Font:** Funnel Sans (variable 300-800, fallback ui-sans-serif, system-ui), with stylistic set `ss01` on the body. The pair shares one skeleton, so display and text never fight.

### Hierarchy
- **Hero display** (600, 40px phone / 60px tablet / 76px desktop, 1.02, -0.035em, balanced wrap): home and app-page H1 on the stage.
- **Page display** (600, 40 / 56 / 64px): content page H1s through `SectionHeading`, and the big home section headings beside app icons (44 / 64px).
- **Headline** (600, 32-36px phone / 44-52px desktop): section H2s (`PageSection` 32/44, home sections 36/48, "What's free" 36/52).
- **Card title** (600, 24-34px): highlight columns (28/32), plan names (28/34), store calls (24/28), FAQ summaries (Funnel Display 19px, -0.015em).
- **Prose headings** (Funnel Display 600, -0.025em): H2 28px / 34px desktop at 1.1; H3 20px at -0.015em.
- **Body large** (19px, 1.55): leads and `PageSection` bodies.
- **Body** (17px, 1.6): prose paragraphs and lists, FAQ answers, card bodies.
- **Subhead** (15px, 1.5) and **Chip** (15px, 500): card summaries, bylines, nav links.
- **Caption** (13px, 1.45): screenshot captions, table header cells (600, Soft Ink), footer column headings, tag chips (600).

### Named Rules

**The Sentence Case Rule.** Every heading is sentence case with negative tracking. No uppercase labels, no letter-spaced small caps, no kicker lines above headings.

**The 66ch Rule.** Prose paragraphs, lists and headings stop at 66ch (`.ss-prose`); section bodies and FAQ answers at 68ch. Reading pages sit in a 760px column.

## Layout

Containers are centred with 20px side padding (32px from 768px) and a 1152px (`max-w-6xl`) content width; reading pages narrow to 760px. Sections breathe on an 80px / 112px vertical rhythm (`py-20 md:py-28`), with home sections at 96px / 128-144px. Light sections that follow each other are separated by a single top hairline, never by colour.

The recurring two-column pattern is a 5fr / 7fr grid from 1024px: heading on the left (sticky at 112px from the top in `PageSection`), content on the right. Highlights run three columns from 768px; plans and store calls two. Screenshot rails (`.ss-rail`) scroll horizontally with snap, hidden scrollbars, and inline padding aligned to the container edge.

Breakpoints are Tailwind defaults (640 / 768 / 1024 / 1280px); the main nav collapses to a menu button below 1024px. Fixed nav means page tops start at 128px / 160px.

## Elevation & Depth

Mostly flat with tonal layering. Cards on the ground are lifted by an inset 1px hairline, not a drop shadow; depth is reserved for media and hover.

**Shadow Vocabulary**
- **Lift** (`0 1px 2px rgba(10,12,16,0.05), 0 16px 40px -20px rgba(10,12,16,0.22)`): screenshot rails on the ground, guide card hover, data tables and source cards.
- **Media** (`0 40px 80px -32px rgba(6,7,9,0.55)`): phone screenshots and video frames that need to float, chiefly on the stage.
- **Nav** (`inset 0 0 0 1px rgba(255,255,255,0.1), 0 16px 40px -20px rgba(0,0,0,0.5)` over 88% ink with 20px blur and 1.6 saturation): the floating glass pill nav.
- **Hairline** (`inset 0 0 0 1px var(--line)`): cards; frames use a 10% white inset ring.
- **Focus** (`0 0 0 2px var(--ground), 0 0 0 4px var(--accent)`; on stage the inner ring is stage and the outer cyan): every focusable link, button, summary and input.

**The Hairline Not Border Rule.** Containers draw their edge with an inset box-shadow hairline so radii stay crisp and nothing shifts on hover.

## Shapes

Soft and generous. Pills (999px) for every button, chip, nav bar and video control. 12px for small hit areas and mobile menu rows, 20px for cards and media, 28px (26px in the home GPS showcase) for phone screenshots, 32px for video frames, plan columns, store calls and the closing CTA band. App icons use a 22.5% squircle radius with a faint white ring. The App Store badge keeps Apple's own 10px corner. The brand mark is four square-capped corner brackets around a disc split cyan and pink.

## Components

**Navigation.** A floating dark glass pill, inset 12-20px from the viewport edges, max 1152px: wordmark with brand mark on the left, chip-size links (Soft On-Stage, hover to white), a compact primary "Get the apps" pill on the right. Below 1024px a 40px round menu button opens a 32px-radius dark panel of 52px Funnel Display rows. Escape closes it and returns focus.

**Buttons.** Pills, 48px tall, 22px side padding, Funnel Sans 600 16px. Primary is Ink on ground and On-Stage White on stage. Secondary is Chip Grey on ground and Raised Stage with a 12% white inset hairline on stage. Compact is 40px / 16px / 15px. Pressing scales to 0.97 over 200ms; a trailing arrow nudges 3px right on link hover.

**Store badges.** Apple's badge at 150 × 50, black on the ground and white on the stage, chosen by the `surface` prop and never mixed. For an app that is on Google Play, Google's badge follows at 169 × 50; Google ships it only in black with a grey outline, so it is the same on both grounds. On the Android page Google's comes first. The badges are the only calls to download.

**Cards.** White with a 20px radius and an inset hairline on the ground; Raised Stage on the stage. Guide cards put a 4:5 image on a stage letterbox that scales 1.03 over 700ms on hover while the card gains the Lift shadow.

**Store call (signature).** An inset dark card on a light reading page: 32px radius, stage ground, app icon (52px) beside a 24-28px display heading, a soft body line and the white App Store badge. Two calls sit side by side from 768px. The home page closes with the same idea at full width: a stage band inset 12-20px from the edges holding app lockups (icon, name, badge on a Raised Stage pill-card).

**App loop panel (signature).** A 32px-radius Raised Stage card with a 10% white ring. A solid header strip holds the app icon, the app name in Funnel Display, its short descriptor, the loop caption (from 640px), the white badge and a "Meet" link; the video sits below it (square on phone, 4:5 from 640px), never under text, because the loops carry their own in-app type. A 40px round blurred pause/play toggle sits at the video's top right.

**Picture cards.** Three columns on app pages, each a 4:5 picture (20px radius, no shadow) of the feature at work above a display title and a soft body.

**Phone steps.** A numbered row of three full phone captures (280px, 28px radius, Media shadow), each with a display title and the exact taps below it.

**Effect gallery.** A stage section of 3:4 footage tiles, one per effect, with the effect's name and Free or Premium under each. Five columns on desktop, two on a phone. On the disc golf page three tiles sit inline in the reading column, on the ground.

**Highlight columns.** Used where no real capture exists yet (the Mac page). Three columns, each with a 1px Ink top rule, a display title, a soft body and a Chip Grey tag pill pinned to the column bottom (never above the title).

**Plan columns.** Two 32px-radius panels: the free plan is a light card, the paid plan is a stage panel. Items carry an `accent` check mark.

**Screenshot rail.** Phone screenshots at 220-248px wide, 28px radius, Lift shadow, captions in caption size; round secondary arrow buttons on desktop.

**FAQ.** Native `details` between hairlines; 19px Funnel Display summary with a 14px plus that rotates 45° over 300ms; answers 17px Soft Ink at 68ch.

**Tables.** Full width, 16px tabular numerals, hairline row rules, 13px 600 Soft Ink headers over a strong hairline. Comparison tables pin the first column on the ground colour while scrolling.

**Prose.** Funnel Display headings at -0.025em, Body Ink 17px paragraphs, links in `accent` with a Strong Hairline underline 4px below that turns `accent` on hover.

**Screenshot marks.** A 36px ring in Golf GPS Pink with a dark halo, numbered by a 22px GPS Ink badge, to point at a spot on a real screenshot.

**Motion.** Entrances use `ss-rise`: 900ms on `cubic-bezier(0.16, 1, 0.3, 1)`, from 24px down, 8px blur and zero opacity, staggered by `--delay` in 80-120ms steps (crumbs, heading, lead, badge, panels). Under `prefers-reduced-motion: reduce` it becomes a 400ms opacity fade, and smooth scrolling is only enabled when motion is allowed.

## Do's and Don'ts

### Do:
- **Do** put footage, the hero, plans, store calls and the footer on the stage (#060709) and reading on the ground (#f4f5f7), switching with `.ss-stage`.
- **Do** use Tracer Cyan (#22ccf2) and Golf GPS Pink (#ff2d8c) only to say which app something is: icons, 8px dots, the brand mark, screenshot marks.
- **Do** use Tracer Ink (#006f9a) for links and check marks on light pages; on the stage `accent` becomes cyan automatically.
- **Do** set headlines in Funnel Display 600 at -0.035em, sentence case, with the second clause muted through `.ss-accent`.
- **Do** keep prose at 66ch inside a 760px column.
- **Do** use the black App Store badge on the ground and the white one on the stage.
- **Do** close long reading pages with the inset dark store call card.
- **Do** give every entrance `ss-rise` and keep the reduced-motion fade.

### Don't:
- **Don't** put a kicker, eyebrow or uppercase label above a heading; the only line above a hero heading is the app icon lockup with the app's own name.
- **Don't** fill buttons, backgrounds or headline words with cyan or pink, and don't add neon glows or gradients; that is the old Floodlit site look.
- **Don't** add a third ground, tinted section bands or golf-green country-club styling.
- **Don't** draw card edges with CSS borders or drop shadows when the inset hairline does the job; save the Media shadow for floating phone shots and video.
- **Don't** use square or small-radius buttons; every control is a pill.
- **Don't** present the two apps as one: each gets its own icon, badge and store link.
