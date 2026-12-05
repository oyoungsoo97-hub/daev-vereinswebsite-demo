"""Build or verify the standalone GitHub Pages site using Python's standard library."""

import argparse
import base64
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"
SRC = ROOT / "src"
FONT_DIR = ROOT / "assets/fonts"


def read(path):
    return path.read_text(encoding="utf-8")


def load(path):
    return json.loads(read(path))


def script_json(value):
    """JSON embedded in a script tag must never contain a literal closing HTML tag."""
    return (json.dumps(value, ensure_ascii=False, separators=(",", ":"))
            .replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029"))


def data_uri(path, mime):
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def page_filename(route):
    path = unquote(route.removeprefix("/")) or "index.html"
    if not route.startswith("/") or Path(path).is_absolute() or ".." in Path(path).parts:
        raise ValueError(f"Invalid route: {route}")
    return path


class PageIndex(HTMLParser):
    """Collect searchable words and references while reading the editable fragment."""

    def __init__(self):
        super().__init__()
        self.words = []
        self.ids = set()
        self.routes = set()
        self.documents = set()
        self.media = set()
        self.links_by_id = {}

    def handle_data(self, text):
        self.words.extend(text.split())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        ident = attrs.get("id")
        href = attrs.get("href", "")
        if ident:
            self.ids.add(ident)
        if tag == "a" and attrs.get("name"):
            self.ids.add(attrs["name"])
        if href.startswith("#/"):
            self.routes.add(href)
        if attrs.get("data-doc"):
            self.documents.add(attrs["data-doc"])
        if ident and href:
            self.links_by_id[ident] = (href, attrs.get("data-doc"))
        for key in ("data-image", "data-asset"):
            if attrs.get(key):
                self.media.add(attrs[key])


def ensure_known(references, known, source):
    missing = set(references) - set(known)
    if missing:
        raise ValueError(f"{source}: unknown references: {sorted(missing)}")


def nav_targets(groups):
    def visit(items):
        for item in items:
            if item["href"].startswith("#/"):
                yield item["href"]
            yield from visit(item.get("children", []))
    for group in groups:
        yield from visit(group["items"])


def read_payload():
    routes = load(CONTENT / "routes.json")
    navigation = load(CONTENT / "navigation.json")
    sidebars = navigation["sidebars"]
    media = load(ROOT / "assets/media.json")
    documents = {doc["file"] for doc in load(CONTENT / "documents.json")}
    issues = load(CONTENT / "issues.json")
    pages, indexes = {}, {}
    internal = set(nav_targets(navigation["nav"]))
    for groups in sidebars.values():
        internal.update(nav_targets(groups))
    ensure_known([navigation["logo"], navigation["favicon"]], media, "navigation.json")

    for route, metadata in routes.items():
        body = read(CONTENT / "pages" / page_filename(route)).removesuffix("\n")
        index = PageIndex()
        index.feed(body)
        index.close()
        indexes[route] = index
        internal.update(index.routes)
        ensure_known(index.documents, documents, route)
        page_media = {metadata[k] for k in ("banner", "flag") if metadata[k]}
        ensure_known(index.media | page_media, media, route)
        pages[route] = {
            "title": metadata["title"], "banner": metadata["banner"], "alt": metadata["alt"],
            "active": metadata["active"], "side": sidebars[metadata["sidebar"]], "flag": metadata["flag"],
            "body": body, "text": " ".join(index.words),
        }

    for href in internal:
        pathname, _, fragment = href[1:].partition("#")
        route = pathname.split("?")[0]
        if route not in indexes or (fragment and unquote(fragment) not in indexes[route].ids):
            raise ValueError(f"Internal link without a matching page or anchor: {href}")
    if len({item["id"] for item in issues}) != len(issues):
        raise ValueError("Duplicate issue ID in content/issues.json")
    for item in issues:
        route, fragment = item["location"][1:].split("#")
        link = indexes[route].links_by_id.get(fragment)
        if link != (item["url"], item["localFile"]):
            raise ValueError(f"Archive entry and linked PDF disagree for {item['number']}")

    encoded = {key: data_uri(ROOT / "assets/media" / item["file"], item["mime"])
               for key, item in media.items()}
    return {"issues": issues, "pages": pages, "nav": navigation["nav"], "assets": encoded,
            "logo": navigation["logo"], "favicon": navigation["favicon"]}


def stylesheet():
    fonts = [
        ("DM Sans", "dm-sans-latin-variable.woff2", "400 700"),
        ("Instrument Serif", "instrument-serif-latin-regular.woff2", "400"),
    ]
    parts = []
    for family, filename, weight in fonts:
        source = data_uri(FONT_DIR / filename, "font/woff2")
        parts.append(f'@font-face{{font-family:"{family}";font-style:normal;font-weight:{weight};'
                     f'font-display:swap;src:url({source}) format("woff2")}}\n')
    parts.extend(["/* ", read(FONT_DIR / "DM-Sans-OFL.txt"), "\n",
                  read(FONT_DIR / "Instrument-Serif-OFL.txt"), " */\n",
                  read(SRC / "styles/base.css"), read(SRC / "styles/edition.css")])
    return "".join(parts)


def build_html():
    payload = read_payload()
    scripts = (read(SRC / "js/navigation-search.js") + read(SRC / "js/composition.js")
               + "\n" + read(SRC / "js/application.js"))
    slots = {
        "<!--FAVICON-->": payload["assets"][payload["favicon"]],
        "/*CSS*/": stylesheet(), "<!--DATA-->": script_json(payload), "/*JS*/": scripts,
    }
    result = read(SRC / "shell.html")
    for slot, value in slots.items():
        if result.count(slot) != 1:
            raise ValueError(f"Expected exactly one {slot} in the HTML template")
        result = result.replace(slot, value, 1)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="compare the build with index.html without writing")
    args = parser.parse_args()
    output = ROOT / "index.html"
    compiled = build_html().encode("utf-8")
    if args.check:
        if not output.is_file() or output.read_bytes() != compiled:
            parser.exit(1, "index.html is out of date. Run: python3 scripts/build.py\n")
        print("OK: sources, links, archive destinations and committed index.html agree.")
    else:
        temp = output.with_suffix(".html.tmp")
        temp.write_bytes(compiled)
        temp.replace(output)
        print(f"Built {output.name} ({len(compiled):,} bytes).")


if __name__ == "__main__":
    main()
