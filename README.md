# AVMLabs GCC — Franchise Rate Card & Profile Builder

The GCC edition of the AVMLabs rate list (built from `BBC-main`). Same tests, same ready-made
profiles and the same B2B / B2C / PCCLM engine — with a new design and pricing for:

| Country | Currency | Default rounding |
|---|---|---|
| 🇦🇪 United Arab Emirates | AED | whole dirham |
| 🇸🇦 Saudi Arabia | SAR | whole riyal |
| 🇧🇭 Bahrain | BHD | 0.05 dinar |
| 🇴🇲 Oman | OMR | 0.05 rial |

## What is shared with BBC-main
- **Menus:** `B2B-TEST-MENU.xlsx`, `CRL-TEST-MENU.xlsx`, `lct-menu.xlsx` (copied as-is; replace them to update the menu).
- **Engine:** `js/data.js` (Excel parsing, profiles, derived results), rate list, profiles table, My Profile cart,
  discounts, Minimum Patient Billing, print/share page, Excel export.

## What is new for GCC
- `js/config.js` — the four countries, currency pegs and rounding. Prices stay in INR in the Excel files and are
  converted at display time: **INR → USD** (same rule as the India site: round to nearest ₹10, ÷ 80) → **local** (fixed GCC
  USD pegs: AED 3.6725, SAR 3.75, BHD 0.376, OMR 0.3845). Edit `usdRate` / `roundTo` per country to re-price.
- Country picker in the header, the country cards and the footer. Choice is remembered; links can force it with
  `?country=ae|sa|bh|om`, and sub-domains `uae.` `ksa.` `bahrain.` `oman.` are detected automatically.
- Discounted price typed in local currency, Excel exports and the print page all use the visitor's currency.
- Partner registration: country, city and GCC mobile numbers (with dial code) instead of Indian pincode/mobile.
  Sends `country`, `city`, `region=GCC` to the Google Apps Script (plus `pincode` = city for older sheets).
- New design: `css/gcc.css` (emerald / sand / gold, Readex Pro type) on top of the shared component CSS.
- Pages: `index.html` (home, countries, rate list, registration), `pcclm.html`, `sarc.html`, `avm.html`,
  `franchise.html`, `mfc.html`, `print-profile.html` — all in the GCC design. SARC cost tables (`js/gcc-pages.js`),
  PCCLM amounts and the MFC incentives (`js/modules/mfc-calculator.js`) are converted to the visitor's currency.

## Before going live
- Set the GCC contact numbers / email in `js/config.js` (`CONTACT_*`, `WHATSAPP_NUMBER`) and in the footer/hero
  links of `index.html` and `franchise.html` (currently the India WhatsApp +91 96006 61732 and `gcc@avmlabs.com`).
- Add `GOOGLE_SCRIPT_URL=...` to `.env` (registration) and `GA_MEASUREMENT_ID` in `js/config.js` (analytics is off until set).
- Confirm the currency conversion and rounding with finance.

## Run
```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # -> dist/
npm run preview
```
