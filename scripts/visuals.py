"""Builds visuals.html (one file, works offline) and dist/visuals.html with its stills in dist/assets/."""
import base64, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; V = ROOT / "visuals"
data = lambda f, kind: f"data:{kind};base64," + base64.b64encode(f.read_bytes()).decode()
fonts = "".join("@font-face{font-family:%s;src:url(%s);font-display:swap;%s}" % (n, data(ROOT / f"{f}-latin.woff2", "font/woff2"), s) for n, f, s in
    [("PT", "pt-serif-regular", ""), ("PT", "pt-serif-italic", "font-style:italic"), ("PT", "pt-serif-bold", "font-weight:700"), ("Geist", "geist", "font-weight:100 900"), ("Mono", "geist-mono", "")])
logo = (ROOT / "aomi-logo.svg").read_text()
code = "\n".join((V / f"{n}.js").read_text() for n in ("palettes", "vectors", "shaders", "catalog", "engine", "sections", "app")).replace("LOGO", re.sub(r"\s*\n\s*", " ", logo).strip().replace("`", ""))
page = (V / "page.html").read_text().replace("LOGO", logo).replace("STYLE", fonts + (V / "style.css").read_text())
stills = sorted((V / "stills").glob("*.webp"))
def write(out, url):
    pics = "const PICS={" + ",".join(f'"{f.stem}":"{url(f)}"' for f in stills) + "}\n"
    out.write_text(page.replace("CODE", pics + code))
licenses = "\n".join(f.read_text() for f in sorted(ROOT.glob("*LICENSE.txt")))
page = page.replace("</html>", "<!--\n" + licenses + "\n--></html>")
write(ROOT / "visuals.html", lambda f: data(f, "image/webp"))
assets = ROOT / "dist" / "assets"; assets.mkdir(parents=True, exist_ok=True)
for f in stills: (assets / f"scene-{f.name}").write_bytes(f.read_bytes())
write(ROOT / "dist" / "visuals.html", lambda f: f"assets/scene-{f.name}")
