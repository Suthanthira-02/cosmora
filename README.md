# COSMORA — Full-Stack E-Commerce (MERN) modelled on DailyObjects

React (Vite + Tailwind + React Router) · Express · optional MongoDB · Python scraper.

## What changed in this version
* **DailyObjects-style structure** — top nav `TECH · BAGS & WALLETS · WORK ESSENTIALS · GIFTING · COLLECTIONS · SHOP BY APPLE · NEW ARRIVALS` with hover **mega-menus** (columns: sub-categories / quick links / shop by price / featured products; Gifting menu has By Occasion / By Price / By Relationship / By Persona columns).
* **Homepage sections:** Hero carousel → SHOP BY CATEGORY → Bestsellers → NEW IN TECH → TRENDING COLLECTION → NEW IN STYLE → ARTISTS OF COSMORA → CORPORATE GIFTING → Recently Added (blog) → trust badges → newsletter + 4-column footer (Know Us / Help Desk / Follow Us / Download Our App).
* **Pages / routes** (DailyObjects-like URLs, product pages at `/<slug>/dp`):
  `/` `/tech` `/bags-wallets` `/work-essentials` `/gifting` `/collections` `/collections/:slug` `/shop-by-apple` `/new-arrivals` `/new-in-tech` `/new-in-style` `/trending` `/shop-by-category` `/artists` `/artists/:slug` `/corporate-gifting` `/bestsellers` `/search?q=` `/:slug/dp` `/account/:tab` + About, Stores, Blog, News, Contact, FAQs, Terms, Warranty, Privacy.
* **Bestsellers** now shows *only* bestsellers (`GET /api/products?tag=bestseller`, 21 items).
* **Account (like DailyObjects):** Profile Details, My Orders, Wishlist, Saved Addresses, Help & Support, Logout. Orders placed at checkout appear under My Orders.
* **Catalog columns/fields like DailyObjects:** `pid, slug, category, subCategory, collection, tags[bestseller|new|trending|style|tech|apple], price, originalPrice (MRP), badge, offer, color, image, imageLarge, sourceUrl` + 4-column product grid with sidebar filters (category, price, collection, colour) and sort.
* **54 products** (was 8): 46 scraped from DailyObjects + the 8 original COSMORA items.

## Run it
```bash
# backend  (http://localhost:5000)
cd backend && npm install && cp .env.example .env && npm start
# frontend (http://localhost:5173)
cd frontend && npm install && npm run dev
```
MongoDB is optional (`MONGO_URI` in `.env`, then `npm run seed`). Without it the API serves `products.json` and stores users/orders in `backend/data/store.json`.
If the backend is not running, the frontend falls back to the bundled catalog and a localStorage demo account, so it still works.

## Scraper
```bash
cd scraper
python scrape.py            # rebuild catalog from the bundled 17-Dec-2026 snapshot (no network)
pip install -r requirements.txt && playwright install chromium
python scrape.py --live     # re-scrape prices/new products from dailyobjects.com (Playwright)
```
`build_catalog.py` enriches rows (category, sub-category, collection, tags) and writes `backend/products.json`, `backend/data/site.json` and the frontend copies in `frontend/src/data/`.

## Things to know
* **Images are hot-linked** from `images.dailyobjects.com` (they load in your browser; a placeholder shows if one fails). Product data/images belong to DailyObjects — use for learning/demo only, not a public store.
* DailyObjects renders product grids with JavaScript, so `--live` needs Playwright; selectors were written against the 17-Dec-2026 markup and may need tweaks.
* **Bestseller flags, ratings and review counts are demo data** (DailyObjects doesn't publish them). Edit `BESTSELLER_PIDS` in `scraper/build_catalog.py`.
* **Artists** are fictional placeholder studios (the artist pages didn't expose names); replace in `build_catalog.py`.
* Payment is a dummy gateway. Auth uses scrypt-hashed passwords + signed tokens; set `JWT_SECRET` in `.env` for anything beyond a demo.
* Deploy: `frontend/vercel.json` has the SPA rewrite; set `VITE_API_URL` to your backend URL.
