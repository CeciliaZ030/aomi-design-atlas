"""Takes the Atlas's product pictures from the built Chat and Registry pages."""
import os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
chrome = os.environ.get("CHROME") or shutil.which("chromium") or shutil.which("google-chrome")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=chrome)
    page = browser.new_context(viewport={"width": 1240, "height": 800}, device_scale_factor=1.5, reduced_motion="reduce").new_page()
    page.goto((ROOT / "chat.html").as_uri() + "?theme=light&chat=new")
    box = page.get_by_role("textbox", name="Message input").last
    box.fill("Swap 0.5 ETH to USDC at the best rate"); box.press("Enter")
    page.get_by_text("Quoted minimum").wait_for(timeout=15000)
    page.get_by_role("button", name="Send transaction").first.wait_for(timeout=15000)
    page.wait_for_timeout(1500)
    page.screenshot(path=str(ROOT / "still-chat.jpg"), type="jpeg", quality=80, clip={"x": 0, "y": 44, "width": 1240, "height": 756})
    page.goto((ROOT / "registry.html").as_uri() + "?theme=light")
    page.locator("#review").scroll_into_view_if_needed(); page.wait_for_timeout(1200)
    page.evaluate("document.querySelector('#review').scrollIntoView(); scrollBy(0, -10)"); page.wait_for_timeout(400)
    page.screenshot(path=str(ROOT / "still-registry.jpg"), type="jpeg", quality=80, clip={"x": 0, "y": 0, "width": 1240, "height": 756})
    browser.close()
