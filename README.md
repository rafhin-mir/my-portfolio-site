# Rafhin Visuals: Portfolio Site

[![Live Site](https://img.shields.io/badge/live-rafhin.com-B3344E?style=flat-square)](https://www.rafhin.com)
[![Built with Eleventy](https://img.shields.io/badge/built%20with-Eleventy%20v3-333?style=flat-square)](https://www.11ty.dev/)
[![Hosted on Vercel](https://img.shields.io/badge/hosted%20on-Vercel-black?style=flat-square)](https://vercel.com)

The website for **Rafhin Visuals**, a one-person video, photo and web design studio in Toronto, serving the GTA (including Durham Region) and clients across Canada. It covers automotive films and car photography; brand, event, wedding and café content; short-form video; and hand-coded websites for local businesses.

**Live at [www.rafhin.com](https://www.rafhin.com).** Every push to `main` deploys automatically.

This README is written so the whole site can be understood, maintained, or rebuilt from scratch using only this file and the repo.

---

## Quick start

```bash
git clone https://github.com/rafhin-mir/my-portfolio-site.git
cd my-portfolio-site
npm install
npm start            # http://localhost:3000, rebuilds on every save
```

| Command | What it does |
|---|---|
| `npm start` | Dev server on port 3000 with live reload. |
| `npx @11ty/eleventy --serve --port 3010` | Same, on another port. It listens on your network too, so a phone on the same Wi‑Fi can open `http://<your-mac-ip>:3010`. |
| `npm run build` | Production build into `_site/`. |
| `npm run check` | Clean build plus the safety check (see [Checks](#checks-before-you-push)). **Run this before every push.** |
| `npm run smoke` | Browser test of the navigation: desktop top bar links, phone card menu and dock. Needs the dev server running (`npm run smoke -- http://localhost:3010` for another port). |

Requirements: Node.js 18 or newer (developed on Node 25). Eleventy is the only runtime dependency; Puppeteer is a dev dependency used for screenshots.

---

## Contents

1. [What the site is](#what-the-site-is)
2. [Stack](#stack)
3. [Project structure](#project-structure)
4. [How a page is put together](#how-a-page-is-put-together)
5. [Pages](#pages)
6. [Data files](#data-files)
7. [Design system](#design-system)
8. [Navigation (card menu)](#navigation-card-menu)
9. [Site-wide behaviour](#site-wide-behaviour)
10. [SEO and AI discovery](#seo-and-ai-discovery)
11. [Contact form, analytics and third parties](#contact-form-analytics-and-third-parties)
12. [Hosting and deployment](#hosting-and-deployment)
13. [Common tasks](#common-tasks)
14. [Checks before you push](#checks-before-you-push)
15. [Rebuilding from scratch](#rebuilding-from-scratch)
16. [Gotchas worth knowing](#gotchas-worth-knowing)
17. [Known gaps](#known-gaps)
18. [Contact](#contact)

---

## What the site is

- **Who it's for:** car owners, enthusiasts, dealerships and brands (automotive work); local businesses that need a website, photography or video (the GTA trades, cafés, event and wedding clients).
- **What it must do:** show the work first, then get the visitor to the contact form.
- **Look and feel:** dark, cinematic and editorial. Near-black backgrounds, white type, a restrained burgundy palette, real photography and video (never stock).
- **The rule above all:** it must look **bespoke, never AI- or template-made**. In practice that means cutting labels, numbers and decoration rather than adding them; no generic card grids with tag pills; no bright colour fields; no buzzword copy.

Product context (audience, tone, positioning) lives in `PRODUCT.md` when present. The colour rules live in [`.claude/skills/rafhin-palette/SKILL.md`](.claude/skills/rafhin-palette/SKILL.md).

---

## Stack

| Layer | Technology |
|---|---|
| Site generator | [Eleventy (11ty) v3](https://www.11ty.dev/), Nunjucks templates, JSON data files |
| Styling | Plain CSS: design tokens, component styles, one stylesheet per page. No framework, no build step for CSS. |
| Motion | [GSAP 3.12.5](https://gsap.com/) + ScrollTrigger, **self-hosted** in `src/scripts/vendor/` so a CDN outage can't break the site. CSS View Transitions API for cross-page blur fades. |
| Fonts | Google Fonts: **Archivo** (all sans text, weights 400 to 900) and **Azeret Mono**. Italic display lines ask for **IvyPresto Display**, which Google doesn't serve, so they render in the browser's serif. See [Gotchas](#gotchas-worth-knowing). |
| Video | Local MP4s for previews and loops (`src/assets/video/`), Vimeo embeds for full films. |
| Forms | [Formspree](https://formspree.io) |
| Analytics | Google Analytics 4 + Vercel Speed Insights |
| Hosting | GitHub → Vercel, auto-deploy on push to `main` |

---

## Project structure

```
portfolio-site/
├── src/                          # Everything that becomes the website
│   ├── _data/                    # JSON (and one JS) data available to every template
│   │   ├── site.json             # Name, tagline, description, URL, logo, favicons, OG image, GA id, location
│   │   ├── nav.json              # Top-bar links (label, href, key)
│   │   ├── contact.json          # Email, phone, Instagram
│   │   ├── social.json           # Instagram, TikTok, YouTube links + icon names
│   │   ├── clientVideos.json     # One entry per film → /work/<slug>/ pages, cards, sitemap, llms.txt
│   │   ├── automotivePhotos.json # The Automotive photography gallery (src, alt, landscape flag)
│   │   ├── webProjects.json      # Websites built (Web Design page, JSON-LD, llms.txt)
│   │   ├── faqs.json             # FAQ: visible accordion + FAQPage JSON-LD + llms.txt
│   │   └── build.js              # A per-build id used as ?v= on CSS/JS (cache busting)
│   │
│   ├── _includes/
│   │   ├── layouts/base.njk      # The one HTML shell every page uses
│   │   ├── components/
│   │   │   ├── nav.njk           # Top bar: desktop = fixed bar with page links; ≤1024px = centred logo that scrolls away
│   │   │   ├── nav-cards.njk     # The card menu (sits behind the page) + the dock that opens it
│   │   │   ├── footer.njk        # Logo, socials, nav links, legal links
│   │   │   └── loader.njk        # Logo intro overlay (variant per page)
│   │   └── icons/                # Inline SVG icons (instagram, tiktok, youtube)
│   │
│   ├── assets/
│   │   ├── images/               # Per-page images, video posters, galleries, web-design screenshots
│   │   ├── video/                # 3D (home carousel), Showcase, Client Section, Work, automotive
│   │   ├── logos/                # rafhin-white / rafhin-black (PNG + SVG), RV monogram
│   │   └── icons/                # Favicons and touch icons
│   │
│   ├── scripts/
│   │   ├── core/                 # On every page: nav-cards.js (menu), loader.js (intro)
│   │   ├── pages/                # One script per page that needs one (opt-in via front matter)
│   │   └── vendor/               # gsap.min.js, ScrollTrigger.min.js
│   │
│   ├── styles/
│   │   ├── base/                 # tokens.css, reset.css, typography.css, view-transitions.css
│   │   ├── components/           # nav, nav-cards, footer, buttons, loader, layout
│   │   └── pages/                # One stylesheet per page
│   │
│   ├── index.njk                 # Home  /
│   ├── automotive.njk            # /automotive/
│   ├── work.njk                  # /work/
│   ├── video-detail.njk          # /work/<slug>/  (one template, one page per film)
│   ├── services.njk              # /services/
│   ├── web-design.njk            # /web-design/
│   ├── about.njk                 # /about/
│   ├── contact.njk               # /contact/
│   ├── contactcard.njk           # /contactcard/  (standalone digital business card, noindex)
│   ├── faq.njk                   # /faq/
│   ├── privacy.njk, terms.njk    # /privacy/, /terms/
│   ├── 404.njk                   # /404.html
│   ├── sitemap.njk               # /sitemap.xml  (generated)
│   ├── robots.njk                # /robots.txt
│   ├── llms.njk                  # /llms.txt     (generated, for AI assistants)
│   └── favicon.ico
│
├── eleventy.config.mjs           # Passthrough copies + two filters (otherVideos, absoluteUrl)
├── vercel.json                   # Trailing slashes + cache headers
├── check.mjs                     # Post-build safety check (npm run check)
├── smoke.mjs                     # Browser test of the top bar, menu and dock (npm run smoke)
├── screenshot.mjs                # Full-page Puppeteer screenshot → temporary screenshots/ (blocks analytics)
├── CLAUDE.md                     # Instructions for AI coding assistants working on this repo
└── .claude/skills/rafhin-palette # The official colour palette rules
```

Ignored by git (see `.gitignore`): `_site/`, `node_modules/`, and the large raw-media folders (`Pics/`, `Vids/`, `raw-footage/`, `design_handoff_*`, logo source folders, root `*.mp4`). Those stay on the local machine only. **Back them up separately**; they aren't in GitHub.

---

## How a page is put together

Every page is a `.njk` file in `src/` with front matter at the top. The layout `base.njk` reads that front matter and builds the full HTML.

```njk
---
layout: layouts/base.njk
title: "Automotive Filmmaking & Car Photography - Rafhin Visuals | Toronto & GTA"
description: "One or two sentences for Google and link previews."
pageKey: automotive          # highlights the matching nav link
pageCSS: automotive.css      # loads src/styles/pages/automotive.css
permalink: /automotive/
preloadImage: /assets/images/posters/automotive/hero.jpg   # optional: speeds up the hero image
ogImage: /assets/images/posters/automotive/hero.jpg        # optional: link-preview image
ogImageAlt: "Describe the preview image"                   # optional
pageScripts:                 # optional: loads src/scripts/pages/<name>
  - automotive.js
  - lightbox.js
---
```

| Front matter | Required | Effect |
|---|---|---|
| `layout` | yes | Always `layouts/base.njk` (except `contactcard`, `robots`, `sitemap`, `llms`, which output raw files). |
| `title` | yes | `<title>`, Open Graph and Twitter title. |
| `description` | recommended | Meta description and link-preview text. Falls back to `site.description`. |
| `permalink` | yes | The URL. Always end with `/` (the host enforces trailing slashes). |
| `pageKey` | for nav pages | Matches a `key` in `nav.json` to mark the link active. |
| `pageCSS` | if styled | One file from `src/styles/pages/`. |
| `pageScripts` | optional | List of files from `src/scripts/pages/`, loaded with `defer` after GSAP. |
| `preloadImage` | optional | `<link rel="preload">` for the largest above-the-fold image. |
| `ogImage`, `ogImageAlt` | optional | Link-preview image (made absolute automatically). Falls back to `site.ogImage`. |
| `robotsMeta` | optional | e.g. `"noindex, follow"` (used by the 404 page). |
| `loaderVariant` | optional | Picks a loader design (`contact` has its own). |

**What `base.njk` adds to every page, in order:**
1. An inline `html{background:#050505}` so the first paint is never white.
2. The view-transition guard script (see [Site-wide behaviour](#site-wide-behaviour)).
3. Google Analytics, Vercel Speed Insights, and Speculation Rules (pages prerender when you hover a link).
4. All SEO meta tags, Open Graph, Twitter Card, and the site-wide JSON-LD.
5. Favicons, font preconnects, async Google Fonts.
6. Stylesheets: base → components → the page's own, each with `?v=<build id>`.
7. Body: loader → `#pageContent` (nav, `<main>`, footer) → the card menu outside `#pageContent`.
8. Scripts: GSAP, ScrollTrigger, `nav-cards.js`, `loader.js`, then the page's own scripts.

---

## Pages

All pages share the top bar, the card menu, the footer and the loader.

### Home `/`
`index.njk`, `home.css`, `home.js`
1. **Hero:** a 3D rotating carousel of ten looping car clips (`assets/video/3D/1–10.mp4` with posters in `assets/images/posters/3D/`). The cards are greyscale, and the one facing front turns to colour on hover (desktop). It enters with a GSAP tilt, then floats. Playback pauses when the hero is off screen. Under it: a white-to-Bright-Burgundy stripe, *built with intent* / **DEFINED BY DETAIL**, and a scroll cue.
2. **Brands:** "Clients / Featured by" logo grid (`assets/images/brands/`).
3. **Mission statement.**
4. **Featured work showcase:** horizontal accordion of hover-preview clips (`assets/video/Showcase/preview/`).
5. **Client work rail:** vertical 9:16 accordion (`assets/video/Client Section/preview/`).
6. **About the studio (story).**
7. **Creations:** *our finest* **Creations** cards (some marked "coming soon").
8. **Key expertise grid.**
9. **Collaborate CTA.**

Preview clips are local, pre-compressed MP4s (not Vimeo iframes), so hover is instant with no iframe flash.

### Automotive `/automotive/`
`automotive.njk`, `automotive.css`, `video-cards.js` + `automotive.js` + `lightbox.js`
Full-screen autoplay hero video (separate mobile file), a three-column filmstrip that scrolls forever (`assets/video/automotive/Film Strip/` and matching stills), *one approach.* **EVERY FORMAT.** with Video and Photography lists, a Bring a Trailer section, the film grid (from `clientVideos.json`), a masonry photo gallery (from `automotivePhotos.json`) with a lightbox, and a closing CTA.

### Work `/work/`
`work.njk`, `work.css`, `video-cards.js` + `work-gsap.js` + `lightbox.js`
The **non-automotive** portfolio. Outlined "WORK" watermark behind the hero, then a burgundy tab band (All, Events, Weddings, Café, Ads), each with its own panel, and a burgundy closing section. **The content is placeholder** until real event, wedding, café and ad work is added (see [Known gaps](#known-gaps)). Automotive films must not go here.

### Film pages `/work/<slug>/`
`video-detail.njk`, `video-detail.css`, `video-detail.js`
One template generates a page per entry in `clientVideos.json` (Eleventy pagination, `size: 1`, `alias: video`). Each page has a Vimeo player with a loading spinner, `VideoObject` + `BreadcrumbList` JSON-LD, and a "More work" grid that picks a random set of other films on each load.

### Services `/services/`
`services.njk`, `services.css`, `accordion.js` + `services-gsap.js`
Outlined "CRAFT" watermark and a gold stripe in the header. Four service cards: Film & Video, Photography & Composites, Short Form & UGC, Website Design & Build. Then a "how we work" accordion and a photo-backed collaborate CTA (`BTS-5.jpg`). `Service` + `OfferCatalog` JSON-LD. **No burgundy sections on this page.**

### Web Design `/web-design/`
`web-design.njk`, `web-design.css`, `web-design-gsap.js`
1. **Hero:** "BUILD" watermark, *no stock photos.* / **NO TEMPLATES.**, a short line, "Start a project →" and "See the work". A burgundy fade at the bottom.
2. **Marquee:** a burgundy strip of words that scrolls in a seamless loop (two identical copies; the track moves −50%).
3. **Selected work (`#work`):** an expanding rail of the sites in `webProjects.json`, each with a tall desktop screenshot that scrolls, a summary, scope and "Visit site ↗".
4. **Every site comes with THE FULL BUILD:** zigzag timeline on a burgundy section. The line fills and the dots light up as you scroll (white).
5. **The way WE BUILD:** the same timeline on black.
6. **CTA:** *let's build* **YOUR NEXT SITE.**, a burgundy section with a white button.

JSON-LD: `Service`, plus an `ItemList` of the client websites.

### About `/about/`
`about.njk`, `about.css`, `about-gsap.js`
Photo + bio intro, location section, CTA. `Person` JSON-LD.

### Contact `/contact/`
`contact.njk`, `contact.css`, `contact-form.js` + `contact-gsap.js`
Name, email and message form sent to Formspree, plus direct email, phone and Instagram links and a privacy consent line. Uses its own loader variant.

### Contact card `/contactcard/`
`contactcard.njk` is a standalone page (no shared layout, its own inline styles) that works as a digital business card with a "save contact" button. `noindex`; not in the sitemap.

### FAQ `/faq/`
`faq.njk`, `faq.css`, `accordion.js`
Fourteen questions, all from `faqs.json`. The same file feeds the `FAQPage` JSON-LD and `llms.txt`, so they never drift apart.

### Privacy `/privacy/`, Terms `/terms/`, 404
Plain-language legal pages (`legal.css`), linked from the footer. The 404 is `noindex, follow`.

### Generated files
- `/sitemap.xml`: static pages plus one entry per film (with Google's video-sitemap fields).
- `/robots.txt`: allows everyone and names the AI crawlers explicitly (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended, Bingbot, CCBot).
- `/llms.txt`: a plain summary for AI assistants: about, contact, services, websites built, films, FAQs.

---

## Data files

Edit content here rather than in templates wherever possible.

| File | Shape | Used by |
|---|---|---|
| `site.json` | `name`, `tagline`, `description`, `email`, `phone`, `url`, `logo`, `favicon32/192`, `appleTouchIcon`, `ogImage` (+ width/height), `twitterHandle`, `city`, `region`, `country`, `areaServed`, `geoLat/Lng`, `gaId` | Layout, meta tags, JSON-LD, llms.txt |
| `nav.json` | `[{ label, href, key }]`: Home, Automotive, Services, Web Design, About, Contact | Footer links (the top bar is fixed in `nav.njk`) |
| `contact.json` | `email`, `instagram`, `instagramUrl`, `phone`, `phoneHref` | Contact page, llms.txt |
| `social.json` | `[{ label, href, icon }]`, where icon is `instagram`, `tiktok` or `youtube` | Footer |
| `clientVideos.json` | `[{ slug, title, category, vimeoId, aspectRatio, poster, description, durationSeconds, uploadDate }]`, 17 films (Automotive / Brand / Feature) | Film pages, video cards, sitemap, llms.txt |
| `automotivePhotos.json` | `[{ src, alt, land }]`, where `land: true` means landscape | Automotive gallery + lightbox |
| `webProjects.json` | `[{ name, place, trade, summary, short, url, domain, desktop, desktopH }]`. `desktop` is a tall full-page screenshot (WebP); `desktopH` is its pixel height. | Web Design rail, ItemList JSON-LD, llms.txt |
| `faqs.json` | `[{ q, a, html? }]`. `a` is plain text (JSON-LD, llms.txt); optional `html` is the on-page version with links. | FAQ page, FAQPage JSON-LD, llms.txt |
| `build.js` | Exports a new id each build | `?v=` on every CSS/JS URL |

---

## Design system

### Colour palette (official, do not extend without approval)

Defined in `src/styles/base/tokens.css`. Full rules: [`.claude/skills/rafhin-palette/SKILL.md`](.claude/skills/rafhin-palette/SKILL.md).

| Token | Hex | Role |
|---|---|---|
| `--black` | `#050505` | Page background |
| `--white` | `#f5f5f5` | Text (plus its transparencies for secondary text and hairlines) |
| `--charcoal` | `#141414` | Surface |
| `--burgundy-subtle` | `#211217` | Surface |
| `--burgundy-dark` | `#30151E` | Surface, e.g. "the full build" section |
| `--burgundy-rich` | `#401B28` | Surface, buttons, marquee, closing sections |
| `--accent` | `#B3344E` | **Bright Burgundy**, the only accent: highlighted headings, labels, links, icons, open states, focus outlines |

- **Surfaces vs accent:** the four burgundies are for backgrounds. Text-like things (labels, links, icons, outlines) use `--accent`, because the dark burgundies can't be read on black.
- **Buttons:** `--burgundy-rich` fill with white text, darkening to `--burgundy-dark` on hover. On a burgundy section, the button is white with burgundy text.
- **Where burgundy fields appear:** Web Design (hero fade, marquee, "the full build", CTA) and Work (tab band, closing section). Services, Home, Automotive and About stay black.
- **Legacy names** (`--primary`, `--primary-tint`, `--accent-crimson`, `--burgundy`, `--burgundy-deep`) still exist as aliases onto this palette, so older CSS keeps working.
- **The gold stripe** (`--gradient-gold-stripe`, `#b8960c → #d4af6a → #f0e8d0`) is a separate, older brand element: the short line above headings on Services, About, Work, Automotive and the home "Creations" heading. The home hero's stripe is white → `--accent` instead.
- Card menu text is off-white `#F2EFE9`.

### Typography
- **Archivo** for everything sans: 900 weight, uppercase, tight tracking (about `-0.03em` to `-0.05em`) for big headings; 400/500 for body; 700/800 small caps-style labels with wide tracking (`.12em` to `.22em`).
- **Italic serif** (`'IvyPresto Display', serif`) for the lowercase lead-in line above each big heading (*built with intent*, *no stock photos.*, *the way*). Any `<em>`/`<i>` also uses it.
- **The signature heading pattern:** a lowercase italic line, then a heavy uppercase line. Example: *every site comes with* / **THE FULL BUILD**.
- Text minimum is 11px; body copy 14–16px with generous line height.

### Shape, depth and texture
- `--radius: 12px` for cards; 14–18px for large panels; pills for buttons.
- `--shadow-elevated` for raised elements (neutral black shadows, never coloured glows).
- Outlined watermark words behind some heroes: **BUILD** (Web Design), **WORK** (Work), **CRAFT** (Services).

### Motion rules
- Animate only `transform` and `opacity` (plus GSAP `scaleY` fills). Never `transition: all`.
- Smooth easing (`power3`, `expo.out`, `cubic-bezier(.22,1,.36,1)`), no bounce.
- Main hero text is never hidden by default: it's visible without JS and only gets a short entrance (about 0.3s, staggered).
- Below-the-fold reveals use ScrollTrigger with one tween per element.
- `prefers-reduced-motion` is handled in the card menu, Home, Web Design and film pages. The other pages' GSAP entrances don't check it yet, so add that when touching them.

---

## Navigation (card menu)

Files: `components/nav.njk` (top bar), `components/nav-cards.njk` (menu markup and card data), `styles/components/nav-cards.css`, `scripts/core/nav-cards.js`.

**The header, modelled on the reference site:**
- **Desktop and laptop (over 1024px):** the classic top bar. It is fixed: the **RAFHIN** logo on the left, the six page links from `src/_data/nav.json` on the right (11px, 800 weight, uppercase, 0.12em tracking). The current page's link gets `class="active"` and `aria-current`. Over the hero it sits on a soft black fade; once you scroll past 80px, `nav-cards.js` adds `is-scrolled`, which gives it a solid `rgba(5,5,5,.82)` with a 10px blur. There is no dock and no card menu on desktop (`.cardnav-dock` is `display: none` above 1024px).
- **Phone and tablet (1024px and under):** the top bar is just the **RAFHIN** logo, centred. It is not fixed: it scrolls away, since the dock carries the logo. The pages are reached through the **dock**, a floating white bar fixed at the bottom centre (380px wide, 16px corners, up to 340px on phones). It holds a menu icon (opens the card menu), the black RAFHIN logo (home) and a Rich burgundy **Start a project** button (to Contact). It rises in shortly after load and hides while the menu is open. **On the home page** it starts hidden and slides up once "Clients / Featured by" (marked `data-dock-reveal`) reaches 85% of the screen height, and tucks away again back at the hero. The hiding is pure CSS (`body:has([data-dock-reveal]) .cardnav-dock:not(.is-shown)`), so it never flashes; an `IntersectionObserver` adds `is-shown`. Add `data-dock-reveal` to a section to get the same on another page. There is no ☰ anywhere.
- Up to 1024px the footer has extra bottom padding (112px, 100px on phones) so the dock never covers its last line; on desktop it is 28px.

**How it behaves:** tapping the dock's menu icon shrinks the whole page (`#pageContent`) and slides it down into a small rounded "peek" at the bottom of the screen. Behind it, the top row fades in and four cards rise with a slight settle, while their photos ease out of a gentle zoom. Tap the peek, **Close**, or press **Escape** to bring the page back, exactly where you were. Closing plays the same motion in reverse, a little faster.

| Card | Background | Photo | Link |
|---|---|---|---|
| Automotive | `--charcoal` | `automotive/photography/main/LFA-1.jpg` (the orange LFA) | `/automotive/` |
| Services | `--burgundy-subtle` | `BTS-5.jpg` | `/services/` |
| Web Design | `--burgundy-dark` | `web-design/web-design-code.jpg` (code on screen, red and blue tones) | `/web-design/` |
| About | `--burgundy-rich` | `about/about-me-300zx.jpg` | `/about/` |

Every card photo is centred (`object-position: center`) so the subject sits in the middle at every card shape. Hover zooms the photo slightly with the CSS `scale` property, marked `!important` because GSAP writes an inline `scale: none` on the images during the entrance. Pick photos that are real shoots, dark enough to sit with the palette, not screenshots.

The top row of the menu has the logo (home), **Contact** and **Close**. The text is off-white `#F2EFE9`. Hover is understated: the card lifts slightly and its photo zooms a little. The accent colour is never used in the menu.

- **Desktop:** four tall cards in a row, with titles rotated to read bottom-to-top.
- **Phone (≤760px):** four horizontal rows (title and line on the left, photo on the right).

**How it works, technically:**
- The menu is a fixed layer **behind** `#pageContent` (z-index 0 vs 1). Opening uses GSAP to animate `#pageContent` with `y` + `scale` around a `transform-origin` set to the current scroll position.
- `clip-path: inset(...)` crops the page to the screen you were on, so it shrinks into one card instead of showing the whole long page.
- `will-change: transform` is set by the timeline itself and cleared when the menu closes. Setting it any earlier (e.g. on `pointerdown`) is a trap: a cancelled tap would leave it on, and every `position: fixed` element inside the page (the photo lightbox, Web Design's overlay) would then stick to the top of the document instead of the screen.
- Scrolling is blocked with `wheel`/`touchmove` listeners, not `overflow: hidden`, because the body's `overflow-x: hidden` makes `overflow: hidden` on `<html>` jump the page to the top.
- Cards animate with `fromTo` (never `from`), so reopening after a reverse doesn't leave them invisible.
- The card photos load lazily, then are switched to eager about 1.5s after page load, so they're ready before the first open.
- **Smoothness:** any playing videos on the page pause while the menu is open and resume on close. The page moves with `expo.inOut` over 1.05s; cards and photos use `expo.out`.
- **Triggers:** any element with `data-cardnav-toggle` opens the menu (today just the dock's menu icon). Focus returns to whichever one opened it.
- The card hover zoom uses the CSS `scale` property, not `transform`, so it doesn't fight GSAP's transform on the same image.

---

## Site-wide behaviour

- **Loader** (`loader.njk`, `loader.js`, `loader.css`): a logo intro that plays once per browser session (and on a manual refresh). Later navigations use the view transition instead. If storage is blocked, it still hides. Without JS it never shows.
- **Page transitions** (`view-transitions.css`): `@view-transition { navigation: auto }` with a blur crossfade (old page out in 0.45s, new page in over 0.9s). The transition group has a black background so the gap never flashes white. A small script in `base.njk` skips the outgoing transition if you click again before the current one finishes.
- **Prerendering:** Speculation Rules prerender same-site links on hover/touch intent (`eagerness: moderate`), so clicks feel instant.
- **Cache busting:** every CSS/JS URL has `?v=<build id>`, and those files are cached for a year. A deploy changes the id, so new HTML never pairs with an old stylesheet.
- **Videos:** muted, `playsinline`, `preload="none"` until needed, and paused when off screen with `IntersectionObserver`.

---

## SEO and AI discovery

- **Meta on every page:** title, description, canonical, robots, Open Graph (`en_CA`), Twitter Card, theme colour.
- **Site-wide JSON-LD** (in `base.njk`): `ProfessionalService` (`#business`) with address, geo, `areaServed` (Toronto, GTA, Durham Region, Canada), founder (Rafhin Mir), contact point, services and `knowsAbout`; plus a `WebSite` entity.
- **Per-page JSON-LD:** `VideoObject` + `BreadcrumbList` (films), `Service` + `OfferCatalog` (Services), `Service` + `ItemList` of client sites (Web Design), `Person` (About), `FAQPage` (FAQ).
- **Single sources of truth:** FAQs, films and web projects are each defined once in `_data/` and reused for the page, the JSON-LD, the sitemap and `llms.txt`.
- **AI assistants:** `robots.txt` explicitly allows the major AI crawlers, and `llms.txt` gives them a clean summary. JSON-LD and `.txt` outputs are piped through `| dump | safe` or `| safe` so nothing is HTML-escaped (`npm run check` enforces this).
- **Off-site (manual, not in the repo):** Google Business Profile, plus sitemap submission in Google Search Console and Bing Webmaster Tools.

---

## Contact form, analytics and third parties

| Service | Where | Notes |
|---|---|---|
| Formspree | `contact.njk` form `action="https://formspree.io/f/xaeelwez"` | Sent with `fetch` in `contact-form.js`, with inline errors and a success state. Submissions arrive by email. |
| Google Analytics 4 | `site.json` → `gaId` (`G-VZPWGVQPHW`) | Loaded in `base.njk`. **Automated tests and screenshots should block** `google*`/`gtag` requests, or they create fake visits. |
| Vercel Speed Insights | `/_vercel/speed-insights/script.js` | Only works on Vercel (404 locally; harmless). |
| Google Fonts | `base.njk` | Archivo + Azeret Mono. |
| Vimeo | Film pages | Embeds plus poster thumbnails from `i.vimeocdn.com`. |

All of these are named in the Privacy Policy. If you add a service, update `privacy.njk`.

---

## Hosting and deployment

- **Vercel**, connected to the GitHub repo `rafhin-mir/my-portfolio-site`. Pushing to `main` deploys to production. Other branches get preview URLs.
- **Build settings:** build command `npm run build` (or `npx @11ty/eleventy`); output directory `_site` (also set in `vercel.json`). No environment variables are needed.
- **Domain:** `www.rafhin.com` (canonical, as in `site.json → url`).
- **`vercel.json`:**
  - `trailingSlash: true`, matching every internal link (`/services/`), so no navigation pays for a redirect.
  - Videos, `/styles/` and `/scripts/`: `max-age=31536000, immutable` (safe because of `?v=`).
  - Images, icons, favicon: one day, plus a week of stale-while-revalidate.
  - Every response: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN` (no one can frame the site; embedding Vimeo is unaffected) and a `Permissions-Policy` that turns off camera, microphone and location.
  - Videos also send `Accept-Ranges: bytes` so they can stream and seek.

---

## Common tasks

### Add a film
1. Upload to Vimeo. Note the id and the poster thumbnail URL.
2. Add an entry to `src/_data/clientVideos.json` with a unique `slug`, `title`, `category`, `vimeoId`, `aspectRatio` (`"16 / 9"` or `"9 / 16"`), `poster`, `description`, `durationSeconds` and `uploadDate` (`YYYY-MM-DD`).
3. That's it: `/work/<slug>/`, the sitemap and `llms.txt` update themselves. Link a card to it wherever it should appear.

### Add a website to the Web Design page
1. Take a full-page desktop screenshot of the client site at about 1440px wide, and save it as WebP in `src/assets/images/web-design/<name>-desktop.webp`. (On a Mac without `cwebp`, convert it through a browser canvas or any image tool.)
2. Add an entry to `webProjects.json` with `name`, `place`, `trade`, `summary` (2 sentences: what it was, what you did), `short` (scope, e.g. "Redesign · Photography · SEO"), `url`, `domain`, `desktop` and `desktopH` (the image height in pixels).
3. The card, the JSON-LD and `llms.txt` update automatically. Consider adding a FAQ mention too.

### Add or edit an FAQ
Edit `faqs.json`. Put plain text in `a`, and add `html` only if the on-page answer needs links.

### Add a photo to the Automotive gallery
Put the image in `assets/images/automotive/photography/main/` and add `{ "src", "alt", "land" }` to `automotivePhotos.json`. Write a real, descriptive `alt`.

### Add a new page
1. Create `src/<name>.njk` with the front matter from [How a page is put together](#how-a-page-is-put-together).
2. Add `src/styles/pages/<name>.css` (and a script in `src/scripts/pages/` if needed).
3. Add it to `nav.json` if it belongs in the footer. To add it to the card menu (the main way into pages), edit the `cards` list at the top of `nav-cards.njk`.
4. Add it to `sitemap.njk`, and to `llms.njk` if it describes a service.
5. Follow the palette skill: palette colours for surfaces, `--accent` for highlights, nothing else.

### Change contact details or socials
`contact.json`, `site.json` (`email`/`phone` used in JSON-LD) and `social.json`. Keep them consistent.

### Change colours
Only through the tokens in `tokens.css`, and only within the approved palette. New colours need explicit approval (see the palette skill).

---

## Checks before you push

```bash
npm run check
```

This deletes `_site/`, rebuilds, and fails if:
- any JSON-LD block doesn't parse or contains HTML-escaped text (`&#39;`, `&quot;`, `&amp;`);
- any internal `href`/`src`/`data-src`/`poster` points at a file that wasn't built (broken links, missing images, video posters, scripts or styles);
- `llms.txt` or `robots.txt` contain escaped entities.

Then, with the dev server running:

```bash
npm run smoke
```

At 1440px it checks the top bar shows all six links and the dock is hidden. At 390px it opens and closes the card menu twice from halfway down a page (checking the cards appear, the page restores and the scroll position is kept), checks a cancelled tap leaves nothing behind, and checks the home dock hides at the hero and appears at "Clients / Featured by". It fails loudly on any script error.

**Then look at it,** on a laptop width and a phone width:
- [ ] Open the card menu, close it, and open it again (from the top and halfway down a page).
- [ ] Hero text appears quickly; no white flash between pages.
- [ ] The Web Design marquee loops with no gap; the timelines fill as you scroll.
- [ ] The contact form shows its success message (use a real test message sparingly).

---

## Rebuilding from scratch

If the repo were lost but this README survived, rebuild in this order:

1. **Scaffold:** `npm init -y`, set `"type": "module"`, `npm i @11ty/eleventy@3`. Create `eleventy.config.mjs` with input `src`, output `_site`, Nunjucks for HTML, passthrough copies for `src/assets`, `src/styles`, `src/scripts` and `src/favicon.ico`, and the two filters:
   - `otherVideos(videos, slug)` returns every video except the current one.
   - `absoluteUrl(url, base)` returns `url` if it starts with `http`, else `base + url`.
2. **Tokens and base CSS:** recreate `tokens.css` from the [palette table](#colour-palette-official-do-not-extend-without-approval), plus a reset (black background, white Archivo 14px/1.5 text, `overflow-x: hidden` on body) and typography (italic serif for `em`, `text-wrap: pretty` on paragraphs).
3. **Data:** recreate the `_data` files using the [shapes above](#data-files). The live site's `/llms.txt` lists every film, website and FAQ, so it's the fastest place to recover that content.
4. **Layout:** build `base.njk` following [the order above](#how-a-page-is-put-together). Include the inline black background, the view-transition guard, GA, Speculation Rules, meta, JSON-LD, and the loader → `#pageContent` → card menu structure.
5. **Components:** the top bar (desktop: fixed, logo left and page links right, blurs on scroll; ≤1024px: centred logo, `position: absolute`, scrolls away), the dock (≤1024px); the card menu ([spec above](#navigation-card-menu)); the footer (logo, socials, nav links, Privacy/Terms, ©); the loader.
6. **Pages:** build each page from its [section list](#pages), using the signature heading pattern (italic lowercase line + heavy uppercase line). Recover copy from the live site if needed.
7. **Motion:** self-host GSAP 3.12.5 + ScrollTrigger, then write one script per page following the [motion rules](#motion-rules).
8. **Generated files:** `sitemap.njk`, `robots.njk`, `llms.njk` (always with `| safe`).
9. **Hosting:** add `vercel.json` ([settings above](#hosting-and-deployment)), connect the repo in Vercel, point `www.rafhin.com` at it, and reconnect Formspree and GA4.
10. **Verify:** `npm run check`, then the manual checklist.

Media (videos, photos, posters, logos) lives in `src/assets/` in the repo. Original raw footage and design files are only on the local machine, in the git-ignored folders.

---

## Gotchas worth knowing

- **The italic serif isn't IvyPresto.** The font request asks Google Fonts for "IvyPresto Display", but Google doesn't host it, so every browser uses its default serif (Times/Georgia-style). The live look depends on that fallback. To use real IvyPresto, license it (it's a commercial font), add `@font-face` files in `src/assets/fonts/`, and remove it from the Google Fonts URL.
- **`| safe` on computed values.** Film page titles and descriptions pass through Nunjucks twice (once in `eleventyComputed`, once in the layout), so text with apostrophes needs `| safe` to avoid `&#39;`.
- **Trailing slashes.** Always link to `/page/` (with the slash). Vercel is set to trailing slashes, and a missing slash costs a redirect.
- **`position: fixed` inside a transform.** Anything fixed inside `#pageContent` breaks while it's transformed (the menu sets `transform` and `will-change` only while open). That's why the dock and the menu live outside `#pageContent`.
- **Automotive filmstrip clones.** The duplicated columns get their video through `captureStream()` (`srcObject`), not `src`, so play/pause checks must test `!v.src && !v.srcObject`.
- **3D carousel hover.** It uses `getBoundingClientRect()` to find the front card, because `pointer-events` is unreliable in 3D space.
- **GSAP `from()` after a reverse.** It animates from the hidden state to the hidden state. Use `fromTo()` for anything that reopens.
- **Marquee loop.** It needs two identical copies, each wider than the widest screen (the phrase is repeated 10 times), with the track moving exactly −50%.
- **Testing fires analytics.** Block `google*`, `gtag` and `_vercel` requests in Puppeteer (`screenshot.mjs` and `smoke.mjs` already do).
- **Shared video helpers.** Hover-preview cards (Automotive + Work) and the "play once data arrives" retry (`playWhenReady`) live in `src/scripts/pages/video-cards.js`. List it *before* the page's own script in `pageScripts`.
- **Frame-rate independence.** Per-frame animation loops (the 3D carousel, the phone clip rail) scale by real frame time, so 120Hz phones don't run them twice as fast. Keep that for any new loop.
- **The Automotive hero video** (8.6 MB desktop, 3.6 MB phone) is already efficiently encoded at about 2.4 Mbps; re-encoding made it larger, so leave it unless the source is re-exported.
- **Large images.** `ffmpeg` on the dev Mac has no WebP encoder. Use a canvas conversion or `sips` to resize first.

---

## Known gaps

- **Work page content is placeholder.** The Events, Weddings, Café and Ads panels need real projects. The page isn't in `nav.json` (so it's not in the top bar or footer) until then. Consider `robotsMeta: "noindex, follow"` while it's placeholder.
- **Web Design shows two sites** (Lee's Autoworks, Castillo Automotive). Add more as they launch.
- **Per-page link-preview images** exist only for some pages. The rest fall back to `site.ogImage`.
- **The italic font** is a browser fallback (see [Gotchas](#gotchas-worth-knowing)).
- **Off-site SEO** (Google Business Profile, Search Console, Bing Webmaster) is set up by hand, outside this repo.

---

## Contact

- **Email:** rafhin.visual@gmail.com
- **Instagram:** [@_rafhin](https://www.instagram.com/_rafhin/)
- **Site:** [www.rafhin.com/contact](https://www.rafhin.com/contact/)
