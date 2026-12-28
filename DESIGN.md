---
name: PayKicker site
description: Marked-up paperwork. Real screens and real-shaped documents on a white desk, with an office pen's marks and short handwritten notes saying what happens to them.
colors:
  ground: "#ffffff"
  surface: "#f3f6f9"
  ink: "#12293f"
  ink-secondary: "#43535f"
  ink-quiet: "#5d6b77"
  border: "#dfe6ec"
  border-control: "#c5d0d9"
  action: "#c8461a"
  pen: "#f25c1f"
  biro: "#2467a8"
  highlighter: "#ffd95e"
typography:
  hand: "Kalam 700 (SIL OFL, from Google Fonts): h1, h2, notes, headline prices"
  text: "Public Sans (SIL OFL, self-hosted): everything that is read"
rounded:
  control: "0.625rem"
  sheet: "0.625rem"
  card: "0.875rem"
---

# Design System: PayKicker site

Recorded 29 December 2026 from the built site. TR asked for the feel of Odoo's industry pages; the drawings, colours and
words here are our own. It replaces direction A (the pinned "product theatre" of 19 December 2026).

**Files.** `css/board.css` is still the component library. `css/a-theme.css` and `css/a-parts.css` re-point it, and
`css/h-theme.css` loads last on every page and is the look. `css/h-parts.css` holds the section layouts and loads only on
the pages that use them (home, square-sales, square-sync, ap-automation, construction, integrations). `js/h-marks.js` draws
the marks. `public/hand/` holds the pen drawings (`pen.svg`) and crops of the real screens in `public/screens/`.
Nav and footer come from `scripts/shell/` through `scripts/shell.py`.

## Rules

1. **One idea per section:** a handwritten headline, one or two sentences with a bold start, one picture.
2. **One marked word per headline.** `pen-line` orange underline, `pen-hi` yellow highlighter, `pen-ring` orange circle,
   `pen-wave` blue underline, `pen-strike` crossed out (the home page only). Keep the punctuation inside `.nb`.
3. **A note sits by the paper it talks about, and its arrow touches that paper.** Never let an arrow end on another sheet
   or on the note's own words. On phones the arrows go and the note sits directly above or under its paper.
4. **Pictures are real app screens with example data,** cropped so they can be read, turned 1 to 5 degrees, soft shadow.
   Say "example data" beside them.
5. **Orange `#c8461a` is for the action button.** Money facts are orange text with no wash.
6. **Reading pages** (`.paper`: guides, comparisons, legal) use the hand for the title only.
7. **Motion:** the marks draw themselves once as they come into view. Nothing else moves. Reduced motion shows them drawn.

## Not to do

No line about who built it running crews or shops (TR, 29 Dec 2026), no pinned scroll scenes, no dark strips, no labels above headlines, no invented customers, numbers or quotes, and nothing
copied from another company's site.
