---
version: alpha
name: Tabela
description: Restaurant management SaaS landing page. Calm warm-grey and charcoal surfaces, large light-feeling headlines, one neon-lime accent, and hand-drawn scribbles.
colors:
  primary: "#2D2D2D"
  on-primary: "#FFFFFF"
  accent: "#E6FB2D"
  accent-pressed: "#D9EE1C"
  accent-soft: "#E3EF7A"
  on-accent: "#29303D"
  text-heading: "#000000"
  text-ink: "#29303D"
  text-muted: "#999999"
  background: "#FFFFFF"
  surface: "#ECEBE8"
  surface-light: "#F8F8F8"
  surface-grey: "#E4E4E0"
  surface-dark: "#434343"
  surface-dark-deep: "#2C2C2C"
  on-surface-dark: "#FFFFFF"
  divider-dark: "#5A5A5A"
  stroke: "#F5F5FA"
  error: "#C05A5A"
typography:
  display:
    fontFamily: Red Hat Display
    fontSize: 58px
    fontWeight: 500
    lineHeight: 1.2
  price:
    fontFamily: Red Hat Display
    fontSize: 44px
    fontWeight: 500
    lineHeight: 1.2
  card-title:
    fontFamily: Red Hat Display
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
  lead:
    fontFamily: Red Hat Display
    fontSize: 24px
    fontWeight: 500
    lineHeight: 1.5
  body:
    fontFamily: Red Hat Display
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  eyebrow:
    fontFamily: Red Hat Display
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: Red Hat Display
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1
  caption:
    fontFamily: Red Hat Display
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.5
  handwritten:
    fontFamily: Caveat
    fontSize: 25px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  xs: 3px
  sm: 5px
  md: 12px
  lg: 20px
  xl: 24px
  pill: 30px
  full: 9999px
spacing:
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 40px
  card: 44px
  panel: 50px
  section: 100px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: 13px 24px
    height: 45px
  button-primary-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
  button-primary-active:
    backgroundColor: "{colors.accent-pressed}"
    textColor: "{colors.on-accent}"
  button-secondary:
    textColor: "{colors.text-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: 13px 20px
    height: 45px
  icon-button:
    backgroundColor: "{colors.surface-dark-deep}"
    textColor: "{colors.on-surface-dark}"
    rounded: "{rounded.full}"
    size: 40px
  tab:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.text-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: 8px 16px
  tab-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  panel-light:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-heading}"
    rounded: "{rounded.xl}"
    padding: 50px
  panel-dark:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.on-surface-dark}"
    rounded: "{rounded.xl}"
    padding: 50px
  testimonial-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-ink}"
    rounded: "{rounded.xl}"
    padding: 44px
  input:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.text-ink}"
    rounded: "{rounded.pill}"
    padding: 15px 16px
  footer:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.on-surface-dark}"
---

# Tabela Design System

Source: https://tabella-phenomenon.netlify.app/ (read on 17 December 2026).
All sizes are px at a 1440px-wide screen, where 1rem = 16px. See "Fluid scaling" for other widths.

## Overview

Tabela looks calm, modern and a little playful. Most of the page is white, warm grey and charcoal. Big rounded panels hold the content. One neon-lime colour brings the energy, mostly as thin hand-drawn scribbles and small round buttons.

Three things make the style recognisable:

1. **Hand-drawn lime circles** around section labels and one key word in the hero.
2. **Notched panels**: rounded cards with a soft "bite" cut into two opposite edges.
3. **Geometric flower shapes**: a four-point star, ring, four-dot clover, petal and X-flower, used as small icons and decoration.

Page order: header → hero bento grid → benefits and stats → table constructor demo → sticky feature tabs → testimonials → pricing → closing call to action → footer.

## Colors

| Token | Value | Use |
|---|---|---|
| `primary` | `#2D2D2D` | Main button, active tab |
| `accent` | `#E6FB2D` | Round arrow button, hover state, small icon tiles |
| `accent-pressed` | `#D9EE1C` | Pressed state of accent |
| `accent-soft` | `#E3EF7A` | Scribble lines, "Most popular!" note, nav hover border |
| `text-heading` | `#000000` | Headings and most body text |
| `text-ink` | `#29303D` | Links, buttons, form text, testimonial text |
| `text-muted` | `rgba(0,0,0,.4)` | Job titles, placeholders, inactive tabs (`#999999` on white) |
| `background` | `#FFFFFF` | Page, white cards |
| `surface` | `#ECEBE8` | Main warm-grey panels and cards |
| `surface-light` | `#F8F8F8` | Inputs, inactive tabs, table library panel |
| `surface-grey` | `#E4E4E0` | Small tool buttons |
| `surface-dark` | `#434343` | Dark panels, featured price card, footer, secondary button border |
| `surface-dark-deep` | `#2C2C2C` | Carousel arrows on dark panels |
| `divider-dark` | `#5A5A5A` | Lines in the footer |
| `stroke` | `#F5F5FA` | Defined in the CSS for light borders |
| `error` | `#C05A5A` | Form errors |

Rules:

- Keep the mix about 90% neutral. Lime should cover only small areas.
- Never use lime for text on a white or light background. Contrast is only about 1.2:1.
- Dark ink on lime is safe (11.5:1). Soft lime text on `surface-dark` is also safe (8:1).
- Use one dark panel between light sections to give the page rhythm.

## Typography

Fonts (both from Google Fonts):

- **Red Hat Display** for everything. Fallback: `sans-serif`.
- **Caveat** for one or two handwritten notes only. Fallback: `cursive`.

| Style | Size at 1440px | Weight | Line height | Use |
|---|---|---|---|---|
| `display` | 58px | 500 | 120% | Hero title, section titles, big stats |
| `price` | 44px | 500 | 120% | Prices, modal titles |
| `card-title` | 28px | 600 | 120% | Feature and plan names, "/Month" |
| `lead` | 24px | 500 | 150% | Benefits intro |
| `body` | 16px | 400 | 150% | Normal text |
| `eyebrow` | 16px | 500 (400 on testimonials) | 150% | Small section label above the title |
| `label` | 14px | 600 | 100% (tabs 150%) | Buttons, tabs |
| `caption` | 12px | 500–600 | 150% | Copyright, tooltips |
| `handwritten` | about 25px | 400 | 150% | "Most popular!", rotated 16.4° |

Responsive title sizes used by the site:

```css
--title-display: clamp(1.75rem, 1.0462rem + 2.8653vw, 3.625rem);
--title-price:   clamp(1.75rem, 1.3979rem + 1.5023vw, 2.75rem);
--title-card:    clamp(1.5rem, 1.4062rem + 0.382vw, 1.75rem);
```

Rules:

- Section titles use Title Case, stay within two lines, and have a max width of about 640px.
- Letter spacing is normal everywhere.
- Make hierarchy with size, not with heavy weights. Nothing large goes above 600.

## Layout

- **Panel width:** max 1360px. **Text content width:** max about 1260px.
- **Side padding:** 40px on desktop, 16px at 767px and below.
- **Section spacing:** 100px top padding, 60px on mobile for benefits.
- **Grid gap:** 20px between cards. **Title to content:** 40px.
- **Panel padding:** 50px on desktop, 16–24px on mobile.

### Hero bento grid

| Width | Columns | Notes |
|---|---|---|
| 1125px and up | 4 columns × 2 rows | Rows up to 250px. Second item spans 2 columns |
| 992–1124px | 3 columns × 3 rows | Wide notched item moves to the last row |
| 552–991px | 2 columns | Wide item spans both columns |
| 551px and below | 2 columns, 13px gap | Image radius drops to 14px; call to action goes last |

### Breakpoints (max-width)

`1124px` hamburger menu and hero changes · `991px` pricing stacks, modal stacks · `769px` feature cards stack · `767px` benefits stack, smaller padding · `551px` hero mobile layout · `479px` phone sizes

### Fluid scaling

The site scales the root font size with the screen, so every rem value grows and shrinks together:

| Screen width | `html` font size |
|---|---|
| 479px and below | `1rem` |
| 480–769px | `2.08062vw` |
| 770–991px | `1.61453vw` |
| 992–1599px | `1.11111vw` (16px at 1440px) |
| 1600px and up | `0.833333vw` (16px at 1920px) |

## Elevation & Depth

The design is mostly flat. Depth comes from colour contrast between panels and from overlapping product screenshots.

Only floating screenshots have shadows, and they are very soft:

```css
--shadow-float-sm: 0 20px 24px rgba(0, 0, 0, 0.06);
--shadow-float-md: 0 22px 26px rgba(0, 0, 0, 0.06);
--shadow-float-lg: 0 36px 43px rgba(0, 0, 0, 0.06);
```

Do not add shadows to buttons, price cards, testimonial cards or panels.

## Shapes

| Radius | Use |
|---|---|
| 3–5px | Table tiles, tooltips, small tool buttons |
| 12px | Table library panel |
| 20px | Text area, nav link pill, mobile footer corners |
| 24px | Panels, cards, hero images, footer top corners |
| 30px | Buttons, tabs, inputs |
| 50% | Icon buttons, avatars |

### Notched panels

Built with `clip-path` polygons. All have 24px-style rounded corners plus two smooth bites:

| Panel | Where the bites are | Bite depth |
|---|---|---|
| Feature card | Top and bottom edges, centred at 58.5% of the width | About 3% of height |
| Wide hero image | Top and bottom edges, centred at 50% of the width | About 7.5% of height |
| Price card | Left and right edges, centred at 57% of the height | About 4.6% of width |

On the price card, the bites separate the feature list from the price, like a ticket stub. On small screens, the feature card bites move to the left and right edges. The exact polygons are in the site's CSS as `--horizontal-clip-path` and `--vertical-clip-path`. An SVG `clipPath` gives the same result and is easier to edit.

### Scribbles and icons

- Scribbles are open SVG paths: colour `#E3EF7A`, stroke 1.5–2px, round line caps, no fill.
- Small scribbles circle section labels. Large ones sit behind sections and run off the edge.
- Shape icons are 32px, solid, with a 12px gap (8px in the hero). One is dark `#434343` to show the active item; the others are white on grey, or `#ECEBE8` on white.

## Motion

| Element | Animation |
|---|---|
| Section titles | Each word slides up from 120% behind a mask, 0.8s, 0.6s delay, once |
| Scribbles | Line draws itself, 2s ease-in-out, 1s delay |
| Stats | Fade in and move up 20px, 0.3s delay |
| Feature card change | Screenshots slide vertically by 800px, 0.6s |
| Closing section images | Fly in from the four corners, 0.5s |
| Modal | Background fades in 0.15s, image slides in from the left in 0.5s |
| Hover states | 0.2–0.3s |

The features section is 500vh tall and its content is sticky, so scrolling changes the active tab. On phones it becomes a normal section.

The site turns animations off for `prefers-reduced-motion` in CSS. JavaScript animations need the same check.

## Voice

- Short and benefit-led. Titles start with a verb: "Craft…", "Experience…", "Discover…".
- Professional and friendly, with no slang.
- Buttons are one or two words: "Get Started", "Contact Us", "Join", "Send".

## Components

### Header
- White, sticky, 20px vertical padding. Logo left, menu links beside it, button on the right.
- Hides when scrolling down (moves up 100% in 0.3s).
- Menu link: 14px, weight 500, 20px radius pill. Hover border `#E3EF7A`; active border `#434343`.
- At 1124px and below: 40px round `#434343` button with four white dots that turn into an X. The menu opens full screen on a `#ECEBE8` panel with 28px links.

### Primary button
- Black-grey pill, white text, at least 45px high.
- Hover: lime background with dark text, 0.2s. Pressed: `#D9EE1C`.

### Secondary button
- No fill, 1px `#434343` border, dark text.
- Hover: lime border. Pressed: `#E3EF7A` border.

### Stacked text button (hero)
- Two white text pills, one above the other with a slight overlap, plus a 40px lime circle with a dark arrow.
- Hover: pills turn lime, the circle turns `#2C2C2C` and the arrow turns white.

### Feature tabs
- Pills with a 12px shape icon and a 14px label, 8px gap.
- Inactive: `#F8F8F8` with muted text. Hover: `#434343` with white text. Active: `#2D2D2D` with white text.

### Feature card
- `#ECEBE8` notched panel, height 52vh (max about 514px).
- Left: one large screenshot with two smaller ones overlapping it. Right: shape icons, title and text, max 315px wide.

### Stat
- 32px dark shape icon, then the number in `display` style, then a 16px label. Max width 194px.

### Testimonial card
- `#ECEBE8` card on a dark panel, 44px padding, 24px radius.
- Shape icon, quote, then a 40px avatar with name and muted job title.
- Cards are bottom-aligned with different heights, so the row looks like steps. Carousel arrows are 40px circles; the arrow turns lime on hover.

### Price card
- Three notched cards, 44px padding, about 21px gap. Max width 510px each.
- List items use a star bullet with 21px between them.
- The featured plan uses `#434343` with white text, a lime scribble around the price, and a handwritten "Most popular!".

### Form input
- `#F8F8F8` pill, 1px transparent border, weight 500 text, muted label above with an 8px gap.
- Hover and focus: lime border. Error: `#C05A5A` border with a 14px message below.
- Text area is the same with a 20px radius and no resize handle.

### Modal
- Full screen and white, 40px padding. Image on the left (56.1%), form on the right (43.9%).
- Form width: max 420px (waitlist) or about 453px (contact).
- 40px round close button at the top right; lime on hover.
- After sending, the form fades into a short success message with one button.

### Table constructor
- `#ECEBE8` canvas with draggable top-view tables.
- `#F8F8F8` library panel on the right, 264px wide, with 110 × 94px tiles and an 8px gap.
- Selected table: thin dark frame with corner handles, rotate handle at the top left, delete button below, and a "Give a name to table" tooltip above.

### Footer
- `#434343`, with 24px radius on the top corners only.
- White logo, short vertical line, links at 50% opacity (100% on hover), divider, then copyright on the right.

## Do's and Don'ts

**Do**
- Use one scribble per section label, and one key word at most in the hero.
- Keep plenty of white space between panels.
- Show real product screens, cropped and overlapping.
- Use lime to show what can be clicked or what is hovered.

**Don't**
- Don't fill large areas with lime.
- Don't use Caveat for body text or buttons.
- Don't mix in sharp-cornered cards or heavy shadows.
- Don't add a second accent colour. The green in the screenshots belongs to the product UI, not the website.

## Known issues to fix when reusing

1. **Muted text is too light.** `rgba(0,0,0,.4)` gives about 2.8:1 on the light surfaces. WCAG AA needs 4.5:1. `rgba(0,0,0,.6)` passes on all of them.
2. **Footer links are too light.** White at 50% on `#434343` gives 3.8:1. Use 65% or more.
3. **Keyboard focus is hard to see.** Buttons remove the outline and change colour only slightly. Add a clear 2px outline.
4. **Text becomes very small on some screens.** Because the root size follows the screen width, body text is about 10px at 480px wide and 13px at 1600px wide. Set a minimum, for example `font-size: max(16px, 1.11111vw)`, then recheck the layout.
5. **Missing colour variable.** `body` uses `--color-dark-100`, which is not defined in the `:root` tokens, so plain text shows as pure black. Decide whether it should be `#29303D`.

## CSS tokens

```css
:root {
  --color-primary: #2d2d2d;
  --color-accent: #e6fb2d;
  --color-accent-pressed: #d9ee1c;
  --color-accent-soft: #e3ef7a;
  --color-text-heading: #000000;
  --color-text-ink: #29303d;
  --color-text-muted: rgba(0, 0, 0, 0.4);
  --color-background: #ffffff;
  --color-surface: #ecebe8;
  --color-surface-light: #f8f8f8;
  --color-surface-grey: #e4e4e0;
  --color-surface-dark: #434343;
  --color-surface-dark-deep: #2c2c2c;
  --color-divider-dark: #5a5a5a;
  --color-stroke: #f5f5fa;
  --color-error: #c05a5a;

  --font-primary: "Red Hat Display", sans-serif;
  --font-handwritten: "Caveat", cursive;

  --radius-md: 0.75rem;
  --radius-lg: 1.25rem;
  --radius-xl: 1.5rem;
  --radius-pill: 1.875rem;

  --space-gap: 1.25rem;
  --space-card: 2.75rem;
  --space-panel: 3.13rem;
  --space-section: 6.25rem;
}
```
