"""The mock Chat, end to end on its in-page backend."""
from common import axe, expect, fits, opened, painted, run, shot

# Production's own composer is a textbox that also carries aria-expanded. It is
# reported in docs/INVENTORY.md rather than patched here.
UPSTREAM = ("aria-allowed-attr",)

def say(page, text):
    box = page.get_by_role("textbox", name="Message input").or_(page.locator(".aui-composer-input")).last
    box.fill(text); box.press("Enter")

def button(page, name, exact=True):
    return page.get_by_role("button", name=name, exact=exact)

def activity(page):
    return page.get_by_text("History", exact=True).first

def outcome(page, name):
    button(page, name).or_(page.get_by_role("radio", name=name, exact=True)).first.click()

def confirmed():
    with opened("chat.html", "?theme=light") as page:
        button(page, "Send 2 transactions").click()
        for _ in range(2):
            button(page, "Confirm").click()
            page.wait_for_timeout(500)
        expect(page.get_by_text("1,200 USDC is now supplied to Aave on Base.")).to_be_visible(timeout=15000)
        page.mouse.move(640, 5)  # off the rows, which open a detail card on hover
        rows = page.get_by_test_id("activity-history-row")
        expect(rows).to_have_count(2)
        expect(rows.filter(has_text="Confirmed")).to_have_count(2)
        shot(page, "chat-confirmed")

def rejected_in_wallet():
    with opened("chat.html", "?theme=light") as page:
        button(page, "Send 2 transactions").click()
        page.get_by_role("dialog").get_by_role("button", name="Reject").click()
        page.wait_for_timeout(2500)
        shot(page, "chat-wallet-rejected")
        expect(page.get_by_text("Confirmed", exact=True)).to_have_count(0)

def rejected_in_aomi():
    with opened("chat.html", "?theme=light") as page:
        button(page, "Reject").click()
        expect(page.get_by_text("You rejected the request, so nothing was sent.", exact=False)).to_be_visible()
        expect(page.get_by_text("Rejected", exact=True).first).to_be_visible()
        expect(page.get_by_text("Confirmed", exact=True)).to_have_count(0)
        shot(page, "chat-rejected")

def failed_on_chain():
    with opened("chat.html", "?theme=light") as page:
        outcome(page, "Fails")
        button(page, "Send 2 transactions").click()
        button(page, "Confirm").click()
        page.wait_for_timeout(4500)
        if button(page, "Confirm").count():
            button(page, "Confirm").click()
        expect(page.get_by_text("Failed", exact=True).first).to_be_visible(timeout=15000)
        page.wait_for_timeout(1500)
        shot(page, "chat-failed")

def quote_and_expiry():
    with opened("chat.html", "?theme=light&chat=new") as page:
        outcome(page, "Expires")
        say(page, "Swap 0.5 ETH to USDC at the best rate")
        expect(page.get_by_text("Quote expires in", exact=False)).to_be_visible(timeout=15000)
        expect(page.get_by_text("Quoted minimum")).to_be_visible()
        expect(page.get_by_text("Reference unavailable")).to_have_count(0)
        shot(page, "chat-quote")
        expect(page.get_by_text("That quote expired before it was signed", exact=False)).to_be_visible(timeout=20000)
        page.wait_for_timeout(600)
        shot(page, "chat-expired")

def reference_card():
    with opened("chat.html", "?theme=light") as page:
        expect(button(page, "Send 2 transactions")).to_be_visible()
        say(page, "Swap 0.5 ETH to USDC at the best rate")
        expect(page.get_by_text("Quoted minimum")).to_be_visible(timeout=15000)
        page.locator("[data-flow-node]").last.get_by_text("USDC").hover()
        expect(page.get_by_text("USD Coin").last).to_be_visible()
        page.wait_for_timeout(500)
        shot(page, "chat-reference-card")

def guard_blocks():
    with opened("chat.html", "?theme=light&chat=saved-vault") as page:
        expect(page.get_by_text("this chat’s guard policy blocks it", exact=False)).to_be_visible()
        page.wait_for_timeout(800)
        shot(page, "chat-guard")
        send = page.get_by_role("button", name="Send transaction")
        assert send.count() == 0 or send.first.is_disabled(), "a blocked request can be sent"

def message_signature():
    with opened("chat.html", "?theme=light&chat=new") as page:
        say(page, "Place a limit order: buy ETH at 3200")
        button(page, "Sign message").click(timeout=15000)
        shot(page, "chat-sign-message")
        page.get_by_role("dialog").get_by_role("button", name="Sign", exact=True).click()
        expect(page.get_by_text("Your order is signed and open.", exact=False)).to_be_visible(timeout=15000)

def settings():
    with opened("chat.html", "?theme=light") as page:
        opener = button(page, "Open settings").first
        opener.click()
        dialog = page.get_by_role("dialog").last
        inside = "document.activeElement.closest('[role=dialog]') !== null"
        assert page.evaluate(inside), "focus stays behind Settings"
        for key in ["Shift+Tab"] + ["Tab"] * 30:
            page.keyboard.press(key)
            assert page.evaluate(inside), f"{key} leaves Settings"
        for tab in ("Account", "Connections", "Policies", "Safety", "Billing", "General"):
            dialog.get_by_role("button", name=tab, exact=True).or_(dialog.get_by_role("tab", name=tab, exact=True)).first.click()
            page.wait_for_timeout(700)
            shot(page, f"settings-{tab.lower()}")
            assert not page.get_by_text("Loading…").count(), f"{tab} never loads"
        dialog.get_by_text("Pro", exact=True).last.click()
        page.keyboard.press("Escape")
        page.wait_for_timeout(500)
        expect(page.get_by_role("dialog")).to_have_count(0)
        assert opener.evaluate("el => el === document.activeElement"), "focus does not return to Settings"
        expect(page.get_by_text("Contract calls")).to_be_visible()
        shot(page, "chat-pro")

def connect_wallet():
    with opened("chat.html", "?theme=light") as page:
        expect(button(page, "Send 2 transactions")).to_be_visible()
        outcome(page, "Off")
        page.wait_for_timeout(900)
        shot(page, "chat-wallet-off")
        expect(button(page, "Send 2 transactions")).to_be_disabled()
        expect(page.get_by_text("Connect Main wallet to submit")).to_be_visible()
        outcome(page, "Wallet on")
        expect(button(page, "Send 2 transactions")).to_be_enabled()

def questions():
    with opened("chat.html", "?theme=light&chat=new") as page:
        shot(page, "chat-welcome")
        say(page, "Supply USDC to Aave on Base")
        expect(page.get_by_text("How much USDC should I supply?").first).to_be_visible(timeout=15000)
        button(page, "25%").click()
        shot(page, "chat-question")
        page.get_by_role("button", name="Next").click()
        page.get_by_text("Only this amount").first.click()
        page.wait_for_timeout(500)
        go = page.get_by_role("button", name="Continue")
        if go.count(): go.click()
        expect(page.get_by_text("Nothing moves until you sign.", exact=False)).to_be_visible(timeout=15000)

def price_keyboard():
    with opened("chat.html", "?theme=light&chat=saved-eth-price") as page:
        slider = page.get_by_role("slider").first
        slider.focus(); before = slider.get_attribute("aria-valuetext")
        page.keyboard.press("ArrowLeft"); page.keyboard.press("ArrowLeft")
        assert slider.get_attribute("aria-valuetext") != before, "arrow keys do not move the reading"
        shot(page, "chat-price")

def phone():
    for theme in ("light", "dark"):
        with opened("chat.html", f"?theme={theme}", 390, 844, has_touch=True, is_mobile=True, device_scale_factor=2) as page:
            page.wait_for_timeout(1800); fits(page); shot(page, f"chat-390-{theme}")

def widths():
    for width in (320, 768, 1024):
        with opened("chat.html", "?theme=light", width, 800) as page:
            page.wait_for_timeout(1200); fits(page); shot(page, f"chat-{width}")

def dark():
    with opened("chat.html", "?theme=dark") as page:
        expect(button(page, "Send 2 transactions")).to_be_visible(); page.wait_for_timeout(1800); shot(page, "chat-dark")

def theme_wins():
    """Aomi's own Theme setting beats the computer's, and so does the link."""
    with opened("chat.html", "?theme=light", color_scheme="dark") as page:
        expect(button(page, "Send 2 transactions")).to_be_visible(); painted(page, "light")
    with opened("chat.html", color_scheme="dark") as page:
        expect(button(page, "Send 2 transactions")).to_be_visible(); painted(page, "dark")
        button(page, "Open settings").first.click()
        page.get_by_role("dialog").last.get_by_text("Light", exact=True).click(); painted(page, "light")

def reduced_motion():
    with opened("chat.html", "?theme=light", reduced_motion="reduce") as page:
        expect(button(page, "Send 2 transactions")).to_be_visible()
        say(page, "Show my wallet balances and positions")
        page.wait_for_timeout(700)
        running = page.evaluate("document.getAnimations().filter(a => a.playState === 'running' && a.effect.getTiming().iterations === Infinity).map(a => a.animationName || a.id)")
        assert not running, f"still looping: {running}"

def accessibility():
    notes = []
    for theme in ("light", "dark"):
        with opened("chat.html", f"?theme={theme}") as page:
            page.wait_for_timeout(2500)
            notes += [(theme, v) for v in axe(page, skip=UPSTREAM)]
    assert not notes, notes

run([confirmed, rejected_in_wallet, rejected_in_aomi, failed_on_chain, quote_and_expiry, reference_card, guard_blocks, message_signature,
     settings, connect_wallet, questions, price_keyboard, phone, widths, dark, theme_wins, reduced_motion, accessibility])
