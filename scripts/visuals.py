"""Builds visuals.html, one file that works offline, and copies it to dist/."""
import base64, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; V = ROOT / "visuals"
data = lambda f, kind: f"data:{kind};base64," + base64.b64encode(f.read_bytes()).decode()
fonts = "".join("@font-face{font-family:%s;src:url(%s);font-display:swap;%s}" % (n, data(ROOT / f"{f}-latin.woff2", "font/woff2"), s) for n, f, s in
    [("PT", "pt-serif-regular", ""), ("PT", "pt-serif-italic", "font-style:italic"), ("PT", "pt-serif-bold", "font-weight:700"), ("Geist", "geist", "font-weight:100 900"), ("Mono", "geist-mono", "")])
logo = (ROOT / "aomi-logo.svg").read_text()
code = "\n".join((V / f"{n}.js").read_text() for n in ("palettes", "vectors", "shaders", "catalog", "engine", "sections", "app")).replace("LOGO", re.sub(r"\s*\n\s*", " ", logo).strip().replace("`", ""))
page = (V / "page.html").read_text().replace("LOGO", logo).replace("STYLE", fonts + (V / "style.css").read_text())
licenses = "\n".join(f.read_text() for f in sorted(ROOT.glob("*LICENSE.txt")))
page = page.replace("</html>", "<!--\n" + licenses + "\n--></html>")
html = page.replace("CODE", code)
(ROOT / "dist").mkdir(exist_ok=True)
for out in (ROOT / "visuals.html", ROOT / "dist" / "visuals.html"):
    out.write_text(html)
