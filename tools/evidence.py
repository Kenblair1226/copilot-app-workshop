"""Render real run records as labeled evidence pages, never as fake App UI."""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STYLE = """
body{margin:0;background:#f4f6fa;font:16px/1.8 system-ui,sans-serif;color:#243345}
main{max-width:1100px;margin:50px auto;padding:35px}
header{font-size:12px;letter-spacing:2px;color:#647a91}h1{font-size:38px;line-height:1.4}
.badge{background:#e5edf5;color:#45627f;padding:10px 18px;border-radius:8px}
section{background:white;padding:25px;border:1px solid #dde5ed;border-radius:12px;margin:24px 0}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.8 ui-monospace,monospace}
small{color:#7a8997}h2{font-size:18px}
"""


def render(lab, title, sections, filename="evidence.html"):
    body = f'<header>COPILOT HOL / {lab.upper()} / REAL EXECUTION RECORD</header><h1>{html.escape(title)}</h1>'
    body += '<div class="badge">真實執行記錄的瀏覽器檢視 · 不是 Copilot App 原生介面截圖</div>'
    for heading, content in sections:
        if not isinstance(content, str):
            content = json.dumps(content, ensure_ascii=False, indent=2)
        body += f'<section><h2>{html.escape(heading)}</h2><pre>{html.escape(content)}</pre></section>'
    body += '<small>本頁是執行記錄，不是 App 原生畫面。真實 App 設定與計畫核准另有截圖；原生自訂 Canvas 仍待驗收。私人原件不在本頁展示。</small>'
    folder = ROOT / lab / "Code/output"
    folder.mkdir(exist_ok=True)
    target = folder / filename
    target.write_text(f'<!doctype html><html lang="zh-TW"><meta charset="utf-8"><title>{html.escape(title)}</title><style>{STYLE}</style><main>{body}</main></html>', encoding="utf-8")
    return target


def trace_short(trace):
    return {key: trace[key] for key in ("role", "model", "mode", "session_id", "timestamp") if key in trace}


def build_all():
    generation = json.loads((ROOT / "Lab1/Code/generation.json").read_text(encoding="utf-8"))
    render("Lab1", "第一份作品：一次真實的 HTML 生成", [
        ("學員操作：新建會話，選擇模式與模型", "App：Sessions → + → Open local folder → 課程根目錄\n選擇 Autopilot 與 MAI-Code-2，限定只修改 Lab1/Code。\n本卡片是操作文字，不是該介面已經點擊成功的證明。"),
        ("Python SDK 實際生成記錄", trace_short(generation)),
        ("驗收路徑", "python Lab1/Code/generate.py\npython Lab1/Code/app.py\n瀏覽器：http://127.0.0.1:8011/generated.html\n32 顆棋子、90 個交點、雙人走棋、合法落點、悔棋和重新開始。"),
    ])
    analysis = json.loads((ROOT / "Lab2/Code/output/analysis.json").read_text(encoding="utf-8"))
    render("Lab2", "一個 Agent，三條財報觀察", [
        ("單 Agent 實際記錄", trace_short(analysis["trace"])),
        ("Python 核對的官方資料（百萬美元）", {
            "FY2025 Revenue": 281724, "FY2024 Revenue": 245122,
            "FY2025 Operating income": 128528, "FY2025 Net income": 101832,
            "Operating margin": "128528 / 281724 × 100 = 45.62%",
            "Fiscal year ended": "2025-06-30"}),
        ("模型實際解釋", analysis["findings"]),
        ("邊界", "Power BI 風格教學介面，不是 Power BI 產品。\n一個模型會話，沒有工具可建立子 Agent。\n沒有投資建議；所有篩選均為本機資料檢視。"),
    ])
    plan = json.loads((ROOT / "Appendix/Code/output/plan.json").read_text(encoding="utf-8"))
    canvas = json.loads((ROOT / "verification/canvas-rpc.json").read_text(encoding="utf-8"))
    extension = json.loads((ROOT / "verification/canvas-extension.json").read_text(encoding="utf-8"))
    render("Appendix", "多 Agent 工作助理：已驗證什麼，未驗證什麼", [
        ("三個獨立會話", [trace_short(t) for t in plan["traces"]]),
        ("Playwright 資料邊界", "示範：3 封虛構郵件 + 3 個虛構行事曆事件，已從頁面 DOM 讀取並核對。\n示範時鐘：2026-10-19 09:00 / Asia/Shanghai。\n真人分支：瀏覽器本人登入 → 限定範圍讀取 → 人工去識別化核對 → 明確允許模型分析。"),
        ("Python Canvas 的真實協定驗證", canvas["checks"]),
        ("真實擴充驗證", extension["checks"]),
        ("不能混淆的驗收", "獨立 SDK runtime 的真實外掛已驗證。\n真實 App 設定與計畫核准已補拍，但原生驗收會話缺少擴充管理工具，未開啟自訂 Canvas。\n本人 Outlook 已登入，選定郵件與本週行事曆經本機匿名化後另行完成三 Agent 與頁面驗證；本頁三個會話仍是虛構資料分支。"),
    ])
    render("Appendix", "真實 Canvas 外掛：註冊在執行期，業務在 Python", [
        ("驗證範圍", extension["scope"]),
        ("extensions_reload / list / inspect 實際結果", extension["runtime_status"]),
        ("執行期發現的宣告", extension["discovery"]),
        ("真實通過項", extension["checks"]),
        ("仍需現場驗收", "同一份擴充在 Copilot App 原生側欄的展示和實機截圖。\n真實 Outlook 的匿名化分支另見 outlook-live.json；私人原件不公開。"),
    ], filename="extension-evidence.html")
    live = json.loads((ROOT / "verification/outlook-live.json").read_text(encoding="utf-8"))
    render("Appendix", "已登入 Outlook：只公開檢查項，不公開原件", [
        ("範圍", live["scope"]),
        ("資料保護", {"original_content_sent_to_model": live["original_content_sent_to_model"],
                      "reviewer": live["reviewer"], "source_scope": live["source_scope"]}),
        ("實際通過項", live["checks"]),
        ("瀏覽器指令碼錯誤", live["browser_errors"]),
        ("不是 App 原生截圖", "本圖是實測記錄的瀏覽器呈現。原始郵件、行事曆和實際待辦圖片僅在 private，未嵌入公共講義。"),
    ], filename="live-evidence.html")


if __name__ == "__main__":
    build_all()
