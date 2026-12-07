# virginia.kingspa.com: site move inventory and redirect map

TTR-3732 (Rory, Dec 7, 2026). Built from: the WordPress sitemaps, the WordPress REST API (every page and post), a link crawl of the live site, Search Console clicks and impressions from TTR OS (`/api/v1/seo/pages`, all days TTR OS holds up to Dec 5, 2026, plus the last 28 days), and the old WordPress redirect rules. The same rows are in `redirect-map.csv` next to this file.

Plan words: **kept** = the new site serves the same address (with the trailing slash); **301** = permanent redirect to the new address; **301 (broken today)** = the live site already answers 404 here, so the new site fixes it with a 301; **410** = WordPress-only address, answer Gone; **301 (image)** = old upload address redirects to the new image file.

## Count

| Plan | Addresses |
|---|---|
| 301 | 116 |
| kept | 93 |
| 301 (broken today) | 6 |
| kept (noindex today) | 4 |
| **Total** | **219** |

## Tracking found on the live site (carry all of it over)

| What | Id | Where it loads | Notes |
|---|---|---|---|
| Google Tag Manager | `GTM-KS6SM3Q` | every page | The container holds the tags below. |
| GA4 | `G-TJDCTQ1MP2` | inside Tag Manager | GA4 property 317858517 ("KingSpa - Virginia") per the brain. |
| GA4 events | `phone_call` (tap on tel:7039573010), `buy_day_pass` (link to /day-pass/), `gift_cards` (link to store.kingspa.com gift cards), `packages`, `weekday_pass_click`, `weekend_pass_click`, `chat_click` | inside Tag Manager | There is **no** `phone_call_click` or `generate_lead` event today: calls are `phone_call`, and form sends have no GA4 event. The `gift_cards` trigger still watches the old store.kingspa.com address, but the site now links to ticket-virginia.kingspa.com, so it likely never fires. |
| Google Ads conversions | `AW-11145359334`, 3 conversion labels | inside Tag Manager | Fired on ticket-virginia.kingspa.com payment complete pages and day-pass clicks. |
| Old Universal Analytics | `UA-210625545-1` | inside Tag Manager | Dead since 2023. Drop it in the new build. |
| Meta Pixel | `739402377460902` | page code and Tag Manager | PageView plus a custom "thankyoupage" event. |
| Hotjar | site `2992606` (page code) and `2950552` (Tag Manager) | both | Two different Hotjar ids: confirm which one the client uses. |
| Clixtell | call tracking script | page code | |
| Ahrefs analytics | data-key on the script | page code | |
| Klaviyo | company `VuDLmc`, form `V9vTgB` | page code | Newsletter sign-up. |
| GoHighLevel (LeadConnector) | chat or form widget | every page | Per CLAUDE.md, forms go to TTR OS on the new site, never GoHighLevel: decide with Ben. |
| reCAPTCHA, AddToAny, Elfsight reviews | | page code | |

The new site keeps Tag Manager `GTM-KS6SM3Q` (so GA4, Ads and Meta keep working) and adds the dataLayer events the brief asks for: `phone_call_click` on every phone tap, `generate_lead` on every form send, plus the existing `buy_day_pass`, `weekday_pass_click`, `weekend_pass_click` and `gift_cards` names on the same links, so the current triggers keep working.

## Booking, phone and third-party links

| Link | Where | Notes |
|---|---|---|
| `tel:7039573010` | every page (header, footer) | Main line; the AI caller "Jessica" answers. |
| `https://ticket-virginia.kingspa.com/Admission/AdmissionList` | every page ("day pass") | Ticket store run by the vendor eBankcardService / NAVYZ. TTR has no access. |
| `https://ticket-virginia.kingspa.com/Admission/AdmissionDetail?Id=ITMNBR1MDB7OGQ8C` | /day-pass/ | Weekday pass "Buy". |
| `https://ticket-virginia.kingspa.com/Admission/AdmissionDetail?Id=ITMMAA17PYLOKZMT` | /day-pass/ | Weekend pass "Buy". |
| `https://ticket-virginia.kingspa.com/Admission/AdmissionDetail?Id=ITMQB915GIM0MNUT` | one page | A third "Buy Now" item (a promotion). |
| `https://ticket-virginia.kingspa.com/GiftCard/GiftCardList` | every page ("Gift Cards") | |
| `https://store.kingspa.com/virginia/packages.html`, `.../admission-tickets.html` | one page each | Old store addresses still linked: check they still work. |
| Facebook `kingspava`, Instagram `kingspavirginia`, YouTube channel | every page | |
| `https://staging2.virginia.kingspa.com/body-scrub-2/women/` and `/men/` | /body-scrub/ | Staging links on the live page (the brain says never use staging2 links). |

Structured data today (Rank Math): DaySpa with AggregateRating, Review, OfferCatalog and Service on every page, BreadcrumbList, WebPage, Article or BlogPosting, Person (Sophia Kim), FAQPage on 4 pages, VideoObject on 3. All of it comes over.

## Problems found on the live site today (worth fixing now, before the move)

1. `/promotions` is a **404 that still gets clicks** (454 stored, 381 in the last 28 days). A 301 to `/kingspa-virginia-offers/` (or the current sale page) would catch them today.
2. `/body-scrub/`, `/treatments/`, `/body-scrub/men/mens-king-body-scrub/` and the dark spots blog post link to `/body-scrub-2/...` addresses that are 404s (5 broken links), and `/body-scrub/` links to `staging2.virginia.kingspa.com`.
3. `/blog/tag/...` pages answer 202 (SiteGround's bot check), not 200: harmless, they redirect to /blog/ on the new site.

## Domain and DNS (who controls it)

- `virginia.kingspa.com` is a subdomain of `kingspa.com`. Nameservers: `amalia.ns.cloudflare.com` and `jason.ns.cloudflare.com` (Cloudflare). The record is proxied by Cloudflare to SiteGround.
- Registrar: eNom, LLC (RDAP, registered 2003-07-22, expires 2027-07-21, client transfer prohibited).
- Mail for kingspa.com is Google Workspace (MX aspmx.l.google.com): never touched.
- Who holds the Cloudflare login: per the brain, Scott Seong at Brand Media, Inc. (the client's vendor), not TTR. The same zone holds `chi`, `kingspa.com` itself (King Spa's main site) and `ticket-virginia`, so only the one `virginia` record may change.


## Every address

| Old address | Live status | Plan | New address | Clicks (all stored) | Clicks (28 days) | Found in |
|---|---|---|---|---:|---:|---|
| `/?utm_source=gmb-listing&utm_medium=GBP&utm_campaign=maps-listing` | 200 | kept | / (same page; the query is kept) | 119491 | 27119 | search console |
| `/` | 200 | kept | / | 51067 | 11810 | crawl, search console, sitemap, wp |
| `/day-pass/` | 200 | kept | /day-pass/ | 13068 | 2680 | crawl, search console, sitemap, wp |
| `/price/` | 200 | kept | /price/ | 7173 | 1625 | crawl, search console, sitemap, wp |
| `/treatments/` | 200 | kept | /treatments/ | 2529 | 572 | crawl, search console, sitemap, wp |
| `/areas-we-serve/day-spa-in-washington-dc/` | 200 | kept | /areas-we-serve/day-spa-in-washington-dc/ | 2264 | 408 | crawl, search console, sitemap, wp |
| `/about/faq/` | 200 | kept | /about/faq/ | 2170 | 496 | crawl, search console, sitemap, wp |
| `/day-pass/?utm_source=gmb-listing&utm_medium=GBP&utm_campaign=maps-listing` | 200 | kept | /day-pass/ (same page; the query is kept) | 1971 | 449 | search console |
| `/explore/dining/` | 200 | kept | /explore/dining/ | 1593 | 254 | crawl, search console, sitemap, wp |
| `/treatments/couples/` | 200 | kept | /treatments/couples/ | 1593 | 329 | crawl, search console, sitemap, wp |
| `/massage-therapy/` | 200 | kept | /massage-therapy/ | 1319 | 306 | crawl, search console, sitemap, wp |
| `/areas-we-serve/day-spa-in-maryland/` | 200 | kept | /areas-we-serve/day-spa-in-maryland/ | 1110 | 205 | crawl, search console, sitemap, wp |
| `/body-scrub/` | 200 | kept | /body-scrub/ | 910 | 182 | crawl, search console, sitemap, wp |
| `/explore/saunas-therapy-rooms/` | 200 | kept | /explore/saunas-therapy-rooms/ | 844 | 166 | crawl, search console, sitemap, wp |
| `/explore/korean-bath-spa/bath-house/` | 200 | kept | /explore/korean-bath-spa/bath-house/ | 677 | 131 | crawl, search console, sitemap, wp |
| `/about/policies/` | 200 | kept | /about/policies/ | 664 | 154 | crawl, search console, sitemap, wp |
| `/explore/korean-bath-spa/` | 200 | kept | /explore/korean-bath-spa/ | 581 | 139 | crawl, search console, sitemap, wp |
| `/blog/vaginal-steaming-pros-and-cons/` | 200 | kept | /blog/vaginal-steaming-pros-and-cons/ | 579 | 67 | crawl, search console, sitemap, wp |
| `/promotions` | 404 | 301 (broken today) | /kingspa-virginia-offers/ | 454 | 381 | search console |
| `/treatments/v-steam/` | 200 | kept | /treatments/v-steam/ | 351 | 52 | crawl, search console, sitemap, wp |
| `/explore/korean-bath-spa/outdoor-bade-pool/` | 200 | kept | /explore/korean-bath-spa/outdoor-bade-pool/ | 309 | 63 | crawl, search console, sitemap, wp |
| `/blog/what-do-you-need-for-a-spa-day/` | 200 | kept | /blog/what-do-you-need-for-a-spa-day/ | 282 | 49 | crawl, search console, sitemap, wp |
| `/black-friday/` | 200 | kept | /black-friday/ | 276 | 276 | crawl, search console, sitemap, wp |
| `/blog/can-body-scrub-remove-dark-spots-king-spa-va/` | 200 | kept | /blog/can-body-scrub-remove-dark-spots-king-spa-va/ | 199 | 25 | crawl, search console, sitemap, wp |
| `/explore/` | 200 | kept | /explore/ | 184 | 39 | crawl, search console, sitemap, wp |
| `/treatments/facial/` | 200 | kept | /treatments/facial/ | 139 | 24 | crawl, search console, sitemap, wp |
| `/explore/korean-bath-spa/hinoki-bath/` | 200 | kept | /explore/korean-bath-spa/hinoki-bath/ | 126 | 3 | crawl, search console, sitemap, wp |
| `/treatments/facial/mens-facial/` | 200 | kept | /treatments/facial/mens-facial/ | 116 | 20 | crawl, search console, sitemap, wp |
| `/about/contact-us/` | 200 | kept | /about/contact-us/ | 114 | 22 | crawl, search console, sitemap, wp |
| `/blog/benefits-of-korean-body-scrubs/` | 200 | kept | /blog/benefits-of-korean-body-scrubs/ | 106 | 24 | crawl, search console, sitemap, wp |
| `/massage-therapy/chair-massage/` | 200 | kept | /massage-therapy/chair-massage/ | 97 | 8 | crawl, search console, sitemap, wp |
| `/blog/types-of-facial-treatments/` | 200 | kept | /blog/types-of-facial-treatments/ | 96 | 6 | crawl, search console, sitemap, wp |
| `/areas-we-serve/day-spa-in-pennsylvania/` | 200 | kept | /areas-we-serve/day-spa-in-pennsylvania/ | 95 | 7 | crawl, search console, sitemap, wp |
| `/treatments/couples/bubble-body/` | 200 | kept | /treatments/couples/bubble-body/ | 93 | 19 | crawl, search console, sitemap, wp |
| `/reviews/` | 200 | kept | /reviews/ | 92 | 31 | crawl, search console, sitemap, wp |
| `/about/` | 200 | kept | /about/ | 88 | 14 | crawl, search console, sitemap, wp |
| `/explore/korean-bath-spa/aqua-pool/` | 200 | kept | /explore/korean-bath-spa/aqua-pool/ | 75 | 17 | crawl, search console, sitemap, wp |
| `/body-scrub/men/` | 200 | kept | /body-scrub/men/ | 67 | 7 | crawl, search console, sitemap, wp |
| `/body-scrub/women/` | 200 | kept | /body-scrub/women/ | 65 | 4 | crawl, search console, sitemap, wp |
| `/about/areas-we-serve-2/` | 200 | kept | /about/areas-we-serve-2/ | 43 | 5 | crawl, search console, sitemap, wp |
| `/blog/what-is-a-korean-bath-house/` | 200 | kept | /blog/what-is-a-korean-bath-house/ | 31 | 28 | crawl, search console, sitemap, wp |
| `/back-to-school-special/` | 301 | 301 | / | 30 | 0 | old wordpress redirect, search console |
| `/blog/herbs-for-v-steaming/` | 200 | kept | /blog/herbs-for-v-steaming/ | 27 | 11 | crawl, search console, sitemap, wp |
| `/areas-we-serve/day-spa-in-new-jersey/` | 200 | kept | /areas-we-serve/day-spa-in-new-jersey/ | 26 | 6 | crawl, search console, sitemap, wp |
| `/blog/benefits-of-foot-massage/` | 200 | kept | /blog/benefits-of-foot-massage/ | 25 | 5 | crawl, search console, sitemap, wp |
| `/massage-therapy/foot-massage/` | 200 | kept | /massage-therapy/foot-massage/ | 25 | 4 | crawl, search console, sitemap, wp |
| `/blog/how-much-does-it-cost-to-go-to-a-spa/` | 200 | kept | /blog/how-much-does-it-cost-to-go-to-a-spa/ | 24 | 6 | crawl, search console, sitemap, wp |
| `/blog/korean-spa-vs-traditional-spa/` | 200 | kept | /blog/korean-spa-vs-traditional-spa/ | 24 | 0 | crawl, search console, sitemap, wp |
| `/blog/best-couples-spa-day-ideas/` | 200 | kept | /blog/best-couples-spa-day-ideas/ | 14 | 5 | crawl, search console, sitemap, wp |
| `/blog/day-spa-for-men/` | 200 | kept | /blog/day-spa-for-men/ | 8 | 0 | crawl, search console, sitemap, wp |
| `/treatments/facial/water-drop/` | 200 | kept | /treatments/facial/water-drop/ | 8 | 0 | crawl, search console, sitemap, wp |
| `/blog/best-full-service-day-spa/` | 200 | kept | /blog/best-full-service-day-spa/ | 5 | 0 | crawl, search console, sitemap, wp |
| `/explore/charcoal-sauna/` | 200 | kept | /explore/charcoal-sauna/ | 4 | 0 | crawl, search console, sitemap, wp |
| `/areas-we-serve/day-spa-in-west-virginia/` | 200 | kept | /areas-we-serve/day-spa-in-west-virginia/ | 3 | 0 | crawl, search console, sitemap, wp |
| `/blog/choosing-the-best-massage-therapist/` | 200 | kept | /blog/choosing-the-best-massage-therapist/ | 2 | 0 | crawl, search console, sitemap, wp |
| `/blog/infrared-sauna-vs-steam-room/` | 301 | 301 | /blog/infrared-sauna-vs-steam-room-which-is-better/ | 2 | 0 | crawl, old wordpress redirect, search console, sitemap, wp |
| `/body-scrub/men/classic/` | 200 | kept | /body-scrub/men/classic/ | 2 | 1 | crawl, search console, sitemap, wp |
| `/massage-therapy/swedish-massage/` | 200 | kept | /massage-therapy/swedish-massage/ | 2 | 0 | crawl, search console, sitemap, wp |
| `/treatments/gold-aroma-treatment/` | 200 | kept | /treatments/gold-aroma-treatment/ | 2 | 0 | crawl, search console, sitemap, wp |
| `/blog/10-reasons-to-visit-the-spa-for-anxiety-relief/` | 200 | kept | /blog/10-reasons-to-visit-the-spa-for-anxiety-relief/ | 1 | 0 | crawl, search console, sitemap, wp |
| `/massage-therapy/deep-tissue-massage/` | 200 | kept | /massage-therapy/deep-tissue-massage/ | 1 | 0 | crawl, search console, sitemap, wp |
| `/massage/combo-massage-2/` | 200 | kept | /massage/combo-massage-2/ | 1 | 0 | crawl, search console, sitemap, wp |
| `/about-us/` | 301 | 301 | /about/ | 0 | 0 | crawl, old wordpress redirect |
| `/about-us/areas-we-serve/day-spa-in-maryland/` | 301 | 301 | /areas-we-serve/day-spa-in-maryland/ | 0 | 0 | old wordpress redirect |
| `/about-us/areas-we-serve/day-spa-in-new-jersey/` | 301 | 301 | /areas-we-serve/day-spa-in-new-jersey/ | 0 | 0 | old wordpress redirect |
| `/about-us/areas-we-serve/day-spa-in-pennsylvania/` | 301 | 301 | /areas-we-serve/day-spa-in-pennsylvania/ | 0 | 0 | old wordpress redirect |
| `/about/privacy-policy/` | 200 | kept (noindex today) | /about/privacy-policy/ | 0 | 0 | crawl, sitemap, wp |
| `/about/sophia-kim/` | 200 | kept | /about/sophia-kim/ | 0 | 0 | crawl, sitemap, wp |
| `/about/terms-and-conditions/` | 200 | kept | /about/terms-and-conditions/ | 0 | 0 | crawl, sitemap, wp |
| `/about/terms-conditions/` | 301 | 301 | /about/terms-and-conditions/ | 0 | 0 | old wordpress redirect |
| `/aqua-pool/` | 301 | 301 | / | 0 | 0 | old wordpress redirect |
| `/areas-we-serve/` | 301 | 301 | /about/areas-we-serve-2/ | 0 | 0 | crawl, old wordpress redirect, search console, sitemap, wp |
| `/blog/` | 200 | kept | /blog/ | 0 | 0 | crawl, sitemap, wp |
| `/blog/24k-gold/` | 301 | 301 | /treatments/facial/24k-gold/ | 0 | 0 | old wordpress redirect |
| `/blog/about/` | 301 | 301 | /about/ | 0 | 0 | old wordpress redirect |
| `/blog/aqua-pool/` | 301 | 301 | /explore/korean-bath-spa/aqua-pool/ | 0 | 0 | old wordpress redirect |
| `/blog/are-led-facial-treatments-safe/` | 200 | kept | /blog/are-led-facial-treatments-safe/ | 0 | 0 | crawl, sitemap, wp |
| `/blog/areas-we-serve-2/` | 301 | 301 | /about/areas-we-serve-2/ | 0 | 0 | old wordpress redirect |
| `/blog/aromatic-massage/` | 301 | 301 | /massage-therapy/aromatic-massage/ | 0 | 0 | old wordpress redirect |
| `/blog/basic/` | 301 | 301 | /treatments/facial/basic/ | 0 | 0 | old wordpress redirect |
| `/blog/bath-house/` | 301 | 301 | /explore/korean-bath-spa/bath-house/ | 0 | 0 | old wordpress redirect |
| `/blog/benefits-of-infrared-sauna-therapy/` | 200 | kept | /blog/benefits-of-infrared-sauna-therapy/ | 0 | 0 | crawl, sitemap, wp |
| `/blog/best-spa-in-northern-virginia/` | 200 | kept | /blog/best-spa-in-northern-virginia/ | 0 | 0 | crawl, sitemap, wp |
| `/blog/blog/` | 301 | 301 | /blog/ | 0 | 0 | old wordpress redirect |
| `/blog/body-scrub-vs-massage/` | 200 | kept | /blog/body-scrub-vs-massage/ | 0 | 0 | crawl, old wordpress redirect, sitemap, wp |
| `/blog/body-scrub/` | 301 | 301 | /body-scrub/ | 0 | 0 | old wordpress redirect |
| `/blog/bubble-body/` | 301 | 301 | /treatments/couples/bubble-body/ | 0 | 0 | old wordpress redirect |
| `/blog/can-body-scrub-remove-dark-spots-lets-find-out/` | 301 | 301 | /blog/can-body-scrub-remove-dark-spots-king-spa-va/ | 0 | 0 | crawl, old wordpress redirect, sitemap, wp |
| `/blog/can-body-scrub-remove-dark-spots/` | 301 | 301 | /blog/can-body-scrub-remove-dark-spots-king-spa-va/ | 0 | 0 | crawl, old wordpress redirect |
| `/blog/category/blog/body-scrubs/` | 200 | kept | /blog/category/blog/body-scrubs/ | 0 | 0 | crawl, sitemap |
| `/blog/category/blog/facials/` | 200 | kept | /blog/category/blog/facials/ | 0 | 0 | crawl, sitemap |
| `/blog/category/blog/korean-spa/` | 200 | kept | /blog/category/blog/korean-spa/ | 0 | 0 | crawl, sitemap |
| `/blog/category/blog/massage-guides/` | 200 | kept | /blog/category/blog/massage-guides/ | 0 | 0 | crawl, sitemap |
| `/blog/category/blog/plan-your-visit/` | 200 | kept | /blog/category/blog/plan-your-visit/ | 0 | 0 | crawl, sitemap |
| `/blog/cbd-oil-massage/` | 301 | 301 | /massage-therapy/cbd-oil-massage/ | 0 | 0 | old wordpress redirect |
| `/blog/cbd-oil/` | 301 | 301 | /body-scrub/women/cbd-oil/ | 0 | 0 | old wordpress redirect |
| `/blog/chair-massage/` | 301 | 301 | /massage-therapy/chair-massage/ | 0 | 0 | old wordpress redirect |
| `/blog/charcoal-sauna/` | 301 | 301 | /explore/charcoal-sauna/ | 0 | 0 | old wordpress redirect |
| `/blog/classic/` | 301 | 301 | /body-scrub/women/classic/ | 0 | 0 | old wordpress redirect |
| `/blog/combo-massage-2/` | 301 | 301 | /massage/combo-massage-2/ | 0 | 0 | old wordpress redirect |
| `/blog/contact-us/` | 301 | 301 | /about/contact-us/ | 0 | 0 | old wordpress redirect |
| `/blog/couples/` | 301 | 301 | /treatments/couples/ | 0 | 0 | old wordpress redirect |
| `/blog/day-pass/` | 301 | 301 | /day-pass/ | 0 | 0 | old wordpress redirect |
| `/blog/day-spa-in-maryland/` | 301 | 301 | /areas-we-serve/day-spa-in-maryland/ | 0 | 0 | old wordpress redirect |
| `/blog/day-spa-in-new-jersey/` | 301 | 301 | /areas-we-serve/day-spa-in-new-jersey/ | 0 | 0 | old wordpress redirect |
| `/blog/day-spa-in-pennsylvania/` | 301 | 301 | /areas-we-serve/day-spa-in-pennsylvania/ | 0 | 0 | old wordpress redirect |
| `/blog/day-spa-in-washington-dc/` | 301 | 301 | /areas-we-serve/day-spa-in-washington-dc/ | 0 | 0 | old wordpress redirect |
| `/blog/day-spa-in-west-virginia/` | 301 | 301 | /areas-we-serve/day-spa-in-west-virginia/ | 0 | 0 | old wordpress redirect |
| `/blog/deep-tissue-massage/` | 301 | 301 | /massage-therapy/deep-tissue-massage/ | 0 | 0 | old wordpress redirect |
| `/blog/dining/` | 301 | 301 | /explore/dining/ | 0 | 0 | old wordpress redirect |
| `/blog/discovery/` | 301 | 301 | /treatments/facial/discovery/ | 0 | 0 | old wordpress redirect |
| `/blog/explore/` | 301 | 301 | /explore/ | 0 | 0 | old wordpress redirect |
| `/blog/facial/` | 301 | 301 | /treatments/facial/ | 0 | 0 | old wordpress redirect |
| `/blog/faq/` | 301 | 301 | /about/faq/ | 0 | 0 | old wordpress redirect |
| `/blog/foot-massage/` | 301 | 301 | /massage-therapy/foot-massage/ | 0 | 0 | old wordpress redirect |
| `/blog/gold-aroma-treatment/` | 301 | 301 | /treatments/gold-aroma-treatment/ | 0 | 0 | old wordpress redirect |
| `/blog/health-benefits-of-acupressure/` | 200 | kept | /blog/health-benefits-of-acupressure/ | 0 | 0 | crawl, search console, sitemap, wp |
| `/blog/health-benefits/` | 301 | 301 | /blog/health-benefits-of-acupressure/ | 0 | 0 | old wordpress redirect |
| `/blog/hinoki-bath/` | 301 | 301 | /explore/korean-bath-spa/hinoki-bath/ | 0 | 0 | old wordpress redirect |
| `/blog/hot-stone-massage/` | 301 | 301 | /massage-therapy/hot-stone-massage/ | 0 | 0 | old wordpress redirect |
| `/blog/how-often-should-you-get-a-massage/` | 200 | kept | /blog/how-often-should-you-get-a-massage/ | 0 | 0 | crawl, sitemap, wp |
| `/blog/hydrofacial/` | 301 | 301 | /treatments/facial/hydrofacial/ | 0 | 0 | old wordpress redirect |
| `/blog/infrared-sauna-vs-steam-room-which-is-better/` | 200 | kept | /blog/infrared-sauna-vs-steam-room-which-is-better/ | 0 | 0 | crawl, sitemap, wp |
| `/blog/kingspa-virginia-offers/` | 301 | 301 | /kingspa-virginia-offers/ | 0 | 0 | old wordpress redirect |
| `/blog/korean-bath-spa/` | 301 | 301 | /explore/korean-bath-spa/ | 0 | 0 | old wordpress redirect |
| `/blog/korean-spa/` | 301 | 301 | /blog/korean-spa-vs-traditional-spa/ | 0 | 0 | old wordpress redirect |
| `/blog/massage-therapy/` | 301 | 301 | /massage-therapy/ | 0 | 0 | old wordpress redirect |
| `/blog/men/` | 301 | 301 | /body-scrub/men/ | 0 | 0 | old wordpress redirect |
| `/blog/mens-facial/` | 301 | 301 | /treatments/facial/mens-facial/ | 0 | 0 | old wordpress redirect |
| `/blog/mens-king-body-scrub/` | 301 | 301 | /body-scrub/men/mens-king-body-scrub/ | 0 | 0 | old wordpress redirect |
| `/blog/outdoor-bade-pool/` | 301 | 301 | /explore/korean-bath-spa/outdoor-bade-pool/ | 0 | 0 | old wordpress redirect |
| `/blog/oxyjet/` | 301 | 301 | /treatments/facial/oxyjet/ | 0 | 0 | old wordpress redirect |
| `/blog/policies/` | 301 | 301 | /about/policies/ | 0 | 0 | old wordpress redirect |
| `/blog/price/` | 301 | 301 | /price/ | 0 | 0 | old wordpress redirect |
| `/blog/privacy-policy/` | 301 | 301 | /about/privacy-policy/ | 0 | 0 | old wordpress redirect |
| `/blog/profacial/` | 301 | 301 | /treatments/facial/profacial/ | 0 | 0 | old wordpress redirect |
| `/blog/relax-and-soothing/` | 301 | 301 | /treatments/facial/relax-and-soothing/ | 0 | 0 | old wordpress redirect |
| `/blog/reviews/` | 301 | 301 | /reviews/ | 0 | 0 | old wordpress redirect |
| `/blog/saunas-therapy-rooms/` | 301 | 301 | /explore/saunas-therapy-rooms/ | 0 | 0 | old wordpress redirect |
| `/blog/sitemap/` | 301 | 301 | /sitemap/ | 0 | 0 | old wordpress redirect |
| `/blog/skin-plus-facial/` | 301 | 301 | /treatments/facial/skin-plus-facial/ | 0 | 0 | old wordpress redirect |
| `/blog/sophia-kim/` | 301 | 301 | /about/sophia-kim/ | 0 | 0 | old wordpress redirect |
| `/blog/sports-massage/` | 301 | 301 | /massage-therapy/sports-massage/ | 0 | 0 | old wordpress redirect |
| `/blog/subscribe/` | 301 | 301 | /subscribe/ | 0 | 0 | old wordpress redirect |
| `/blog/swedish-massage/` | 301 | 301 | /massage-therapy/swedish-massage/ | 0 | 0 | old wordpress redirect |
| `/blog/tag/health-benefits/` | 202 | 301 | /blog/ | 0 | 0 | crawl |
| `/blog/tag/virginia-king-spa/` | 202 | 301 | /blog/ | 0 | 0 | crawl |
| `/blog/terms-and-conditions/` | 301 | 301 | /about/terms-and-conditions/ | 0 | 0 | old wordpress redirect |
| `/blog/treatments/` | 301 | 301 | /treatments/ | 0 | 0 | old wordpress redirect |
| `/blog/types-of-facial-treatments-2/` | 301 | 301 | /blog/types-of-facial-treatments/ | 0 | 0 | crawl, old wordpress redirect, sitemap, wp |
| `/blog/v-steam/` | 301 | 301 | /treatments/v-steam/ | 0 | 0 | old wordpress redirect |
| `/blog/water-drop/` | 301 | 301 | /treatments/facial/water-drop/ | 0 | 0 | old wordpress redirect |
| `/blog/where-to-get-a-foot-massage/` | 200 | kept | /blog/where-to-get-a-foot-massage/ | 0 | 0 | crawl, sitemap, wp |
| `/blog/women/` | 301 | 301 | /body-scrub/women/ | 0 | 0 | old wordpress redirect |
| `/body-scrub-2/` | 301 | 301 | / | 0 | 0 | crawl, old wordpress redirect, search console |
| `/body-scrub-2/men/cbd-oil/` | 404 | 301 (broken today) | /body-scrub/men/cbd-oil/ | 0 | 0 | crawl |
| `/body-scrub-2/men/classic/` | 404 | 301 (broken today) | /body-scrub/men/classic/ | 0 | 0 | crawl |
| `/body-scrub-2/men/mens-king-body-scrub/` | 404 | 301 (broken today) | /body-scrub/men/mens-king-body-scrub/ | 0 | 0 | crawl |
| `/body-scrub-2/women/cbd-oil/` | 404 | 301 (broken today) | /body-scrub/women/cbd-oil/ | 0 | 0 | crawl |
| `/body-scrub-2/women/classic/` | 404 | 301 (broken today) | /body-scrub/women/classic/ | 0 | 0 | crawl |
| `/body-scrub/men/cbd-oil/` | 200 | kept | /body-scrub/men/cbd-oil/ | 0 | 0 | crawl, sitemap, wp |
| `/body-scrub/men/mens-king-body-scrub/` | 200 | kept | /body-scrub/men/mens-king-body-scrub/ | 0 | 0 | crawl, search console, sitemap, wp |
| `/body-scrub/women/cbd-oil/` | 200 | kept | /body-scrub/women/cbd-oil/ | 0 | 0 | crawl, sitemap, wp |
| `/body-scrub/women/classic/` | 200 | kept | /body-scrub/women/classic/ | 0 | 0 | crawl, search console, sitemap, wp |
| `/cbd-oil-massage/` | 301 | 301 | /massage-therapy/cbd-oil-massage/ | 0 | 0 | old wordpress redirect |
| `/charcoal-sauna/` | 301 | 301 | /explore/charcoal-sauna/ | 0 | 0 | crawl, old wordpress redirect |
| `/contact-us/` | 301 | 301 | /about/contact-us/ | 0 | 0 | crawl, old wordpress redirect |
| `/day-spa-in-maryland/` | 301 | 301 | /areas-we-serve/day-spa-in-maryland/ | 0 | 0 | old wordpress redirect |
| `/day-spa-in-new-jersey/` | 301 | 301 | /areas-we-serve/day-spa-in-new-jersey/ | 0 | 0 | old wordpress redirect |
| `/day-spa-in-pennsylvania/` | 301 | 301 | /areas-we-serve/day-spa-in-pennsylvania/ | 0 | 0 | old wordpress redirect |
| `/deep-tissue-massage/` | 301 | 301 | /massage-therapy/deep-tissue-massage/ | 0 | 0 | old wordpress redirect |
| `/dining-and-refreshments/` | 301 | 301 | /explore/dining/ | 0 | 0 | crawl, old wordpress redirect |
| `/facial-treatments/` | 301 | 301 | /treatments/facial/ | 0 | 0 | crawl, old wordpress redirect |
| `/faq/` | 301 | 301 | /about/faq/ | 0 | 0 | crawl, old wordpress redirect |
| `/gold-aroma-treatment/` | 301 | 301 | /massage-therapy/aromatic-massage/ | 0 | 0 | old wordpress redirect |
| `/hinoki-bath/` | 301 | 301 | / | 0 | 0 | old wordpress redirect |
| `/home/` | 301 | 301 | / | 0 | 0 | old wordpress redirect |
| `/hot-stone-massage/` | 301 | 301 | /massage-therapy/hot-stone-massage/ | 0 | 0 | old wordpress redirect |
| `/kingspa-virginia-offers/` | 200 | kept | /kingspa-virginia-offers/ | 0 | 0 | crawl, sitemap, wp |
| `/korean-bath-spa/` | 301 | 301 | /explore/korean-bath-spa/ | 0 | 0 | crawl, old wordpress redirect |
| `/massage-therapy/aromatic-massage/` | 200 | kept | /massage-therapy/aromatic-massage/ | 0 | 0 | crawl, sitemap, wp |
| `/massage-therapy/cbd-oil-massage/` | 200 | kept | /massage-therapy/cbd-oil-massage/ | 0 | 0 | crawl, sitemap, wp |
| `/massage-therapy/hot-stone-massage/` | 200 | kept | /massage-therapy/hot-stone-massage/ | 0 | 0 | crawl, sitemap, wp |
| `/massage-therapy/sports-massage/` | 200 | kept | /massage-therapy/sports-massage/ | 0 | 0 | crawl, sitemap, wp |
| `/massage/` | 301 | 301 | /massage-therapy/ | 0 | 0 | crawl, old wordpress redirect, wp |
| `/massage/aromatic-massage/` | 301 | 301 | /massage-therapy/aromatic-massage/ | 0 | 0 | old wordpress redirect |
| `/massage/cbd-oil-massage/` | 301 | 301 | /massage-therapy/cbd-oil-massage/ | 0 | 0 | old wordpress redirect |
| `/massage/chair-massage/` | 301 | 301 | /massage-therapy/chair-massage/ | 0 | 0 | old wordpress redirect |
| `/massage/combo-massage/` | 301 | 301 | /massage-therapy/ | 0 | 0 | old wordpress redirect |
| `/massage/foot-massage/` | 301 | 301 | /massage-therapy/foot-massage/ | 0 | 0 | crawl, old wordpress redirect |
| `/massage/hot-stone-massage/` | 301 | 301 | /massage-therapy/hot-stone-massage/ | 0 | 0 | crawl, old wordpress redirect |
| `/massage/sports-massage/` | 301 | 301 | /massage-therapy/sports-massage/ | 0 | 0 | old wordpress redirect |
| `/policies/` | 301 | 301 | /about/policies/ | 0 | 0 | crawl, old wordpress redirect |
| `/privacy-policy/` | 301 | 301 | /about/privacy-policy/ | 0 | 0 | old wordpress redirect |
| `/saunas-therapy-rooms/` | 301 | 301 | /explore/saunas-therapy-rooms/ | 0 | 0 | crawl, old wordpress redirect |
| `/sitemap/` | 200 | kept (noindex today) | /sitemap/ | 0 | 0 | crawl, search console, wp |
| `/subscribe-thank-you/` | 200 | kept (noindex today) | /subscribe-thank-you/ | 0 | 0 | crawl, wp |
| `/subscribe/` | 200 | kept | /subscribe/ | 0 | 0 | crawl, sitemap, wp |
| `/subscription-confirmation/` | 200 | kept (noindex today) | /subscription-confirmation/ | 0 | 0 | crawl, wp |
| `/terms-and-conditions/` | 301 | 301 | /about/terms-and-conditions/ | 0 | 0 | old wordpress redirect |
| `/treatments/24k-gold-facial/` | 301 | 301 | /treatments/facial/24k-gold/ | 0 | 0 | crawl, old wordpress redirect |
| `/treatments/basic-facial/` | 301 | 301 | /treatments/facial/basic/ | 0 | 0 | crawl, old wordpress redirect |
| `/treatments/bubble-body/` | 301 | 301 | /treatments/couples/bubble-body/ | 0 | 0 | old wordpress redirect |
| `/treatments/cbd-oil-massage/` | 301 | 301 | /massage-therapy/cbd-oil-massage/ | 0 | 0 | old wordpress redirect |
| `/treatments/couples-treatments/` | 301 | 301 | /treatments/couples/ | 0 | 0 | crawl, old wordpress redirect |
| `/treatments/deep-tissue-massage/` | 301 | 301 | /massage-therapy/deep-tissue-massage/ | 0 | 0 | crawl, old wordpress redirect |
| `/treatments/desembre-oxyjet-elixir-pro-treatment/` | 301 | 301 | /treatments/facial/oxyjet/ | 0 | 0 | crawl, old wordpress redirect |
| `/treatments/facial/24k-gold/` | 200 | kept | /treatments/facial/24k-gold/ | 0 | 0 | crawl, sitemap, wp |
| `/treatments/facial/basic/` | 200 | kept | /treatments/facial/basic/ | 0 | 0 | crawl, sitemap, wp |
| `/treatments/facial/discovery/` | 200 | kept | /treatments/facial/discovery/ | 0 | 0 | crawl, sitemap, wp |
| `/treatments/facial/hydrofacial/` | 200 | kept | /treatments/facial/hydrofacial/ | 0 | 0 | crawl, sitemap, wp |
| `/treatments/facial/oxyjet/` | 200 | kept | /treatments/facial/oxyjet/ | 0 | 0 | crawl, sitemap, wp |
| `/treatments/facial/profacial/` | 200 | kept | /treatments/facial/profacial/ | 0 | 0 | crawl, sitemap, wp |
| `/treatments/facial/relax-and-soothing/` | 200 | kept | /treatments/facial/relax-and-soothing/ | 0 | 0 | crawl, sitemap, wp |
| `/treatments/facial/skin-plus-facial/` | 200 | kept | /treatments/facial/skin-plus-facial/ | 0 | 0 | crawl, sitemap, wp |
| `/treatments/hydrofacial-treatment/` | 301 | 301 | /treatments/facial/hydrofacial/ | 0 | 0 | crawl, old wordpress redirect |
| `/treatments/relax-and-soothing-facial/` | 301 | 301 | /treatments/facial/relax-and-soothing/ | 0 | 0 | crawl, old wordpress redirect |
| `/treatments/swedish-massage/` | 301 | 301 | /massage-therapy/swedish-massage/ | 0 | 0 | old wordpress redirect |
| `/v-steam-spa-treatment/` | 301 | 301 | /treatments/v-steam/ | 0 | 0 | crawl, old wordpress redirect |
