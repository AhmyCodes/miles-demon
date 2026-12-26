from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width":1250,"height":960})
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.goto("http://127.0.0.1:8765/#calculator")
    title = page.locator("#calculator h1")
    assert title.inner_text() == "Use 10,000 points"
    page.locator("#calculator .winner summary").click()
    assert "12,500 miles" in page.locator("#calculator .winner article").inner_text()
    page.mouse.move(0,0)
    page.fill('[name=kg]',"0")
    assert title.inner_text() == "Use 5,000 points"
    page.uncheck('[name=split]')
    assert title.inner_text() == "Use 10,000 points"
    page.fill('[name=balance]',"0")
    page.click("#save")
    page.reload()
    assert title.inner_text() == "Pay cash"
    page.fill('[name=budget]',"10")
    assert title.inner_text() == "No eligible option"
    page.click("[type=reset]")
    page.reload()
    assert title.inner_text() == "Use 10,000 points"
    page.fill('[name=end]',"2032-10-12")
    assert title.inner_text() == "Pay cash"
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    browser.close()
    print("UI checks passed")
