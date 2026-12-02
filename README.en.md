# GitHub Copilot App Hands-On Workshop: From Vibe Coding to Agentic Engineering

[繁體中文](README.md) | [English](README.en.md) · [Open Interactive Learner Manual (GitHub Pages)](https://kenblair1226.github.io/copilot-app-workshop/?lang=en)

Two core hands-on labs plus one optional advanced appendix covering the essentials of practical agents: **structured specifications, locked-down tool boundaries with deterministic reconciliation, and multi-agent workflows embedded into a native Canvas**. Includes complete **macOS / Linux / Windows (PowerShell)** commands and real **GitHub Copilot App UI screenshots**.

> **Product note:** This workshop uses **GitHub Copilot App** (desktop app + Copilot CLI / Python SDK), **not** Microsoft 365 Copilot. Every lab targets **MAI-Code-2** (SDK ID: `mai-code-2`).

**Core classroom time: 80 minutes** (Lab 1: 35 min + Lab 2: 45 min); **135 minutes** including the optional **Appendix (55 min)**.

| Module | Type | Time Box | Focus | Key App / SDK Capabilities | Deliverable |
|---|---|---:|---|---|---|
| [Chapter 0 · Setup](#chapter-0--pre-class-setup--copilot-app-tour) | Pre-class | 15–20 min | Environment & UI tour | Account check, Python `.venv`, Playwright, Sessions, Mode, Customize | Passing `tools/probe.py` & configured App |
| [Lab 1 · Chinese Chess](Lab1/README.en.md) | Core Lab | 35 min | Structured brief & acceptance | Sessions, Autopilot, Changes diff, built-in Browser Canvas | Browser two-player chess (`:8011`) + Python rules & tests |
| [Lab 2 · Finance Observatory](Lab2/README.en.md) | Core Lab | 45 min | Tool boundary & reconciliation | Single locked-down Python SDK agent, Browser Canvas read actions | Microsoft FY2025 Finance Observatory (`:8013`) + 3 grounded findings |
| [Appendix · Weekly Compass](Appendix/README.en.md) | Optional | 55 min | Multi-agent & native Canvas | Three separate SDK sessions, session-scoped Canvas `hol-weekboard` | Weekly action board (`:8014`) + native App side-panel Canvas |
| **Total** | **Core / Full** | **80 / 135 min** | | | |

> **Screenshot path mapping:** App UI screenshots were captured on a reference run where folder/lab names such as `gh_app_workshop`, `Lab3`, and `Lab4` correspond to `copilot-app-workshop`, `Lab2`, and `Appendix` in this repository. Account names and local session IDs are blurred. Always copy the updated prompts and commands directly from this manual.

---

## Chapter 0 · Pre-Class Setup & Copilot App Tour

Complete this setup before class or right after check-in (~15–20 minutes) so live workshop time stays focused on building and verifying.

### 0.0 Bind your GitHub account & claim workshop Copilot access

If you are using the workshop-provided GitHub Copilot Business seat, visit **[Next Dimension Atelier](https://mykey.itdnd.us/)** and complete the four-step flow (**sign in with check-in credentials → enter your GitHub handle → accept the invitation → confirm binding succeeded**; if you already have your own active Copilot license with MAI-Code-2 access, skip to 0.1):

1. **Sign in to the account-binding portal with check-in credentials**
   - Open [Next Dimension Atelier](https://mykey.itdnd.us/), enter the **Workshop ID**, **Student ID**, and **Invite Code** provided at check-in, and click **登入 →** (Sign in).
   - On the workshop landing page, click **GitHub Copilot** to open the binding page.

| 1. Sign in to Next Dimension Atelier | 2. Click GitHub Copilot |
|---|---|
| ![Sign in to Next Dimension Atelier](site/img/setup/1.png) | ![Click GitHub Copilot on workshop home](site/img/setup/2.png) |

2. **Enter your GitHub handle and submit**
   - On the **領取 GitHub Copilot** tab, enter your **GitHub username / handle** (not your email address) and submit (contact an organizer to reset if you bound the wrong account).

![Enter GitHub handle to claim seat](site/img/setup/3.png)

3. **Accept the Miruth enterprise invitation (either option)**
   - **Option A (GitHub web):** Open [github.com/settings/enterprises](https://github.com/settings/enterprises), verify the signed-in account in the top-left corner, and click **Accept** next to **Miruth**.
   - **Option B (Email):** Open the GitHub invitation email (`invited you to join the Miruth enterprise`) and click **Join Miruth** (if you hit a 404, verify your browser is signed in to the exact GitHub account you bound).
   - On the confirmation screen, click **Accept invitation** to join the Miruth enterprise.

| 4. Option A: GitHub Settings → Enterprises → Accept | 5. Option B: Email → Join Miruth | 6. Click Accept invitation |
|---|---|---|
| ![Accept invitation in GitHub Enterprises](site/img/setup/4.png) | ![Join Miruth from invitation email](site/img/setup/5.jpg) | ![Click Accept invitation](site/img/setup/6.png) |

4. **Confirm binding & active Copilot license**
   - Return to [Next Dimension Atelier](https://mykey.itdnd.us/) (click refresh status if needed) and verify the card shows **已加入團隊** (Joined team).
   - Open [github.com/settings/copilot](https://github.com/settings/copilot) and confirm it displays **GitHub Copilot Business is active for your account** (`Managed by miruth`) along with the **Usage** section below.

| 7. Verify "已加入團隊" (Joined team) in Next Dimension Atelier | 8. Verify GitHub Copilot Business & Usage active |
|---|---|
| ![Verify Joined team status](site/img/setup/7.png) | ![Verify GitHub Copilot Business active](site/img/setup/8.png) |

### 0.1 Sign in to GitHub Copilot App and confirm MAI-Code-2

1. Use a GitHub account with an active GitHub Copilot license. Download and install **GitHub Copilot App** from [gh.io/app](https://gh.io/app) and sign in.
2. Click **New** in the top-left corner, open the **Model** selector below the composer, and confirm **MAI-Code-2** is available and selected (Effort: `Medium`, Copilot Fusion: off).

![GitHub Copilot App Model menu (select MAI-Code-2)](site/img/lab-manual/0.1-model-menu-focus.webp)

- **Multi-org billing tip:** If you see `Billing setup required` or `usage blocked`, open [github.com/settings/copilot/features](https://github.com/settings/copilot/features) and set **Usage billed to** to the organization holding your active seat.
- **Linux desktop note:** If a native desktop build of Copilot App is not yet installed on your Linux system, install the toolchain below and use the interactive **GitHub Copilot CLI** (`copilot`) plus the Python SDK to run every lab script and verification test.

### 0.2 Install required tools (Git, Python 3.11+, Copilot CLI)

Only **Git, Python 3.11+, and GitHub Copilot CLI** are required.

#### macOS

```bash
# Install Homebrew first if not yet installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Git, Python 3.12, and GitHub Copilot CLI
brew install git python@3.12 copilot-cli

# Verify versions
git --version && python3 --version && copilot --version
```

#### Linux (Ubuntu / Debian)

```bash
sudo apt update
sudo apt install -y git python3 python3-venv python3-pip curl

# Install GitHub Copilot CLI
curl -fsSL https://gh.io/copilot-install | bash

# Verify versions (open a new shell or run source ~/.bashrc if copilot is not in PATH yet)
git --version && python3 --version && copilot --version
```

> On Fedora / RHEL, use `sudo dnf install -y git python3 python3-pip curl`. If Node.js 22+ is installed, you can also install Copilot CLI with `npm install -g @github/copilot`.

#### Windows (PowerShell)

```powershell
winget install -e --id Git.Git
winget install -e --id Python.Python.3.12
winget install -e --id GitHub.Copilot

# Close this PowerShell window and open a NEW one to refresh PATH, then verify:
git --version
py -3 --version
copilot --version
```

> If `winget` is unavailable, install Python 3.12 from [python.org/downloads/windows](https://www.python.org/downloads/windows/) (check **Add python.exe to PATH**), Git from [git-scm.com/download/win](https://git-scm.com/download/win), and Copilot CLI via `irm https://gh.io/copilot-install.ps1 | iex`.

### 0.3 Clone the workshop repository

Use an ASCII-only folder without spaces (for example `workshop`):

#### macOS / Linux

```bash
mkdir -p ~/workshop
cd ~/workshop
git clone https://github.com/Kenblair1226/copilot-app-workshop.git
cd copilot-app-workshop
```

#### Windows (PowerShell)

```powershell
New-Item -ItemType Directory -Force "$HOME\workshop" | Out-Null
Set-Location "$HOME\workshop"
git clone https://github.com/Kenblair1226/copilot-app-workshop.git
Set-Location copilot-app-workshop
```

### 0.4 Create the Python virtual environment & install Playwright Chromium

Run all commands from the repository root (`copilot-app-workshop`) unless noted otherwise.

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
# Install Linux shared libraries required by headless Chromium (sudo required)
python -m playwright install-deps chromium
```

#### Windows (PowerShell)

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m playwright install chromium
```

> **Windows ExecutionPolicy note:** Calling `.\.venv\Scripts\python.exe` directly avoids `Activate.ps1` ExecutionPolicy restrictions without modifying system policy.

### 0.5 Sign in to Copilot CLI and run the capability probe

#### macOS / Linux

```bash
copilot login
.venv/bin/python tools/probe.py
```

#### Windows (PowerShell)

```powershell
copilot login
.\.venv\Scripts\python.exe tools\probe.py
```

**Pass criteria:** The command writes `verification/capabilities.json` and prints a model list containing `'mai-code-2'` with no authentication errors. Never paste passwords or tokens into prompts, code, or screenshots.

### 0.6 Open the course folder in GitHub Copilot App & configure session defaults

1. Click **+** next to **Sessions** in the left sidebar → choose **Add local folder or repository** → open `copilot-app-workshop`.
2. The folder now appears under **Sessions**. **Always start every lab by clicking `+` beside that folder** (not the top-left standalone `New` chat button).
3. Verify the controls below the composer:
   - **Mode**: switch to **Autopilot** (green border) for lab execution (note: the App remembers the mode of your last session).
   - **Tool permissions**: select **Approve all** (scoped only to this controlled workshop folder).
   - **Run on**: keep **This computer**.
   - **Where to work**: switch from `New worktree` to **Current checkout**.
4. Optionally open **Customize** in the left sidebar to browse Skills, Plugins, Canvas, Extensions, and MCP.

| Add course folder (Sessions `+`) | Mode menu & Autopilot green border |
|---|---|
| ![Sessions plus menu](site/img/lab-manual/0.6a-plus-menu-focus.webp) | ![Mode menu](site/img/lab-manual/0.7a-mode-menu-focus.webp) |

| Tool permissions (`Approve all`) | Workspace location (`This computer · Current checkout`) |
|---|---|
| ![Tool permissions](site/img/lab-manual/0.7b-tool-permissions-focus.webp) | ![Current checkout bar](site/img/lab-manual/0.7c3b-current-checkout-focus.webp) |

---

## Quick Glossary

| Term | One-line meaning |
|---|---|
| **Interactive / Plan / Autopilot** | Step-by-step collaboration / write and approve `plan.md` first / end-to-end execution |
| **Current checkout / New worktree** | Edit the repo directory in place / isolate each session in a separate worktree |
| **Copilot CLI / Python SDK** | CLI and Python library for invoking bounded Copilot sessions programmatically |
| **Canvas / Extension** | Interactive side panel in Copilot App (built-in Browser, Editor, Terminal, or session-scoped custom views) |

## Repository Structure

```text
Lab1/                Lab 1 Chinese Chess (README.md / README.en.md / Code/)
Lab2/                Lab 2 Finance Observatory (README.md / README.en.md / Code/)
Appendix/            Optional Appendix Weekly Compass (README.md / README.en.md / Code/)
tools/               Shared Python helpers (agent.py, web.py, probe.py, fetch_sources.py, verify.py)
tests/               48 automated pytest checks covering rules, reconciliation, and safety boundaries
site/manual/         Interactive web learner manual sources (Traditional Chinese / English + 3-OS toggle)
site/img/setup/      Next Dimension Atelier account-binding screenshots (8 images)
site/img/lab-manual/ GitHub Copilot App UI screenshots (100 WebP images)
```

## Cleanup & Instructor Verification

### Stop local workshop servers (ports `8011`, `8013`, `8014`)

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

#### Windows (PowerShell)

```powershell
foreach ($p in 8011, 8013, 8014) {
  Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique |
    ForEach-Object { Stop-Process -Id $_ -Force }
}
```

### Run full automated verification

#### macOS / Linux

```bash
.venv/bin/python -m pytest -q tests/test_labs.py
.venv/bin/python Appendix/Code/canvas_smoke.py
.venv/bin/python tools/verify.py
```

#### Windows (PowerShell)

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_labs.py
.\.venv\Scripts\python.exe Appendix\Code\canvas_smoke.py
.\.venv\Scripts\python.exe tools\verify.py
```

### Reset lab folders between cohorts (macOS / Linux / Windows)

```bash
git status --short
git restore --source=HEAD -- Lab1 Lab2 Appendix
git clean -fd -- Lab1 Lab2 Appendix
```

> Public pages and this repository contain only official public financial data, clearly labeled fictional training data, and redacted instructional screenshots—never personal emails, calendar items, or sensitive local verification artifacts.
