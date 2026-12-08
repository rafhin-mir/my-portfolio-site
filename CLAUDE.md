# CLAUDE.md: Rafhin Visuals website

Eleventy v3 + Nunjucks + plain CSS + self-hosted GSAP, deployed on Vercel. **README.md is the full guide**: structure, pages, data files, design system, card menu, gotchas. Read the relevant section before changing anything.

## Always do first
- **Invoke the `impeccable` skill** before writing or redesigning any frontend code.
- **Invoke the `rafhin-palette` skill** before any website change or new component. It is the official colour palette; no other hues or shades without the user's explicit approval.
- The site must look **bespoke, never AI- or template-made**. Cut labels, numbers and decoration rather than adding them.

## Run and check
- Dev server: `npm start` (http://localhost:3000). If one is already running (often `--port 3010`), don't start another.
- Before every commit: `npm run check` (clean build, JSON-LD, broken links, escaped entities) and `npm run smoke` (desktop top bar links; opens and closes the card menu on phone, checks the home dock reveal; needs the dev server running).
- Commit when useful; **push only when the user says "push"**.

## Screenshots
- Always screenshot from localhost, never a `file:///` URL: `node screenshot.mjs http://localhost:3000 [label]` saves to `temporary screenshots/`. Then read the PNG.
- Any Puppeteer script must block `google*`, `gtag` and `_vercel` requests, or it sends fake visits to Google Analytics.
- Check phone (390px) and desktop (1440px) widths.
- When matching a reference image: match layout, spacing, type and colour exactly, compare specifically ("heading is 32px, reference ~24px"), and do at least two comparison rounds. Don't add sections or "improve" the reference.

## Craft rules
- Animate only `transform` and `opacity`. Never `transition: all`. Smooth easing, no bounce.
- Every clickable element needs hover, focus-visible and active states.
- Hero text is never hidden by default; entrances are short (about 0.3s).
- Use the tokens in `src/styles/base/tokens.css`; never invent colours (see `rafhin-palette`).
- Use `fromTo()` (not `from()`) for anything that can replay.

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues (`gh` CLI). See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
