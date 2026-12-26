"""Shared by the tests: makes .test/grimoire.html, the built page with local fonts and three.js."""
import pathlib
R = pathlib.Path(__file__).resolve().parent.parent
OUT = R / ".test"
OUT.mkdir(exist_ok=True)
N = R / "node_modules"
FONTS = [("Cinzel", "cinzel", [600, 700, 800], 0), ("Cinzel Decorative", "cinzel-decorative", [700, 900], 0),
         ("Alegreya Sans", "alegreya-sans", [400, 500, 700, 800], 1), ("Spectral", "spectral", [400, 500, 600, 700], 1),
         ("Alegreya Sans SC", "alegreya-sans-sc", [500, 700, 800], 0)]
def make():
    if not N.exists():
        raise SystemExit("run npm install first")
    h = (R / "grimoire" / "index.html").read_text("utf-8")
    h = h.replace("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", (N / "three/build/three.min.js").as_uri())
    css = ""
    for fam, d, ws, it in FONTS:
        for w in ws:
            for st in ["normal", "italic"] if it else ["normal"]:
                f = N / "@fontsource" / d / "files" / f"{d}-latin-{w}-{st}.woff2"
                if f.exists():
                    css += f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{st};src:url({f.as_uri()})}}"
    p = OUT / "grimoire.html"
    p.write_text(h.replace("<head>", "<head><style>" + css + "</style>", 1), encoding="utf-8")
    return p.as_uri()
URL = make()
