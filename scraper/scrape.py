"""
COSMORA scraper for DailyObjects product listings.

  python scrape.py            # offline: rebuild catalog from the bundled snapshot (17 Dec 2026)
  python scrape.py --live     # live: render listing pages with Playwright and refresh the snapshot

Why Playwright? dailyobjects.com renders its product grids with JavaScript, so a plain
requests + BeautifulSoup fetch returns only the page shell (nav/footer, no products).
Install once:  pip install -r requirements.txt && playwright install chromium

NOTE: the live mode was written against the page structure observed on 17 Dec 2026 (product
links of the form  /<slug>/dp?f=pid~<PID>  with an <img> from images.dailyobjects.com and ₹ prices
inside the card). If DailyObjects changes its markup, adjust extract_cards() below.
Be polite: low volume, cache results, and check the site's terms/robots before scraping at scale.
"""
import re
import sys
from urllib.parse import parse_qs, unquote, urlparse

from build_catalog import build
from snapshot_data import IMG_BASE, RAW

LISTING_PAGES = [
    "https://www.dailyobjects.com/lp?f=cid~7777&s=sort~newest",   # new arrivals
    "https://www.dailyobjects.com/campaign",
    "https://www.dailyobjects.com/cp?f=cid~1000",                  # tech
    "https://www.dailyobjects.com/bags/cp?f=cid~1200",             # bags & wallets
    "https://www.dailyobjects.com/home-office/cp?f=cid~1700",      # work essentials
    "https://www.dailyobjects.com/o/christmas-gifts",
]

PRICE_RE = re.compile(r"₹\s*([\d,]+)")

JS_EXTRACT = """
() => [...document.querySelectorAll('a[href*="/dp?"], a[href*="/configurator?"]')].map(a => {
  const card = a.closest('li, article, div[class*="card"], div[class*="product"]') || a;
  const img = card.querySelector('img');
  return { href: a.href, text: card.innerText, img: img ? (img.currentSrc || img.src) : '' };
})
"""


def extract_cards(page):
    rows, seen = [], set()
    for c in page.evaluate(JS_EXTRACT):
        q = parse_qs(urlparse(c["href"]).query)
        f = q.get("f", [""])[0]
        m = re.search(r"pid~([^,&]+)", f)
        if not m or m.group(1) in seen or not c["img"]:
            continue
        pid = m.group(1)
        seen.add(pid)
        slug = urlparse(c["href"]).path.strip("/").split("/")[0]
        lines = [l.strip() for l in c["text"].splitlines() if l.strip()]
        name = next((l for l in lines if "₹" not in l and not l.isupper() and len(l) > 6), slug.replace("-", " ").title())
        prices = [int(p.replace(",", "")) for p in PRICE_RE.findall(c["text"])]
        if not prices:
            continue
        price = prices[0]
        mrp = prices[1] if len(prices) > 1 and prices[1] > price else price
        img_path = unquote(c["img"].split("/product-images/")[-1].split("?")[0]) if "/product-images/" in c["img"] else ""
        if not img_path:
            continue
        rows.append((pid, name, price, mrp, img_path, slug, "new", ""))
    return rows


def scrape_live():
    from playwright.sync_api import sync_playwright

    out = {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(user_agent="Mozilla/5.0 (X11; Linux x86_64) Chrome/124 Safari/537.36")
        for url in LISTING_PAGES:
            try:
                page.goto(url, wait_until="networkidle", timeout=45000)
                for _ in range(6):  # lazy-loaded grids
                    page.mouse.wheel(0, 2500)
                    page.wait_for_timeout(700)
                cards = extract_cards(page)
                print(f"{len(cards):3d} products  <- {url}")
                for r in cards:
                    out.setdefault(r[0], r)
            except Exception as e:  # keep going on any single page failure
                print(f"skip {url}: {e}")
        browser.close()
    return list(out.values())


if __name__ == "__main__":
    rows = list(RAW)
    if "--live" in sys.argv:
        live = scrape_live()
        known = {r[0] for r in rows}
        extra = [r for r in live if r[0] not in known]
        # live values win for price/MRP of products we already have
        by_pid = {r[0]: r for r in live}
        rows = [(r[0], r[1], by_pid[r[0]][2], by_pid[r[0]][3], r[4], r[5], r[6], r[7]) if r[0] in by_pid else r for r in rows]
        rows += extra
        print(f"Live: refreshed {len(known & set(by_pid))} products, found {len(extra)} new.")
    else:
        print(f"Offline snapshot: {len(rows)} DailyObjects products (images under {IMG_BASE})")
    build(rows)
