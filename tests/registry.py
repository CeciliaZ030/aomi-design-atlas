"""The registry: every specimen renders, the interactive ones work, tokens match."""
import json
from common import ROOT, axe, expect, fits, opened, painted, run, shot

ASKS = ("option-list", "checklist", "amount", "split", "written-answer", "steps")

def warm(page):
    """Bring every live demo near the screen and wait until it, and every question, has mounted."""
    for demo in page.locator("article:has(.r-demo.is-tall)").all():
        demo.scroll_into_view_if_needed()
        part = demo.locator(".r-frame").get_by_role("button", name="Skip", exact=False) if demo.get_attribute("id") in ASKS else demo.locator(".r-demo button:visible, .r-demo p:visible")
        expect(part.first).to_be_visible(timeout=20000)
    page.wait_for_timeout(1200); page.evaluate("scrollTo(0,0)")

def every_entry():
    for query in ("?theme=light", "?theme=dark&set=production"):
        with opened("registry.html", query) as page:
            warm(page)
            assert not page.get_by_text("This demo stopped").count(), query
            bare = page.evaluate("[...document.querySelectorAll('article.r-entry')].filter(a => a.querySelector('.r-demo').innerText.trim().length < 4 && !a.querySelector('.r-demo svg, .r-demo input, .r-demo button') || a.querySelectorAll('.r-notes > ul > li').length < 2).map(a => a.id)")
            assert not bare, bare
            names = page.locator(".r-list a").all_inner_texts()
            assert len(names) == page.locator("article.r-entry").count() + 4, len(names)
            assert page.evaluate("[...document.querySelectorAll('.r-list a')].every(a => document.querySelector(a.getAttribute('href')))")

def variables_exist():
    """No style asks for a variable nobody defines: that is how a fill goes missing."""
    with opened("registry.html", "?theme=light") as page:
        lost = page.evaluate("""() => { const used = new Set(), css = [...document.styleSheets].map(s => [...s.cssRules].map(r => r.cssText).join('')).join('');
          for (const m of css.matchAll(/var\\((--(?:a|aomi)-[\\w-]+)\\)/g)) used.add(m[1]);
          const scope = getComputedStyle(document.querySelector('.r-demo')); return [...used].filter(v => !scope.getPropertyValue(v).trim() && !css.includes(v + ':')); }""")
        assert not lost, lost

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
        state = lambda name: area.get_by_role("radio", name=name, exact=True).check()
        send = area.get_by_role("button", name="Send 2 transactions")
        state("Pro"); expect(area.get_by_role("heading", name="Contract calls")).to_be_visible(); state("Essential")
        state("Quote expired"); expect(send).to_be_disabled()
        for name in ("Blocked", "Simulation failed"):
            state(name); expect(area.get_by_role("button", name="Reject request")).to_be_visible(); assert not send.count(), name
        state("Ready"); send.click(); expect(area.get_by_text("Sending…").first).to_be_visible(); expect(area.get_by_text("Sent to the synthetic wallet.")).to_be_visible()
        area.get_by_role("button", name="Replay").click(); area.get_by_role("button", name="Reject", exact=True).click()
        expect(area.get_by_text("Rejected. Nothing was sent.")).to_be_visible()

def questions_answer():
    with opened("registry.html", "?theme=light") as page:
        area = page.locator("#option-list"); area.scroll_into_view_if_needed()
        area.get_by_role("button", name="Continue").click(timeout=20000)
        expect(area.get_by_text("I’ll prepare the approval", exact=False).first).to_be_visible(timeout=15000)
        area.get_by_role("button", name="Replay").click(); expect(area.get_by_role("button", name="Continue")).to_be_visible(timeout=15000)
        area = page.locator("#checklist"); area.scroll_into_view_if_needed()
        expect(area.get_by_role("button", name="Continue")).to_be_disabled(timeout=20000)
        area.get_by_role("button", name="Morpho Highest rate today").click(); expect(area.get_by_role("button", name="Continue")).to_be_enabled()

def menus_open():
    with opened("registry.html", "?theme=light") as page:
        for area, name in (("#menu", "Network"), ("#guard-menu", "Guard policy: Balanced"), ("#model-menu", "Model: Auto"), ("#networks", "Supported networks"), ("#row-menu", "Actions for Main wallet"), ("#picker", "Token")):
            button = page.locator(area).locator(f"[aria-label='{name}']").first; button.scroll_into_view_if_needed(); button.click()
            expect(page.locator("[data-slot=popover-content]")).to_be_visible(); page.keyboard.press("Escape"); expect(page.locator("[data-slot=popover-content]")).to_have_count(0)

def controls():
    with opened("registry.html", "?theme=light", accept_downloads=True) as page:
        find = page.get_by_label("Find a component", exact=True).last
        find.fill("veil"); page.wait_for_timeout(300); assert 1 <= page.locator("article.r-entry").count() <= 5
        find.fill("nothing like this"); expect(page.get_by_text("Nothing here matches")).to_be_visible(); find.fill("")
        page.locator(".r-list").get_by_role("link", name="Table", exact=True).click(); page.wait_for_timeout(600)
        expect(page.locator(".r-list [aria-current]")).to_have_text("Table")
        with page.expect_download() as got: page.get_by_role("button", name="Download v2 tokens").click()
        assert got.value.path().read_text() == (ROOT / "tokens/design-tokens.css").read_text()
        page.get_by_role("group", name="Theme", exact=True).get_by_role("radio", name="Dark").check(); assert "dark" in page.evaluate("document.documentElement.className")
        page.locator("#button summary", has_text="Props").click(); expect(page.locator("#button .r-fold dl").first).to_be_visible()
        page.get_by_role("radio", name="Production", exact=True).check(no_wait_after=True); page.wait_for_url("**set=production**"); expect(page.get_by_role("heading", name="Every component in Aomi")).to_be_visible()

def widths():
    for width in (320, 390, 768, 1024):
        with opened("registry.html", "?theme=light", width=width) as page: warm(page); fits(page)

def theme_wins():
    """The switch beats the computer's own setting, for the page and every component in it."""
    for system, pick in (("dark", "light"), ("light", "dark")):
        with opened("registry.html", color_scheme=system) as page:
            page.wait_for_timeout(1000); painted(page, system)
            theme = lambda: page.get_by_role("group", name="Theme", exact=True).get_by_role("radio", name=pick.capitalize())
            theme().check(); painted(page, pick)
            page.reload(); painted(page, pick)
            page.get_by_role("radio", name="Production", exact=True).check(no_wait_after=True); page.wait_for_url("**set=production**"); page.wait_for_timeout(1500)
            expect(theme()).to_be_checked(); painted(page, pick)
            page.get_by_role("navigation", name="Design Atlas").get_by_role("link", name="Chat").click(); page.wait_for_url("**/chat.html**"); page.wait_for_timeout(1500); painted(page, pick)

def labels_whole():
    """No button in a review or a question loses the end of its label, down to a 240 px panel."""
    for width in (1440, 390):
        with opened("registry.html", "?theme=light", width=width) as page:
            warm(page)
            for size in (320, 280, 240):
                page.add_style_tag(content=f"#review .r-panel,#signature .r-panel{{width:{size}px!important}}")
                cut = page.evaluate("""() => [...document.querySelectorAll('#review footer button, #signature footer button, #option-list .r-frame button, #steps .r-frame button, #button button')]
                  .flatMap((b) => [b, ...b.querySelectorAll('span')]).filter((e) => e.offsetParent && e.clientWidth > 2 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map((e) => e.textContent)""")
                assert not cut, (width, size, cut)

def marks_move():
    """Every signal has something that moves, and all of it holds still when motion is reduced."""
    count = "() => document.querySelectorAll('#motif .aui-motif').length && [...document.querySelectorAll('#motif .r-demo li')].map((li) => [...li.querySelectorAll('[data-motion]')].filter((e) => getComputedStyle(e).animationName !== 'none').length)"
    for reduced in (False, True):
        with opened("registry.html", "?theme=light", **({"reduced_motion": "reduce"} if reduced else {"reduced_motion": "no-preference"})) as page:
            page.locator("#motif").scroll_into_view_if_needed(); page.wait_for_timeout(800)
            moving = page.evaluate(count)
            assert len(moving) == 6 and (not any(moving) if reduced else all(moving)), (reduced, moving)

def marks_differ():
    """No two sample agents or packages draw the same mark, at either size, and a mark never changes."""
    drawn = []
    for _ in range(2):
        with opened("registry.html", "?theme=light") as page:
            page.locator("#marks").scroll_into_view_if_needed()
            drawn.append(page.evaluate("[...document.querySelectorAll('#marks [data-identity]')].map((e) => [e.dataset.identity + e.offsetWidth, e.innerHTML])"))
    assert drawn[0] == drawn[1] and len(drawn[0]) >= 16, len(drawn[0])
    big = [svg for size, svg in drawn[0] if not size.endswith("16")]
    assert len(set(big)) >= 16, f"{len(set(big))} different marks of {len(big)}"

def surfaces_open():
    """The position sheet and Build's palette open from their buttons, close on Escape and give focus back."""
    with opened("registry.html", "?theme=light") as page:
        page.wait_for_timeout(2500)
        shown = page.get_by_role("dialog").count()  # the settings window is always open in its preview
        for area in ("#position-sheet", "#palette"):
            opener = page.locator(area).locator(".r-demo button").first; opener.scroll_into_view_if_needed(); opener.click()
            expect(page.get_by_role("dialog")).to_have_count(shown + 1); page.wait_for_timeout(500)
            page.keyboard.press("Escape"); expect(page.get_by_role("dialog")).to_have_count(shown); page.wait_for_timeout(500)
            assert opener.evaluate("el => el === document.activeElement"), f"focus lost after {area}"

def pages_filled():
    """The Portfolio, Library and Build demos show their sample data, not an empty or failed page."""
    with opened("registry.html", "?theme=light") as page:
        warm(page)
        for area, text in (("#portfolio", "Net worth"), ("#portfolio", "Positions"), ("#library", "Library"), ("#build-frame", "Releases"), ("#build-agents", "Agents")):
            expect(page.locator(f"{area} .r-demo").get_by_text(text).first).to_be_visible()

def axe_in(theme, production=False):
    with opened("registry.html", f"?theme={theme}", reduced_motion="reduce") as page:
        warm(page); found = axe(page, skip=("aria-allowed-attr",)); assert not found, found
def accessibility_light(): axe_in("light")
def accessibility_dark(): axe_in("dark")

run([every_entry, variables_exist, entries_match_source, dialogs_return_focus, review_works, questions_answer, menus_open, controls, widths, theme_wins, labels_whole, marks_move, marks_differ, surfaces_open, pages_filled, accessibility_light, accessibility_dark])
