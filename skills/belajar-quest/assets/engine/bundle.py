#!/usr/bin/env python3
"""Pack shared assets into every lesson and reference page.

The learner's browser (Zen, a Flatpak) is only handed the one file it opens,
so each page must carry its own CSS and JavaScript. Edit the files in assets/,
then run:  python3 assets/bundle.py
New pages may use a normal <link> or <script src> to ../assets/; re-running is safe.
"""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PATTERN = re.compile(
    r'<link rel="stylesheet" href="\.\./assets/(?P<css>[\w-]+\.css)">'
    r'|<script src="\.\./assets/(?P<js>[\w-]+\.js)"></script>'
    r'|<(?P<tag>style|script) data-asset="(?P<packed>[\w-]+\.\w+)">.*?</(?P=tag)>',
    re.DOTALL,
)


def font_data(match):
    data = base64.b64encode((ROOT / "assets" / match[1]).read_bytes()).decode()
    return f'url("data:font/woff2;base64,{data}")'


def pack(match):
    name = match["css"] or match["js"] or match["packed"]
    tag = "style" if name.endswith(".css") else "script"
    body = (ROOT / "assets" / name).read_text()
    body = re.sub(r'url\("(fonts/[\w-]+\.woff2)"\)', font_data, body)
    return f'<{tag} data-asset="{name}">\n{body}</{tag}>'


for page in sorted([*ROOT.glob("lessons/*.html"), *ROOT.glob("reference/*.html")]):
    page.write_text(PATTERN.sub(pack, page.read_text()))
    print("packed", page.relative_to(ROOT))
