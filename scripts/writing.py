"""Regenerate the Writing plates locally with python3 scripts/writing.py (markdown-it-py).
Only the committed SVG goes into the site. No article text or code is copied into it.
"""
import re
from collections import Counter
from pathlib import Path
from textwrap import wrap

from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parents[1]
MD = MarkdownIt().enable("table")


def blocks(source):
    """Read the article body, excluding the blog theme and front matter."""
    body = source.split("---", 2)[2]
    tokens = MD.parse(body)
    raw = body.splitlines()
    indent = 0
    for i, t in enumerate(tokens):
        if t.type in ("list_item_open", "blockquote_open"):
            indent += 1
        elif t.type in ("list_item_close", "blockquote_close"):
            indent -= 1
        elif t.type == "fence":
            lines = t.content.expandtabs(4).splitlines()
            yield "code", [part for line in lines for part in (wrap(line, 60) or [""])]
        elif t.type == "tr_open":
            yield "table", [raw[t.map[0]].count("|") - 1]
        elif t.type == "hr":
            yield "rule", []
        elif t.type == "inline" and tokens[i-1].type in ("paragraph_open", "heading_open"):
            text = ""
            for c in t.children:
                if c.type == "image":
                    if text.strip():
                        yield "body", wrap(text, 60)
                    yield "image", []
                    text = ""
                elif c.type in ("softbreak", "hardbreak"):
                    text += " "
                elif c.type in ("code_inline", "text"):
                    text += c.content
            if text.strip():
                if tokens[i-1].type == "heading_open":
                    yield "heading", [text]
                else:
                    yield "list" if indent else "body", wrap(text, 60)


def columns(article):
    # Each rule represents one wrapped line. Read down, then across. Fit the
    # column count and line spacing to the article, like a newspaper front page.
    heights = {"heading": 2, "image": 9, "table": 2, "rule": 1}
    rows = []
    for kind, lines in article:
        height = heights.get(kind, len(lines))
        rows.extend((kind, lines, j) for j in range(height))
        if kind != "table":
            rows.append(None)
    count = min(5, max(2, round(len(rows) / 58)))
    depth = (len(rows) + count - 1) // count
    width = 216 / count
    pitch = 213 / depth
    rules, headings, tint, images = [], [], [], []
    for n, row in enumerate(rows):
        if not row:
            continue
        kind, lines, j = row
        x = round(12 + n // depth * width)
        y = round(49 + (n % depth + .5) * pitch)
        w = round(width - 8)
        if kind == "image":
            images.append(f'M{x} {y}h{w}v{pitch:.2f}h-{w}Z')
        elif kind == "table":
            if j == 0:
                h = round(pitch * 2)
                rules.append(f'M{x} {y}h{w}v{h}h-{w}Z')
                for k in range(1, lines[0]):
                    rules.append(f'M{x+round(w*k/lines[0])} {y}v{h}')
        elif kind == "heading":
            if j == 0:
                headings.append(f'M{x} {y}h{min(w, round(w * len(lines[0]) / 38))}')
        elif kind == "rule":
            rules.append(f'M{x} {y}h{w}')
        else:
            if kind == "code":
                inset = 3
                tint.append(f'M{x} {y}h{w}')
            elif kind == "list":
                inset = 6
                if j == 0:
                    headings.append(f'M{x} {y}h3')
            else:
                inset = 0
            length = min(len(lines[j]), 60)
            if length:
                rules.append(f'M{x+inset} {y}h{max(1,round((w-inset)*length/60))}')

    def path(parts, attrs):
        return f'<path {attrs} d="{"".join(parts)}"/>' if parts else ""

    return (path(tint, f'stroke="var(--wash)" stroke-width="{pitch+1:.2f}"')
            + path(images, 'fill="url(#press-hatch)"')
            + path(rules, f'stroke="var(--ink)" stroke-width="{min(1.7, pitch*.4):.2f}"')
            + path(headings, f'stroke="var(--print)" stroke-width="{min(5, pitch):.2f}"'))


page = (ROOT / "pages/writing.html").read_text()
plates = re.findall(r'href="#press-([^"]+)" data-subject="([^"]+)"', page)
svg = ['''<svg aria-hidden="true" width="0" height="0" xmlns="http://www.w3.org/2000/svg">
<defs>
<pattern id="press-hatch" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M1 0V3" stroke="var(--print)" stroke-width="2"/></pattern>
<g id="press-paper">
  <path d="M0 298l-94 -94M232 0l-94 -94" stroke="var(--guide,none)" stroke-width="1" stroke-dasharray="4 5"/>
  <path d="M0 0H232V298H0Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/>
  <path d="M0 298H232V0L236 4V302H4Z" fill="url(#press-hatch)" stroke="var(--ink)" stroke-width="1.25"/>
  <path d="M10 10H222V41H10Z" fill="var(--mast)"/>
  <path transform="translate(14 13) scale(.38)" fill="var(--reverse)" d="M6 54L28 10H36L41 20H32L15 54Z M35 26H44L58 54H49L44 44H27L31 36H40Z"/>
  <path d="M11 269H221M11 272H221" stroke="var(--print)" stroke-width="1.15"/>
</g>''']
for i, (slug, subject) in enumerate(plates, 1):
    source = (ROOT / ".scratch/blog" / f"{slug}.md").read_text()
    date = re.search(r"^date: ['\"]?([\d-]+)", source, re.M)[1]
    article = list(blocks(source))
    totals = Counter(kind for kind, _ in article)
    headings, code, images = totals['heading'], totals['code'], totals['image']
    en, ro = f"{headings} headings", f"{headings} titluri"
    if code:
        en += f", {code} code blocks"
        ro += f", {code} blocuri de cod"
    if images:
        en += ", 1 image" if images == 1 else f", {images} images"
        ro += ", o imagine" if images == 1 else f", {images} imagini"
    svg.append(f'''<desc id="map-{slug}"><span data-i18n="en">Article layout. {en}.</span><span data-i18n="ro">Structura articolului. {ro}.</span></desc>
<g id="press-{slug}">
  <use href="#press-paper"/>
  {columns(article)}
  <text x="45" y="31" font-size="14.5" font-weight="650" fill="var(--reverse)">{subject}</text>
  <text x="32" y="291" font-size="15" font-weight="500" fill="var(--ink)">{date}</text>
  <text x="220" y="291" text-anchor="end" font-size="15" font-weight="600" fill="var(--ink)">{i:02}</text>
</g>''')
svg.append("</defs>\n</svg>\n")
(ROOT / 'partials/work-writing.svg').write_text('\n'.join(svg))
