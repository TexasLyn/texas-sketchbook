#!/usr/bin/env python3
"""
Generate CJK font subsets for Texas's Sketchbook.

The subsets only contain characters that actually appear in the repository
(src/**, plus a small set of CJK punctuation), so the payload stays small.
Re-run after adding content with new characters:

    npm run fonts

Requirements: python3 with fonttools + brotli.
"""

from __future__ import annotations

import os
import sys
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / ".font-sources"
OUT_DIR = ROOT / "public" / "fonts"

SOURCES = {
    "LXGWWenKai-Regular.ttf": (
        "https://github.com/lxgw/LxgwWenKai/releases/download/v1.530/LXGWWenKai-Regular.ttf"
    ),
    "LXGWWenKai-Medium.ttf": (
        "https://github.com/lxgw/LxgwWenKai/releases/download/v1.530/LXGWWenKai-Medium.ttf"
    ),
    "NotoSansSC-VF.ttf": (
        "https://github.com/google/fonts/raw/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf"
    ),
}

TARGETS = [
    ("LXGWWenKai-Regular.ttf", "lxgw-wenkai-regular.subset.woff2"),
    ("LXGWWenKai-Medium.ttf", "lxgw-wenkai-medium.subset.woff2"),
    ("NotoSansSC-VF.ttf", "noto-sans-sc-var.subset.woff2"),
]

TEXT_EXTENSIONS = {".astro", ".md", ".mdx", ".ts", ".tsx", ".css", ".json"}
EXTRA_CHARS = (
    "，。、；：？！“”‘’（）《》【】—…·「」『』～％＋－×÷＝→←↑↓✓★○●◇◆■□▲△"
    "０１２３４５６７８９"
)


def collect_text() -> str:
    chars: set[str] = set(EXTRA_CHARS)
    for path in ROOT.joinpath("src").rglob("*"):
        if path.suffix not in TEXT_EXTENSIONS or not path.is_file():
            continue
        try:
            chars.update(path.read_text(encoding="utf-8"))
        except UnicodeDecodeError:
            continue
    return "".join(sorted(chars))


def ensure_sources() -> None:
    SRC_DIR.mkdir(parents=True, exist_ok=True)
    for name, url in SOURCES.items():
        dest = SRC_DIR / name
        if dest.exists():
            continue
        print(f"downloading {name} …")
        request = urllib.request.Request(url, headers={"User-Agent": "curl/8"})
        with urllib.request.urlopen(request, timeout=180) as response, open(dest, "wb") as handle:
            handle.write(response.read())


def build(text: str) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for source_name, output_name in TARGETS:
        source = SRC_DIR / source_name
        if not source.exists():
            print(f"skip {source_name} (missing)")
            continue

        font = TTFont(str(source))
        cmap = font.getBestCmap()
        # ASCII 由 Shantell / Inter / JetBrains Mono 负责，中文子集里不重复携带
        usable = "".join(ch for ch in text if ord(ch) in cmap and ord(ch) > 0x7F)

        options = subset.Options()
        options.flavor = "woff2"
        options.layout_features = ["*"]
        options.notdef_outline = True
        options.name_IDs = ["*"]

        subsetter = subset.Subsetter(options=options)
        subsetter.populate(text=usable)
        subsetter.subset(font)
        font.flavor = "woff2"

        output = OUT_DIR / output_name
        font.save(str(output))
        print(f"{output_name}: {len(usable)} chars -> {output.stat().st_size / 1024:.1f} KB")


def main() -> int:
    text = collect_text()
    print(f"collected {len(text)} unique characters from src/")
    ensure_sources()
    build(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
