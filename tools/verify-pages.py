#!/usr/bin/env python3
"""Verify static GitHub Pages paths exactly, including Linux filename case."""
from pathlib import Path, PurePosixPath
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json
import posixpath
import re
import sys
from collections import defaultdict

ROOT = Path(__file__).resolve().parents[1]
FILES = {p.relative_to(ROOT).as_posix(): p for p in ROOT.rglob("*")
         if p.is_file() and ".git" not in p.relative_to(ROOT).parts}
folded = defaultdict(list)
for name in FILES:
    folded[name.casefold()].append(name)
errors = []
checked = set()

def check(raw, source, base=""):
    raw = str(raw).strip()
    if not raw or raw.startswith("#"):
        return
    url = urlsplit(raw)
    if url.scheme or url.netloc or raw.startswith("/"):
        errors.append(f"{source}: non-portable URL {raw}")
        return
    name = posixpath.normpath(posixpath.join(base, unquote(url.path)))
    if name in (".", ""):
        name = "index.html"
    if name.startswith("../") or name not in FILES:
        hint = folded.get(name.casefold(), [])
        errors.append(f"{source}: missing {name}" + (f" (actual: {hint})" if hint else ""))
    else:
        checked.add(name)

class SiteHTML(HTMLParser):
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script" and "src" in attrs:
            check(attrs["src"], "index.html")
        elif tag in ("link", "img", "audio", "video", "source"):
            for key in ("href", "src", "poster"):
                if key in attrs:
                    check(attrs[key], "index.html")
        elif tag == "base":
            errors.append("index.html: avoid fixed base href")

for name, equivalents in folded.items():
    if len(equivalents) > 1:
        errors.append(f"case collision: {equivalents}")

SiteHTML().feed(FILES["index.html"].read_text(encoding="utf-8-sig"))
runtime = ["asset-config.js", "progression.js", "styles.css", "index.html"] + sorted(
    name for name in FILES if re.fullmatch(r"src/boxing/[^/]+\.js", name)
)
literal = re.compile(
    r"""(?<![\w/])(?:\./)?assets/[^'\"`<>\n\r\)\}]+?\.(?:png|webp|jpg|jpeg|gif|mp3|aac|ogg|wav|mp4|json|ttf|woff2?)\b""",
    re.I,
)
for name in runtime:
    text = FILES[name].read_text(encoding="utf-8-sig")
    for match in literal.finditer(text):
        check(match.group(), name)
    for match in re.finditer(r"""['"`(](/(?:assets|src)/[^'"\s`)]+)""", text):
        errors.append(f"{name}: root-relative path {match.group(1)}")
    if name == "styles.css":
        for match in re.finditer(r"""url\(\s*['"]?([^'")]+)['"]?\s*\)""", text):
            if not match.group(1).startswith("data:"):
                check(match.group(1), name)

manifest = json.loads(FILES["manifest.webmanifest"].read_text(encoding="utf-8-sig"))
for key in ("start_url", "scope"):
    if manifest.get(key) != "./":
        errors.append(f"manifest.webmanifest: {key} must be ./")
for icon in manifest.get("icons", []):
    check(icon.get("src", ""), "manifest.webmanifest")

manifests = sorted(name for name in FILES if name.startswith("assets/") and name.endswith("/manifest.json"))
for name in manifests:
    manifest = json.loads(FILES[name].read_text(encoding="utf-8-sig"))
    base = posixpath.dirname(name)
    for category, entries in manifest.get("sprites", {}).items():
        if isinstance(entries, list):
            for item in entries:
                raw = item if isinstance(item, str) else item.get("src", item.get("path", ""))
                if not raw:
                    errors.append(f"{name}: empty entry in {category}")
                else:
                    check(raw, f"{name}:{category}", base)
        elif isinstance(entries, dict) and entries.get("discoverFrames"):
            start = int(entries.get("start", 1))
            count = int(entries["maxFrames"])
            pad = int(entries.get("pad", 2))
            ext = entries.get("extension", ".png")
            directory = entries["directory"]
            for index in range(start, start+count):
                check(f"{directory}/{index:0{pad}d}{ext}", f"{name}:{category}", base)
    for raw in manifest.get("spriteMeta", {}):
        check(raw, f"{name}:spriteMeta", base)

# The ambient opening uses a numeric filename template rather than literals.
config = FILES["asset-config.js"].read_text(encoding="utf-8-sig")
template = re.search(r"""framePathTemplate:\s*['"]([^'"]+)['"]""", config)
count = re.search(r"\bframeCount:\s*(\d+)", config)
if template and count:
    for index in range(1, int(count.group(1))+1):
        check(template.group(1).replace("{index}", str(index)), "startup.storyVideo")
else:
    errors.append("startup.storyVideo: frame template/count not found")

if ".nojekyll" not in FILES:
    errors.append("missing .nojekyll")
size = sum(f.stat().st_size for f in FILES.values())
largest = max((f.stat().st_size, n) for n,f in FILES.items())
if largest[0] >= 100 * 1024**2:
    errors.append(f"file exceeds GitHub push limit: {largest}")
if size >= 10**9:
    errors.append(f"site exceeds 1 GB: {size} bytes")
if errors:
    print("\n".join("FAIL " + item for item in errors))
    sys.exit(1)
print(f"PASS: {len(checked)} distinct referenced files, {len(manifests)} sprite manifests; exact casing.")
print(f"PASS: {len(FILES)} files, {size/1e6:.2f} MB; largest {largest[0]/1e6:.2f} MB ({largest[1]}).")
