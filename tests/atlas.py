"""The Atlas: every control, download, chapter and width."""
import json
from common import PATIENCE, axe, expect, fits, opened, run, shot

def everything_works():
    with opened("atlas.html", accept_downloads=True, reduced_motion="reduce") as page:
        page.set_default_timeout(max(30000, PATIENCE))  # the canvases paint slowly without a GPU
        assert page.evaluate("paused"), "reduced motion should start paused"
        ids = page.evaluate("(() => { const seen = {}; document.querySelectorAll('[id]').forEach(e => seen[e.id] = (seen[e.id] ?? 0) + 1); return Object.keys(seen).filter(k => seen[k] > 1) })()")
        assert not ids, f"duplicate ids {ids}"
        page.click(".credit button"); assert not page.evaluate("paused"); page.click(".credit button")
        page.click("[data-open=downloads]")
        for kind, name in {"json": "Aomi-Tokens.json", "css": "Aomi-Tokens.css", "product": "Aomi-Product-Tokens.css", "svg": "Aomi-Mark.svg", "png": "Aomi-Orbit.png"}.items():
            with page.expect_download() as got: page.click(f"dialog [data-file={kind}]")
            assert got.value.suggested_filename == name and got.value.path().stat().st_size > 400, name
            if kind == "json": assert json.loads(got.value.path().read_text())["palette"]["original"]["orbital-blue"] == "#416CA3"
            if kind == "product": assert "--aomi-paper: #fdfcfa" in got.value.path().read_text()
        page.keyboard.press("Escape")
        page.click("#palette button:last-child"); assert "303f60" in page.inner_html("#swatches").lower()
        page.click("#theme button:last-child"); assert ":1" in page.inner_text("#contrast")
        for key in ("lens", "family", "matter", "forms", "moves", "tone", "direction"):
            for el in page.locator(f"#{key} button").all(): el.click()
        page.locator("#size").fill("40"); page.click("#reset")
        page.fill("form input", "250"); page.click("form button"); assert "249.00" in page.inner_text(".window")
        for el in ("#detail", "#expire", "#next", "#next", "#back", "#next", "#next", "#next", "#next", "#next"): page.click(el)
        assert page.locator("form").count()
        page.locator(".gallery button").first.click(); page.keyboard.press("Escape")
        page.evaluate("scrollTo(0,0);document.activeElement.blur()"); page.wait_for_timeout(250)
        page.keyboard.press("ArrowRight"); page.wait_for_function("location.hash === '#philosophy'")
        page.keyboard.press("ArrowRight"); page.wait_for_function("location.hash === '#color'")

def arrow_keys():
    """Three quick presses go three chapters on, even while the page still scrolls."""
    for motion in ("reduce", "no-preference"):
        with opened("atlas.html", reduced_motion=motion) as page:
            page.wait_for_timeout(400)
            for _ in range(3): page.keyboard.press("ArrowRight")
            page.wait_for_function("location.hash === '#typography'")
            page.wait_for_timeout(1500); page.keyboard.press("ArrowLeft")
            page.wait_for_function("location.hash === '#color'")

def logo_untouched():
    import hashlib, subprocess
    from common import ROOT
    mark = (ROOT / "aomi-logo.svg").read_bytes()
    assert mark == subprocess.check_output(["git", "-C", str(ROOT), "show", "1920671:aomi-logo.svg"]), "the logo changed"
    assert (ROOT / "atlas.html").read_text().count(mark.decode().strip()) >= 2

def links():
    with opened("atlas.html") as page:
        page.get_by_role("link", name="Chat", exact=True).first.click()
        expect(page.get_by_text("Synthetic data.")).to_be_visible(timeout=15000)
        page.get_by_role("link", name="Registry", exact=True).first.click()
        expect(page.get_by_role("heading", name="Every component in Aomi, and when it shows up")).to_be_visible(timeout=15000)
        page.get_by_role("link", name="Atlas", exact=True).first.click()
        expect(page.get_by_role("heading", name="Philosophy")).to_be_visible(timeout=15000)

def widths():
    for width in (320, 390, 768, 1024, 1440):
        with opened("atlas.html", width=width, reduced_motion="reduce") as page:
            page.wait_for_timeout(500); fits(page)

def accessibility():
    with opened("atlas.html", reduced_motion="reduce") as page:
        page.wait_for_timeout(600); found = axe(page); assert not found, found

run([everything_works, arrow_keys, logo_untouched, links, widths, accessibility])
