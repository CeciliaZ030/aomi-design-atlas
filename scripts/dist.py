"""Writes dist/, the copy for private hosting: smaller pages, with pictures and the production build in dist/assets/.
The host sets its own content policy, so the pages' own one is removed."""
import base64, hashlib, re, shutil
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dist"; ASSETS = OUT / "assets"; shutil.rmtree(ASSETS, ignore_errors=True); ASSETS.mkdir(parents=True)
SEARCH = {
    "registry": "Aomi’s token and component registry. Live production components in production’s look or the proposed one, in light and dark, with props, tokens, states and source for each. Also a design system reference or component library.",
    "chat": "A mock Aomi Chat built from the registry’s components. Every reply, wallet and transaction is synthetic: no funds, no backend. Try supplying USDC, swapping ETH or rejecting a request.",
}
for name, text in SEARCH.items():
    page, found = re.subn(r'<meta http-equiv="Content-Security-Policy"[^>]*>', f'<meta name="claude:search" content="{text}">', (ROOT / f"{name}.html").read_text(), count=1)
    assert found == 1, name
    for kind in ("css", "js"):
        part = re.search(rf'<script type="text/plain" id="{kind}-production">(.*?)</script>\n', page, re.S)
        (ASSETS / f"{name}-production.{kind}").write_text(part[1].replace("<\\/script", "</script")); page = page.replace(part[0], "")
    (OUT / f"{name}.html").write_text(page)
def picture(match):
    data = base64.b64decode(match[1]); file = f"{hashlib.sha256(data).hexdigest()[:12]}.jpg"
    (ASSETS / file).write_bytes(data)
    return f"assets/{file}"
atlas = re.sub(r"data:image/jpeg;base64,([A-Za-z0-9+/=]+)", picture, (ROOT / "atlas.html").read_text())
for name in ("index.html", "atlas.html"):
    (OUT / name).write_text(atlas)
