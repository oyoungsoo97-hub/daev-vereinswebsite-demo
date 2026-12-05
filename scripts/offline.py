"""Pack the presentation together with the association's original documents."""

import argparse
import hashlib
import shutil
import ssl
import sys
import tempfile
import zipfile
from functools import lru_cache
from html import escape
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen

from build import CONTENT, ROOT, build_html, load, page_filename, script_json


@lru_cache(maxsize=1)
def download_context():
    context = ssl.create_default_context()
    system_bundle = Path("/etc/ssl/cert.pem")
    if sys.platform == "darwin" and not context.get_ca_certs() and system_bundle.is_file():
        # Standalone Python installations on macOS may not include a CA bundle.
        context.load_verify_locations(cafile=str(system_bundle))
    return context


def matches(path, doc):
    if not path.is_file() or path.stat().st_size != doc["bytes"]:
        return False
    digest = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest() == doc["sha256"]


def cached_document(cache, doc, download):
    relative = Path(doc["file"])
    if relative.is_absolute() or relative.parent != Path("docs-cache"):
        raise ValueError(f"Unexpected document path: {relative}")
    path = cache / relative
    if matches(path, doc):
        return path
    if not download:
        raise ValueError(f"{path} missing or changed. Use --download to retrieve the verified copy.")

    path.parent.mkdir(parents=True, exist_ok=True)
    # Some original filenames mix Unicode, spaces and existing percent escapes.
    address = quote(doc["url"], safe=":/?#[]@!$&'()*+,;=%")
    request = Request(address, headers={"User-Agent": "DAEV-Prototype-Offline/1"})
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as temp:
        staging = Path(temp.name)
    try:
        with urlopen(request, timeout=90, context=download_context()) as source, staging.open("wb") as target:
            shutil.copyfileobj(source, target, 1024 * 1024)
        if not matches(staging, doc):
            raise ValueError(f"Download differs from the snapshot: {doc['url']}")
        staging.replace(path)
        return path
    finally:
        staging.unlink(missing_ok=True)


def redirect_page(route, title):
    file = Path(page_filename(route))
    target = "../" * (len(file.parts) - 1) + "index.html#" + route
    return (f'<!doctype html><html lang="de"><meta charset="utf-8"><title>{escape(title)}</title>'
            f'<script>location.replace({script_json(target)}+location.search+location.hash)</script>'
            f'<a href="{escape(target, quote=True)}">{escape(title)}</a></html>')


def pack(output, cache, download):
    docs = load(CONTENT / "documents.json")
    if len({d["file"] for d in docs}) != len(docs):
        raise ValueError("Duplicate local filename in content/documents.json")
    paths = [(d["file"], cached_document(cache, d, download)) for d in docs]
    pages = load(CONTENT / "routes.json")
    site = build_html().replace('data-offline="false"', 'data-offline="true"', 1)

    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=output.parent, delete=False) as temp:
        staging = Path(temp.name)
    try:
        with zipfile.ZipFile(staging, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=2) as archive:
            archive.writestr("index.html", site)
            for name, path in paths:
                archive.write(path, name, compress_type=zipfile.ZIP_STORED)
            for route, metadata in pages.items():
                if route != "/":
                    archive.writestr(page_filename(route), redirect_page(route, metadata["title"]))
        staging.replace(output)
    finally:
        staging.unlink(missing_ok=True)
    print(f"Built {output} with {len(docs)} documents and {len(pages)} pages.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--download", action="store_true", help="retrieve missing or outdated cached documents")
    parser.add_argument("--cache", type=Path, default=ROOT / ".cache", help="directory containing docs-cache/")
    parser.add_argument("--output", type=Path, default=ROOT / "dist/DAEV-Offline.zip")
    args = parser.parse_args()
    try:
        pack(args.output, args.cache, args.download)
    except (OSError, ValueError) as error:
        sys.exit(f"Offline build stopped: {error}")


if __name__ == "__main__":
    main()
