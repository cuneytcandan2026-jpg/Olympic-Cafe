# Olympic Cafe website: handover

Status: the audit work and the creative refresh below are live on `master`. Production changes whenever `master` is pushed.

To review: run `npm install`, then `npm run preview`, then open http://localhost:3000. Screenshots are in `docs/preview/`.

## Christmas and New Year (until 1 January 2027, 2pm UK time)

A seasonal layer over the header, logo and homepage hero. It switches itself on, changes over and switches itself off by the visitor's clock, so nobody needs to deploy anything during the holidays.

| When (UK time) | What visitors see |
| --- | --- |
| Now until the end of 26 December | **Christmas:** warm fairy lights under the header, a Santa hat on the torch, holly on the View Menu buttons, falling snow in the hero, and a cracker to pull for a joke |
| 27 December to 31 December | **New Year:** champagne lights, a sparkler on the torch, stars on the buttons, a countdown to midnight, and a button that launches fireworks |
| From midnight on 1 January | "Happy New Year!" with a fireworks finale if the page is open at midnight |
| 1 January, 2pm | Everything festive disappears, even on a page left open |

**How it behaves**
- **On every page:** the lights, the hat or sparkler on the logo, and the pins on the View Menu buttons. The snow, cracker, countdown and fireworks are on the homepage hero only.
- **Cracker:** tapping it pulls it apart with a bang and confetti, then shows one of 18 cafe-themed jokes. "Pull another" gives a different joke. Screen readers hear the joke, and Escape closes it.
- **Lights:** these hide once the visitor scrolls and while the mobile menu is open, so they never cover content.
- **Reduced motion:** visitors who ask their device for reduced motion get the same look with no snow, fireworks or swinging. The cracker still works.
- **Speed:** the effects script (`assets/js/festive.*.js`) loads after the page and pauses when the hero is off screen or the tab is hidden. Nothing loads after the season ends.

**Preview any stage now**
- Christmas: `/?festive=christmas`
- New Year: `/?festive=newyear`
- Normal site: `/?festive=off`

The choice lasts until the tab is closed. Add these to the local address (http://localhost:3000) or, once live, to https://olympiccafe.co.uk/.

**Changing the dates or switching it off early**
- The dates live in `src/data/season.mjs`. Change `until` to end it sooner, or `newYearFrom` to move the changeover, then rebuild.
- To ship a build with no festive content at all, run the build with `FESTIVE=off`.
- Jokes are in `CRACKER_JOKES` in the same file.

**After the season.** Any build made after 2pm on 1 January leaves out the festive markup and script by itself. To remove the code completely, delete:
- `src/data/season.mjs` and `src/js/festive.js`
- the "Christmas and New Year" block in `src/css/site.css`
- the festive pieces in `src/templates/layout.mjs` and `src/pages/home.mjs`
- the festive step in `scripts/build.mjs`
- the "Christmas and New Year" group in `tests/run.mjs`

**Owner to confirm for the festive update**
- [ ] **Christmas and New Year opening hours.** `HOURS_EXCEPTIONS` is empty, so on 25, 26 and 28 December and 1 January the hero says hours may differ and shows the phone number. Send the real hours, including any early closing on Christmas Eve or New Year's Eve, and they go into `src/data/business.mjs`.
- [ ] Are the cracker jokes fine to publish? They are my own, in `CRACKER_JOKES`.
- [ ] The Santa hat and sparkler sit on the website logo for the season only. Menus, signage and the master logo files are untouched.

## Creative refresh: "The Long Table"

The design idea comes from the photography: all 25 photos were shot on one golden wooden table, so the table carries the whole site.

- **Homepage:** full-bleed table hero with a paper hours ticket; six edge-to-edge category tiles; a large signature dish with two supporting dishes; the five Rings; food and drink pairings; a type-only Sunday Roast board; a British and Mediterranean story pair; and a visit ticket on the table.
- **Menu:** photo shortcuts, grouped dropdown, a text-only dish list (photos were only available for some dishes), and a print button with a clean print layout. Search, filters, prices and shareable links are unchanged.
- **Gallery:** grouped by meal, feature tiles, and a "See it on the menu" link and swipe in the viewer.
- **About:** the two text panels and separate photos became one British and Mediterranean pair.
- **Shared:** today's hours marked in UK time, and an optional site-wide notice (`NOTICE` in `src/data/business.mjs`, currently empty).
- **Corrected captions:** "Cheese Burger" is now "Burger with cheese, lettuce and onion", because the menu's Cheese Burger has no lettuce. "Latte" is now "Coffee with latte art", because the cocoa dusting could mean a cappuccino or mocha.

Lighthouse, local, mobile, median of 3 (before is section 2):

| Page | Performance | Accessibility | Best practices | SEO | LCP | Page weight |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 96 → 95 | 100 | 100 | 100 | 2.7s → 2.8s | 401 → 666 KB |
| Menu | 99 → 97 | 100 | 100 | 100 | 1.7s → 2.1s | 130 → 205 KB |
| Gallery | 95 → 96 | 100 | 100 | 100 | 2.9s → 2.6s | 568 → 757 KB |
| About | 99 → 99 | 100 | 100 | 100 | 2.1s → 2.0s | 227 → 161 KB |

Pages are heavier because they show more photos, all lazy-loaded below the fold. These are local lab numbers, so re-measure after deployment.

### Site furniture: "The Shopfront"

The header, buttons, logo and footer were redesigned around the cafe front. The footer and mobile action bar share the scalloped edge of the paper tickets.

- **Header:** a burgundy bar. Desktop links drop a cream tag on hover, and the current page keeps its tag.
- **Mobile menu:** a burgundy sheet set like the printed menu, with dotted leaders and short handwritten notes. The bottom action bar now makes Menu the cream ticket.
- **Buttons:** tear-off order tickets with a perforated stub holding an arrow. Burgundy is primary, cream paper is secondary. Every existing button picks this up from `.btn` in `src/css/site.css`.
- **Logo:** the torch now stands in for the i of Olympic, and the lettering sits on one line. It is vector (`src/brand/logo.svg`), traced from the master artwork, and the lettering follows the text colour. The flame flickers on hover. The master files in `brand_assets/` are unchanged.
- **Footer:** large links, the address with two buttons, a paper receipt with the hours, and a legal strip with "Website designed by Laara Digital" linking to https://laaradigital.co.uk/.

### Customer features: Right Now and Order Pad

Both run in the visitor's browser, with no accounts, payments or server. Nothing is sent to the cafe. Without JavaScript the site and full menu work as before.

- **Right Now (homepage):** the status under the headline says if the cafe is open, in UK time wherever the visitor is, such as "Closing at 5pm, 40 minutes left" or "Closed now. Back at 5:30am tomorrow". A new section after the hero suggests dishes for the time of day, and the roast on Sundays.
- **Order Pad (menu):** a + on every dish builds a running order with a total, priced add-ons and an equal split. Customers can show it full screen at the counter, call, or share it by link. It stays on their phone for 7 days.

**Keeping them up to date**
- **Special hours:** add dates to `HOURS_EXCEPTIONS` in `src/data/business.mjs` and rebuild. This is separate from `NOTICE`, which only shows a message.
- **Bank holidays:** `BANK_HOLIDAYS` runs to the end of 2027, from gov.uk plus the real Christmas and Boxing Day dates. After that the status shows the usual hours and makes no open or closed claim until the list is extended.
- **Picks and add-ons:** Right Now picks are in `src/data/moments.mjs` and add-ons in `src/data/menu.mjs`. Prices always come from the menu data.

Lighthouse, local, mobile, median of 3, compared with the table above: Home stays at performance 95 and LCP 2.8s, at 709 KB. Menu goes from 97 to 95, LCP from 2.1s to 2.5s, at 204 KB, with layout shift of 0.039, mostly from adding the size buttons. Accessibility, best practices and SEO stay at 100.

**Owner to confirm for these features**
- [ ] **Bank holiday and Christmas hours.** Until supplied, those days say hours may differ and show the phone number. Other one-off closures, such as holidays or staff shortages, will show as open unless added to `HOURS_EXCEPTIONS`, so this needs someone to keep it current.
- [ ] Is food served right up to closing? If not, the final-hour wording needs a last-orders time.
- [ ] Are phone or takeaway orders welcome? The button says "Call us" and promises nothing. If they are, it can say "Call in your order".
- [ ] Is the Sunday Roast still offered, and from what time? The roast panel assumes 11am (`ROAST_FROM`).
- [ ] Do staff know customers may show a phone with an estimated total? Totals use the menu prices and say the till has the final price, so out-of-date prices will show as a difference at the till.
- [ ] Do the add-ons apply as shown? Sourdough is left off dishes already on sourdough, and an extra shot is left off teas, hot chocolate, chai and matcha. Those exclusions are my reading of the printed menu.
- [ ] Please review the Right Now picks, which are my own selection for each time of day.
- [ ] Allergens are not covered by either feature. The Order Pad tells customers to tell staff.

**Owner to confirm for this refresh**
- [ ] **New logo:** this goes against section 03 of the brand guidelines, which says not to redraw the logo, change the torch proportions or use a substitute treatment. The lettering is the original traced artwork, but the arrangement is new and the torch is smaller and simplified. The owner needs to approve it. It also drops the "Dinner" tagline, which settles the Dinner point below on the website only. Menus, signage and the favicon still use the old artwork, and the guidelines would need updating if it is adopted.
- [ ] The Rings section lists all five with prices. The brand guidelines ask for clearance before expanding ring imagery, so it uses names only, with no ring graphics. Please take advice before adding any.
- [ ] Sunday Roast is now much more prominent. Is it still offered, and at these prices?
- [ ] Is the featured Mediterranean Breakfast, with Full Olympic and Avo Breeze, the right selection?
- [ ] Is the Milkshake photo a Crazy Shake? It has a chocolate piece on top. The pairing says "from" the Milkshake price so it is correct either way.
- [ ] Are the three breakfast photos Set 2, Set 3 and Set 6? They look like it. Captions stay generic until confirmed.
- [ ] The "Today" tag on the hours lists ignores bank holidays, though the homepage status doesn't. Use the notice as well on those days.
- [ ] "From" prices on the category tiles use the lowest priced item in that category, such as Granola for Breakfast.

**Photography that would help most:** the shopfront, the interior, the team, a Sunday roast, and a dessert.

## 1. What changed

**Contact**
- GitHub Pages can't run server code, so a server-side form needs a separate endpoint. A ready-to-deploy Cloudflare Worker is in `workers/contact/`, with validation, honeypot, optional Turnstile and server-side secrets.
- It can't go live without accounts and a confirmed inbox, so the site currently shows **phone and email only, with no form**. It never shows a fake success.
- Once an endpoint is set, a rebuild turns the form on. It has accessible errors, says "sent" only after the endpoint confirms delivery, and keeps the visitor's text on any failure.

**Menu**
- All 22 categories and 222 items are in the initial HTML, generated from one data file (`src/data/menu.mjs`). The homepage prices come from the same file.
- Search covers all categories. There is an "All categories" option, shareable links such as `/menu.html#brunch`, and an empty state with a reset.
- Mobile uses a dropdown and desktop uses category links. Choosing a category lines up the results under the sticky bars instead of jumping to the top. The incomplete ARIA tabs are gone.
- Checked against the printed A3 menu. Added 25 items and add-on notes the site had left out, such as Red Bull, Herbal Tea and Liver. Removed a "Baguette" entry and an Extras "Chips" entry that aren't in the printed list.

**Vegetarian labels: this will look like a big reduction**
- The printed menu has no vegetarian marks, only the Veggie Breakfast section and items named "Veggie".
- The old site had 89 labels, mostly guesses from ingredients, and one was wrong: "Egg, Cumberland Sausage & Chips".
- Only 5 labels remain (Veggie Set 1 to 3, Veggie Burger, Meal 4). The other 81 likely candidates are kept in the data file as `vegCandidate` and take seconds to switch on once confirmed.

**Header and layout**
- Header reduced from 112/160px to 68/76px, driven by one `--header-h` variable that also sets sticky positions, scroll padding and anchor offsets.
- Desktop navigation now appears at 1100px, tested for collisions from 320 to 1440px.
- Mobile action bar for Menu, Call and Directions, with safe-area spacing. It steps aside while typing.
- Header and menu bar scroll away on short screens (landscape, 200% zoom).
- Removed the pinned story, 3D gallery, card flips and word-by-word reveals. Reduced the repeated values sections.
- Gallery is a simple grid with visible captions.

**Accessibility**
- Small terracotta text darkened, and burgundy-on-terracotta panel replaced.
- Lightbox now uses a native modal dialog: hidden when closed, focus kept inside when open, Escape works, focus restored on close.
- Content is visible by default if JavaScript fails. Touch targets are 44px or more, inputs 16px, with autocomplete and clear focus rings.

**SEO**
- One H1 per page and logical headings. Internal links use `/`.
- Schema now has a stable `@id`, URL and menu link. No ratings or reviews.
- Schema publishes `HOURS_EXCEPTIONS` as `specialOpeningHoursSpecification`. Directions links and the contact map search for "Olympic Cafe, 257 High Street…" so Google Maps opens the business listing rather than a bare address pin.
- New 1200x630 JPEG share images, and a custom 404 page.
- "Dinner" and "night owls" removed from all site text.

**Performance**
- Runtime Tailwind CDN replaced by a 25KB compiled file.
- Fonts self-hosted and reduced from 9 styles to 4.
- Header logo reduced from 271KB to 9KB (retina version 23KB). It has since been replaced by a 28KB SVG, about 12KB compressed.
- Photos served at 480, 800 and 1200px with `srcset`, explicit dimensions, a prioritised hero and lazy loading below the fold.

**Corrected from the photos**
- The homepage "Black Ring" photo actually shows the Red Ring ingredients, so the card now shows Red Ring (same price, £12.50).
- "Avocado toast with brie" is Sicily Coast (feta).
- "Egg Royal" shows ham, so it is captioned Egg Benedict.

**Exposed files found**
- The live site currently serves `CLAUDE.md`, the audit documents, `serve.mjs`, `package.json` and everything in `brand_assets/`.
- A new `_config.yml` stops these being published. The repository itself is still public.

## 2. Lighthouse results

Median of 3 runs per page and device, Lighthouse 12.8.2 in headless Chrome. Mobile uses the default simulated slow 4G and 4x CPU slowdown. Desktop uses the desktop preset.

Before and after were both served from the same local server, with gzip and a 10-minute cache to match GitHub Pages. "Before" is local `master` (65b0df2). That is one commit ahead of the live site, which doesn't yet have the email card.

| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | Page weight |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home | Mobile | 66 → 96 | 100 → 100 | 100 → 100 | 100 → 100 | 7.5s → 2.7s | 1384 → 401 KB |
| Home | Desktop | 94 → 100 | 100 → 100 | 100 → 100 | 100 → 100 | 1.5s → 0.6s | 2208 → 286 KB |
| Menu | Mobile | 71 → 99 | 97 → 100 | 100 → 100 | 100 → 100 | 5.2s → 1.7s | 819 → 130 KB |
| Menu | Desktop | 97 → 100 | 97 → 100 | 96 → 100 | 100 → 100 | 1.1s → 0.4s | 827 → 116 KB |
| Contact | Mobile | 64 → 99 | 95 → 100 | 100 → 100 | 100 → 100 | 8.2s → 1.8s | 1296 → 583 KB |
| Contact | Desktop | 97 → 100 | 95 → 100 | 96 → 100 | 100 → 100 | 1.1s → 0.4s | 1539 → 864 KB |
| Gallery | Mobile | 66 → 95 | 96 → 100 | 100 → 100 | 100 → 100 | 8.1s → 2.9s | 4758 → 568 KB |
| Gallery | Desktop | 92 → 100 | 96 → 100 | 96 → 100 | 100 → 100 | 1.7s → 0.8s | 5037 → 554 KB |
| About | Mobile | 70 → 99 | 95 → 100 | 100 → 100 | 100 → 100 | 5.6s → 2.1s | 925 → 227 KB |
| About | Desktop | 96 → 100 | 95 → 100 | 96 → 100 | 100 → 100 | 1.2s → 0.5s | 1205 → 212 KB |

Limitations:
- These are local lab results with no real network latency to the site, so live scores will differ. Re-measure after deployment. Raw summaries are in `docs/lighthouse-before.json` and `docs/lighthouse-after.json`.
- A Lighthouse accessibility score of 100 covers automated checks only and doesn't prove WCAG conformance.
- Contact page weight includes the Google Maps embed, which isn't ours to optimise.
- Scores say nothing about rankings, and none are promised.

## 3. Test results

`npm test` passes **681 of 681** checks in real Chrome (`docs/test-results.json`), including 35 for the Christmas and New Year layer.

| Area | Covered |
| --- | --- |
| Links | All internal URLs, anchors, images, real 404s, `tel:` and directions links |
| Menu | Search, categories, vegetarian filter, reset, empty states, shared links, browser back |
| No JavaScript | All 222 items readable, category anchors work, navigation reachable |
| Header and sticky | 12 widths from 320 to 1440px: height, sticky offset, collisions |
| Layout | 5 pages at 320, 375, 390, 430, 768, 1440, two landscape sizes and 200% zoom equivalent: overflow, action bar clearance |
| Keyboard and dialog | Mobile nav, lightbox focus trap, Escape, focus restoration |
| Reduced motion | No smooth scroll or reveals |
| Contact | Validation, provider failure, offline endpoint, honeypot, success, kept text, and the Worker directly with a simulated mail provider |
| Images | No missing images, dimensions and alt text on all, layout shift under 0.1 |
| Metadata | Titles, canonicals, share images, sitemap, robots, JSON-LD parsing |
| axe | WCAG 2.2 AA and best-practice rules on all pages at 2 widths, plus 4 interactive states |

Also done: a scripted comparison of every dish and price with the printed menu, plus a read-through of the rendered menu pages, and a visual review of the key desktop, tablet and mobile screenshots.

**Not tested:**
- Real phones, or a screen reader such as VoiceOver or NVDA.
- Real email delivery.
- The `_config.yml` exclusions, which only take effect on GitHub's build.
- Browsers other than Chrome.
- 200% zoom was simulated with an equivalent 720x450 viewport.

Automated scans can't judge everything, so a quick pass on a real iPhone and Android phone is worthwhile before launch.

## 4. Owner to confirm

**Business details and wording**
- [ ] Address, phone and opening hours (Mon-Sat 5:30am-5pm, Sun 6am-4pm).
- [ ] **Dinner:** the site no longer mentions dinner, to match a 5pm close. The master logo artwork, brand guidelines and printed menu still say "Breakfast - Brunch - Lunch - Dinner". The website logo no longer carries the tagline. Either the hours or the printed tagline should eventually change.
- [ ] "All day" in the headline is kept as you asked. Is it fine given the 5pm close?
- [ ] Is `info@olympiccafe.co.uk` monitored? The domain has mail records, but delivery hasn't been tested. It is left out of the schema until confirmed.
- [ ] Is the map pin and directions destination the right spot?

**Menu**
- [ ] Are the printed menu prices current? The site matches the A3 menu, which is undated.
- [ ] Which `vegCandidate` dishes are truly vegetarian? Cheese, Worcestershire sauce and frying oil can all matter here.
- [ ] Allergy wording on the menu page ("Please tell us before you order"). Please check it reflects how you handle allergens.
- [ ] Is "Bag" on the printed menu a baguette? The site says Baguette.
- [ ] Is the Sunday Roast still offered at these prices?
- [ ] Printed menu typos to fix at the next print: "Herdfordshire", "Cheery Pie", "Chesee", "streay".

**Content and claims**
- [ ] Are the three "Signature plates" the right dishes? I didn't call them "popular" because nothing verifies that.
- [ ] Do gallery captions and the Red Ring and Egg Benedict corrections match what's on the plates?
- [ ] Claims taken from the brand guidelines: "cooked to order", "homemade", "eat in or take away". Are they accurate?
- [ ] Real reviews: none were supplied, so there is no reviews section. Add genuine ones with permission to `REVIEWS` in `src/data/business.mjs` and the section appears.
- [ ] Story text is deliberately short and has no history claims. Send real history if you'd like it included.

## 5. Hosting and setup

| Item | Status | What's needed |
| --- | --- | --- |
| Contact form | Worker written and tested with a simulated provider, not deployed | Cloudflare and Resend accounts, confirmed inbox. Steps in `workers/contact/README.md` |
| `/index.html` to `/` | Canonical tag and instant client-side forward are done. **Not a true 301**, which GitHub Pages can't do | Optional: put Cloudflare in front and add a redirect rule |
| Long-cache headers | File names are versioned for CSS and JS, but GitHub Pages fixes the cache at 10 minutes | Optional: Cloudflare cache rule for `/assets/*`, 1 year for `assets/css`, `assets/js` and `assets/fonts`. Lighthouse flags this until then |
| Privacy | Google Analytics 4 (G-RKBW4QZWJE, property "Olympic Cafe", set in `src/data/business.mjs`) only loads after a visitor accepts the cookie banner, with Google Consent Mode set (analytics granted on accept, ads always denied). Call, directions and menu taps are sent as `call_click`, `directions_click` and `menu_click`, only after consent. The privacy notice is at `/privacy.html` (`src/pages/privacy.mjs`), linked from the banner and footer | The owner should read and confirm the privacy notice. Update it before enabling the contact form (say where messages go and how long they are kept) or adding any new tracking, embeds or marketing tools. Consider a click-to-load map |

**Deploying:** push `master`, and GitHub Pages publishes it. Afterwards:
1. Open each page and check https://olympiccafe.co.uk/CLAUDE.md now returns a 404.
2. Test share previews with the Facebook Sharing Debugger or by pasting a link into WhatsApp.
3. Re-run Lighthouse on the live site.

**Google Search Console**
1. Go to search.google.com/search-console and add a Domain property for `olympiccafe.co.uk`.
2. Add the TXT record it gives you at your DNS provider, then verify.
3. Under Sitemaps, submit `https://olympiccafe.co.uk/sitemap.xml`.
4. Use URL Inspection on `/` and `/menu.html` and request indexing.
5. Check back after a few days for coverage errors.

**Google Business Profile**
1. Claim or open the profile at business.google.com.
2. Make the name, address, phone and hours match the website exactly.
3. Set the website to `https://olympiccafe.co.uk/` and the menu link to `https://olympiccafe.co.uk/menu.html`.
4. Check the map pin, add the real photos, and keep special hours up to date. When hours change for a day (Christmas, bank holidays), also add it to `HOURS_EXCEPTIONS` in `src/data/business.mjs`. The website then shows it and publishes it to Google as special opening hours, so the two always agree.
5. Make other listings match too, so details are consistent everywhere.

**Bing Webmaster Tools** (Bing feeds Copilot and Bing's AI answers)
1. Go to bing.com/webmasters and choose "Import from Google Search Console" once Search Console is set up, or verify the site directly.
2. Submit `https://olympiccafe.co.uk/sitemap.xml`.
3. After each deploy, run `npm run indexnow`. It tells Bing and other IndexNow engines which pages changed. It checks the key file is live before sending anything.
4. Claim or check the listing at bingplaces.com. It couldn't be checked from outside, and a Bing search for "Olympic Cafe Waltham Cross" showed no local listing.

## 6. AI search visibility (checked 9 November 2026)

**What the site now does**
- All key information is plain HTML: address, phone, hours, every menu category, dish and price. Nothing important needs JavaScript or sits in a PDF or image.
- Googlebot, Bingbot, OAI-SearchBot (ChatGPT search), GPTBot, ChatGPT-User, PerplexityBot and Claude-SearchBot all get a normal 200 response with the same content. GitHub Pages serves the site directly, with no firewall or bot protection in front.
- One `CafeOrCoffeeShop` JSON-LD block on each page: name, description (the visible homepage intro), address, map pin, hours, phone, menu link, map link, cuisine and price range. There are no ratings, reviews or "best" claims, and the email is left out until confirmed.
- The sitemap has a `lastmod` date for each page. The build moves it only when a page's published content changes, using `src/data/page-dates.json`.
- The homepage and contact page say when we open (5:30am, 6am on Sundays) and that we're a minute's walk from Theobalds Grove station.

**Crawler decisions**
- *Search* crawlers (Googlebot, Bingbot, OAI-SearchBot) must stay allowed. Blocking OAI-SearchBot keeps the café out of ChatGPT search answers.
- *Model training* is a separate choice and is currently allowed. Blocking GPTBot or Google-Extended in `robots.txt` stops training use without affecting Google Search, AI Overviews or ChatGPT search. The lines to add are in the comment at the top of `robots.txt`. Edit them in `scripts/build.mjs`, since `robots.txt` is generated. For a café, allowing training does no harm and may help AI assistants know the business, but it's your call.
- Bing has new separate training and "grounding" preferences that take effect from 1 February 2027. Both default to allowed, so nothing needs doing to stay in Copilot answers.
- Google Search Console has a "Search generative AI" setting (Settings). It defaults to included. Check that nobody has switched it off.

**Owner actions found in the listings check**
- [ ] Google Business Profile: change the website from `http://www.olympiccafe.co.uk/` to `https://olympiccafe.co.uk/`. It redirects correctly, but the exact address is better.
- [ ] Google Business Profile lists **Dinner** under dining options, but you close at 5pm. Remove it, or tell us if you serve an early evening menu.
- [ ] Google Business Profile says **Accepts reservations** and **Delivery**. The website says only "eat in or take away". Confirm which is right. If you deliver through Uber Eats, the website can say so.
- [ ] Nextdoor shows the café as **permanently closed**. Claim the page at nextdoor.co.uk/pages/olympic-cafe/ and correct it.
- [ ] Wanderlog shows the right address but puts the café in **Waltham Abbey** and has no website link. Ask them to correct it.
- [ ] No TripAdvisor or Yelp listing was found for this address. Both rank highly for "best café in Waltham Cross". Consider claiming or creating one.
- [ ] ChatGPT's answers cited directories such as Cylex, HelloCounty, Birdeye, WorldCafeMap and Uber Eats. Make sure the café's listing on each is claimed and correct, with the website link.
- [ ] Keep asking happy customers for Google reviews. AI answers leaned heavily on review counts and ratings.

## 7. Editing the site from now on

The root HTML, CSS and JS files are generated. Change business facts in `src/data/business.mjs`, dishes in `src/data/menu.mjs`, and pages in `src/pages/`. Then run `npm run build`, followed by `npm test`.
