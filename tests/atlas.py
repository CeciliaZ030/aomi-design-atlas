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

def pearl():
    """The cover's sentence flies its pearl, then opens its own conversation. Keyboard, reduced motion and theme too."""
    sentence = "Supply 1,200 USDC to Aave on Base"
    def arrived(page, theme):
        page.wait_for_url("**/chat.html*"); expect(page.get_by_text("Synthetic data.")).to_be_visible()
        expect(page.get_by_text(sentence, exact=True).first).to_be_visible()
        expect(page.get_by_role("button", name="Send 2 transactions", exact=True)).to_be_visible()
        page.wait_for_function("(t) => document.documentElement.classList.contains(t)", arg=theme)
    for width, theme in ((1440, "light"), (390, "dark")):
        with opened("atlas.html", f"?theme={theme}", width=width, height=844) as page:
            page.wait_for_function("!!flight.x"); page.focus("#ask"); page.keyboard.press("Enter")
            page.wait_for_function("flight.on && flight.u != null"); assert "atlas.html" in page.url
            box = page.locator("#pearl").bounding_box(); assert 0 <= box["x"] + box["width"] / 2 <= width, box
            arrived(page, theme)
            page.go_back(); page.wait_for_function("!!flight.x && !flight.on"); expect(page.locator(".seed")).to_be_visible()
    with opened("atlas.html", "?theme=dark", reduced_motion="reduce") as page:
        page.wait_for_timeout(400); page.focus("#ask"); page.keyboard.press("Enter")
        arrived(page, "dark")
        page.get_by_role("link", name="Atlas", exact=True).first.click(); page.wait_for_url("**/atlas.html?theme=dark")

def cover():
    """One left edge, each destination once per bar, and the Registry and the Chat within reach after scrolling."""
    for width in (390, 1440):
        with opened("atlas.html", width=width, height=844, reduced_motion="reduce") as page:
            page.wait_for_timeout(500)
            left = page.evaluate("['header .identity', '#ask', '.line', 'nav a', '#philosophy .head'].map(s => Math.round(document.querySelector(s).getBoundingClientRect().left))")
            assert max(left) - min(left) <= 1, left
            rows = page.evaluate("[...document.querySelectorAll('.go > *')].map(e => Math.round(e.getBoundingClientRect().top))"); assert len(set(rows)) == 1, rows
            assert page.locator("nav a[href$='.html']").count() == 0
            expect(page.locator("nav button")).to_be_hidden()
            page.evaluate("document.getElementById('voice').scrollIntoView()"); page.locator("nav button").click()
            expect(page.locator("#contents").get_by_role("link", name="Component registry")).to_be_visible()
            page.locator("#contents").get_by_role("link", name="Mock Chat").click(); page.wait_for_url("**/chat.html*")

def widths():
    for width in (320, 390, 768, 1024, 1440):
        with opened("atlas.html", width=width, reduced_motion="reduce") as page:
            page.wait_for_timeout(500); fits(page)

def accessibility():
    with opened("atlas.html", reduced_motion="reduce") as page:
        page.wait_for_timeout(600); found = axe(page); assert not found, found

run([everything_works, arrow_keys, logo_untouched, links, pearl, cover, widths, accessibility])
