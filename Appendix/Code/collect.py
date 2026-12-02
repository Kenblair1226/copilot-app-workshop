"""Read selected Outlook pages only after a human signs in and confirms scope."""
import argparse
import json
from datetime import datetime
from pathlib import Path
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent


def read_outlook_main(page, label, minimum_length):
    url = urlsplit(page.url)
    if url.scheme != "https" or url.hostname not in (
        "outlook.office.com", "outlook.live.com", "outlook.cloud.microsoft"
    ):
        raise ValueError(f"目前頁面不是 Outlook {label}；可能尚未登入或登入已過期，停止擷取。")
    main = page.get_by_role("main")
    if main.count() != 1:
        raise ValueError(f"無法唯一確認{label}正文區域；停止擷取，不猜測選擇器。")
    text = main.inner_text().strip()
    if len(text) < minimum_length:
        raise ValueError(f"{label}正文為空或未載入；停止擷取。")
    return text


def live():
    private = ROOT / "private"
    private.mkdir(exist_ok=True, mode=0o700)
    print("僅在新開的隔離瀏覽器中登入本人 Outlook。不要在終端機輸入密碼或 MFA。")
    print("本工具不寄送、不刪除、不建立會議；開啟郵件可能被 Outlook 標記為已讀。")
    print("擷取結果僅儲存在 private；尚未去識別化，不會自動傳送給模型。")
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        context = browser.new_context()
        page = context.new_page()
        page.goto("https://outlook.office.com/mail/", wait_until="domcontentloaded")
        input("請完成登入，並開啟本週你允許分析的第一封郵件。準備好後在此按 Enter：")
        messages = []
        while True:
            text = read_outlook_main(page, "郵件", 30)
            subject = input("請填寫目前郵件主旨（隨後可去識別化）：").strip()
            received = input("請核對收件時間，輸入 ISO8601（例如 2026-10-19T08:10:00+08:00）：").strip()
            date = datetime.fromisoformat(received)
            if date.tzinfo is None:
                raise ValueError("收件時間必須包含時區")
            messages.append({"id": f"mail-{len(messages)+1:03}", "subject": subject,
                             "received": received, "body": text})
            if len(messages) >= 10 or input("繼續擷取下一封已開啟郵件？輸入 y，其他輸入結束：").strip().lower() != "y":
                break
            input("請在同一瀏覽器分頁開啟下一封本週郵件，再按 Enter：")
        page.goto("https://outlook.office.com/calendar/view/week", wait_until="domcontentloaded")
        input("請確認行事曆顯示本週，所有待分析事件已可見，再按 Enter：")
        calendar_text = read_outlook_main(page, "行事曆", 20)
        result = {
            "data_mode": "live", "needs_review": True, "timezone": "Asia/Shanghai",
            "reference_now": datetime.now(ZoneInfo("Asia/Shanghai")).isoformat(),
            "emails": messages, "events": [],
            "calendar_capture": calendar_text,
            "safety_contract": {
                "outlook_writes": False,
                "mail_operations": ["read"],
                "calendar_operations": ["read"],
                "cloud_approved": False,
            },
            "review_instructions": "去識別化郵件；只保留本人選中的正文；核對收件日期；將可見行事曆事件核對為 id/title/start/end，包含時區；完成後設 needs_review=false。",
        }
        output = private / "live-input.json"
        output.write_text(json.dumps(result, ensure_ascii=False, indent=2))
        output.chmod(0o600)
        context.close()
        browser.close()
        print("擷取結束。請人工核對 private/live-input.json；沒有自動呼叫模型。")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--live", action="store_true", required=True)
    parser.parse_args()
    live()
