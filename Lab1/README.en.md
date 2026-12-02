# Lab 1 · Chinese Chess: Say Clearly What You Want

[繁體中文](README.md) | [English](README.en.md) · [Interactive Learner Manual](https://kenblair1226.github.io/copilot-app-workshop/?lang=en#en-lab1)

**Story:** Your team has a social event next week, and you want a browser-playable Chinese Chess (Xiangqi) game without coding it from scratch. Instead of a vague prompt, you give Copilot a clear brief specifying **strict file boundaries, a deterministic Python rule engine, and Playwright click verification**.

Time box: **35 minutes**. Complete [Chapter 0 · Pre-Class Setup](../README.en.md#chapter-0--pre-class-setup--copilot-app-tour) first. **Run all terminal commands from the repository root.**

## Scope & Boundaries

- Two-player same-screen Chinese Chess (no AI opponent) supporting Red-first turns, horse legs, elephant eyes, river crossing, cannon screens, flying generals, self-check blocking, checkmate/stalemate loss, undo, and restart.
- All rule legality lives in `Lab1/Code/xiangqi.py`; `generated.html` and minimal browser JS only render state and call Python APIs (`/api/state`, `/api/select`, `/api/move`, `/api/undo`, `/api/reset`).

---

## Step 1 · Start an Autopilot session and send the brief

Click **+** next to the workshop folder under **Sessions**. Verify **Autopilot (green border)**, **MAI-Code-2 · Medium**, `This computer`, and `Current checkout`.

![Autopilot and MAI-Code-2 session setup](../site/img/lab-manual/1.1-autopilot-luna-focus.webp)

Paste and send the specification (`Shift+Enter` for a new line, `Enter` to send):

```text
I am building a browser-based Chinese Chess (Xiangqi) game for non-technical teammates.
Only modify Lab1/Code; do not spawn any sub-agents.
Use Python for all move rules and game state; use HTML/CSS and minimal browser JavaScript only for rendering and clicks.
Use Traditional Chinese UI labels, two-player same-screen play, Red moves first, and highlight legal target squares when a piece is clicked.
Support horse legs, elephant eyes, cannon screens, flying generals, no self-check, undo, and restart.
Do not add an AI opponent, user accounts, or a database.
Read the existing codebase first, then complete and verify the game with real Playwright clicks.
```

![Pasted Lab 1 brief in Copilot App](../site/img/lab-manual/1.2-prompt-input-focus.webp)

## Step 2 · Trust the repository on first run, then review report & diff

On your first task in this folder, choose **A. Always trust** (`⌘+Return` on macOS; `Ctrl+Enter` on Linux / Windows) in the **Trust the … repository?** dialog.

![Repository trust prompt](../site/img/lab-manual/1.3-trust-dialog-focus.webp)

Once complete, read the completion summary and open **Changes** at the bottom to verify all edits remain strictly inside `Lab1/Code/`.

| Final report | Changes diff |
|---|---|
| ![Final report](../site/img/lab-manual/1.5-final-report-focus.webp) | ![Changes diff](../site/img/lab-manual/1.5-changes-diff-focus.webp) |

## Step 3 · Open the game in the App Browser (or start manually)

Send this follow-up in the same session:

```text
Start Lab1/Code/app.py in the background and open http://127.0.0.1:8011/generated.html in the built-in Browser.
```

![Chess board open in App built-in Browser](../site/img/lab-manual/1.6-browser-open-focus.webp)

<details>
<summary>Optional: run generate.py and app.py manually from your terminal (macOS / Linux / Windows)</summary>

**macOS / Linux:**

```bash
.venv/bin/python Lab1/Code/generate.py
.venv/bin/python Lab1/Code/app.py
```

**Windows (PowerShell):**

```powershell
.\.venv\Scripts\python.exe Lab1\Code\generate.py
.\.venv\Scripts\python.exe Lab1\Code\app.py
```

Then open `http://127.0.0.1:8011/generated.html` in your browser.

</details>

## Step 4 · Verify legal targets, turn alternation, Undo, and Restart

1. Click the leftmost red Pawn (兵): **exactly 1 green legal target** appears straight ahead (computed by Python `/api/select`).
2. Click the green dot: turn status switches to Black (1 move played), and red pieces can no longer move.
3. Click **Undo** and **Restart** to verify full state restoration; clicking Undo with 0 moves played should show a clear notice rather than failing silently.

| Single legal target for red Pawn | Turn switches to Black after move 1 |
|---|---|
| ![Single legal target](../site/img/lab-manual/1.7-legal-target-focus.webp) | ![First move played](../site/img/lab-manual/1.8-first-move-focus.webp) |

| After Undo | After Restart |
|---|---|
| ![Undo state](../site/img/lab-manual/1.9a-undo-focus.webp) | ![Restart state](../site/img/lab-manual/1.9b-restart-focus.webp) |

## Step 5 · Verify mobile width (390×844)

The App Browser `…` menu does not provide a mobile device toggle. Ask Copilot to verify with Playwright:

```text
Use Playwright to open http://127.0.0.1:8011/generated.html at a 390×844 mobile viewport, take a screenshot, report document.documentElement.scrollWidth to confirm zero horizontal overflow, and confirm the board and buttons remain clickable.
```

![Playwright 390px mobile verification](../site/img/lab-manual/1.10c-playwright-390-reply-focus.webp)

> Or open `http://127.0.0.1:8011/generated.html` in Chrome/Edge, press `⌘+⌥+I` (macOS) or `Ctrl+Shift+I` / `F12` (Linux / Windows), then `⌘+⇧+M` (macOS) or `Ctrl+Shift+M` (Linux / Windows) and pick iPhone 12 Pro (390×844).

## Step 6 · Run the rule unit tests in your terminal

#### macOS / Linux

```bash
.venv/bin/python -m pytest -q Lab1/Code/test_xiangqi.py tests/test_labs.py -k "finished_game or initial_board or rules or horse or cannon or flying or crossed or stalemate"
```

#### Windows (PowerShell)

```powershell
.\.venv\Scripts\python.exe -m pytest -q Lab1\Code\test_xiangqi.py tests\test_labs.py -k "finished_game or initial_board or rules or horse or cannon or flying or crossed or stalemate"
```

**Check:** All chess rule unit tests pass (19 tests in `tests/test_labs.py` plus `Lab1/Code/test_xiangqi.py`).

**Deliverables:** `Lab1/Code/generated.html`, `Lab1/Code/xiangqi.py`, `Lab1/Code/app.py`, `Lab1/Code/generation.json`.
