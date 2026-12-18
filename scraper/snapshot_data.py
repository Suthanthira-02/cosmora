"""
Snapshot of DailyObjects data captured on 17 Dec 2026 (product listing pages:
/o/christmas-gifts, /lp?f=cid~7777&s=sort~newest, /campaign, plus nav + footer).

Each RAW row: (pid, name, price, mrp, image_path, url_slug, source, offer)
  image_path -> appended to IMG_BASE
  source     -> 'xmas' | 'new' | 'campaign'  (which listing it came from)
  offer      -> promo label shown on DailyObjects ('' if none)

Prices are in INR and were correct on the date above; DailyObjects changes
them often. Re-run `python scrape.py --live` on your machine to refresh.
"""

IMG_BASE = "https://images.dailyobjects.com/marche/product-images/"
PRODUCT_BASE = "https://www.dailyobjects.com/"

RAW = [
    # ---- /o/christmas-gifts ------------------------------------------------
    ("SND-PVOT-CROSBODY", "Pivot Crossbody - Sand", 1949, 2499, "1811/pivot-crossbody-sand-images/Pivot-Crossbody-Sand.png", "pivot-crossbody-sand", "xmas", "CHRISTMAS OFFER"),
    ("BLUE-RPSTP-VULT-TECH-ORGNISER-MED", "Blue Ripstop Vault Tech Organiser - Medium", 1999, 2499, "1703/blue-ripstop-vault-tech-organiser-medium-images/Blue-Ripstop-Aegis-Tech-Organiser-Medium.png", "blue-ripstop-vault-tech-organiser-medium", "xmas", "CHRISTMAS OFFER"),
    ("MARSAL-TECH-CASE-BLUE", "Marshal Tech Kit Organiser - Blue", 1999, 3280, "1703/marshal-tech-case-blue-images/marshal-tech-kit-organiser-blue.png", "marshal-tech-case-blue", "xmas", "CHRISTMAS OFFER"),
    ("TAN-URBAN-TECH-FLIO", "Urbane Tech Folio - Tan", 1999, 3999, "1703/urbane-tech-folio-tan-images/Tan-Urbane-Tech-Folio-VW.png", "urbane-tech-folio-tan", "xmas", ""),
    ("BLUE-LOP-MAGSF-QI2-PWR-BNK-10000MH", "Loop Qi2-Certified MagSafe-Compatible Aluminium Power Bank 10000 mAh - Space Blue", 4449, 8499, "1809/loop-qi2-certified-magsafe-compatible-aluminium-power-bank-10000-mah-blue-images/Blue-DailyObjects-Loop-MagSafe-Qi2-Battery-Pack-10000-vw.png", "loop-qi2-certified-magsafe-compatible-aluminium-power-bank-10000-mah-blue", "xmas", "CHRISTMAS OFFER"),
    ("SURG-KVLR-CORE-TWN-TYPC-CBLE-140W", "SURGE 140W Kevlar Core Twin Port Type-C Charging Cable", 1999, 2499, "1809/surge-140w-kevlar-core-twin-port-type-c-charging-cable-images/SURGE-140W-Kevlar-Core-Twin-Port-Type-C-Charging-Cables.png", "surge-140w-kevlar-core-twin-port-type-c-charging-cable", "xmas", ""),
    ("SPCE-BLUE-STRA-SLEVE-MED", "Space Blue Stria Laptop Sleeve - Medium", 1499, 2599, "1103/space-blue-stria-laptop-sleeve-medium-images/Space-Blue-Stria-Laptop-Sleeve-Medium-vw.png", "space-blue-stria-laptop-sleeve-medium", "xmas", ""),
    ("SL-E-SLIM-BLK-BLUE-MSTRD-DOB-MC-P14", "Space Blue-Mustard SnapOn Envelope Sleeve For Macbook Pro 14 inch", 1599, 2399, "1103/dailyobjects-space-blue-mustard-snapon-envelope-sleeve-for-macbook-pro-35-56cm-14-inch-images/DailyObjects-Space-Blue-Mustard-SnapOn-Envelope-Sleeve-For-Macbook-Pro-14.png", "dailyobjects-space-blue-mustard-snapon-envelope-sleeve-for-macbook-pro-35-56cm-14-inch", "xmas", ""),
    ("BLK-WING-CROSBODY", "Black Wing Crossbody", 1599, 2799, "1203/black-wing-crossbody-images/Black-Wing-Crossbody-vw.png", "black-wing-crossbody", "xmas", "CHRISTMAS OFFER"),
    ("BSLT-PVT-ORBT-FNNY", "Basalt Pivot Orbit Fanny", 1999, 2599, "1203/basalt-pivot-orbit-fanny-images/Basalt-Pivot-Orbit-Fanny.png", "basalt-pivot-orbit-fanny", "xmas", ""),
    ("CORL-PVT-TRVL-SLNG", "Pivot Travel Sling - Coral", 1999, 2999, "1811/pivot-travel-sling-coral-images/Pivot-Travel-Sling-Coral-vw.png", "pivot-travel-sling-coral", "xmas", "CHRISTMAS OFFER"),
    ("MINT-GRN-MRCH-CROSSBODY-BAG-LARG", "Mint Green March Crossbody Bag Large", 1999, 2155, "1203/mint-green-march-crossbody-bag-large-images/Mint-Green-March-Crossbody-Bag-Larrge.png", "mint-green-march-crossbody-bag-large", "xmas", ""),
    ("SND-PVOT-TAIGA-BACKPACK", "Pivot Taiga Backpack - Sand", 4499, 5499, "1201/pivot-taiga-backpack-sand-images/Pivot-Taiga-Backpack-Sand-vw.png", "pivot-taiga-backpack-sand", "xmas", ""),
    ("ALL-BEGE-PEDAL-DAYPACK", "Beige Pedal Daypack", 1799, 2343, "1201/all-beige-pedal-daypack-images/All-Beige-Pedals-Daypacks.png", "all-beige-pedal-daypack", "xmas", ""),
    ("MNT-GRN-FELD-BACKPACK", "Mint Green Field Backpack", 3499, 3749, "1201/mint-green-field-backpack-images/Mint-Green-Field-Backpack-vw.png", "mint-green-field-backpack", "xmas", ""),
    ("CORL-PVT-AMBT-MSG-BAG", "Pivot Ambit Messenger - Coral", 4199, 5499, "1202/pivot-ambit-messenger-coral-images/Pivot-Ambit-Messenger-Coral.png", "pivot-ambit-messenger-coral", "xmas", "CHRISTMAS OFFER"),
    ("ALL-NVY-9TO9-BACKPACK", "Navy 9 to 9 Backpack", 2999, 5624, "1201/all-navy-9-to-9-backpack-images/All-Navy-9-to-9-Backpack.png", "all-navy-9-to-9-backpack", "xmas", ""),
    ("MRPH-FLDBL-DSKMT-LAPTOP-STND", "Morph Foldable Deskmat with Laptop Stand", 2299, 2999, "1702/morph-foldable-deskmat-with-laptop-stand-images/Morph-Desk-Mat.png", "morph-foldable-deskmat-with-laptop-stand", "xmas", ""),
    ("TURF-LETHER-DESK-MAT-TAN", "Turf Vegan Leather Desk Mat (Tan)", 899, 2499, "1702/turf-vegan-leather-desk-mat-tan-images/Turf-Vegan-Leather-Desk-Mat-Tan.png", "turf-vegan-leather-desk-mat-tan", "xmas", ""),
    ("TURF-2.0-DESK-MAT-MOUS-PAD-GRN", "Turf 2.0 Felt Desk Mat and Mouse Pad - Green", 1599, 2999, "1702/turf-2-0-felt-desk-mat-mouse-pad-green-images/Turf-Felt-Desk-Mat-Green.png", "turf-2-0-felt-desk-mat-mouse-pad-green", "xmas", ""),

    # ---- /lp?f=cid~7777&s=sort~newest  (NEW ARRIVALS) ----------------------
    ("NDE-2IN1-WIRLES-CRGNG-DOCK", "Node 2-in-1 Wireless Charging Ecosystem", 9497, 13997, "1809/node-2-in-1-wireless-charging-ecosystem-1-images/Node-2-in-1-Wireless-Charging-Dock-Lamp-Charging-Disk.png", "node-2-in-1-wireless-charging-ecosystem", "new", ""),
    ("ELCTRC-BLUE-PRK-TECH-KIT", "Electric Blue Park Tech Kit", 2999, 3499, "1703/electric-blue-park-tech-kit-images/Electric-Blue-park-tech-kit-vw.png", "electric-blue-park-tech-kit", "new", ""),
    ("BOQUET-CHRM", "Puft Bouquet Charm", 899, 1299, "1207/puft-bouquet-charm-images/Puft-Bouquet-Charm.png", "puft-bouquet-charm", "new", ""),
    ("HRTBEAT-CHRM", "Puft Heart-to-Heart Charm", 899, 1299, "1207/puft-heart-to-heart-charm-images/Puft-Heart-to-Heart-Charm.png", "puft-heart-to-heart-charm", "new", ""),
    ("SCRLT-WING-CITY-TOTE", "Scarlet Wing City Tote", 2499, 2999, "1204/scarlet-wing-city-tote-images/Scarlet-Wing-City-Tote.png", "scarlet-wing-city-tote", "new", ""),
    ("CNID-MAGSAF-QI2-2-WIRLES-CHRGR-ORNG", "SURGE Conoid Qi2.2-Certified Magsafe-Compatible Wireless Charger - Cosmic Orange", 4499, 6999, "1809/surge-conoid-qi2-2-certified-magsafe-compatible-wireless-charger-cosmic-orange-images/SURGE-Conoid-Qi2-2-Certified-Magsafe-Wireless-Charger-Cosmic-Orange.png", "surge-conoid-qi2-2-certified-magsafe-compatible-wireless-charger-cosmic-orange", "new", ""),
    ("SRG-FLDWY-3-1-QI2-2-WIRLES-CHRGR-ORNG", "SURGE Foldaway 3-In-1 Qi2.2-Certified Magsafe-Compatible Wireless Charger - Cosmic Orange", 7999, 10999, "1809/surge-foldaway-3-in-1-qi2-2-certified-magsafe-compatible-wireless-charger-cosmic-orange-images/SURGE-Foldaway-3-In-1-Qi2-2-Magsafe-Compatible-Wireless-Charger-Cosmic-Orange.png", "surge-foldaway-3-in-1-qi2-2-certified-magsafe-compatible-wireless-charger-cosmic-orange", "new", ""),
    ("NTURL-LINK-STEL-AP-WATCHBND-38", "Natural Link Steel Apple Watch Band (38/40/41mm)", 7999, 9999, "1801/natural-link-steel-apple-watch-band-38-40-41mm-images/Natural-Lithe-Steel-Apple-Watch-Band-2n.png", "natural-link-steel-apple-watch-band-38-40-41mm", "new", ""),
    ("NOIR-LINK-STEL-AP-WATCHBND-38", "Noir Link Steel Apple Watch Band (38/40/41mm)", 7999, 9999, "1801/noir-link-steel-apple-watch-band-38-40-41mm-images/Noir-Lithe-Steel-Apple-Watch-Band-2n.png", "noir-link-steel-apple-watch-band-38-40-41mm", "new", ""),
    ("NOIR-LINK-STEL-AP-WATCHBND-42", "Noir Link Steel Apple Watch Band (42/44/45/46/49mm)", 7999, 9999, "1801/noir-link-steel-apple-watch-band-42-44-45-46-49mm-images/Noir-Lithe-Steel-Apple-Watch-Band-2n.png", "noir-link-steel-apple-watch-band-42-44-45-46-49mm", "new", ""),
    ("NTURL-LINK-STEL-AP-WATCHBND-42", "Natural Link Steel Apple Watch Band (42/44/45/46/49mm)", 7999, 9999, "1801/natural-link-steel-apple-watch-band-42-44-45-46-49mm-images/Natural-Lithe-Steel-Apple-Watch-Band-2n.png", "natural-link-steel-apple-watch-band-42-44-45-46-49mm", "new", ""),
    ("BLUE-LOP-MAGSF-QI2-PWR-BNK-20000MH", "Loop Qi2-Certified MagSafe-Compatible Aluminium Power Bank 20000 mAh - Space Blue", 6299, 9999, "1809/loop-qi2-certified-magsafe-compatible-aluminium-power-bank-20000-mah-blue-images/Blue-DailyObjects-Loop-MagSafe-Qi2-Battery-Pack-20000-vw.png", "loop-qi2-certified-magsafe-compatible-aluminium-power-bank-20000-mah-blue", "new", ""),
    ("INDGO-ELPS-LTHR-AP-WATCHBND-42", "Indigo Ellipse Leather Apple Watch Band (42/44/45/46/49mm)", 2999, 3799, "1801/indigo-ellipse-leather-apple-watchband-42-44-45-46-49mm-images/Indigo-Ellipse-Leather-Apple-Watchband-2.png", "indigo-ellipse-leather-apple-watchband-42-44-45-46-49mm", "new", ""),
    ("NEW-CORL-TRCK-NYLN-AP-WATCHBND-38", "New Coral Track Nylon Apple Watch Band (38/40/41mm)", 2499, 3199, "1801/new-coral-track-nylon-apple-watchband-38-40-41mm-images/New-Coral-Track-Nylon-Apple-WatchBand-1.png", "new-coral-track-nylon-apple-watchband-38-40-41mm", "new", ""),
    ("CHRY-ELPS-LTHR-AP-WATCHBND-38", "Cherry Ellipse Leather Apple Watch Band (38/40/41mm)", 2999, 3799, "1801/cherry-ellipse-leather-apple-watchband-38-40-41mm-images/Cherry-Ellipse-Leather-Apple-Watchband-2.png", "cherry-ellipse-leather-apple-watchband-38-40-41mm", "new", ""),
    ("FORST-ELPS-LTHR-AP-WATCHBND-42", "Forest Ellipse Leather Apple Watch Band (42/44/45/46/49mm)", 2999, 3799, "1801/forest-ellipse-leather-apple-watchband-42-44-45-46-49mm-images/Forest-Ellipse-Leather-Apple-Watchband-2.png", "forest-ellipse-leather-apple-watchband-42-44-45-46-49mm", "new", ""),
    ("FRST-GRN-TRCK-NYLN-AP-WATCHBND-38", "Forest Green Track Nylon Apple Watch Band (38/40/41mm)", 2499, 3199, "1801/forest-green-track-nylon-apple-watchband-38-40-41mm-images/Forest-Green-Track-Nylon-Apple-WatchBand-1.png", "forest-green-track-nylon-apple-watchband-38-40-41mm", "new", ""),
    ("FORST-ELPS-LTHR-AP-WATCHBND-38", "Forest Ellipse Leather Apple Watch Band (38/40/41mm)", 2999, 3799, "1801/forest-ellipse-leather-apple-watchband-38-40-41mm-images/Forest-Ellipse-Leather-Apple-Watchband-2.png", "forest-ellipse-leather-apple-watchband-38-40-41mm", "new", ""),
    ("GRPHT-ELPS-LTHR-AP-WATCHBND-42", "Graphite Ellipse Leather Apple Watch Band (42/44/45/46/49mm)", 2999, 3799, "1801/graphite-ellipse-leather-apple-watchband-42-44-45-46-49mm-images/Graphite-Ellipse-Leather-Apple-Watchband-2.png", "graphite-ellipse-leather-apple-watchband-42-44-45-46-49mm", "new", ""),
    ("TAN-ELPS-LTHR-AP-WATCHBND-38", "Tan Ellipse Leather Apple Watch Band (38/40/41mm)", 2999, 3799, "1801/tan-ellipse-leather-apple-watchband-38-40-41mm-images/Tan-Ellipse-Leather-Apple-Watchband-2.png", "tan-ellipse-leather-apple-watchband-38-40-41mm", "new", ""),

    # ---- /campaign ---------------------------------------------------------
    ("BSLT-PVT-MRDAN-CNVRTBL-BREFCASE", "Pivot Meridian Convertible Briefpack - Basalt", 6999, 7999, "1202/pivot-meridian-convertible-briefpack-basalt-images/Pivot-Meridian-Convertible-Briefpack-Basalt.png", "pivot-meridian-convertible-briefpack-basalt", "campaign", ""),
    ("TITNM-LOP-MAGSF-QI2-PWR-BNK-10000MH", "Loop Qi2-Certified MagSafe-Compatible Aluminium Power Bank 10000 mAh - Titanium", 5999, 8499, "1809/loop-qi2-certified-magsafe-compatible-aluminium-power-bank-10000-mah-titanium-images/Titanium-DailyObjects-Loop-MagSafe-Qi2-Battery-Pack-10000.png", "loop-qi2-certified-magsafe-compatible-aluminium-power-bank-10000-mah-titanium", "campaign", ""),
    ("CORL-PVT-DUFLE", "Pivot Duffle - Coral", 5999, 6999, "1205/pivot-duffle-coral-images/Pivot-Duffle-Coral-vw.png", "pivot-duffle-coral", "campaign", ""),
    ("BSLT-PVT-AMBT-MSG-BAG", "Pivot Ambit Messenger - Basalt", 5499, 5499, "1202/pivot-ambit-messenger-basalt-images/Pivot-Ambit-Messenger-Basalt.png", "pivot-ambit-messenger-basalt", "campaign", ""),
    ("BSLT-PVT-BREFPACK", "Pivot Briefpack - Basalt", 5499, 5999, "1202/pivot-briefpack-basalt-images/Pivot-briefPack-basalt.png", "pivot-briefpack-basalt", "campaign", ""),
    ("MNDRIN-LOFT-CHRNG-STATION-65W", "Mandarin Loft Charging Station 65W", 4999, 5999, "1809/mandarin-loft-charging-station-65w-images/Mandarin-Loft-Charging-station-65w.png", "mandarin-loft-charging-station-65w", "campaign", ""),
]

# Real nav / footer structure scraped from the site header + footer.
NAV = {
    "top": [
        {"label": "TECH", "to": "/tech", "dopath": "/cp?f=cid~1000"},
        {"label": "BAGS & WALLETS", "to": "/bags-wallets", "dopath": "/bags/cp?f=cid~1200"},
        {"label": "WORK ESSENTIALS", "to": "/work-essentials", "dopath": "/home-office/cp?f=cid~1700"},
        {"label": "GIFTING", "to": "/gifting", "dopath": "/campaign"},
        {"label": "COLLECTIONS", "to": "/collections", "dopath": "/cp?f=cid~8000"},
        {"label": "SHOP BY APPLE", "to": "/shop-by-apple", "dopath": "/cp?f=cid~shop-by-apple"},
        {"label": "NEW ARRIVALS", "to": "/new-arrivals", "dopath": "/lp?f=cid~7777&s=sort~newest"},
    ],
    "gifts": {
        "By Occasions": ["Valentines Day", "Christmas", "Secret Santa", "New Year", "Propose Day", "Doctors Day"],
        "Gifts By Price": ["Gifts under 500", "Gifts under 1000", "Gifts under 1500", "Gifts under 2000", "Gifts under 3000", "Gifts under 4000", "Gifts under 5000"],
        "By Relationships": ["Men", "Her", "Boyfriend", "Girlfriend", "Sister", "Brother"],
        "By Persona": ["Anime Lover", "Coffee Lover", "Car Lover", "Cricket Lover", "iPhone Users"],
    },
    "footer": {
        "Know Us": [["About Cosmora", "/about-us"], ["Corporate Gifting", "/corporate-gifting"], ["Find a Store", "/stores"], ["Blog", "/blog"], ["News", "/news"]],
        "Help Desk": [["Contact Us", "/contact-us"], ["FAQs", "/faqs"], ["Terms Of Use", "/terms-of-use"], ["Warranty Policy", "/warranty-policy"], ["Privacy & Security Policy", "/privacy-and-security-policy"]],
    },
    "social": ["Instagram", "Facebook", "YouTube", "Twitter", "Pinterest", "LinkedIn"],
}
