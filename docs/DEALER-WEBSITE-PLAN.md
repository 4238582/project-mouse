# Swiftly Auto: Vehicle Editor + Dealer Website Bridge (plan & log)

_Started 2026-12-08. Living document: update the log at the bottom on every step._

## Goal (JP's words, paraphrased)
"Add car" in Swiftly should open a full vehicle editor (everything D2C's *Edit a Vehicle* page has,
plus CarFax), with the photos and both descriptions. Then Swiftly **feeds a dealership website** exactly
the way D2C feeds hullhyundai.com: a **search/listing page** (like `hullhyundai.com/occasion/recherche.html`)
and a **vehicle detail page** (VDP, like `.../occasion/Hyundai-Accent-2013-id14599053.html`) where every
box (price, km, specs, options, description, photos, CarFax) comes from Swiftly.

**Assumption:** hullhyundai.com itself is D2C's product, and we can't feed data into it. The bridge therefore means
**Swiftly-powered inventory pages**. They can either be hosted by Swiftly or embedded in any dealer's
existing site with one `<script>` tag. That makes Swiftly a D2C alternative for the inventory side.

## Reference (studied live 2026-12-08)
**D2C "Edit a Vehicle" sections:**
- Status: status (Used/Demo/New/For parts/Accidented/Sold), category (Sedan, Coupe, Hatchback, Convertible, SUV, Truck,
  Minivan, Van, Other), *Sold as is*, *Publish*.
- General: VIN (+ decode), Stock #, OEM ID, Delivery status (In stock/In transit/In production), Brand, Model, Year,
  Version FR/EN (≤100 chars), Package FR/EN.
- Vehicle information: Ad title, Odometer (+ "real odometer reading"), Displayed price (+ Negotiable / Price to be discussed),
  Original price/MSRP, Average market price, Cost, Transmission (detailed speeds), Traction, Ext/Int colour,
  Doors, Fuel type, Engine (L) + Cylinders (V/I/H/R × count), Passengers.
- French / English description, Repairs done FR/EN.
- Warranties: manufacturer (duration months / km / unlimited), Warranty of fitness (QC: A 6 mo/10 000 km,
  B 3 mo/5 000 km, C 1 mo/1 700 km, D legal only), internal comments.
- Vehicle options (Exterior / Interior / Performance / Technology / Security checklists), Certification, Video URL.
- Pictures: ordered list (manual sort), add/delete/download, "advertising image" (clean exterior).

**VDP (hullhyundai.com) shows:** title (make model trim year), city, km / transmission / ext colour chips, gallery,
price box (original, rebate, your price), CTA buttons (financing, availability, trade-in), CarFax history link,
specs table (model, version, category, ext colour, passengers, doors, km, stock, VIN, drivetrain, transmission,
fuel, engine, cylinders, price), long description, warranty of fitness, options grouped by category,
"updated on" date, similar vehicles.

**Search page shows:** filters with counts (category new/used, certified, body type, make, model, version, year range,
price range, km range, transmission, drivetrain, ext colour, fuel, options, doors, passengers, new arrivals,
delivery status), sort, cards (photo, "price reduced" badge, make / model year / trim, price + "was" price,
km, trans, colour, stock, VIN, CarFax badge, finance CTA).

## Phases
| # | What | Status |
|---|------|--------|
| 1 | **Full vehicle editor** in the app: Add Car opens it, all D2C-equivalent fields + CarFax + YouTube, VIN decode, EN/FR descriptions, warranty, options checklist (EN/FR labels), photo manager (order, cover, delete, add) | **done** (v3.64.0) |
| 2 | **Publish feed:** "Publish on website" writes a public per-car doc (`sites/{siteId}/vehicles/{carId}`) + public photo URLs. Firestore/Storage rules: public read, write only by org members. Long texts live per-car (keeps the 1 MB inventory doc safe). | todo |
| 3 | **Dealer website template** (bilingual FR/EN, Swiftly-branded, dealer logo/colours/address configurable): search page with filters + sort + cards, VDP with gallery/specs/options/description/CarFax/warranty, lead form → Swiftly Lead Web (existing `receiveWebLead` function). Hosted at a Swiftly URL **and** embeddable via `<script>` on any dealer site. | todo |
| 4 | **SEO + feeds:** server-rendered VDP HTML + sitemap (Cloud Function), Facebook catalog / Google vehicle ads feeds, "price reduced" history, similar vehicles. | todo |

## Data model (car object, as built in Phase 1)
Editor box id → car field mapping lives in `EDIT_CAR_FIELDS` / `EDIT_CAR_CHECKS` in `index.html`.
- Status: `condition` (Used/New/Certified/Demo), `bodyStyle` (category), `deliveryStatus`, `priceMode` (show/negotiable/call),
  `published` (show on website), `soldAsIs`, `certified`, `posted` (FB).
- General: `vin`, `stock`, `oemId`, `make`, `model`, `year`, `packageEn`, `trim` (EN version), `trimFr` (FR version).
- Info: `adTitle`, `odometer`, `realOdometer`, `price`, `origPrice`, `marketPrice`, `cost` (internal), `transmission`,
  `transSpeeds`, `drivetrain`, `fuelType`, `exteriorColor`, `interiorColor`, `engine`, `cylConfig` + `cylinders`, `doors`, `passengers`.
- Texts: `descriptionFr`, `description` (EN), `repairsFr`, `repairsEn`.
- Warranty: `mfrWarrantyMonths`, `mfrWarrantyKm`, `mfrWarrantyUnlimited`, `fitnessWarranty` (A–D).
- `notes` = the internal notes box (existing field, reused, never published).
- `options` = array of option keys (`VEHICLE_OPTIONS` table: key + EN + FR label). `features` is rebuilt on save as
  option EN labels + the free-text "other features", so the FB autofill / old code keep working.
- Media: `carfax` (URL), `youtube` (URL), `photos[]` + `photoOrder` (array of photo ids; set when reordered in the editor,
  since photo order isn't synced by the Storage photo sync).
- Bookkeeping: `updatedAt`, new manual cars get `source: 'manual'`, `addedAt`, `scannedAt`.

Never published: `cost`, `notes`, buyer fields, `posted`, `soldBy`.

## Log
- 2026-12-08: Studied D2C editor + Hull Hyundai VDP/search live. Wrote this plan. Started Phase 1.
- 2026-12-08: **Phase 1 DONE (CRM v3.64.0).** "Add Car" and "Edit" now open the full editor (sticky Save / Save & close bar,
  section jump links). VIN decode via free NHTSA vPIC (fills only empty boxes). 5-group bilingual options checklist that
  auto-ticks from existing feature text. Photo manager: add, set cover, move left/right, delete. Legacy values not in the
  dropdowns are kept (shown as an extra option). Tested: new car round-trip, legacy car round-trip, mobile 375px.
  Next: Phase 2 (public feed).
- 2026-12-08: **Editor redesign (CRM v3.65.0).** Two-column layout with a sticky live listing preview + "Listing quality" checklist (12 checks, click to jump to the missing box), section tabs with scroll-spy, VIN hero box, pill selectors (hidden <select> keeps the value), toggle switches, $/km affixes, options as chips with FR/EN search, drag & drop photo upload + drag-to-reorder (cover tile is 2x), CarFax section with a CARFAX badge that opens the report link (or carfax.ca). Adding photos to a brand-new car saves it first. Light/dark + 375px checked.
- 2026-12-09 (day): **Original lot photos + faster fill (ext 1.4.0, CRM v3.66.0).** Marketplace now gets D2C's
  untouched `_original.jpg` lot photos instead of the AI showroom versions (public files, no D2C login; website
  photo n ↔ `<dealer>-<vehicle>-<n>_original.jpg`), with a popup switch "Photos posted on Facebook: Original lot
  photos | Dealer website (AI)". Autofill waits for Facebook instead of fixed pauses: full car + 17 photos ≈ 11s.
  Web Store item ID `fhbnnpckhlphmbbflkpedmgebepcmedd` (draft; Google sign-in redirect already allowed).
- 2026-12-09: **Dealer website → Marketplace now posts the PHOTOS too (ext 1.3.8, CRM v3.65.1).** Clicking Post on a
  dealer-site car (any D2C dealer site) reads up to 20 gallery photos; on Facebook the autofill downloads them in the
  background from the start (service worker, 4 at a time) and drops them into FB's photo box automatically after the
  fields (verified live: 17/17 photos on a 2013 Accent, Publish NOT clicked). New FB panel: car card (cover photo, name,
  price, km/trans/colour) + striped progress bar + a chip per field (green ✓ / yellow ! to check) + "Ready to publish";
  the "paste manually" section is gone (raw log under "Details"). Also: **Sign in with Google** inside the extension
  (Accounts Hub Supabase Google login via chrome.identity; redirect URLs for the packed + dev extension IDs added in
  Supabase → Auth → URL Configuration; the Chrome Web Store ID must be added there once the store assigns it).
