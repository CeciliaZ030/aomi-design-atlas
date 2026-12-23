"""Writes dist/, the copy for private hosting. The host sets its own content policy, so the pages' own one is removed."""
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dist"; OUT.mkdir(exist_ok=True)
SEARCH = {
    "registry": "Aomi’s token and component registry. Live production components in production’s look or the proposed one, in light and dark, with props, tokens, states and source for each. Also a design system reference or component library.",
    "chat": "A mock Aomi Chat built from the registry’s components. Every reply, wallet and transaction is synthetic: no funds, no backend. Try supplying USDC, swapping ETH or rejecting a request.",
}
for name, text in SEARCH.items():
    page, found = re.subn(r'<meta http-equiv="Content-Security-Policy"[^>]*>', f'<meta name="claude:search" content="{text}">', (ROOT / f"{name}.html").read_text(), count=1)
    assert found == 1, name
    (OUT / f"{name}.html").write_text(page)
for name in ("index.html", "atlas.html"):
    (OUT / name).write_text((ROOT / "atlas.html").read_text())
