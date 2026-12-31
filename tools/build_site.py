"""Build docs/spec.html, docs/spec.md and docs/sitemap.xml from spec.md.

Run after editing spec.md:  uv run --with markdown tools/build_site.py
"""
import datetime
import html
import re
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
SITE = "https://jameswil.com/geon/"
COORD = re.compile(r"-?\d+(\.\d+)?, *-?\d+(\.\d+)?")


def highlight(code: str) -> str:
    out = []
    for line in html.unescape(code).splitlines():
        m = re.match(r"^(\s*)(- )?([A-Za-z_]+):(\s*)(.*)$", line)
        if m:
            pad, dash, key, gap, value = m.groups()
            cls = "key" if value else "section"
            vcls = "coord" if COORD.fullmatch(value) else "value"
            out.append(f'{pad}{dash or ""}<span class="geon-{cls}">{key}:</span>{gap}<span class="geon-{vcls}">{html.escape(value, quote=False)}</span>')
        elif line.lstrip().startswith("- "):
            out.append(f'<span class="geon-list">{html.escape(line, quote=False)}</span>')
        else:
            out.append(html.escape(line, quote=False))
    return "\n".join(out)


def slug(value: str, sep: str) -> str:
    return re.sub(r"[\s]+", sep, re.sub(r"[^\w\s-]", "", value).strip().lower())


text = (ROOT / "spec.md").read_text(encoding="utf-8")
md = markdown.Markdown(
    extensions=["tables", "fenced_code", "toc", "sane_lists"],
    extension_configs={"toc": {"slugify": slug, "toc_depth": "2-3"}},
)
body = md.convert(text)
body = re.sub(r'<pre><code class="language-geon">(.*?)</code></pre>',
              lambda m: f'<pre tabindex="0"><code>{highlight(m[1])}</code></pre>', body, flags=re.S)
body = body.replace("<table>", '<div class="scroll"><table>').replace("</table>", "</table></div>")

page = (ROOT / "tools" / "spec-template.html").read_text(encoding="utf-8")
(DOCS / "spec.html").write_text(page.replace("{{toc}}", md.toc).replace("{{body}}", body), encoding="utf-8")
(DOCS / "spec.md").write_text(text, encoding="utf-8")

today = datetime.date.today().isoformat()
urls = "".join(f"  <url><loc>{SITE}{p}</loc><lastmod>{today}</lastmod></url>\n" for p in ("", "spec.html", "explore.html", "form.html"))
(DOCS / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n', encoding="utf-8")
