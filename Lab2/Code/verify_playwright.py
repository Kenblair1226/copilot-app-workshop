"""Exercise the financial observatory in a real Chromium browser."""
import json
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).parent
URL = "http://127.0.0.1:8013/"


def values(page):
    return page.locator(".metric-value").all_text_contents()


def main():
    page_errors = []
    checks = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 1000})
        page.on("pageerror", lambda error: page_errors.append(str(error)))
        page.goto(URL, wait_until="networkidle")

        expect(page.locator("#loading")).to_be_hidden()
        expect(page.locator("#error")).to_be_empty()
        expect(page.locator(".metric-value")).to_have_count(4)
        assert values(page) == ["281,724", "128,528", "45.62%", "101,832"], values(page)
        checks.append("FY2025 KPI cards match the Python financial view")

        page.get_by_role("button", name="篩選分部：Intelligent Cloud").click()
        expect(page.locator("#selected-segment")).to_have_text("Intelligent Cloud")
        assert values(page) == ["106,265", "44,589", "41.96%", "未揭露"], values(page)
        checks.append("segment click synchronizes KPI cards without inventing net income")

        page.locator("#year").select_option("2024")
        assert values(page) == ["87,464", "37,813", "43.23%", "未揭露"], values(page)
        assert page.locator(".metric-card small").first.inner_text() == "FY2025 年報列示的可比口徑"
        checks.append("FY2024 switch preserves the selected recast segment")

        page.get_by_role("tab", name="業務分部").click()
        expect(page.locator("#segments")).to_be_visible()
        expect(page.locator("#segment-table tr")).to_have_count(3)
        expect(page.locator("#segment-year")).to_contain_text("FY2024")
        expect(page.locator("#segment-table tr.is-selected")).to_contain_text("Intelligent Cloud")
        checks.append("segment tab lists three segments and follows the active filters")

        page.get_by_role("tab", name="AI 洞察").click()
        expect(page.locator("#insights")).to_be_visible()
        expect(page.locator("#findings-page .finding")).to_have_count(3)
        expect(page.locator("#trace-page")).to_contain_text("真實 SDK 會話")
        checks.append("AI insight tab renders all three bounded single-agent findings")

        page.get_by_role("tab", name="資料與來源").click()
        expect(page.locator("#source")).to_be_visible()
        source_link = page.locator("#source a")
        expect(source_link).to_have_attribute(
            "href", "https://www.microsoft.com/investor/reports/ar25/index.html"
        )
        provenance = page.locator("#provenance").inner_text()
        reconciliation = page.locator("#reconciliation").inner_text()
        assert json.loads(provenance)["url"] == (
            "https://www.microsoft.com/investor/reports/ar25/index.html"
        )
        assert json.loads(reconciliation)["2024"]["segment_revenue_sum"] == 245122
        checks.append("source tab exposes the sole URL, provenance hash, and reconciliation")

        page.locator('[data-side-view="overview"]').click()
        page.locator("#year").select_option("2025")
        page.get_by_role("button", name="清除分部篩選").click()
        expect(page.locator("#overview")).to_be_visible()
        expect(page.locator("#selected-segment")).to_have_text("全部業務")
        assert values(page) == ["281,724", "128,528", "45.62%", "101,832"], values(page)
        checks.append("overview navigation and clear filter restore the FY2025 total view")

        page.screenshot(path=ROOT / "output/dashboard.png", full_page=True)
        browser.close()

    if page_errors:
        raise AssertionError(f"Browser page errors: {page_errors}")

    result = {
        "status": "passed",
        "tool": "Playwright Python",
        "url": URL,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "checks": checks,
        "page_errors": page_errors,
        "screenshot": "output/dashboard.png",
    }
    output = ROOT / "output/playwright.json"
    output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
