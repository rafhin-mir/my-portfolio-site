---
name: rafhin-palette
description: The official RAFHIN website colour palette (four burgundy surfaces plus the Bright Burgundy accent). Use before any change to the portfolio site (rafhin.com) that touches colour, and whenever creating a new page, section or component for it.
---

# RAFHIN website palette

These four surface colours plus one accent are the only colours on the site besides the neutrals. Do not add any other hue or shade (no reds, pinks, crimsons, blues, tints or new mixes) unless the user explicitly authorizes it in the conversation.

| Token | Hex | Name |
|---|---|---|
| `--charcoal` | `#141414` | Charcoal |
| `--burgundy-subtle` | `#211217` | Subtle burgundy |
| `--burgundy-dark` | `#30151E` | Dark burgundy |
| `--burgundy-rich` | `#401B28` | Rich burgundy |
| `--accent` | `#B3344E` | Bright Burgundy (the only approved accent) |

They are defined in `src/styles/base/tokens.css`. Always use the tokens, never the raw hex values, in CSS.

## Neutrals that stay

- Background: `--black` `#050505`, plus the existing near-black surfaces (`#0a0a0a`, `#0d0d0d`, `#111`, `--secondary` `#1c1c1c`).
- Text: `--white` `#f5f5f5` and its existing transparencies. The card menu uses off-white `#F2EFE9`.
- The gold stripe gradient (`--gradient-gold-stripe`) is an existing brand element, not part of this palette. Don't extend it to new places without asking.

## How to apply

- **Surfaces.** The four palette colours are for backgrounds: buttons, bands, closing sections, cards, panels.
- **Accents use Bright Burgundy `--accent`.** Highlighted headings, accent text and labels, icons, links, active and open states, focus outlines, spinners and hover lines all use it. `--primary-tint` points at it. Faded uses (list dashes, hover borders) may use it with transparency, `rgba(179,52,78,a)`.
- **Body text stays neutral:** `--white` and its transparencies.
- **Web Design timelines** ("the full build", "the way we build"): "the full build" sits on `--burgundy-dark`, "the way we build" stays on black. Both timelines use a white line and white dots, not the accent (user's choice).
- **Never in the navigation menu.** The card menu keeps its four-colour progression and neutral text and outlines.
- **Buttons:** `--burgundy-rich` fill with `--white` text, and `--burgundy-dark` on hover. On a burgundy section, use a white button with `--burgundy-rich` text.
- **Glows:** a soft radial glow may use `rgba(64,27,40,a)`, which is `--burgundy-rich` with transparency. Keep the alpha low.
- **Navigation card menu:** Automotive `--charcoal`, Services `--burgundy-subtle`, Web Design `--burgundy-dark`, About `--burgundy-rich`. Use the same order on desktop and mobile.
- **Solid colours, not gradients,** inside a single card or panel. A progression comes from neighbouring panels.
- **Hover stays dark and understated:** use movement (lift, image zoom) or opacity, never a brighter colour.
- **Legacy token names** (`--primary`, `--primary-tint`, `--primary-50`, `--accent-crimson`, `--burgundy`, `--burgundy-deep`) now point at this palette. Prefer the palette tokens in new code.

## Checks before finishing

- Grep the diff for any hex or `rgb()` colour that isn't a neutral or a palette colour.
- Text must stay readable: off-white on any palette colour passes easily. The four surface colours must never be used as text on `--black`. `--accent` on `--black` is about 3.4:1, so keep it for headings, bold labels and short links, not long body copy.
