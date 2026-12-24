#!/usr/bin/env python3
"""Merangkai gambar README dari hasil potret.py.  Pakai: susun.py <folder-potret>  (butuh npm install, Pillow, dan Playwright)"""
import io, pathlib, re, sys
from PIL import Image
from playwright.sync_api import sync_playwright
sini = pathlib.Path(__file__).resolve().parent; akar = sini.parents[1]; potret = pathlib.Path(sys.argv[1]).resolve()
huruf = akar / "node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2"
lambang = re.search(r"<svg[^>]*>(.*)</svg>", (akar / "src/components/Lambang.astro").read_text(), re.S)[1]
hal = potret / "_susun.html"; hal.write_text((sini / "susun.html").read_text().replace("IN/", potret.as_uri() + "/").replace("HURUF", huruf.as_uri()).replace("LAMBANG", lambang))
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 1700, "height": 1300}); g.goto(hal.as_uri()); g.evaluate("document.fonts.ready"); g.wait_for_timeout(800)
    for n in ("banner", "langkah-1-2", "langkah-3-4", "laptop-terang", "laptop-gelap", "tombol-buka", "tombol-kirim"):
        Image.open(io.BytesIO(g.locator(f"#{n}").screenshot(omit_background=True))).save(sini / f"{n}.webp", quality=88, method=6)
    b.close()
hal.unlink()
