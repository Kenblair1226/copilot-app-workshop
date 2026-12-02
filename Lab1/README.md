# Lab 1 · 楚河漢界：把需求說清楚

[繁體中文](README.md) | [English](README.en.md) · [線上互動學員手冊](https://kenblair1226.github.io/copilot-app-workshop/#tw-lab1)

**情境故事：** 團隊下週要辦交流活動，你想準備一款打開瀏覽器就能玩的中國象棋小遊戲，但不想從零手寫程式碼。你交給 AI 的不是一句模糊的「幫我寫象棋」，而是一份包含**檔案邊界、確定性 Python 規則引擎與 Playwright 真實點擊驗收**的清晰規格。

預計 **35 分鐘**。開始前請先完成 [第 0 章 · 課前準備](../README.md#第-0-章--課前準備與認識-copilot-app)。**以下所有終端機指令皆在課程根目錄執行。**

## 作品範圍與邊界

- 雙人同螢幕中國象棋（非 AI 人機對戰），支援紅方先行、拐馬腳、塞象眼、過河限制、炮架、將帥照面、不能送將、將死／困斃判負、悔一步與重新開局。
- 棋局規則全部寫在 `Lab1/Code/xiangqi.py`；前端 `generated.html` 與少量腳本僅負責渲染與呼叫 Python API（`/api/state`、`/api/select`、`/api/move`、`/api/undo`、`/api/reset`）。

---

## 步驟 1 · 開啟 Autopilot 新會話並送出規格提示詞

在 Copilot App 左側 **Sessions** 下方點選課程資料夾右側的 **+**，確認設定為 **Autopilot（綠色邊框）**、**GPT-6 Luna · Medium**、`This computer`、`Current checkout`。

![Autopilot 與 GPT-6 Luna 設定](../site/img/lab-manual/1.1-autopilot-luna-focus.webp)

貼上以下需求提示詞並送出（換行用 `Shift+Enter`，送出按 `Enter`）：

```text
我正在為非資訊背景的同事做一個中國象棋小遊戲。
只修改 Lab1/Code，不要建立子 Agent。
使用 Python 處理走棋規則，HTML/CSS 與少量瀏覽器腳本負責顯示。
頁面使用繁體中文，雙人同螢幕對弈，紅方先行；點選棋子顯示合法落點。
必須支援拐馬腳、塞象眼、炮架、將帥照面、不能送將、悔棋與重新開局。
不要先加入 AI 人機對戰、帳號系統或資料庫。
請先閱讀現有程式碼，再完成修改與驗證，結果必須能通過 Playwright 實際點擊驗收。
```

![貼上需求提示詞](../site/img/lab-manual/1.2-prompt-input-focus.webp)

## 步驟 2 · 第一次送出時信任課程儲存庫，並檢視報告與 Diff

首次在課程目錄執行任務時，App 會跳出 **Trust the … repository?**，確認是你在第 0 章下載的課程儲存庫後選擇 **A. Always trust**（macOS：`⌘+Return`；Linux / Windows：`Ctrl+Enter`）。

![信任課程儲存庫對話框](../site/img/lab-manual/1.3-trust-dialog-focus.webp)

任務完成後，先閱讀交付報告，再點選底部 **Changes** 確認所有變更嚴格落在 `Lab1/Code/` 內。

| 最終交付報告 | Changes Diff 檢視 |
|---|---|
| ![最終交付報告](../site/img/lab-manual/1.5-final-report-focus.webp) | ![Changes Diff](../site/img/lab-manual/1.5-changes-diff-focus.webp) |

## 步驟 3 · 在 App 內建瀏覽器開啟遊戲（或於終端機手動啟動）

在同一個會話送出以下提示詞，讓 Copilot 在背景啟動伺服器並於右側開啟內建瀏覽器：

```text
請啟動 Lab1/Code/app.py 並保持在背景執行，再用內建瀏覽器開啟 http://127.0.0.1:8011/generated.html。
```

![內建瀏覽器開啟象棋遊戲](../site/img/lab-manual/1.6-browser-open-focus.webp)

<details>
<summary>若想在終端機手動執行生成與啟動（macOS / Linux / Windows）</summary>

**macOS / Linux：**

```bash
.venv/bin/python Lab1/Code/generate.py
.venv/bin/python Lab1/Code/app.py
```

**Windows（PowerShell）：**

```powershell
.\.venv\Scripts\python.exe Lab1\Code\generate.py
.\.venv\Scripts\python.exe Lab1\Code\app.py
```

啟動後以瀏覽器開啟 `http://127.0.0.1:8011/generated.html`。

</details>

## 步驟 4 · 驗證合法落點、輪流走棋、悔一步與重新開局

1. 點選最左側的紅色「兵」：僅在正前方出現 **1 個綠色合法落點**（由 Python 後端 `/api/select` 回傳）。
2. 點選綠色圓點前進一格：狀態切換為「黑方走棋 · 已走 1 步」，此時紅方棋子無法連續行棋。
3. 依序點選 **悔一步** 與 **重新開局**，確認步數歸零且 32 顆棋子完整歸位；0 步時按悔棋應明確提示而非靜默失敗。

| 點選紅兵顯示唯一合法落點 | 走第一步後輪到黑方 |
|---|---|
| ![紅兵唯一合法落點](../site/img/lab-manual/1.7-legal-target-focus.webp) | ![第一步走棋後狀態](../site/img/lab-manual/1.8-first-move-focus.webp) |

| 悔一步恢復原位 | 重新開局 32 顆棋子歸位 |
|---|---|
| ![悔一步後恢復原位](../site/img/lab-manual/1.9a-undo-focus.webp) | ![重新開局](../site/img/lab-manual/1.9b-restart-focus.webp) |

## 步驟 5 · 檢查手機寬度（390×844）

App 內建瀏覽器的 `…` 選單不含裝置模擬器，建議直接在同一個會話中交給 Playwright 量測與截圖：

```text
請用 Playwright 將 http://127.0.0.1:8011/generated.html 設為 390×844 手機寬度截圖，檢查 document.documentElement.scrollWidth 確認沒有橫向捲動條，並告知棋盤與按鈕是否皆可正常點擊。
```

![Playwright 390px 手機版檢驗結果](../site/img/lab-manual/1.10c-playwright-390-reply-focus.webp)

> 亦可使用系統 Chrome / Edge 開啟 `http://127.0.0.1:8011/generated.html`，按 `⌘+⌥+I`（macOS）或 `Ctrl+Shift+I` / `F12`（Linux / Windows）開啟 DevTools，再按 `⌘+⇧+M`（macOS）或 `Ctrl+Shift+M`（Linux / Windows）切換至 iPhone 12 Pro（390×844）。

## 步驟 6 · 在終端機執行規則單元測試

#### macOS / Linux

```bash
.venv/bin/python -m pytest -q Lab1/Code/test_xiangqi.py tests/test_labs.py -k "finished_game or initial_board or rules or horse or cannon or flying or crossed or stalemate"
```

#### Windows（PowerShell）

```powershell
.\.venv\Scripts\python.exe -m pytest -q Lab1\Code\test_xiangqi.py tests\test_labs.py -k "finished_game or initial_board or rules or horse or cannon or flying or crossed or stalemate"
```

**檢查：** 核心象棋規則測試（`tests/test_labs.py` 19 項）與 `Lab1/Code/test_xiangqi.py` 全數通過。

**交付檔案：** `Lab1/Code/generated.html`、`Lab1/Code/xiangqi.py`、`Lab1/Code/app.py`、`Lab1/Code/generation.json`。

