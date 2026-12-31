"""Build the GEON website in docs/ from spec.md, docs/examples/*.geon and tools/pages/*.html.

    uv run --with markdown --with tiktoken tools/build_site.py

explore.html and form.html are applications and are edited by hand. docs/shared/ comes from the jameswil.com
repository (scripts/sync-geon.sh). docs/geon.js is geon-js bundled for the browser:

    npx esbuild geon-js/src/index.ts --bundle --format=iife --global-name=GEON --target=es2020 --outfile=docs/geon.js
"""
import datetime
import html
import json
import re
from pathlib import Path

import markdown
import tiktoken

ROOT = Path(__file__).resolve().parent.parent
DOCS, PAGES = ROOT / "docs", ROOT / "tools" / "pages"
SITE = "https://jameswil.com/geon/"
NAV = [("index", "About"), ("guide", "Guide"), ("examples", "Examples"), ("spec", "Spec"), ("explore", "Map"), ("form", "Build"), ("check", "Check")]
AUTHOR = {"@type": "Person", "name": "James Williams", "url": "https://jameswil.com/"}
COORD = re.compile(r"-?\d+(\.\d+)?, *-?\d+(\.\d+)?")
TODAY = datetime.date.today().isoformat()


def highlight(code: str) -> str:
    out = []
    esc = lambda s: html.escape(s, quote=False)
    for line in code.strip("\n").splitlines():
        m = re.match(r"^(\s*)(- )?([A-Z_]+|(?<=  )[a-z_]+|[a-z_]+):(\s*)(.*)$", line) if not re.match(r"^\s*- (?!PLACE:)", line) or re.match(r"^\s*- [a-z_]+: ", line) else None
        if m:
            pad, dash, key, gap, value = m.groups()
            out.append(f'{pad}{dash or ""}<span class="geon-{"key" if value else "section"}">{key}:</span>{gap}'
                       + (f'<span class="geon-{"coord" if COORD.fullmatch(value) else "value"}">{esc(value)}</span>' if value else ""))
        elif line.lstrip().startswith("- "):
            out.append(f'<span class="geon-list">{esc(line)}</span>')
        else:
            out.append(esc(line))
    return "\n".join(out)


def slug(value: str, sep: str) -> str:
    return re.sub(r"\s+", sep, re.sub(r"[^\w\s-]", "", value).strip().lower())


# The specification
text = (ROOT / "spec.md").read_text(encoding="utf-8")
md = markdown.Markdown(extensions=["tables", "fenced_code", "toc", "sane_lists"], extension_configs={"toc": {"slugify": slug, "toc_depth": "2-3"}})
spec = md.convert(text.split("\n", 2)[2])  # the page has its own h1
spec = re.sub(r'<pre><code class="language-geon">(.*?)</code></pre>', lambda m: f'<pre tabindex="0"><code>{highlight(html.unescape(m[1]))}</code></pre>', spec, flags=re.S)
spec = spec.replace("<table>", '<div class="scroll"><table>').replace("</table>", "</table></div>")
(DOCS / "spec.md").write_text(text, encoding="utf-8")

# The examples
files = {p.stem: p.read_text(encoding="utf-8") for p in sorted((DOCS / "examples").glob("*.geon"))}
name = lambda t: re.search(r"^PLACE: (.*)", t, re.M)[1]
kind = lambda t: re.search(r"^TYPE: (.*)", t, re.M)[1].replace("_", " ").capitalize()
order = sorted(files, key=lambda k: (k != "nottingham-market-square", k != "birmingham-bullring-markets", k))
examples = "\n".join(f'''      <section class="row example" id="{k}">
        <div><h2>{html.escape(name(files[k]))}</h2><p>{kind(files[k])}{", with places inside it" if "CONTAINS:" in files[k] else ""}</p>{"<p>The outline is from OpenStreetMap. The rest is made up to show the format.</p>" if "Illustrative values" in files[k] else ""}</div>
        <div>
          <pre class="block" id="x-{k}" tabindex="0">{highlight(files[k])}</pre>
          <div class="tools"><button class="btn" data-copy="x-{k}"><i class="i i-copy" aria-hidden="true"></i><span>Copy</span></button><a class="btn" href="examples/{k}.geon" download><i class="i i-download-simple" aria-hidden="true"></i>Download</a><a class="btn" href="check.html?example={k}"><i class="i i-check-circle" aria-hidden="true"></i>Open in the checker</a></div>
        </div>
      </section>''' for k in order)
options = "".join(f'<option value="{k}">{html.escape(name(files[k]))}</option>' for k in order)

# Token counts for the comparison page, from the two samples on it
src = (PAGES / "geojson.html").read_text(encoding="utf-8")
enc = tiktoken.get_encoding("cl100k_base")
sample = json.loads(html.unescape(re.search(r'<pre tabindex="0">(\{\n.*?\n\})</pre>', src, re.S)[1]))
tokens = {"geon": len(enc.encode(re.search(r"\{\{geon:(.*?)\}\}", src, re.S)[1])), "pretty": len(enc.encode(json.dumps(sample, indent=2))), "compact": len(enc.encode(json.dumps(sample, separators=(",", ":"))))}

layout = (ROOT / "tools" / "layout.html").read_text(encoding="utf-8")
pages = []
for path in sorted(PAGES.glob("*.html")):
    head, body = path.read_text(encoding="utf-8").split("-->\n", 1)
    meta = json.loads(head.removeprefix("<!--"))
    url = SITE + ("" if path.stem == "index" else path.name)
    body = body.replace("{{examples}}", examples).replace("{{options}}", options).replace("{{toc}}", md.toc).replace("{{spec}}", spec)
    body = re.sub(r"\{\{geon:(.*?)\}\}", lambda m: highlight(m[1]), body, flags=re.S)
    body = re.sub(r"\{\{tokens:(\w+)\}\}", lambda m: str(tokens[m[1]]), body)
    base = {"@context": "https://schema.org", "name": meta["title"], "description": meta["description"], "url": url, "author": AUTHOR}
    if meta["type"] == "home":
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "WebSite", "@id": SITE + "#site", "url": SITE, "name": "GEON", "alternateName": "Geospatial Experience-Oriented Notation", "author": AUTHOR},
            {"@type": "SoftwareSourceCode", "name": "GEON", "description": meta["description"], "codeRepository": "https://github.com/jwilliamsresearch/GEON", "programmingLanguage": ["Python", "Rust", "TypeScript"], "license": "https://opensource.org/license/mit", "author": AUTHOR, "url": SITE},
            {"@type": "ScholarlyArticle", "headline": "Geospatial Experience-Oriented Notation (GEON): A Semantic Format for LLM-Native Spatial Intelligence", "author": AUTHOR, "datePublished": "2026-02", "url": "https://jameswil.com/assets/papers/Williams2026GEON.pdf"}]}
    elif meta["type"] == "app":
        ld = base | {"@type": "WebApplication", "applicationCategory": "DeveloperApplication", "operatingSystem": "Any", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "GBP"}}
    else:
        ld = base | {"@type": "TechArticle", "headline": meta["title"], "dateModified": TODAY, "isPartOf": {"@id": SITE + "#site"}}
        if meta["type"] == "spec":
            ld |= {"version": "0.1.1", "datePublished": "2026-02", "license": "https://creativecommons.org/licenses/by/4.0/"}
    nav = "".join(f'      <a href="{p}.html"{" aria-current=" + chr(34) + "page" + chr(34) if n == meta["nav"] else ""}>{n}</a>\n' for p, n in NAV)
    out = layout
    for k, v in {"title": html.escape(meta["title"]), "description": html.escape(meta["description"]), "url": url, "nav": nav, "ld": json.dumps(ld, ensure_ascii=False).replace("</", "<\\/"),
                 "head": "".join(f'  <link rel="stylesheet" href="{c}">\n' for c in meta.get("css", [])), "scripts": "".join(f'  <script src="{s}"></script>\n' for s in meta.get("scripts", [])), "body": body}.items():
        out = out.replace("{{" + k + "}}", v)
    assert "{{" not in re.sub(r"<script.*?</script>", "", out, flags=re.S), path
    (DOCS / path.name).write_text(out, encoding="utf-8")
    pages.append("" if path.stem == "index" else path.name)

pages = sorted(pages + ["explore.html", "form.html"])
(DOCS / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITE}{p}</loc><lastmod>{TODAY}</lastmod></url>\n" for p in pages) + "</urlset>\n", encoding="utf-8")
print("built", len(pages), "pages; tokens", tokens)
