"""Generate a working HTML game shell with MAI-Code-2, retaining Python rules."""
import asyncio
import json
import sys
from pathlib import Path

from bs4 import BeautifulSoup

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from tools.agent import client, run_json

ROOT = Path(__file__).parent
SCHEMA = {"type": "object", "additionalProperties": False,
          "properties": {"html": {"type": "string"}}, "required": ["html"]}


async def main():
    prompt = (
        "為非電腦專業背景的同事生成一個中國象棋遊戲的完整 HTML 頁面。輸出 {html:string}。"
        "必須保留現成 Python 後端與 JS 規則介面，不能重新實作走棋規則。"
        "僅寫 HTML，不要內聯 JS、不使用 CDN。"
        "在 head 中引用 style.css，在 body 最後引用 app.js。"
        "保留以下唯一元素：id=board 的 div，id=status 的 span，id=error 的 p(role=alert)，"
        "id=undo 的 button(文字悔棋)，id=reset 的 button(文字重新開局)。"
        "使用繁體中文文案、lang=zh-TW、viewport。參考以下已驗證版面的 class 和結構，可改善文案。"
        "不要聲稱自己已經執行了測試。\n" + (ROOT / "index.html").read_text(encoding="utf-8")
    )
    async with client() as copilot:
        result, trace = await run_json(copilot, "xiangqi-page-builder", prompt, SCHEMA)
    soup = BeautifulSoup(result["html"], "html.parser")
    for name in ("board", "status", "error", "undo", "reset"):
        if len(soup.select(f"#{name}")) != 1:
            raise ValueError(f"生成頁面缺少唯一 #{name}，停止交付")
    if [s.get("src") for s in soup.find_all("script")] != ["app.js"]:
        raise ValueError("只允許現成 app.js")
    if soup.select_one('link[href="style.css"]') is None:
        raise ValueError("缺少本機樣式")
    (ROOT / "generated.html").write_text(result["html"], encoding="utf-8")
    (ROOT / "generation.json").write_text(json.dumps(trace, ensure_ascii=False, indent=2), encoding="utf-8")
    print("MAI-Code-2 已生成 Code/generated.html；啟動 app.py 後造訪 /generated.html")


if __name__ == "__main__":
    asyncio.run(main())
