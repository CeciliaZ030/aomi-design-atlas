"""Shared Playwright helpers. Every check runs the built file from disk."""
import json, os, shutil, sys
from pathlib import Path
from contextlib import contextmanager
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent.parent
SHOTS = Path(os.environ.get("ATLAS_SHOTS", ROOT / ".cache/shots"))
SHOTS.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get("CHROME") or next(filter(None, map(shutil.which, ("chromium", "google-chrome", "chrome"))), None)
AXE = (ROOT / "node_modules/axe-core/axe.min.js").read_text()
PATIENCE = int(os.environ.get("ATLAS_TIMEOUT", 9000))  # raise it when the machine is busy
expect.set_options(timeout=PATIENCE)

@contextmanager
def opened(file, query="", width=1440, height=900, **context):
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME)
        page = browser.new_context(viewport={"width": width, "height": height}, **context).new_page()
        page.set_default_timeout(PATIENCE)
        page.problems, page.remote = [], []
        page.on("pageerror", lambda e: page.problems.append(str(e)[:300]))
        page.on("console", lambda m: page.problems.append(m.text[:300]) if m.type == "error" else None)
        page.on("request", lambda r: page.remote.append(r.url[:120]) if not r.url.startswith(("file:", "data:", "blob:")) else None)
        page.goto((ROOT / file).as_uri() + query)
        yield page
        assert not page.problems, f"console: {page.problems}"
        assert not page.remote, f"left the page: {page.remote}"
        browser.close()

def shot(page, name, **kw):
    # Let every entrance finish, so a busy machine is not photographed mid-fade. Loops never finish; skip them.
    page.wait_for_timeout(300)
    page.evaluate("Promise.race([new Promise((r) => setTimeout(r, 5000)), Promise.allSettled(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished))])")
    page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / f"{name}.png"), **kw)

def fits(page):
    wide = page.evaluate("document.documentElement.scrollWidth - innerWidth")
    assert wide <= 0, f"page is {wide}px wider than the screen"

def axe(page, scope="document", skip=()):
    page.add_script_tag(content=AXE) if False else page.evaluate(AXE + ";0")
    found = page.evaluate("""([scope, skip]) => axe.run(scope === 'document' ? document : scope, {runOnly: ['wcag2a','wcag2aa','wcag21aa'], rules: Object.fromEntries(skip.map(id => [id, {enabled: false}]))})
      .then(r => r.violations.map(v => ({id: v.id, impact: v.impact, count: v.nodes.length, first: v.nodes.slice(0, 3).map(n => n.html.slice(0, 160) + ' :: ' + (n.any[0]?.message ?? '').slice(0, 140))})))""", [scope, list(skip)])
    return found

def painted(page, theme):
    """Every surface shows this theme: none is left on the other one."""
    look = lambda: page.evaluate("""(theme) => { const light = (el) => { const c = getComputedStyle(el).color.match(/[\\d.]+/g).map(Number); return (c[0] + c[1] + c[2]) / 3 < 128; };
      return [...document.querySelectorAll('h1,h2,h3,p,li,.text-aomi-fg')].filter(el => el.checkVisibility() && el.textContent.trim() && light(el) !== (theme === 'light') && !el.closest('button,[data-slot],[role=dialog] ~ *') && !/action|success|danger|warning|on-/.test(el.className)).slice(0, 5).map(el => el.tagName + ' ' + el.textContent.slice(0, 40)); }""", theme)
    for _ in range(12):  # a busy machine repaints late
        page.wait_for_timeout(700); wrong = look()
        if not wrong: break
    assert not wrong, f"not {theme}: {wrong}"
    classes = page.evaluate("[document.documentElement.classList.contains('dark'), document.querySelectorAll('.dark').length]")
    assert classes[0] == (theme == "dark") and (theme == "dark" or classes[1] == 0), classes

def run(checks):
    """`python tests/x.py [name…]`: runs the named checks, or all of them."""
    names, failed = sys.argv[1:], 0
    for check in checks:
        if names and check.__name__ not in names:
            continue
        try:
            note = check()
            print(f"pass  {check.__name__}{f'  {note}' if note else ''}", flush=True)
        except Exception as error:
            failed += 1
            print(f"FAIL  {check.__name__}  {(str(error) or repr(__import__("traceback").extract_tb(error.__traceback__)[-1].line))[:900]}", flush=True)
    sys.exit(bool(failed))
