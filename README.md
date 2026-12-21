# R2Studio website (GitHub Pages)

Live at https://r2studio.net/ once pushed. Plain HTML and CSS, no build step, no JavaScript, no external requests.
Design spec: `Publisher/brand/SITE_DESIGN.md` (kept outside this repo) (preview: `brand\site-mockup.html`).

- `index.html`: home page; one card snippet per app between the `APPS` comments.
- `<slug>/index.html`: app page. `<slug>/privacy/index.html`: privacy policy (must match the in-app text).
- `<slug>/theme.css`: optional per-app look (see "Per-app themes" below).
- `assets/site.css`: shared style (studio tokens, page tokens, header, footer, cards).
- Logo (adopted 2026-12-21; masters and colours in `Publisher/brand/logo/`): `assets/r2studio-logo.png` (navy tile, light
  backgrounds, og:image), `assets/r2studio-logo-on-navy.png` (white tile, for the navy About card and footer),
  `favicon-32.png` (favicon; Gemini artwork, no SVG master), `apple-touch-icon.png`.
- Palette from the logo: Deep Navy `#13192B`, Mango Gold `#FF9F00` (fills only, never text on light), Warm Light `#F4F5F7`.
- `break-showdown/fonts/`: Rajdhani WOFF2 files plus `OFL.txt` (SIL Open Font License 1.1). Loaded only by Break Showdown pages.

**Ownership** (full rule: `Publisher/PROFILE.md` (kept outside this repo), "Who owns what on the website"):
- Each team: only its own `<slug>/` folders and its own card between the `APPS` comments.
- Web team: home page layout and text, `assets/site.css`, `CNAME`, `.nojekyll` (logo lives in `Publisher\brand\`).
  Mobile asks the Web Manager for shared changes.
- Commits and checks: Web Infra (`site` mode) reviews the diff, runs the link check, commits locally and gives Ronnie
  one push command. Mobile tells the Web Manager after changing its folders. Ronnie pushes.

## Header and footer (same on every page)

Copy them from an existing page at the same depth (app page: `../` paths, privacy page: `../../` paths).
A new app adds its two links (app page and privacy page) to the footer of **every** page. Update the "© 2026" year each January.

## App card snippet (home page)

Paste one snippet per app between `<!-- APPS -->` and `<!-- /APPS -->` in `index.html`. It needs nothing else (all styling
is in `site.css`, glyphs are inline, no scripts, no inline styles). Paths are relative to the site root. Replace only the `{…}` parts.

```html
<!-- CARD {slug} (owner: {Web|Mobile} team) -->
<article class="app-card">
  <div class="app-art"><img src="{slug}/{art file}" alt="" width="{w}" height="{h}" loading="lazy" decoding="async"></div>
  <div class="app-body">
    <div class="app-head">
      <img class="app-icon" src="{slug}/icon.png" alt="" width="88" height="88" loading="lazy" decoding="async">
      <div class="badges">
        {PLATFORM BADGE}
        {STATUS BADGE}
      </div>
    </div>
    <h3><a href="{slug}/">{App name}</a></h3>
    <p>{One line, written by the owning team}</p>
    <div class="app-actions">
      {OPTIONAL: <a class="btn btn-sm" href="{live URL}">Play now</a>}
      <span class="more" aria-hidden="true">View app →</span>
    </div>
  </div>
</article>
<!-- /CARD {slug} -->
```

Platform badges (pick one):

```html
<span class="badge b-platform"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>Android</span>
<span class="badge b-platform"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>Web</span>
```

Status badges (pick one): `<span class="badge b-soon">Coming soon</span>` or `<span class="badge b-live">Live</span>`.
The Android badge uses a phone outline, never the Android robot (brand guard and Google trademark rules).
The whole card is clickable through the title link; the optional button stays clickable on top of it.

## Follow and tip links (prepared, off)

`index.html` (About section) and `break-showdown/index.html` (after the feedback line) hold a commented-out
"SUPPORT LINKS" block. To switch it on: replace `FACEBOOK_PAGE_URL` and `COFFEE_PAGE_URL` with the real links, remove the
comment markers, and check that no `_URL` placeholder is left (`git grep -n "_PAGE_URL"`). Plain `<a>` links only: no
Facebook or Buy Me a Coffee widget, button script or embed, because the site promises no trackers.

## Per-app themes

Each app may have **one** `<slug>/theme.css`, linked **after** `site.css` on that app's pages only:
app page `<link rel="stylesheet" href="theme.css">`, privacy page `<link rel="stylesheet" href="../theme.css">`.

Rules (for every app, now and later):
1. Set only page tokens (`--page-*`, `--btn-*`, `--soft-*`, `--dis-*`, `--pill-*`, `--step-*`, `--check-*`, `--img-*`,
   `--sheet-*`, `--h2-bar`, `--focus`, `--card-radius`, `--marker`, `--code-bg`; defaults in `site.css`) plus the app's own
   `--<prefix>-*` variables, in `:root`.
2. Every extra selector starts with `main.wrap` (or is `body` for the page background). **Never style `.top`, `header`,
   `footer`, `.site-footer`, or studio tokens** (`--ink`, `--cream`, `--coral`…). The header and footer stay R2Studio.
3. Take colours, fonts and shapes from the app's real source (CSS, Compose theme, DESIGN.md) and cite the file at the top.
4. Fonts: system fonts, or the app's own self-hosted font files with their licence file in `<slug>/fonts/`. Never Google Fonts or a CDN.
5. Privacy pages: themed accents only (headings, markers, links, sheet colour). Body text stays in the system font at
   17px/1.7, contrast 7:1 where possible and never under 4.5:1.
6. Put a contrast table (text 4.5:1 or more; large text and icons 3:1 or more) as a comment at the top of `theme.css`.
7. Under 4 KB, no `@import`, no `url()` to anything outside the app's folder.
8. Without `theme.css` the page must still look right (studio defaults).

Current themes: `break-showdown/theme.css` (Web team, dark neon arcade, Rajdhani), `mine-tally/theme.css`
(Mobile team app, warm canvas; approved with conditions 2026-12-20).

The team (Launcher) writes pages here; Ronnie pushes. Repo: `r2studio-net/r2studio-net.github.io` (GitHub org r2studio-net). First push: see `Publisher/SETUP_GUIDE.md` (kept outside this repo) step 5.
Later: `git add . ; git commit -m "Add <app>" ; git push`
