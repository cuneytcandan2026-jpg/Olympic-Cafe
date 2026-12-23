# CLAUDE.md — Frontend Website Rules

## Always Do First
- Check `brand_assets/` before writing any frontend code. Use whatever is there — logos, colors, images. No placeholders where real assets exist.

## GitHub & Deployment
- **Never commit or push to `master`.** It is the live site: GitHub Pages publishes every push to `master`, and GitHub only accepts merged pull requests there.
- Work in the HQ clone (`C:\dev\laara-hq\clients\olympic-cafe`) on a `laara/<short-task-name>` branch, and open a pull request as HQ's site-change skill describes (HQ `CLAUDE.md`, rule 1).
- Only LAARA's Head of Ops merges, and only after QA has passed the change and Cuneyt has said to put it live.

## Dev Server
- Serve at `http://localhost:3000` via `node serve.mjs` (background). Never screenshot `file:///`.
- Do not start a second instance if already running.

## Screenshots
- `node screenshot.mjs http://localhost:3000` — saves to `./temporary screenshots/screenshot-N.png`
- Optional label: `node screenshot.mjs http://localhost:3000 label`
- Chrome: `C:/Program Files/Google/Chrome/Application/chrome.exe` — `puppeteer-core` is in `node_modules/`
- After each screenshot, read the PNG with the Read tool and compare against reference
- **Always take desktop (1440px) and mobile (390px) screenshots per pass.** Both must look correct.
- Be specific when comparing: pixel values, exact hex colors, spacing, border-radius, shadows

## Reference Images
- Match layout, spacing, typography, and color exactly. Use placeholder content only where no real content exists.
- Do not improve or add to the design. Minimum 2 comparison rounds — stop only when no visible differences remain.

## Output Defaults
- **The HTML, CSS and JS at the repo root are generated. Edit `src/`, then run `npm run build`.** Business facts live in `src/data/business.mjs`, dishes and prices in `src/data/menu.mjs`.
- Tailwind is compiled at build time from `tailwind.config.cjs`, with custom tokens there. Never add the Tailwind CDN or Google Fonts back. No arbitrary values when a token works.
- Run `npm test` before committing. It rebuilds the site and refreshes `docs/preview/`.
- Mobile-first responsive. Handover notes and owner actions: `docs/HANDOVER.md`.
- Placeholder images: `https://placehold.co/WIDTHxHEIGHT`
- Required `<head>` tags every page:
  ```html
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Page Title</title>
  <meta name="description" content="..." />
  <meta property="og:title" content="..." />
  <meta property="og:description" content="..." />
  <meta property="og:type" content="website" />
  ```

## Design Guardrails
- **Colors:** No default Tailwind palette (indigo-500, blue-600, etc.). Derive from brand color.
- **Typography:** Different fonts for headings vs body. Tight tracking (`-0.03em`) on large headings, `line-height: 1.7` on body.
- **Shadows:** Layered, color-tinted, low opacity — never flat `shadow-md`.
- **Gradients:** Multiple radial layers. Add SVG noise grain for depth.
- **Animations:** `transform` and `opacity` only. No `transition-all`. Spring-style easing.
- **Interactive states:** Every clickable element: hover, focus-visible, and active. No exceptions.
- **Images:** Gradient overlay (`bg-gradient-to-t from-black/60`) + `mix-blend-multiply` color layer.
- **Depth:** Base → elevated → floating layering system — surfaces don't all sit at the same z-plane.
- **Scroll reveals:** `IntersectionObserver` on `opacity` + `translateY`. Never trigger on page load.

## Pre-Launch Checklist (run before any go-live or domain change)
Current live base URL: `https://olympiccafe.co.uk/` (client's production domain, apex/non-www). The old GitHub Pages staging URL has been fully replaced. If the domain ever changes, replace this base everywhere in one pass (`grep -rn "olympiccafe.co.uk" --include=*.html --include=*.xml --include=*.txt .`) and update the line above.
- [ ] `<link rel="canonical">` and `og:url` on every page use the **production** domain, absolute, page-specific (home = domain root `/`, not `/index.html`)
- [ ] `og:image`, `twitter:image` and JSON-LD `image` are **absolute** URLs (`https://…`), never relative — relative paths give no preview on WhatsApp/Facebook/iMessage
- [ ] Every share-image URL points to a file that exists and is committed. Use **JPEG/PNG** for `og:image` (WebP isn't reliably supported by social crawlers); ~1200×630+ and under 300KB
- [ ] `og:image:width` / `og:image:height` match the real image
- [ ] `sitemap.xml` `<loc>` entries and `robots.txt` `Sitemap:` line use the production domain
- [ ] No leftover `github.io` / `localhost` URLs: `grep -rnE "github\.io|localhost" --include=*.html --include=*.xml --include=*.txt .` returns nothing
- [ ] JSON-LD blocks parse as valid JSON
- [ ] Contact mailto (`info@olympiccafe.co.uk`) and vegetarian menu tags confirmed by the business
- [ ] After deploy: test a share preview (e.g. Facebook Sharing Debugger / paste the link into WhatsApp)

## Accessibility
- WCAG AA contrast. Semantic HTML (`<nav>`, `<main>`, `<button>` — never `<div>` for clicks). Descriptive `alt` on all images. Visible focus rings (`focus-visible:ring-2`). 44×44px minimum touch targets on mobile.
