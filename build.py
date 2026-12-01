#!/usr/bin/env python3
"""Build + validate the Nldam Stay guest guide.

This project is a static site (no bundler): index.html, assets/, i18n/, img/.
`python3 build.py` validates the four language files against each other and
copies everything into dist/ ready for Vercel, GitHub Pages or any static host.
`python3 build.py --preview` additionally writes a single self-contained HTML
file used to check rendering in a browser.
"""
import base64
import hashlib
import json
import pathlib
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent
LANGS = ["ko", "en", "zh", "ja"]
IMG = ["img/hero.webp", "img/room.webp", "img/map-route.webp", "img/video-frame.webp",
       "img/doorlock-out-closed.webp", "img/doorlock-out-open.webp", "img/doorlock-in.webp",
       "img/boiler-panel.webp", "img/washer-panel.webp", "img/dryer-panel.webp",
       "img/detergent-pod.webp", "img/laundry-basket.webp",
       "img/space-dining.webp", "img/space-bed1.webp", "img/space-bed2.webp",
       "img/space-kitchen.webp", "img/space-bath.webp", "img/space-laundry.webp"]
# nearby-place photos: every file under img/near/ is bundled and cache-stamped
IMG += sorted(str(p.relative_to(ROOT)) for p in (ROOT / "img" / "near").glob("*.webp"))
REQUIRED = {
    "door code": "0055*",
    "wifi id": "U+Net65A4",
    "wifi password": "JAEA5#87B0",
    "naver map": "https://naver.me/F0z97L6U",
    "youtube": "DlPpnHAGJdY",
}


def fail(msg: str) -> None:
    print("BUILD FAILED: " + msg, file=sys.stderr)
    sys.exit(1)


def shape(node, path=""):
    if isinstance(node, dict):
        return {k: shape(v, path + "/" + k) for k, v in node.items()}
    if isinstance(node, list):
        return [shape(v, path + "/[]") for v in node]
    return type(node).__name__


def compare(a, b, path=""):
    problems = []
    if isinstance(a, dict) and isinstance(b, dict):
        for k in a:
            if k not in b:
                problems.append("missing key " + path + "/" + k)
            else:
                problems += compare(a[k], b[k], path + "/" + k)
        for k in b:
            if k not in a:
                problems.append("extra key " + path + "/" + k)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            problems.append("list length %s: %d vs %d" % (path, len(a), len(b)))
        for i, (x, y) in enumerate(zip(a, b)):
            problems += compare(x, y, path + "[%d]" % i)
    else:
        if type(a) != type(b):
            problems.append("type %s: %s vs %s" % (path, type(a).__name__, type(b).__name__))
        elif isinstance(a, str) and not a.strip():
            problems.append("empty string " + path)
    return problems


def main() -> None:
    preview = "--preview" in sys.argv
    data = {}
    for code in LANGS:
        p = ROOT / "i18n" / (code + ".json")
        if not p.exists():
            fail("missing " + str(p))
        data[code] = json.loads(p.read_text(encoding="utf-8"))

    base = data["ko"]
    for code in LANGS[1:]:
        problems = compare(shape(base), shape(data[code]))
        if problems:
            fail("[%s] %d problem(s):\n  %s" % (code, len(problems), "\n  ".join(problems[:40])))
    print("i18n: %d languages, structure identical (%d keys in ko)" % (len(LANGS), count_keys(base)))

    # content guards
    app_js = (ROOT / "assets" / "app.js").read_text(encoding="utf-8")
    for label, needle in REQUIRED.items():
        if needle not in app_js and needle not in json.dumps(data, ensure_ascii=False):
            fail("%s (%r) missing from the app" % (label, needle))
    # every nearby place photo must be a bundled local file (no broken images for guests)
    for g in data["ko"]["near"]["groups"]:
        for it in g["items"]:
            img = it.get("img")
            if img and img not in IMG:
                fail("near photo not bundled: %s (%s)" % (img, it["name"]))
            if not it.get("gmaps"):
                fail("near item without a Google Maps link: %s" % it["name"])
    print("near: %d places, %d with a local photo" % (
        sum(len(g["items"]) for g in data["ko"]["near"]["groups"]),
        sum(1 for g in data["ko"]["near"]["groups"] for it in g["items"] if it.get("img"))))
    for lang in LANGS:
        if "전화" in json.dumps(data[lang], ensure_ascii=False) and lang == "ko":
            # a phone-number call to the host must never be suggested
            if "호스트에게 전화" in json.dumps(data[lang], ensure_ascii=False):
                fail("ko.json tells guests to phone the host")
    print("content: door code, Wi-Fi, Naver link and video id present")

    # dist
    dist = ROOT / "dist"
    if dist.exists():
        shutil.rmtree(dist)
    dist.mkdir()
    shutil.copy2(ROOT / "index.html", dist / "index.html")
    for folder in ["assets", "i18n", "img"]:
        shutil.copytree(ROOT / folder, dist / folder)
    (dist / "robots.txt").write_text("User-agent: *\nDisallow:\n", encoding="utf-8")

    # cache-busting: stamp css/js URLs in dist/index.html with their content hash
    idx = dist / "index.html"
    html = idx.read_text(encoding="utf-8")
    # every image gets its own content hash, exposed to asset() in app.js
    imgver = {}
    for f in IMG:
        if not (dist / f).exists():
            fail("missing asset " + f)
        imgver[f] = hashlib.sha1((dist / f).read_bytes()).hexdigest()[:8]
    html = html.replace('<script src="assets/app.js">',
                        '<script>window.__IMGVER__=' + json.dumps(imgver, sort_keys=True) + ';</script>\n<script src="assets/app.js">')
    for name in ["style.css", "app.js"]:
        digest = hashlib.sha1((dist / "assets" / name).read_bytes()).hexdigest()[:8]
        html = html.replace("assets/" + name + '"', "assets/" + name + "?v=" + digest + '"')
    iver = hashlib.sha1(b"".join((dist / "i18n" / (c + ".json")).read_bytes() for c in LANGS)).hexdigest()[:8]
    html = html.replace('<meta name="nd-ver" content="">', '<meta name="nd-ver" content="' + iver + '">')
    idx.write_text(html, encoding="utf-8")
    (dist / ".nojekyll").write_text("", encoding="utf-8")

    total = sum(p.stat().st_size for p in dist.rglob("*") if p.is_file())
    print("dist: %d files, %.1f KB" % (sum(1 for p in dist.rglob('*') if p.is_file()), total / 1024))

    if preview:
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        html = html.replace('<link rel="stylesheet" href="assets/style.css">',
                            "<style>\n" + (ROOT / "assets" / "style.css").read_text(encoding="utf-8") + "\n</style>")
        assets = {}
        for f in IMG:
            raw = (ROOT / f).read_bytes()
            mime = "image/webp" if f.endswith(".webp") else "image/jpeg"
            assets[f] = "data:%s;base64,%s" % (mime, base64.b64encode(raw).decode("ascii"))
        boot = "<script>window.__INLINE_PREVIEW__=true;window.__ASSETS__=%s;window.__I18N_DATA__=%s;</script>\n" % (
            json.dumps(assets), json.dumps(data, ensure_ascii=False))
        boot += "<script>\n" + app_js + "\n</script>"
        html = html.replace('<script src="assets/app.js"></script>', boot)
        out = ROOT / ".preview" / "neuldam-guide-preview.html"
        out.parent.mkdir(exist_ok=True)
        out.write_text(html, encoding="utf-8")
        print("preview: %s (%.1f KB)" % (out, out.stat().st_size / 1024))

    print("build ok")


def count_keys(node) -> int:
    if isinstance(node, dict):
        return sum(count_keys(v) for v in node.values())
    if isinstance(node, list):
        return sum(count_keys(v) for v in node)
    return 1


if __name__ == "__main__":
    main()
