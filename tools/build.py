"""Copies the files the website demo shares with the extension, and builds the zip.

Run from anywhere after changing the extension:  python tools/build.py
"""
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
FILES = ["manifest.json", "background.js", "fill.js", "i18n.js", "popup.html", "popup.js",
         "practice.html", "practice.js", "style.css", "validate.js",
         "icons/16.png", "icons/48.png", "icons/128.png"]

for name in ("fill.js", "i18n.js"):
    shutil.copyfile(ROOT / name, DOCS / name)

out = DOCS / "download" / "ttd-pilgrim-details-autofill.zip"
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for name in FILES:
        z.write(ROOT / name, name)
print(f"Built {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")
