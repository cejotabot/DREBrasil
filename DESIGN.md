---
name: DREBrasil
description: The federal government's money read like your own banking app, the answer first and one thing at a time.
colors:
  cobalt-field: "#2b1db8"
  cobalt-field-dark: "#241a8c"
  on-cobalt: "#ffffff"
  on-cobalt-mute: "#cbc6ff"
  on-cobalt-soft: "#ffffff1f"
  violet-in: "#5642e8"
  violet-in-dark: "#8b7bff"
  orange-out: "#ee6320"
  orange-out-dark: "#ff8547"
  link: "#3f2ccf"
  link-dark: "#b3a9ff"
  ground: "#f2f1f9"
  ground-dark: "#0d0b1a"
  sheet: "#ffffff"
  sheet-dark: "#17142b"
  ink: "#17123d"
  ink-dark: "#f2f1fb"
  mute: "#5d5983"
  mute-dark: "#a9a5cc"
  line: "#eae8f4"
  line-dark: "#2a2646"
  soft: "#efedfa"
  soft-dark: "#231f3e"
typography:
  display:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "clamp(3rem, 15vw, 5.6rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 8vw, 3rem)"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 800
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
rounded:
  inset: "16px"
  panel: "20px"
  card: "24px"
  sheet: "30px"
  pill: "99px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "14px"
  gutter: "18px"
  xl: "24px"
components:
  card:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "20px 18px"
  chip:
    backgroundColor: "{colors.on-cobalt-soft}"
    textColor: "{colors.on-cobalt}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.on-cobalt}"
    textColor: "{colors.cobalt-field}"
  segmented-option:
    textColor: "{colors.mute}"
    rounded: "{rounded.pill}"
    height: "44px"
  segmented-option-selected:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  button-more:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.link}"
    rounded: "{rounded.pill}"
    height: "48px"
    width: "100%"
  search-input:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "10px 16px 10px 46px"
    height: "48px"
  tab:
    textColor: "{colors.mute}"
    typography: "{typography.label}"
    rounded: "{rounded.inset}"
    height: "52px"
  tab-selected:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.link}"
  icon-badge:
    rounded: "{rounded.pill}"
    size: "44px"
  explanation:
    backgroundColor: "{colors.soft}"
    rounded: "{rounded.inset}"
    padding: "12px 14px"
---

# Design System: DREBrasil

The name DREBrasil is a placeholder and undecided. This system records what `prototype/index.html`, a throwaway prototype, ships.

## Overview

**Creative North Star: "O Extrato na Mão"**

The system reads the federal government's money the way a person reads their own banking app: the answer first, one thing at a time. A full-bleed cobalt-indigo field states the result in one sentence with one very large figure; a rounded sheet rises over it with the detail as cards and tappable rows. The build is phone-first, and follows the device's light or dark setting.

The character is the fintech category standard played straight: one friendly sans in heavy weights, pill controls, round icon badges, and two data hues that carry direction. It rejects the government-dashboard grid, party colours, and commentary by colour. Violet and orange say which way money or value moved, not whether that is good.

**Key Characteristics:**
- The answer is a sentence with a figure, before any chart or list.
- Cobalt field above, white sheet below, on every screen.
- Violet adds, orange takes away, ink is the result.
- One self-hosted family (Figtree), hierarchy by weight and size.
- List rows open a plain-Portuguese explanation where one exists, and every screen ends with its source.

## Colors

A deep cobalt field over a faintly lavender-tinted neutral, with two opposed hues for direction. Each token has a `-dark` counterpart applied under `prefers-color-scheme: dark`.

### Primary
- **Cobalt Field** (`cobalt-field`): the header and answer surface, and the text of a selected chip or wide-screen tab. On it: white for figures, `on-cobalt-mute` for sentences, `on-cobalt-soft` for chips, the summary panel and the prototype tag.

### Secondary
- **Violet In** (`violet-in`): bars, chart line, badges and keys for money in, assets and increases; focused search border; text selection.

### Tertiary
- **Orange Out** (`orange-out`): the same roles for money out, debts and decreases.

### Neutral
- **Ground** (`ground`): the page sheet behind the cards.
- **Sheet** (`sheet`): cards, bottom bar, selected segment.
- **Ink** (`ink`): text and result bars.
- **Mute** (`mute`): supporting text, chart labels, chart cursor, the net cash-change bar.
- **Line** (`line`): row dividers, table rules, chart gridlines.
- **Soft** (`soft`): bar tracks, search field, segmented track, explanation boxes, selected bottom tab.
- **Link** (`link`): links, disclosure labels, selected tab, focus outline.

### Named Rules

**The Direction, Not Judgement Rule.** Violet marks what came in, was held or was added; orange marks what went out, is owed or was taken away. Neither means good or bad, and no other hue is introduced to say so.

**The Ink Is The Result Rule.** Totals that are neither side (balances, shortfall, result, difference) are drawn in ink. On the cash screen ink also marks borrowed money, so it never wears the income violet.

**The Field Is The Answer Rule.** Cobalt is a surface, used full-bleed behind the header and answer. Inside the sheet it is not used as a fill or accent.

## Typography

**Display, Body and Label Font:** Figtree (with system-ui, sans-serif), self-hosted variable woff2 in latin and latin-ext subsets. A friendly geometric sans whose heavy weights do the work of hierarchy.

### Hierarchy
- **Display** (900, clamp(3rem, 15vw, 5.6rem), 1, -0.035em, no wrap): the one headline figure on the summary screen.
- **Title** (900, clamp(1.9rem, 8vw, 3rem), 1.1, -0.03em, max 18ch): the plain-sentence answer on the other screens.
- **Headline** (800, 1.3rem, -0.015em): card headings.
- **Body** (400, 16px, 1.5): running text; hero paragraphs cap at 52ch. Row names are 700, row amounts 800.
- **Caption** (400, 0.92rem): notes, sources, explanations. Sub-lines and footer step down to 0.85rem, tables to 0.86rem.
- **Label** (700, 0.78rem): bottom tab labels.

The hero lead line (600, 1.15rem, `on-cobalt-mute`) is part of the h1, ahead of the figure.

### Named Rules

**The One Big Figure Rule.** Display size belongs to a single money figure per screen, inside the h1 sentence that says what it is. The lead words and the number are read as one heading.

**The Tabular Money Rule.** Money figures in rows, summaries and tables use tabular numerals and do not wrap. All are written Brazilian style with the unit (R$, mi, bi, tri).

## Layout

A single centred column, max 1000px with 18px side padding. The header has 58px of bottom padding and the main sheet overlaps it by 34px. Cards stack with a 14px gap.

Below 820px: one column, year chips scroll horizontally bleeding to the screen edges, and a fixed four-tab bar sits at the bottom with safe-area padding (tabs capped at 520px; footer keeps 110px clear). From 820px: tabs move into the header as pills, paired cards sit in two equal columns, the summary hero splits 1.1fr / 1fr, and card padding grows to 24px.

Each tab is a URL hash, so a screen can be shared as a link.

## Elevation & Depth

Depth is mostly tone: cobalt, then ground, then white sheet, then soft insets.

### Shadow Vocabulary
- **Sheet lift** (`box-shadow: 0 2px 4px #1b104a0a, 0 12px 32px #1b104a12`): cards in light mode; none in dark.
- **Segment lift** (`box-shadow: 0 1px 4px #1b104a22`): the selected segment.

### Named Rules

**The One Lift Rule.** Only sheets and the selected segment cast shadow, always soft and ink-tinted. In dark mode cards drop the shadow and separate by tone alone.

## Shapes

Everything is rounded and nothing is square: pills (99px) for chips, buttons, inputs and bar tracks, circles for icon badges and legend dots, 24px cards, a 30px top edge on the main sheet, 20px on the hero summary panel, 16px on explanation boxes and bottom tabs. Borders are 1px `line` dividers between rows; cards have no outline.

## Components

### Buttons
Soft pills, heavy labels.
- **Show more:** full width, 48px, `soft` fill, `link` text at 800.
- **Year chip:** 44px pill on cobalt; translucent white, brighter on hover (#ffffff38); selected is solid white with cobalt text (`aria-pressed`).
- **Segmented control:** two equal 44px options in a `soft` pill track with 4px padding; selected is a `sheet` pill with the segment lift.

### Cards / Containers
White sheets, generous corners, one heading then a muted explanation. Padding 20px 18px, 24px on wide screens. The hero summary panel is its translucent counterpart on cobalt: a definition list with hairline separators (#ffffff26).

### Inputs
A search pill, 48px, `soft` fill, leading stroke magnifier, 2px transparent border that turns `violet-in` on focus. An empty result is a plain muted sentence.

### Navigation
Four tabs, icon plus word. Bottom bar on phones (selected: `soft` fill, `link` text); header pills from 820px (selected: white with cobalt text). `aria-current="page"` marks the selection.

### Explaining row (signature)
A 44px round badge (14% of the direction colour mixed into the sheet, full-colour icon), name and amount on one line, optional sub-line, and a 6px proportional bar. Rows with an explanation are `details` elements: a chevron follows the last word and turns 180deg in 0.2s (`cubic-bezier(.16,1,.3,1)`), revealing a `soft` box indented 56px. Hover underlines the name.

### Step bars
The account told in order: label and amount over a 14px pill track on one shared scale. A bar may start at an offset to show what was taken from the one above.

### Trend chart and tables
Two 2px lines (violet, orange) on `line` gridlines, with a dot key, a tap or hover cursor, and a live text readout. A `details` disclosure labelled in `link` opens the right-aligned table.

## Do's and Don'ts

### Do:
- **Do** put the answer in words and one figure on the cobalt field before any detail.
- **Do** pair colour with a written label or a key; direction is never carried by hue alone.
- **Do** keep chips, buttons and tabs at 44px tall or more (tabs 52px, search and full-width buttons 48px).
- **Do** draw icons as round-capped 1.8 stroke SVG paths inheriting the current colour.
- **Do** offer the numbers behind a chart or grouped list as a table, and name the source with a link.
- **Do** keep the 3px focus outline, switching it to white on the cobalt field, and drop transitions under reduced motion.

### Don't:
- **Don't** present borrowed money as income or colour it violet.
- **Don't** use party colours or add red and green verdicts.
- **Don't** lay the screens out as a government-dashboard grid of equal stat tiles.
- **Don't** use orange-out or violet-in as small running text; they are fills and icon strokes, and text links use link.
- **Don't** invent figures or show one without its source.
