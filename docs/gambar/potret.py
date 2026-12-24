#!/usr/bin/env python3
"""Memotret Pustaka Guru yang sedang berjalan.  Pakai: potret.py <alamat-situs> <folder-hasil>
Contoh: npm run build && npx astro preview --port 4399, lalu potret.py http://localhost:4399/pustaka-guru/ /tmp/potret"""
import pathlib, sys
from playwright.sync_api import sync_playwright
situs, hasil = sys.argv[1], pathlib.Path(sys.argv[2]); hasil.mkdir(parents=True, exist_ok=True)
HP, LAPTOP = {"width": 390, "height": 800}, {"width": 1280, "height": 760}
with sync_playwright() as p:
    b = p.chromium.launch()
    def buka(layar, gelap, alamat):
        c = b.new_context(viewport=layar, device_scale_factor=2, color_scheme="dark" if gelap else "light", reduced_motion="reduce", locale="id-ID")
        g = c.new_page(); g.goto(situs + alamat); g.evaluate("document.fonts.ready"); g.wait_for_timeout(500)
        g.click("#lonceng") if g.locator("#lonceng").count() else None  # pengumuman dianggap sudah dibaca
        g.keyboard.press("Escape"); g.reload(); g.wait_for_timeout(500)
        return g
    def simpan(g, nama): g.wait_for_timeout(300); g.screenshot(path=hasil / f"{nama}.png"); g.context.close()
    simpan(buka(HP, False, ""), "hp-beranda")
    g = buka(HP, False, ""); g.select_option("#tingkat", "4"); g.select_option("#mapel", "matematika")
    g.evaluate("document.querySelector('#daftar').closest('section').scrollIntoView()"); simpan(g, "hp-saring")
    simpan(buka(HP, False, "bahan/pecahan-kertas-lipat/"), "hp-bahan")
    simpan(buka(HP, False, "kirim/"), "hp-kirim")
    simpan(buka(HP, True, "paket/ramadan/"), "hp-gelap")
    simpan(buka(LAPTOP, False, ""), "laptop-terang")
    simpan(buka(LAPTOP, True, "paket/ramadan/"), "laptop-gelap")
    b.close()
