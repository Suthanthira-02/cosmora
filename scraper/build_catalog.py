"""
Turns the raw scraped rows (snapshot_data.RAW or live scrape output) into the
enriched COSMORA catalog used by the API + frontend.

Outputs
  backend/products.json            - catalog (API + Mongo seed)
  backend/data/site.json           - nav / collections / artists / category tree
  frontend/src/data/catalog.json   - same catalog (offline fallback bundle)
  frontend/src/data/site.json      - same site config

Usage:  python build_catalog.py
"""
import hashlib
import json
import os
import re

from snapshot_data import IMG_BASE, NAV, PRODUCT_BASE, RAW

ROOT = os.path.join(os.path.dirname(__file__), "..")

# ---------------------------------------------------------------- taxonomy --
# Mirrors DailyObjects' top-level groups: Tech / Bags & Wallets / Work Essentials
CATEGORIES = [
    {"key": "tech", "label": "Tech", "to": "/tech", "subs": ["Power Banks", "Wireless Chargers", "Cables", "Watch Bands", "Phone Charms", "Phone Cases"]},
    {"key": "bags-wallets", "label": "Bags & Wallets", "to": "/bags-wallets", "subs": ["Backpacks", "Crossbody Bags", "Messenger Bags", "Tote Bags", "Duffle Bags", "Laptop Sleeves", "Wallets"]},
    {"key": "work-essentials", "label": "Work Essentials", "to": "/work-essentials", "subs": ["Tech Organisers", "Desk Mats", "Stands"]},
]
SUB_TO_CAT = {s: c["label"] for c in CATEGORIES for s in c["subs"]}

SUB_RULES = [  # first match wins
    (r"power ?bank", "Power Banks"),
    (r"wireless charg|charging ecosystem|charging station", "Wireless Chargers"),
    (r"cable", "Cables"),
    (r"watch ?band", "Watch Bands"),
    (r"charm", "Phone Charms"),
    (r"tech kit|tech organiser|tech case|tech folio|tech pouch", "Tech Organisers"),
    (r"desk ?mat", "Desk Mats"),
    (r"sleeve", "Laptop Sleeves"),
    (r"messenger", "Messenger Bags"),
    (r"duffle", "Duffle Bags"),
    (r"tote", "Tote Bags"),
    (r"crossbody|sling|fanny", "Crossbody Bags"),
    (r"backpack|briefpack|daypack", "Backpacks"),
]

# Product "lines" (DailyObjects calls these ranges) -> used for COLLECTIONS
LINE_RULES = [
    (r"\bloop\b", "Loop"), (r"\bsurge\b", "SURGE"), (r"\bnode\b", "Node"),
    (r"\bpivot\b", "Pivot"), (r"\bwing\b", "Wing"), (r"\bpark tech", "Park"),
    (r"\bellipse\b", "Ellipse"), (r"\btrack\b", "Track"), (r"\blink steel", "Link Steel"),
    (r"\bturf\b", "Turf"), (r"\bmorph\b", "Morph"), (r"\bpuft\b", "Puft"),
    (r"\bstria\b", "Stria"), (r"snapon", "SnapOn"), (r"\bmarch\b", "March"),
    (r"\bfield\b", "Field"), (r"\bpedal\b", "Pedal"), (r"9 to 9", "9 to 9"),
    (r"marshal|vault|urbane", "Organiser Kits"), (r"mandarin loft", "Loft"),
]

COLORS = ["Space Blue", "Cosmic Orange", "Electric Blue", "Forest Green", "Mint Green", "Navy", "Basalt",
          "Sand", "Coral", "Scarlet", "Black", "Natural", "Noir", "Indigo", "Cherry", "Forest", "Graphite",
          "Tan", "Beige", "Green", "Blue", "Titanium", "Mandarin", "Slate", "Tangerine", "Sandstone Tan",
          "Slate Charcoal", "Anodized Graphite", "Olive Moss", "Terracotta Rust", "Oatmeal Canvas",
          "Saddle Brown", "Silver Frost"]

TRENDING_LINES = {"Loop", "Pivot", "SURGE", "Node", "Turf", "Ellipse", "Track", "Park"}
STYLE_SUBS = {"Backpacks", "Crossbody Bags", "Messenger Bags", "Tote Bags", "Duffle Bags", "Watch Bands", "Phone Charms", "Laptop Sleeves"}

# DailyObjects does not publish sales ranks, so "bestseller" is our editorial pick
# of the evergreen, most-discounted / most-featured lines. Edit freely.
BESTSELLER_PIDS = {
    "SPCE-BLUE-STRA-SLEVE-MED", "TURF-LETHER-DESK-MAT-TAN", "BLUE-LOP-MAGSF-QI2-PWR-BNK-10000MH",
    "SURG-KVLR-CORE-TWN-TYPC-CBLE-140W", "SND-PVOT-TAIGA-BACKPACK", "SND-PVOT-CROSBODY",
    "ALL-NVY-9TO9-BACKPACK", "TAN-ELPS-LTHR-AP-WATCHBND-38", "FRST-GRN-TRCK-NYLN-AP-WATCHBND-38",
    "MARSAL-TECH-CASE-BLUE", "MNT-GRN-FELD-BACKPACK", "BLUE-LOP-MAGSF-QI2-PWR-BNK-20000MH",
    "BLK-WING-CROSBODY", "TURF-2.0-DESK-MAT-MOUS-PAD-GRN", "CORL-PVT-TRVL-SLNG",
    "BSLT-PVT-BREFPACK", "TAN-URBAN-TECH-FLIO", "MRPH-FLDBL-DSKMT-LAPTOP-STND",
    "cosmora-01", "cosmora-04", "cosmora-08",
}

DESC = {
    "Power Banks": "Slim aluminium power bank with fast charging and MagSafe-style magnetic grip for all-day power.",
    "Wireless Chargers": "Qi-certified wireless charging that keeps your desk clutter-free and your devices topped up.",
    "Cables": "Braided, reinforced charging cable built to survive daily bends, tugs and travel.",
    "Watch Bands": "Comfort-fit watch band crafted from premium materials with a precise, secure buckle.",
    "Phone Charms": "A playful, soft-touch charm that clips onto your phone case, bag or keys.",
    "Phone Cases": "Slim protective case with raised edges and a soft-touch finish.",
    "Backpacks": "Everyday backpack with a padded laptop compartment and smart organisation pockets.",
    "Crossbody Bags": "Lightweight crossbody with secure zip compartments for hands-free carry.",
    "Messenger Bags": "Structured messenger with a padded laptop sleeve and quick-access front pockets.",
    "Tote Bags": "Roomy everyday tote with a sturdy build and zip-secure interior pocket.",
    "Duffle Bags": "Spacious duffle for weekends away, gym runs and short trips.",
    "Laptop Sleeves": "Water-resistant laptop sleeve with soft lining that keeps your device scratch-free.",
    "Wallets": "Slim wallet that holds your essentials and folds into a handy stand.",
    "Tech Organisers": "Modular organiser with elastic loops and zip pockets for chargers, cables and gadgets.",
    "Desk Mats": "Large desk mat with a smooth surface for keyboard and mouse, built to elevate your workspace.",
    "Stands": "Ergonomic aluminium stand that lifts your screen to eye level and improves airflow.",
}

ORIGINALS = [  # the 8 original COSMORA catalogue items (kept)
    ("cosmora-01", "COSMORA Aero Sleeve 14-Inch", "Laptop Sleeves", 1799, 2499, "Sandstone Tan", 4.8, 142, "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=800&q=80", "Water-resistant vegan leather laptop sleeve with plush microfiber lining and magnetic quick-access pocket."),
    ("cosmora-02", "COSMORA Modular Desk Mat Pro", "Desk Mats", 1499, 1999, "Slate Charcoal", 4.9, 98, "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80", "Dual-sided architectural desk mat with hidden document sleeve and cable anchor strip."),
    ("cosmora-03", "COSMORA Orbit 3-in-1 MagSafe Stand", "Wireless Chargers", 3499, 4499, "Anodized Graphite", 4.7, 215, "https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?auto=format&fit=crop&w=800&q=80", "Weighted aluminum wireless charging dock for phone, watch, and earbuds with zero cable clutter."),
    ("cosmora-04", "COSMORA Nomad Tech Pouch", "Tech Organisers", 1299, 1699, "Olive Moss", 4.8, 310, "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80", "Origami-style expandable organizer with elastic loops for chargers, SSDs, cables, and styluses."),
    ("cosmora-05", "COSMORA Alpine Braided Watch Band", "Watch Bands", 999, 1499, "Terracotta Rust", 4.6, 84, "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80", "Breathable woven nylon strap with custom matte titanium G-hook buckle for all-day comfort."),
    ("cosmora-06", "COSMORA Studio Tote Everyday", "Tote Bags", 2699, 3299, "Oatmeal Canvas", 4.9, 67, "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80", "Heavyweight 16oz cotton canvas tote with padded 16-inch laptop compartment and bottle holder."),
    ("cosmora-07", "COSMORA MagWallet Card Stand", "Wallets", 899, 1299, "Saddle Brown", 4.5, 190, "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80", "Snap-on magnetic wallet holding up to 3 cards that folds into a portrait or landscape kickstand."),
    ("cosmora-08", "COSMORA Riser Aluminum Laptop Stand", "Stands", 2199, 2899, "Silver Frost", 4.8, 129, "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80", "Ergonomic CNC-machined aluminum stand that elevates your screen to eye level and improves airflow."),
]


def first(rules, text, default=None):
    t = text.lower()
    for pat, val in rules:
        if re.search(pat, t):
            return val
    return default


def seeded(pid, lo, hi, step=0.1):
    h = int(hashlib.md5(pid.encode()).hexdigest()[:8], 16)
    n = int((hi - lo) / step) + 1
    return round(lo + (h % n) * step, 1)


def find_color(name):
    n = name.replace("-", " ")
    for c in sorted(COLORS, key=len, reverse=True):
        if re.search(r"\b" + re.escape(c) + r"\b", n, re.I):
            return c
    return "Multi"


def clean_name(n):
    return re.sub(r"\s+", " ", n).strip()


def enrich(row):
    pid, name, price, mrp, img, slug, source, offer = row
    sub = first(SUB_RULES, name, "Tech Organisers")
    line = first(LINE_RULES, name, "Essentials")
    is_new = source in ("new", "campaign")
    best = pid in BESTSELLER_PIDS
    tags = []
    if best: tags.append("bestseller")
    if is_new: tags.append("new")
    if line in TRENDING_LINES: tags.append("trending")
    if sub in STYLE_SUBS: tags.append("style")
    if SUB_TO_CAT[sub] == "Tech": tags.append("tech")
    if "apple" in name.lower() or "magsafe" in name.lower() or "macbook" in name.lower():
        tags.append("apple")
    badge = "BESTSELLER" if best else ("NEW" if is_new else (offer or ""))
    return {
        "_id": pid, "pid": pid, "slug": slug,
        "name": clean_name(name), "category": SUB_TO_CAT[sub], "subCategory": sub,
        "collection": line, "color": find_color(name),
        "price": price, "originalPrice": mrp if mrp > price else None,
        "badge": badge, "offer": offer, "tags": tags,
        "rating": seeded(pid, 4.3, 4.9), "reviews": 20 + int(hashlib.md5((pid + "r").encode()).hexdigest()[:4], 16) % 480,
        "ratingSource": "demo",
        "image": IMG_BASE + img + "?tr=cm-pad_resize,v-3,w-500",
        "imageLarge": IMG_BASE + img,
        "description": DESC[sub],
        "source": "dailyobjects", "sourceUrl": f"{PRODUCT_BASE}{slug}/dp?f=pid~{pid}",
    }


def enrich_original(o):
    pid, name, sub, price, mrp, color, rating, reviews, img, desc = o
    tags = ["style"] if sub in STYLE_SUBS else []
    if pid in BESTSELLER_PIDS: tags.append("bestseller")
    if SUB_TO_CAT[sub] == "Tech": tags.append("tech")
    tags.append("cosmora-original")
    return {
        "_id": pid, "pid": pid, "slug": re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-"),
        "name": name, "category": SUB_TO_CAT[sub], "subCategory": sub,
        "collection": "Cosmora Originals", "color": color,
        "price": price, "originalPrice": mrp, "badge": "BESTSELLER" if pid in BESTSELLER_PIDS else "",
        "offer": "", "tags": tags, "rating": rating, "reviews": reviews, "ratingSource": "demo",
        "image": img, "imageLarge": img, "description": desc, "source": "cosmora", "sourceUrl": "",
    }


def build(rows=None):
    rows = rows or RAW
    seen, products = set(), []
    for r in rows:
        if r[0] in seen:
            continue
        seen.add(r[0])
        products.append(enrich(r))
    products += [enrich_original(o) for o in ORIGINALS]

    # ---- site config -------------------------------------------------------
    def first_img(pred):
        for p in products:
            if pred(p):
                return p["image"]
        return ""

    cat_tiles = []
    for c in CATEGORIES:
        for s in c["subs"]:
            n = sum(1 for p in products if p["subCategory"] == s)
            if n:
                cat_tiles.append({"label": s, "category": c["label"], "count": n,
                                  "to": f"{c['to']}?sub={s.replace(' ', '+')}",
                                  "image": first_img(lambda p, s=s: p["subCategory"] == s and p["source"] == "dailyobjects") or first_img(lambda p, s=s: p["subCategory"] == s)})

    line_names = sorted({p["collection"] for p in products if p["collection"] not in ("Essentials",)})
    collections = []
    for ln in line_names:
        items = [p for p in products if p["collection"] == ln]
        collections.append({
            "name": ln, "slug": re.sub(r"[^a-z0-9]+", "-", ln.lower()).strip("-"),
            "count": len(items), "image": items[0]["image"], "trending": ln in TRENDING_LINES,
            "from": min(p["price"] for p in items),
        })
    collections.sort(key=lambda c: (not c["trending"], -c["count"]))

    # Artist tiles: DailyObjects' artist pages (cid~8889) render client-side so names could not be
    # scraped here. These are clearly-fictional PLACEHOLDER studios; scrape.py --live can replace them.
    artists = [
        {"name": "Studio Monsoon", "style": "Watercolour florals", "slug": "studio-monsoon", "image": next((p["image"] for p in products if p["slug"] == "scarlet-wing-city-tote"), "")},
        {"name": "Atelier Nila", "style": "Bold geometry", "slug": "atelier-nila", "image": next((p["image"] for p in products if p["slug"] == "puft-bouquet-charm"), "")},
        {"name": "Paper Kite Co.", "style": "Playful illustration", "slug": "paper-kite-co", "image": next((p["image"] for p in products if p["slug"] == "puft-heart-to-heart-charm"), "")},
        {"name": "Ink & Ochre", "style": "Earthy line-art", "slug": "ink-and-ochre", "image": next((p["image"] for p in products if p["slug"] == "pivot-crossbody-sand"), "")},
        {"name": "Tidepool Studio", "style": "Ocean gradients", "slug": "tidepool-studio", "image": next((p["image"] for p in products if p["slug"] == "space-blue-stria-laptop-sleeve-medium"), "")},
        {"name": "Lantern Works", "style": "Night-city prints", "slug": "lantern-works", "image": next((p["image"] for p in products if p["slug"] == "black-wing-crossbody"), "")},
    ]

    site = {
        "brand": "COSMORA",
        "scrapedOn": "2026-12-17",
        "categories": CATEGORIES,
        "nav": NAV,
        "categoryTiles": cat_tiles,
        "collections": collections,
        "artists": artists,
        "artistsArePlaceholders": True,
    }

    for path, data in [
        ("backend/products.json", products), ("backend/data/site.json", site),
        ("frontend/src/data/catalog.json", products), ("frontend/src/data/site.json", site),
    ]:
        full = os.path.join(ROOT, path)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=1, ensure_ascii=False)
    print(f"Built {len(products)} products, {len(collections)} collections, {len(cat_tiles)} category tiles.")
    return products, site


if __name__ == "__main__":
    build()
