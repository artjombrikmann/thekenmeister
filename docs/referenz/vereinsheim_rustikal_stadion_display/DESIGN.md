---
name: Vereinsheim Rustikal & Stadion-Display
colors:
  surface: '#141312'
  surface-dim: '#141312'
  surface-bright: '#3a3938'
  surface-container-lowest: '#0f0e0d'
  surface-container-low: '#1c1b1a'
  surface-container: '#201f1e'
  surface-container-high: '#2b2a29'
  surface-container-highest: '#363433'
  on-surface: '#e6e2df'
  on-surface-variant: '#d7c4ae'
  inverse-surface: '#e6e2df'
  inverse-on-surface: '#31302f'
  outline: '#9f8e7a'
  outline-variant: '#524534'
  surface-tint: '#ffb94e'
  primary: '#ffb94e'
  on-primary: '#452b00'
  primary-container: '#e59b10'
  on-primary-container: '#573800'
  inverse-primary: '#825500'
  secondary: '#ffd65b'
  on-secondary: '#3d2f00'
  secondary-container: '#e7b900'
  on-secondary-container: '#5f4a00'
  tertiary: '#d8c2b7'
  on-tertiary: '#3b2e26'
  tertiary-container: '#baa69c'
  on-tertiary-container: '#4a3c34'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffddb2'
  primary-fixed-dim: '#ffb94e'
  on-primary-fixed: '#291800'
  on-primary-fixed-variant: '#624000'
  secondary-fixed: '#ffe08b'
  secondary-fixed-dim: '#f0c110'
  on-secondary-fixed: '#241a00'
  on-secondary-fixed-variant: '#584400'
  tertiary-fixed: '#f5ded3'
  tertiary-fixed-dim: '#d8c2b7'
  on-tertiary-fixed: '#251912'
  on-tertiary-fixed-variant: '#53443b'
  background: '#141312'
  on-background: '#e6e2df'
  surface-variant: '#363433'
  foam-white: '#faf9f5'
  chalk-muted: '#9e9a93'
  beer-amber-deep: '#b86b05'
  slate-surface: '#252422'
  slate-border: '#3b3935'
  barrel-wood: '#16120f'
  stadium-turf: '#2b7a3e'
  penalty-red: '#d93829'
  gold-trophy: '#ffd54f'
typography:
  display-xl:
    fontFamily: Barlow Condensed
    fontSize: 96px
    fontWeight: '800'
    lineHeight: 96px
    letterSpacing: 0.02em
  display-xl-mobile:
    fontFamily: Barlow Condensed
    fontSize: 56px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: 0.02em
  headline-lg:
    fontFamily: Barlow Condensed
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 52px
    letterSpacing: 0.01em
  headline-lg-mobile:
    fontFamily: Barlow Condensed
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: 0.01em
  headline-md:
    fontFamily: Barlow Condensed
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: 0.02em
  headline-sm:
    fontFamily: Barlow Condensed
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: 0.03em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Barlow Condensed
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 20px
    letterSpacing: 0.06em
  label-md:
    fontFamily: Barlow Condensed
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.08em
  label-sm:
    fontFamily: Barlow Condensed
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 0.75rem
  margin: 2.5rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
  space-2xl: 4rem
---

## Brand & Style

This design system blends the gritty, convivial warmth of a German sports club tavern (*Vereinsheim*) with the electric punch of a professional stadium scoreboard. Built for amateur sports tournaments, Old Boys (*Alte Herren*) championships, and club celebrations, the interface manages dual contexts: lightning-fast mobile inputs by scorekeepers leaning over wet beer tables, and high-impact, high-contrast widescreen scoreboard projections readable across smoke, dimmed taproom lights, and crowded festival halls.

The design movement mixes **Modern Industrial Brutalism** with **Tavern Tactility**. It pairs dense, condensed display typography and punchy amber gold with deep slate and barrel oak neutrals. The aesthetic eschews delicate tech-startup minimalism in favor of solid physical buttons, sturdy cards, and massive numeric readouts that withstand glare, distance, and chaotic tournament environments.

## Colors

The palette revolves around deep, shadowy clubroom tones illuminated by liquid gold, warm beer amber, and glowing victory yellows.

- **Primary (`#e59b10` / Beer Amber)**: The core interactive and branding hue. Used for key call-to-actions, score counters, active tab highlights, and match progression states.
- **Secondary (`#f5c518` / Sieger-Gold)**: High-luminance accent for 1st place podium badges, leader callouts, and timer alerts visible from distance.
- **Tertiary (`#2a1e17` / Oak Barrel)**: Rich, deep brown undertone used for primary elevated containers and textured card backs.
- **Neutral (`#1a1918` / Dark Slate Ground)**: The canvas substrate, minimizing eye strain in dim taprooms and boosting contrast on wall projectors.

### Functional Application
- **Foam-White (`#faf9f5`)**: Reserved strictly for high-contrast primary typography and numerical readouts.
- **Chalk-Muted (`#9e9a93`)**: Secondary metadata, team penalties, and round descriptions resembling chalkboard tallies.
- **Stadium Turf (`#2b7a3e`) & Penalty Red (`#d93829`)**: Decisive tournament logic indicators (qualification status, fouls, knockout eliminations).

## Typography

Typography delivers brutal, stadium-grade clarity.

- **Barlow Condensed** is reserved for headlines, score tallies, leaderboard numbers, and all uppercase UI labels. Its compact horizontal footprint permits double-digit numbers, long German club names (*z.B. SpVgg Unterhumpen 1928 e.V.*), and metric counters to render at immense sizes without breaking table bounds or card margins.
- **Inter** handles secondary data, input placeholders, fine-print rules, and mobile controls where legibility and standard proportional kerning are paramount.

Display numbers (`display-xl`) always use tabular figures (`font-variant-numeric: tabular-nums`) to prevent layout shifts during live ticker tallies and ticking round clocks.

## Layout & Spacing

The layout adapts between two distinct hardware contexts:

1. **Beamer / Großbildschirm Mode (16:9 Canvas / 1280×720 & 1920×1080)**:
   - Uses a strict 12-column fixed grid with wide gutters (`1.5rem` / `24px`) and defensive canvas margins (`2.5rem` / `40px`) to guard against uncalibrated projector overscan.
   - Information hierarchy is arranged side-by-side: Leaderboard (5 cols), Active Match & Timer (4 cols), Next Up on Tap (3 cols).
2. **Mobile Scorekeeper Mode (390px Viewport)**:
   - Single-column linear layout with condensed `0.75rem` gutters and `1rem` edge margins. Touch targets for score addition/subtraction expand to at least 56px in height to ensure zero missed taps in high-energy bar situations.

Rhythm is based on a rigid 4px/8px modular base scale. Component padding scales down on mobile (`space-md`) and breathes out on projector mode (`space-xl`) to maximize field-of-view readability.

## Elevation & Depth

Visual hierarchy uses **Chiseled Tavern Surfaces** combined with sharp, low-glow ambient backdrops rather than soft multi-stage blur drops.

- **Base Ground (`#1a1918`)**: Deep neutral slate forming the default background.
- **Container Tiers (`#252422`)**: Structural cards and tournament bracket cells elevated via a 1px solid structural border (`#3b3935`) and an ambient inset drop (`inset 0 1px 0 rgba(255, 255, 255, 0.05)`).
- **Match Leader & Winner Elevation**: Podium containers and current active tables receive a warm amber back-glow (`box-shadow: 0 0 24px rgba(229, 155, 16, 0.25), 0 4px 12px rgba(0, 0, 0, 0.6)`), commanding immediate focus on the live projection screen.
- **Modals & Overlays**: Full opaque scrim (`rgba(10, 9, 8, 0.88)`) with frosted glass blur (`backdrop-filter: blur(8px)`) to isolate dispute settlement popups and tournament result modals.

## Shapes

The shape system employs level `1` (Soft), prioritizing sharp, sturdy edges with slight corner softening (4px on standard controls, 8px on cards and scoreboard blocks). 

This evokes the heavy, squared silhouette of beer benches, metal stadium brackets, and tavern chalkboards. Fully round pill shapes are reserved exclusively for status indicators (e.g. "LIVE", "VERLÄNGERUNG", "AM HAHN") to provide quick geometric contrast against rigid tabular match cards.

## Components

### Buttons
- **Primary ("Zapfhahn / Auswertung")**: Heavy background in `#e59b10` with high-contrast `#16120f` uppercase `label-lg` text. 4px rounded radius, robust 1px border (`#ffd54f`), active press effect shifts down 2px with no blurred drop shadow.
- **Secondary ("Strafbier / Korrektur")**: Dark slate container (`#252422`), `#faf9f5` text, bordered in `#3b3935`. Hover state elevates the border to `#e59b10`.
- **Large Score Adjusters (+ / -)**: Massive square touchpoints (minimum 56×56px on mobile, 72×72px on desktop) styled like industrial arcade buttons for rapid point registration.

### Chips & Badges
- **Status Pills**: Compact uppercase labels with a 2px vertical, 8px horizontal padding.
  - "LIVE": Deep crimson background (`#2a1215`), `#ff8a80` text, pulsing 6px gold indicator dot.
  - "TABELLENFÜHRER": Amber gold background (`#e59b10`), black text.
- **Beer Counter Chips**: Small pill-shaped tag showing aggregate liter/stein counts (`0,5L × 12`) in `#252422` with a subtle gold border.

### Input Fields
- Deep tavern base (`#16120f`) framed by a 1.5px solid stroke (`#3b3935`).
- Font: `Inter` 16px to prevent iOS auto-zoom on mobile. 
- Focus State: Vibrant gold ring glow (`0 0 0 2px #e59b10`) with text turning to pure `#faf9f5`.

### Match & Tournament Cards
- Heavy dark slate paneling (`#252422`) with an optional left accent border (4px solid `#e59b10` for active match, `#3b3935` for finished rounds).
- Clear tabular scoreboard rows dividing Team A, live counter, and Team B.
- Scores rendered in Barlow Condensed `headline-lg` (`48px`) in `#faf9f5`.

### Checkboxes & Radio Toggles
- Custom squared inputs (20×20px) with 2px corner radius.
- Unchecked: `#1a1918` background, `#3b3935` border.
- Checked: `#e59b10` fill with a bold dark wood (`#16120f`) checkmark graphic.

### Beamer Live Ticker Header (Special Component)
- Edge-to-edge top bar in `#16120f` with a 2px amber underside border.
- Houses tournament title in Barlow Condensed `headline-md`, dynamic real-time clock, and an automated scrolling marquee for club announcements and upcoming fixtures.