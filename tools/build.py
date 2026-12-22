"""Copies the files the website demo shares with the extension, and builds the zip.

Run after changing the extension:       python tools/build.py
Check that nothing is out of date:      python tools/build.py --check
"""
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
ZIP = DOCS / "download" / "ttd-pilgrim-details-autofill.zip"
SHARED = ["fill.js", "i18n.js"]
FILES = ["manifest.json", "background.js", "fill.js", "i18n.js", "popup.html", "popup.js",
         "practice.html", "practice.js", "style.css", "validate.js",
         "icons/16.png", "icons/48.png", "icons/128.png"]


def tidy(name, data):
    """Line endings differ between computers, so text is always stored with LF."""
    return data if name.endswith(".png") else data.replace(b"\r\n", b"\n")


def source(name):
    return tidy(name, (ROOT / name).read_bytes())


def check():
    stale = [f"docs/{n}" for n in SHARED if tidy(n, (DOCS / n).read_bytes()) != source(n)]
    with zipfile.ZipFile(ZIP) as z:
        if sorted(z.namelist()) != sorted(FILES) or any(tidy(n, z.read(n)) != source(n) for n in FILES):
            stale.append(ZIP.relative_to(ROOT).as_posix())
    if stale:
        sys.exit(f"Out of date: {', '.join(stale)}. Run: python tools/build.py")
    print("The website copies and the zip are up to date.")


def build():
    for name in SHARED:
        (DOCS / name).write_bytes(source(name))
    ZIP.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
        for name in FILES:
            z.writestr(name, source(name))
    print(f"Built {ZIP.relative_to(ROOT)} ({ZIP.stat().st_size // 1024} KB)")


check() if "--check" in sys.argv[1:] else build()
