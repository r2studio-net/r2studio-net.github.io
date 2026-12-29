# R2 Studio website (GitHub Pages)

Live at https://r2studio.net/ once pushed. Plain HTML and CSS, no build step, no JavaScript, no external requests.

**One exception:** `ipon/` (Ipon Sheet) is a built page with its own JavaScript. Never edit it here: change
`G:\Apps\Projects\ipon-sheet\code` and run `npm run site`, which copies the build into `ipon/`. It still makes no external
requests. People's sheets are saved per address, so `/ipon/` must never move or be renamed.
**Second exception:** `tawid-araw/` (Tawid Araw) is a built page too, with its own JavaScript and an offline copy (`sw.js`, for that folder
only). Never edit it here: change `G:\Apps\Projects\money-time\code` and run `npm run site`. It makes no external requests. `/tawid-araw/`
must never move or be renamed, and never delete its `sw.js`: see section 6 of `Projects\money-time\docs\DEPLOY_CHECKLIST.md`.
**Third exception:** `submeter-bill/s/` opens a tenant's bill link with its own small JavaScript (no build step; edit it here). Contract:
`Projects\submeter-bill\docs\TENANT_LINK_PLAN.md`, section 4. Tests: `node G:\Apps\Projects\submeter-bill\web-tests\test.mjs`. Old links must
keep opening, so `/submeter-bill/s/` must never move. No analytics, storage or outside files there.
Design spec: `Publisher/brand/SITE_DESIGN.md` (kept outside this repo) (preview: `brand\site-mockup.html`).

- `index.html`: home page; one card snippet per app between the `APPS` comments.
- `<slug>/index.html`: app page. `<slug>/privacy/index.html`: privacy policy (must match the in-app text).
- `<slug>/theme.css`: optional per-app look (see "Per-app themes" below).
- `assets/site.css`: shared style (studio tokens, page tokens, header, footer, app and privacy pages).
- `assets/app.css`: shared shape of the web apps' info pages (`main.ap`: poster, comparison, questions, small print).
  `<slug>/page.css`: that page's own look. The page loads `site.css`, `theme.css`, `app.css`, `page.css`, in that order.
- `assets/home.css`: home page only, the "sunset" look (2026-12-23): sky, mango sun with the logo, app cards, about box.
- `assets/r2studio-symbol-sun.png`: the navy R2 with a white sun, for use on mango only (the gold sun would vanish there).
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
is in `home.css`, glyphs are inline, no scripts, no inline styles). Paths are relative to the site root. Replace only the `{…}` parts.

```html
<!-- CARD {slug} (owner: {Web|Mobile} team) -->
<article class="app-card">
  <div class="app-art"><img src="{slug}/{art file}" alt="" width="{w}" height="{h}" loading="lazy" decoding="async"></div>
  <div class="app-body">
    {STATUS BADGE}
    <h3><a href="{slug}/">{App name}</a></h3>
    <p>{One line, written by the owning team}</p>
    <div class="app-actions">{BUTTON}</div>
  </div>
</article>
<!-- /CARD {slug} -->
```

Button: a live app gets `<a class="btn" href="{live URL}">Play now</a><span class="more" aria-hidden="true">View app →</span>`;
an app that is not out yet gets `<a class="btn ghost" href="{slug}/">See the app</a>`. Pictures are shown at 2:1.

Status badges (pick one): `<span class="badge b-soon">Soon on Google Play</span>` or `<span class="badge b-live">Live now</span>`.
Never use the Android robot (brand guard and Google trademark rules).
The whole card is clickable through the title link; the optional button stays clickable on top of it.

## Follow and tip links (prepared, off)

`index.html` (About section) and `break-showdown/index.html` (after the feedback line) hold a commented-out
"SUPPORT LINKS" block. To switch it on: replace `FACEBOOK_PAGE_URL` and `COFFEE_PAGE_URL` with the real links, remove the
comment markers, and check that no `_URL` placeholder is left (`git grep -n "_PAGE_URL"`). Plain `<a>` links only: no
Facebook or Buy Me a Coffee widget, button script or embed, because the site promises no trackers.

## "What makes it different" (every app)

Each app page has a `table.compare` after the buttons (or the poster), and its home card has one `p.edge` line. Rules: every "Similar apps" cell needs research
behind it (which apps, when, how many) and a `p.basis` line saying so. Never name a rival, never write "the only app" or "no other app", and
leave the row out if nobody checked. Research: `Studio\reports\2026-12-23\`, `Projects\<slug>\docs\CRITIQUE.md`. Recheck before a launch.

## Per-app themes

Each app may have **one** `<slug>/theme.css`, linked **after** `site.css` on that app's pages only:
app page `<link rel="stylesheet" href="theme.css">`, privacy page `<link rel="stylesheet" href="../theme.css">`.

Rules (for every app, now and later):
1. Set only page tokens (`--page-*`, `--btn-*`, `--soft-*`, `--dis-*`, `--pill-*`, `--step-*`, `--check-*`, `--img-*`,
   `--sheet-*`, `--h2-bar`, `--focus`, `--card-radius`, `--marker`, `--code-bg`; defaults in `site.css`) plus the app's own
   `--<prefix>-*` variables, in `:root`. A `page.css` sets them on its own `main` class instead (`.ap-<prefix>`), so privacy pages don't change.
2. Every extra selector starts with `main.wrap` (or is `body` for the page background). In `app.css` and `page.css`: `.ap` or
   `.ap-<prefix>` (or `body:has(.ap-<prefix>)`). **Never style `.top`, `header`,
   `footer`, `.site-footer`, or studio tokens** (`--ink`, `--cream`, `--coral`…). The header and footer stay R2 Studio.
3. Take colours, fonts and shapes from the app's real source (CSS, Compose theme, DESIGN.md) and cite the file at the top.
4. Fonts: system fonts, or the app's own self-hosted font files with their licence file in `<slug>/fonts/`. Never Google Fonts or a CDN.
5. Privacy pages: themed accents only (headings, markers, links, sheet colour). Body text stays in the system font at
   17px/1.7, contrast 7:1 where possible and never under 4.5:1.
6. Put a contrast table (text 4.5:1 or more; large text and icons 3:1 or more) as a comment at the top of `theme.css`.
7. `theme.css`, `app.css` and `page.css`: each under 4 KB, no `@import`, no `url()` to anything outside the app's folder.
8. Without `theme.css` the page must still look right (studio defaults).

Current themes: `break-showdown/theme.css` (Web team, dark neon arcade, Rajdhani), `mine-tally/theme.css`
(Mobile team app, warm canvas; approved with conditions 2026-12-20).

The team (Launcher) writes pages here; Ronnie pushes. Repo: `r2studio-net/r2studio-net.github.io` (GitHub org r2studio-net). First push: see `Publisher/SETUP_GUIDE.md` (kept outside this repo) step 5.
Later: `git add . ; git commit -m "Add <app>" ; git push`
