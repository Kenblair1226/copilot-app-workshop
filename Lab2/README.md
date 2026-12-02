# Lab 2 · 經營觀察室：讓一個 Agent 講清一份財報

[繁體中文](README.md) | [English](README.en.md) · [線上互動學員手冊](https://kenblair1226.github.io/copilot-app-workshop/#tw-lab2)

**情境故事：** 非財務背景的同事問你：「微軟今年的財報到底表現如何？」你不想把整份年報直接丟進聊天室，也不想讓 AI 憑記憶猜數字。你的目標是打造一個 Power BI 風格的**財報經營觀察室**：所有加總、比率與年增率都由 Python 精確對帳，單一受限 Agent 只負責用白話解釋已核對的數字。

預計 **45 分鐘**。開始前請先完成 [第 0 章 · 課前準備](../README.md#第-0-章--課前準備與認識-copilot-app)。**以下所有終端機指令皆在課程根目錄執行。**

> 本頁面為教學用互動作品，不是官方 Power BI 服務，也不構成投資建議。所有數據取自 [Microsoft Annual Report 2025](https://www.microsoft.com/investor/reports/ar25/index.html)（FY2025 為截至 2025 年 6 月 30 日的會計年度，金額單位為百萬美元；FY2024 分部數字採用 2025 年報中的重述數）。

---

## 步驟 1 · 開啟新會話、確認 Autopilot 並送出規格提示詞

在 Copilot App 左側 **Sessions** 下點選課程資料夾旁的 **+** 開啟新會話。確認邊框為綠色 **Autopilot**（若前一會話切換過 Plan，新會話會沿用它，請先切回 Autopilot）與 `Current checkout`。

![確認為 Autopilot 並貼上 Lab 2 規格](../site/img/lab-manual/2.1b-autopilot-prompt-focus.webp)

貼上並送出：

```text
只修改 Lab2/Code。為非財務背景的同事製作一個 Power BI 風格的微軟 FY2025 財報經營觀察室。
業務邏輯統一使用 Python，並採用 Python GitHub Copilot SDK。
只允許一個分析 Agent；不要建立子 Agent，不要使用 fleet。
資料來源嚴格限定為 https://www.microsoft.com/investor/reports/ar25/index.html。
使用 Python 核對營收、營業利益、淨利、營業利益率，以及三個業務分部之和。
模型僅負責解釋已提供的核對數據，不得自行上網補數字，也不得提供投資建議。
頁面須具備經營概覽、業務分部、財年切換、點選分部連動篩選與資料來源頁籤。
請實際執行並使用 Playwright 完成核對，而非僅提供靜態設計圖。
```

## 步驟 2 · 檢視完成報告與 Changes Diff

閱讀 Agent 完成報告，確認 Python 對帳、單一 SDK 會話（`available_tools=["task_complete"]`、`custom_agents=[]`）與 Playwright 驗收皆已通過，並檢視 `Lab2/Code/` 的變更內容。

| 完成報告 | Changes Diff |
|---|---|
| ![Lab 2 最終交付報告](../site/img/lab-manual/2.2a-final-report-focus.webp) | ![Changes 面板](../site/img/lab-manual/2.2b-changes-all-36-focus.webp) |

<details>
<summary>若想在終端機手動執行擷取、對帳、單 Agent 分析與伺服器啟動（macOS / Linux / Windows）</summary>

**macOS / Linux：**

```bash
.venv/bin/python tools/fetch_sources.py
.venv/bin/python Lab2/Code/finance.py
.venv/bin/python Lab2/Code/analyze.py
.venv/bin/python Lab2/Code/app.py
```

**Windows（PowerShell）：**

```powershell
.\.venv\Scripts\python.exe tools\fetch_sources.py
.\.venv\Scripts\python.exe Lab2\Code\finance.py
.\.venv\Scripts\python.exe Lab2\Code\analyze.py
.\.venv\Scripts\python.exe Lab2\Code\app.py
```

</details>

## 步驟 3 · 在 App 內建瀏覽器開啟經營觀察室

在同一個會話送出以下指令，確認 8013 服務執行並在右側內建瀏覽器開啟頁面：

```text
請確認 Lab2/Code/app.py 正在 8013 埠號執行（若未啟動請在背景啟動），再用內建瀏覽器開啟 http://127.0.0.1:8013/。
```

![經營觀察室於 App 內建瀏覽器開啟](../site/img/lab-manual/2.3b-dashboard-focus.webp)

## 步驟 4 · 核對四張核心 KPI、分部篩選與 FY2024 切換

1. **全部業務 · FY2025**：營收 **$281,724M**（年增 **+14.93%**）· 營業利益 **$128,528M** · 營業利益率 **45.62%** · 淨利 **$101,832M**。
2. 點選 **Intelligent Cloud**：營收 **$106,265M**（年增 **+21.50%**）· 營業利益 **$44,589M** · 營業利益率 **41.96%**；淨利誠實顯示「未揭露」。右側 Agent 的 3 條觀察屬於全年度固定分析，篩選資料視圖時不會重新呼叫模型。
3. 維持 Intelligent Cloud 並切至 **FY2024**：營收 **$87,464M** · 營業利益 **$37,813M** · 營業利益率 **43.23%**，不偽造年增率。

| 四張核心 KPI（全部業務 · FY2025） | Intelligent Cloud 分部連動篩選 |
|---|---|
| ![四張核心 KPI 卡片](../site/img/lab-manual/2.4-four-cards-focus.webp) | ![Intelligent Cloud 篩選](../site/img/lab-manual/2.5-intelligent-cloud-focus.webp) |

| FY2024 財年切換 | 業務分部與資料來源頁籤 |
|---|---|
| ![FY2024 數值](../site/img/lab-manual/2.6-fy2024-focus.webp) | ![資料與來源頁籤](../site/img/lab-manual/2.7b-sources-tab-focus.webp) |

## 步驟 5 · 檢查「業務分部」與「資料與來源」分頁，並執行對帳測試

確認 **業務分部** 頁籤列出三大業務分部與重述數據，**資料與來源** 頁籤列出官方 AR25 連結、分部加總核對 JSON 與 SHA-256 雜湊值。接著在終端機執行對帳與單 Agent 軌跡測試：

#### macOS / Linux

```bash
.venv/bin/python -m pytest -q tests/test_labs.py -k "financial or single_agent"
```

#### Windows（PowerShell）

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_labs.py -k "financial or single_agent"
```

**檢查：** 終端機輸出 **2 passed**（驗證對帳數值完全吻合，且 `Lab2/Code/output/analysis.json` 的 `trace` 為單一 `mai-code-2` 會話、無任何子 Agent）。

**交付檔案：** `Lab2/Code/finance.py`、`Lab2/Code/analyze.py`、`Lab2/Code/output/analysis.json`、`Lab2/Code/data/`、`Lab2/Code/app.py`。

