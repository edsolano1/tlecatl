#!/usr/bin/env python3
"""Build grimoire/index.html from source/. Run from anywhere: python3 tools/build.py

source/page.html  markup and CSS, with a //@app line where the script goes
source/app.js     the readable script, with //@data NAME lines
source/data/*.js  one huge line each (embedded art), kept apart so app.js can be read
"""
import pathlib, re, subprocess, sys, tempfile
R = pathlib.Path(__file__).resolve().parent.parent
S = R / "source"
app = re.sub(r"^//@data (\w+)$", lambda m: (S / "data" / (m.group(1) + ".js")).read_text("utf-8"), (S / "app.js").read_text("utf-8"), flags=re.M)
with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as f:
    f.write(app)
if subprocess.run(["node", "--check", f.name]).returncode:
    sys.exit("syntax error, nothing written")
page = (S / "page.html").read_text("utf-8")
assert page.count("//@app\n") == 1
(R / "grimoire" / "index.html").write_text(page.replace("//@app\n", app), encoding="utf-8", newline="\n")
print("built grimoire/index.html,", len(app), "characters of script")
