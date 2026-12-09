# Swiftly Auto — Sections, plans and the owner "View as client"

_Last updated: 2026-12-09 (app v3.71.0, extension 1.4.2)_

## 1. The three sections

The app is split into three sections, each with its own heading in the left menu. Each one is sold on its own.

| Section | What's in it |
|---|---|
| **Inventory** | Dashboard, Inventory (incl. Garbage Bin, window sheets), Cars to Buy, the Facebook Marketplace auto-poster (Chrome extension), dealer-website posting |
| **CRM** | Lead Web, Customers, Mass Texting, Calendar, Emails, Inbox, Analytics |
| **Trade-In** | Trade-In, Nouvelle évaluation, Liste des évaluations |

**Settings** is always visible.

## 2. Onboarding a dealership (Accounts Hub)

1. Open the Accounts Hub at https://snake-accounts-hub.web.app (or swiftlyauto.com/admin).
2. Find the dealership's account. Click its **Swiftly Auto** cell.
3. Under **Sections purchased**, tick what they bought: Inventory, CRM, Trade-In. Set Status = active. Save.
4. When they next sign in, the app shows only those sections.

How the license is stored:
- The choice is saved in the `entitlements.plan` column as a list joined by `+`, e.g. `inventory`, `inventory+crm` or `inventory+tradein+crm`.
- The old bundle names still work:
  - `base` = Inventory
  - `pro` = Inventory + Trade-In
  - `ultimate` = all three

Rules:
- A section they didn't buy is **not shown at all**. It's not even greyed out. Opening it directly is refused with a message.
- The **Chrome extension (auto-poster)** only unlocks when the plan includes **Inventory**. A CRM-only dealership can't use it. Extension 1.4.2 and up checks this, re-checking every 6 h.
- These cases still get **full access**, on purpose, so the owner is never locked out by a typo or a network hiccup:
  - no plan (solo/dev use)
  - an unknown plan name, including `free`
- ⚠️ The section hiding is done in the app (the browser), not on the server. That's fine for dealership customers. A technical user could unhide pages with developer tools, but the data rules on the server still apply.

Code: `project-mouse/index.html`
- `MODULES`, `planModules()`, `planFeatures()`, `PAGE_FEATURE`, `pageAllowed()`, `renderSidebar()`
- admin app: `pestdesk-accounts-hub/admin-app/src/pages/Accounts.jsx` (`MODULES`, `EntitlementModal`)
- extension: `project snake/background/worker.js` (`planHasInventory`)

## 3. Owner "View as client"

The owner's account can preview exactly what a client sees.

1. Click your avatar (top right). Open **👁 Voir comme un client**.
2. Pick one:
   - Inventory seulement
   - Inventory + CRM
   - Inventory + Trade-In
   - Les 3 sections
   - CRM seulement
   - Trade-In seulement
3. The menu and pages change at once. An amber **"👁 Aperçu client"** tab stays at the top of the screen while you preview.
4. Click **Vue complète** on that tab, or pick "Ma vue complète", to go back.

Notes:
- It only changes what **your browser** shows. The real licenses in the Accounts Hub are not touched, and no data is changed.
- The preview choice is remembered on that computer (`localStorage pm_viewAs`) until you switch back.
- The owner is recognised by a SHA-256 fingerprint of the sign-in email (`OWNER_EMAIL_SHA256`). The email address itself is never written in the public app code. To add another owner, add the SHA-256 of their lower-case email to that list.
- Other users can't use it. The menu doesn't appear for them, and a stored preview value is ignored for them.

## 3b. Owner-only Admin section (Accounts Hub)

When the owner is signed in, the left menu shows an **Admin** section above Settings with **Accounts Hub ↗**.
It opens https://snake-accounts-hub.web.app in a new tab. Google sign-in is refused inside an embedded frame, which is why it can't open inside the app.

- **Who sees the link:** only the owner. It uses the same email fingerprint check as "View as client". Other users never see it.
- **Real protection is server-side:** even with the address, the Hub only lets in accounts listed in its `admins` table (Supabase RLS). Today that is only the owner's account.

Code: `renderSidebar()` in `project-mouse/index.html` (the `admin` block).

## 4. Garbage Bin (Inventory)

| When | What happens |
|---|---|
| 2 weeks after **Delivered** | The car moves to the **Bin** tab. |
| 🗑️ **Delete** on a car | The car goes to the Bin right away. It is no longer erased on the spot. |
| 1 month after delivery (or after a delete) | Its photos are deleted from Firebase Storage. |
| 2 months in the Bin | The car is gone for good. A data-only sale record is kept for 1 year in case of a dispute. |

- **Restore** puts the car back in Active. If its photos were already deleted, it comes back without photos.
- **Delete forever** removes it immediately.

How it's built:
- Binned cars stay in the same synced list, with `binnedAt` / `binReason`. On load they're split into `binCars`, so no count or view sees them.
- Photo deletion only runs on a signed-in device (`sweepDeliveredExpiry`, on load and hourly).

## 5. Window sheets (étiquettes)

- **Where to print:** the printer button on a car row, or the toolbar printer for every car shown.
- **Layout:** follows the dealership's paper label:
  - dealer brand logo and address on top
  - the car's brand logo and name under it
  - specs grid, equipment, PRIX DE VENTE (with the old price struck through when there's a price drop)
  - prior use, warranty A/B/C/D, repairs, signature
- **Before printing:** set the dealer address/contact once in the top bar; it's remembered.
- **Warranty:** the box is pre-ticked from the year and km, but it's **only a suggestion**. Verify it before printing.

## 6. Storage sizing (for reference)

- **Photos:** 120 cars × 16 photos ≈ 1,920 photos. At ~200–300 KB each (1200 px JPEG), that's ≈ 0.4–0.6 GB. Firebase Storage's free amount is about 5 GB, with no limit on file count.
- **Inventory list:** it lives in one Firestore document, which has a **1 MB limit**. That fits a lot of cars, but it should be split up if a dealership grows to several hundred cars.
