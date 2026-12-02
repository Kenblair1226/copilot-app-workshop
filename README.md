# GitHub Copilot App 實戰工作坊：從 Vibe Coding 到 Agentic Engineering

[繁體中文](README.md) | [English](README.en.md) · [開啟線上互動學員手冊（GitHub Pages）](https://kenblair1226.github.io/copilot-app-workshop/)

兩堂核心動手實作 Lab 加一堂進階選做附錄，依序補齊智能體的核心要素：**規格化工作流、受限工具邊界與資料對帳、多 Agent 分工與原生 Canvas 互動**。本手冊提供完整的 **macOS / Linux / Windows (PowerShell)** 指令與 **GitHub Copilot App 操作介面截圖**。

> **產品確認：** 本課程使用的是 **GitHub Copilot App**（桌面用戶端與 Copilot CLI / Python SDK），**不是** Microsoft 365 Copilot。所有實驗統一以 **MAI-Code-2**（SDK ID：`mai-code-2`）為目標模型。

**核心課程時長：80 分鐘**（Lab 1：35 分鐘 + Lab 2：45 分鐘）；加上選做 **Appendix（55 分鐘）** 共 **135 分鐘**。

| 單元 | 類型 | 建議時長 | 學習重點 | 主要運用的 App / SDK 能力 | 交付成果 |
|---|---|---:|---|---|---|
| [第 0 章 · 課前準備](#第-0-章--課前準備與認識-copilot-app) | 課前準備 | 15–20 分鐘 | 環境設定與介面導覽 | 帳號模型確認、Python `.venv`、Playwright、Sessions、Mode、Customize | 通過 `tools/probe.py` 且完成 App 設定 |
| [Lab 1 · 楚河漢界](Lab1/README.md) | 核心實驗 | 35 分鐘 | 規格化工作流與驗收 | Sessions、Autopilot、Changes Diff、內建 Browser Canvas | 瀏覽器雙人中國象棋（`:8011`）+ Python 規則引擎與測試 |
| [Lab 2 · 經營觀察室](Lab2/README.md) | 核心實驗 | 45 分鐘 | 工具邊界與資料對帳 | 單一受限 Python SDK Agent、Browser Canvas 讀取動作 | 微軟 FY2025 財報分析觀察室（`:8013`）+ 3 條可回溯觀察 |
| [Appendix · 每週工作羅盤](Appendix/README.md) | 附錄（選做） | 55 分鐘 | 多 Agent 與原生 Canvas | 三個獨立 SDK 會話、會話級 Canvas 擴充 `hol-weekboard` | 每週行動清單（`:8014`）+ App 側欄原生 Canvas 面板 |
| **合計** | **核心 / 含附錄** | **80 / 135 分鐘** | | | |

> **截圖路徑對照說明：** 手冊中的 Copilot App 操作介面截圖擷取自上游參考實機示範環境，截圖中若出現資料夾名稱 `gh_app_workshop` 或路徑 `Lab3`／`Lab4`，在本儲存庫分別對應 `copilot-app-workshop`、`Lab2` 與 `Appendix`；所有帳號與本機會話 ID 均已做隱私遮蔽，實際操作請直接複製本手冊已更新的指令與提示詞。

---

## 第 0 章 · 課前準備與認識 Copilot App

請盡量於開課前（或現場報到後）完成以下準備（約 15–20 分鐘），讓課堂時間專注在實作與驗收。

### 0.0 綁定 GitHub 帳號並領取工作坊 Copilot 授權

若需使用本次工作坊配發的 GitHub Copilot Business 授權，請至 **[Next Dimension Atelier](https://mykey.itdnd.us/)** 完成帳號綁定（流程：**使用報到時發放的登入資訊登入帳號綁定網站 → 填入 GitHub handle → 接受邀請 → 確認綁定成功**；若已自備有效授權且可使用 MAI-Code-2，可直接前往 0.1）：

1. **使用報到時發放的登入資訊登入帳號綁定網站**
   - 開啟 [Next Dimension Atelier](https://mykey.itdnd.us/)，填入報到時發放的 **工作坊 ID**、**學員 ID** 與 **邀請碼**，點選 **登入 →**。
   - 登入後於工作坊首頁點選 **GitHub Copilot** 連結進入授權領取頁。

| 1. 登入 Next Dimension Atelier | 2. 點選 GitHub Copilot 連結 |
|---|---|
| ![登入 Next Dimension Atelier](site/img/setup/1.png) | ![工作坊首頁點選 GitHub Copilot](site/img/setup/2.png) |

2. **填入 GitHub handle 送出邀請**
   - 在 **領取 GitHub Copilot** 分頁中，填入你的 **GitHub 使用者名稱**（GitHub handle，請勿填入 Email）並送出系統邀請（若綁錯帳號請聯絡管理員重設綁定）。

![填入 GitHub handle 領取邀請](site/img/setup/3.png)

3. **接受 Miruth 企業邀請（二擇一）**
   - **方式一（GitHub 網頁）：** 前往 [github.com/settings/enterprises](https://github.com/settings/enterprises)，確認左上角登入的是剛才綁定的個人帳號，點擊 **Miruth** 右側的 **Accept**。
   - **方式二（Email 邀請信）：** 開啟 GitHub 註冊信箱中的企業邀請信（主旨包含 `invited you to join the Miruth enterprise`），點擊 **Join Miruth**（若開啟後出現 404，請確認瀏覽器登入的 GitHub 帳號與綁定帳號一致）。
   - 在確認頁點選綠色按鈕 **Accept invitation** 加入 Miruth 企業。

| 4. 方式一：GitHub Settings → Enterprises 點選 Accept | 5. 方式二：邀請信點選 Join Miruth | 6. 點選 Accept invitation |
|---|---|---|
| ![GitHub Enterprises 接受邀請](site/img/setup/4.png) | ![Email 邀請信 Join Miruth](site/img/setup/5.jpg) | ![確認頁面點選 Accept invitation](site/img/setup/6.png) |

4. **確認綁定與 Copilot 授權成功**
   - 回到 [Next Dimension Atelier](https://mykey.itdnd.us/) 頁面（必要時點擊 **重新檢查狀態**），確認顯示 **已加入團隊**。
   - 前往 [github.com/settings/copilot](https://github.com/settings/copilot)，確認上方顯示 **GitHub Copilot Business is active for your account**（`Managed by miruth`），且下方 **Usage** 區塊已正常顯示。

| 7. 確認 Next Dimension Atelier 顯示「已加入團隊」 | 8. 確認 GitHub Copilot Business 授權與 Usage 生效 |
|---|---|
| ![確認已加入團隊](site/img/setup/7.png) | ![確認 GitHub Copilot Business 已啟用](site/img/setup/8.png) |

### 0.1 確認 GitHub Copilot 授權並認識模型選單

1. 準備具備有效 GitHub Copilot 授權的 GitHub 帳號，從 [gh.io/app](https://gh.io/app) 安裝並登入 **GitHub Copilot App**。
2. 點選左上角 **New**，點擊輸入框下方的模型按鈕，展開 **Model** 選單，確認清單中有並可選取 **MAI-Code-2**（Effort 設為 `Medium`，Copilot Fusion 保持關閉）。

![GitHub Copilot App 模型選單（選取 MAI-Code-2）](site/img/lab-manual/0.1-model-menu-focus.webp)

- **多組織帳單提示：** 若出現 `Billing setup required` 或 `usage blocked`，請至 [github.com/settings/copilot/features](https://github.com/settings/copilot/features) 將 **Usage billed to** 指向具備授權的組織。
- **Linux 桌面說明：** 若你的 Linux 環境尚未提供原生桌面安裝檔，可安裝下方工具並使用終端機互動式 **GitHub Copilot CLI**（`copilot`）搭配 Python SDK 完成全部 Lab 實作與測試。

### 0.2 安裝必備工具（Git、Python 3.11+、Copilot CLI）

本課程只需要 **Git、Python 3.11+ 與 GitHub Copilot CLI**。

#### macOS

```bash
# 若尚未安裝 Homebrew，先安裝 Homebrew（已安裝可略過）
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 安裝 Git、Python 3.12 與 GitHub Copilot CLI
brew install git python@3.12 copilot-cli

# 驗證版本
git --version && python3 --version && copilot --version
```

#### Linux（Ubuntu / Debian）

```bash
sudo apt update
sudo apt install -y git python3 python3-venv python3-pip curl

# 安裝 GitHub Copilot CLI
curl -fsSL https://gh.io/copilot-install | bash

# 驗證版本（若找不到 copilot，請重開終端機或執行 source ~/.bashrc）
git --version && python3 --version && copilot --version
```

> Fedora / RHEL 請改用 `sudo dnf install -y git python3 python3-pip curl`。若已安裝 Node.js 22+，也可透過 `npm install -g @github/copilot` 安裝 Copilot CLI。

#### Windows（PowerShell）

```powershell
winget install -e --id Git.Git
winget install -e --id Python.Python.3.12
winget install -e --id GitHub.Copilot

# 裝完後請【關閉並重新開啟新的 PowerShell 視窗】再驗證版本
git --version
py -3 --version
copilot --version
```

> 若無法使用 `winget`，可從 [python.org/downloads/windows](https://www.python.org/downloads/windows/)（勾選 **Add python.exe to PATH**）與 [git-scm.com/download/win](https://git-scm.com/download/win) 安裝，並於 PowerShell 執行 `irm https://gh.io/copilot-install.ps1 | iex` 安裝 Copilot CLI。

### 0.3 複製課程儲存庫

請放在純英文、不含空白字元的路徑下（例如 `workshop`）：

#### macOS / Linux

```bash
mkdir -p ~/workshop
cd ~/workshop
git clone https://github.com/Kenblair1226/copilot-app-workshop.git
cd copilot-app-workshop
```

#### Windows（PowerShell）

```powershell
New-Item -ItemType Directory -Force "$HOME\workshop" | Out-Null
Set-Location "$HOME\workshop"
git clone https://github.com/Kenblair1226/copilot-app-workshop.git
Set-Location copilot-app-workshop
```

### 0.4 建立 Python 虛擬環境、安裝依賴與 Playwright Chromium

後文所有指令除特別註明外，皆在課程根目錄（`copilot-app-workshop`）執行。

#### macOS

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python -m playwright install chromium
```

#### Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python -m playwright install chromium
# 補齊無頭 Chromium 所需的 Linux 系統共享函式庫（需 sudo）
python -m playwright install-deps chromium
```

#### Windows（PowerShell）

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m playwright install chromium
```

> **Windows ExecutionPolicy 提示：** 直接使用 `.\.venv\Scripts\python.exe` 可繞過公司電腦停用 `Activate.ps1` 的限制，無需變更系統原則。

### 0.5 登入 Copilot CLI 並執行環境自檢

#### macOS / Linux

```bash
copilot login
.venv/bin/python tools/probe.py
```

#### Windows（PowerShell）

```powershell
copilot login
.\.venv\Scripts\python.exe tools\probe.py
```

**通過條件：** 終端機寫入 `verification/capabilities.json` 並印出模型陣列，且包含 `'mai-code-2'`、沒有授權錯誤。切勿將帳密或權杖貼入提示詞、程式碼或截圖中。

### 0.6 在 GitHub Copilot App 加入課程資料夾並設定會話

1. 在 Copilot App 左側欄 **Sessions** 旁點選 **+** → 選擇 **Add local folder or repository** → 選取 `copilot-app-workshop` 資料夾。
2. 加入後，課程資料夾會出現在左側 **Sessions** 下方。**每個 Lab 都要從資料夾右側的 `+` 開新會話**（不要用左上角的空白 `New`）。
3. 展開輸入框下方的設定：
   - **Mode**：依步驟切換（本課程主要使用綠色邊框的 **Autopilot**；注意 App 會記憶上次會話模式）。
   - **Tool permissions**：在課程練習資料夾內選取 **Approve all**（僅限工作坊安全環境使用）。
   - **Run on**：保持 **This computer**。
   - **Where to work**：由預設的 `New worktree` 切換為 **Current checkout**。
4. 可順道瀏覽左側 **Customize**（Browse / Installed）認識 Skills、Plugins、Canvas、Extensions 與 MCP。

| 加入課程資料夾（Sessions `+`） | 模式選單與 Autopilot 綠框 |
|---|---|
| ![Sessions 加入本地資料夾選單](site/img/lab-manual/0.6a-plus-menu-focus.webp) | ![Mode 選單](site/img/lab-manual/0.7a-mode-menu-focus.webp) |

| 工具權限（Approve all） | 工作位置（This computer · Current checkout） |
|---|---|
| ![Tool permissions 設定](site/img/lab-manual/0.7b-tool-permissions-focus.webp) | ![Current checkout 狀態列](site/img/lab-manual/0.7c3b-current-checkout-focus.webp) |

---

## 核心名詞速查

| 名詞 | 一句話說明 |
|---|---|
| **Interactive / Plan / Autopilot** | 逐步協作 / 先擬定 `plan.md` 經審核後動手 / 需求明確時端對端自主執行 |
| **Current checkout / New worktree** | 直接在目前目錄編輯（方便同目錄測試） / 另建隔離工作複本 |
| **Copilot CLI / Python SDK** | 讓 Python 程式以受限工具邊界驅動 Copilot 會話的工具套件 |
| **Canvas / Extension** | Copilot App 右側互動面板（內建 Browser、Editor、Terminal，亦可透過會話級擴充自訂） |

## 儲存庫結構

```text
Lab1/                Lab 1 楚河漢界（README.md / README.en.md / Code/）
Lab2/                Lab 2 經營觀察室（README.md / README.en.md / Code/）
Appendix/            Appendix 每週工作羅盤（README.md / README.en.md / Code/）
tools/               共用 Python 工具（agent.py、web.py、probe.py、fetch_sources.py、verify.py）
tests/               全課程 48 項自動化 pytest 規則與邊界測試
site/manual/         線上互動學員手冊原始碼（繁體中文 / English + 3-OS 切換）
site/img/setup/      Next Dimension Atelier 帳號綁定流程截圖（8 張）
site/img/lab-manual/ GitHub Copilot App 操作介面截圖（100 張 WebP）
```

## 課後收尾：停止背景服務與講師復核

### 停止本機課程伺服器（埠號 `8011`、`8013`、`8014`）

#### macOS

```bash
for p in 8011 8013 8014; do
  pids=$(lsof -tiTCP:$p -sTCP:LISTEN)
  [ -n "$pids" ] && kill $pids
done
```

#### Linux

```bash
for p in 8011 8013 8014; do
  if command -v fuser >/dev/null 2>&1; then
    fuser -k "${p}/tcp" 2>/dev/null || true
  elif command -v lsof >/dev/null 2>&1; then
    pids=$(lsof -tiTCP:"$p" -sTCP:LISTEN)
    [ -n "$pids" ] && kill $pids
  else
    ss -tlnp "sport = :$p" | grep -oE 'pid=[0-9]+' | cut -d= -f2 | sort -u | xargs -r kill
  fi
done
```

#### Windows（PowerShell）

```powershell
foreach ($p in 8011, 8013, 8014) {
  Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique |
    ForEach-Object { Stop-Process -Id $_ -Force }
}
```

### 執行全課程自動化驗證

#### macOS / Linux

```bash
.venv/bin/python -m pytest -q tests/test_labs.py
.venv/bin/python Appendix/Code/canvas_smoke.py
.venv/bin/python tools/verify.py
```

#### Windows（PowerShell）

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_labs.py
.\.venv\Scripts\python.exe Appendix\Code\canvas_smoke.py
.\.venv\Scripts\python.exe tools\verify.py
```

### 講師跨班重置實作檔案（macOS / Linux / Windows 通用）

```bash
git status --short
git restore --source=HEAD -- Lab1 Lab2 Appendix
git clean -fd -- Lab1 Lab2 Appendix
```

> 公開課程頁與本儲存庫僅包含公開年報資料、明確標註的虛構練習資料與經隱私遮蔽的教學截圖，不包含任何個人信箱、行事曆或本機驗證敏感資料。

