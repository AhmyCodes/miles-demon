"""Run against the README server in a clean browser context."""
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    for width in (1320, 390):
        page = browser.new_page(viewport={"width": width, "height": 900})
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda e: errors.append(e))
        page.goto("http://127.0.0.1:8765/")
        page.click("[data-mode=timeline]")
        current = page.locator("#current")

        def send(message):
            page.fill("textarea", message)
            page.click("#send button")

        send("Two people")
        assert "$896" in current.inner_text()
        stay = page.inner_text("[data-leg=stay]")
        send("Switch to gallery")
        assert "$912" in current.inner_text()
        assert stay == page.inner_text("[data-leg=stay]")
        send("Add dinner")
        page.reload()
        assert "Total unknown" in current.inner_text()
        assert page.locator("[data-leg=dinner]").count() == 1
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.mouse.move(0, 0)
        page.screenshot(path=f"/tmp/timeline-{width}.png", full_page=True)
        send("No bag")
        assert "arrival to pickup" in current.inner_text()
        send("Pickup at 8am")
        assert "arrival to pickup" not in current.inner_text()
        send("Book dinner")
        assert "Planning only" in page.inner_text("#messages")
        assert not errors, errors
        page.close()
        print(f"Timeline passed at {width}px")
    browser.close()
