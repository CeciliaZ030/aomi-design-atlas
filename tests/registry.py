"""The registry: every specimen renders, the interactive ones work, tokens match."""
import json
from common import ROOT, axe, expect, fits, opened, run, shot

def warm(page):
    """Bring every lazy specimen near the screen and wait until it has mounted."""
    for stage in page.locator(".a-stage.is-tall").all():
        stage.scroll_into_view_if_needed(); expect(stage.locator("> div > div > *").first).to_be_attached(timeout=15000)
    expect(page.locator("#question").get_by_text("How much USDC should I supply?")).to_be_visible(timeout=20000)
    page.wait_for_timeout(1200); page.evaluate("scrollTo(0,0)")

def every_specimen():
    for query in ("?theme=light", "?theme=dark&set=production"):
        with opened("registry.html", query) as page:
            warm(page)
            assert not page.get_by_text("This demo stopped").count(), query
            blank = page.evaluate("[...document.querySelectorAll('article')].filter(a => a.querySelector('.a-stage').innerText.trim().length < 26 && !a.querySelector('.a-stage svg, .a-stage input, .a-stage button')).map(a => a.id)")
            assert not blank, blank

def entries_match_source():
    data = json.loads((ROOT / "registry/inventory.json").read_text()); manifest = json.loads((ROOT / "vendor/aomi/manifest.json").read_text())
    assert data["commit"] == manifest["commit"]
    import hashlib
    for path, digest in manifest["files"].items():
        assert hashlib.sha256((ROOT / "vendor/aomi" / path).read_bytes()).hexdigest() == digest, f"{path} was edited"
    return f"{len(manifest['files'])} vendored files match the pin"

def dialogs_return_focus():
    with opened("registry.html", "?theme=light") as page:
        for name, close in (("Open settings", "Escape"), ("Open sheet", "Escape"), ("Remove connection", "Escape")):
            opener = page.get_by_role("button", name=name, exact=True); opener.scroll_into_view_if_needed(); opener.click()
            expect(page.get_by_role("dialog").or_(page.get_by_role("alertdialog")).last).to_be_visible(); page.wait_for_timeout(500)
            if name == "Open settings": shot(page, "registry-settings")
            page.keyboard.press(close); page.wait_for_timeout(500)
            assert opener.evaluate("el => el === document.activeElement"), f"focus lost after {name}"

def review_works():
    with opened("registry.html", "?theme=light") as page:
        area = page.locator("#review"); area.scroll_into_view_if_needed()
        send = area.get_by_role("button", name="Send 2 transactions")
        assert send.nth(1).is_disabled(), "an expired quote can be sent"
        expect(area.get_by_text("Execution blocked: The vault owner can withdraw every deposit.")).to_be_visible()
        send.first.click(); expect(area.get_by_text("Sending…").first).to_be_visible(); expect(area.get_by_text("Sent to the synthetic wallet.")).to_be_visible()
        area.get_by_role("radio", name="Pro").click(); expect(area.get_by_text("Contract calls").first).to_be_visible()

def controls():
    with opened("registry.html", "?theme=light", accept_downloads=True) as page:
        page.get_by_label("Find a component", exact=True).last.fill("veil"); page.wait_for_timeout(300)
        assert 1 <= page.locator("article").count() <= 5
        page.get_by_label("Find a component", exact=True).last.fill("")
        with page.expect_download() as got: page.get_by_role("button", name="Download v2 tokens").click()
        assert got.value.path().read_text() == (ROOT / "tokens/design-tokens.css").read_text()
        page.get_by_role("radio", name="Dark", exact=True).first.click(); assert "dark" in page.evaluate("document.documentElement.className")
        page.locator("#button summary").click(); expect(page.locator("#button table").first).to_be_visible()
        page.get_by_role("radio", name="Production", exact=True).click(); page.wait_for_url("**set=production**"); expect(page.get_by_role("heading", name="Component registry")).to_be_visible()

def widths():
    for width in (320, 390, 768, 1024):
        with opened("registry.html", "?theme=light", width=width) as page: warm(page); fits(page)

def accessibility():
    notes = []
    for theme in ("light", "dark"):
        with opened("registry.html", f"?theme={theme}", reduced_motion="reduce") as page:
            warm(page); notes += [(theme, v) for v in axe(page, skip=("aria-allowed-attr",))]
    assert not notes, notes

run([every_specimen, entries_match_source, dialogs_return_focus, review_works, controls, widths, accessibility])
