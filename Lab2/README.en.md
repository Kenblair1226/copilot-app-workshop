# Lab 2 · Finance Observatory: One Agent Explains an Annual Report

[繁體中文](README.md) | [English](README.en.md) · [Interactive Learner Manual](https://kenblair1226.github.io/copilot-app-workshop/?lang=en#en-lab2)

**Story:** A non-finance colleague asks, "How did Microsoft actually perform this year?" Instead of pasting an entire annual report into chat or relying on model memory, you build a Power BI-style **Finance Observatory** where Python reconciles every figure and ratio, and a single locked-down agent writes plain-language findings strictly from those verified numbers.

Time box: **45 minutes**. Complete [Chapter 0 · Pre-Class Setup](../README.en.md#chapter-0--pre-class-setup--copilot-app-tour) first. **Run all terminal commands from the repository root.**

> This dashboard is a teaching app—not an official Power BI service and not investment advice. All figures come from the [Microsoft Annual Report 2025](https://www.microsoft.com/investor/reports/ar25/index.html) (FY2025 ended June 30, 2025; amounts in USD millions; FY2024 segment figures use the restated values published in AR25).

---

## Step 1 · Open a new session, verify Autopilot, and send the brief

Click **+** next to the workshop folder under **Sessions**. Verify the border is green (**Autopilot**—new sessions inherit your previous mode) and `Current checkout` is selected.

![Sending the Lab 2 brief in Autopilot mode](../site/img/lab-manual/2.1b-autopilot-prompt-focus.webp)

Paste and send:

```text
Only modify Lab2/Code. Build a Power BI-style Microsoft FY2025 Finance Observatory for non-finance colleagues.
Keep all business logic in Python and use the Python GitHub Copilot SDK.
Allow only one analysis agent; do not spawn sub-agents and do not use fleet.
Use exclusively https://www.microsoft.com/investor/reports/ar25/index.html as the data source.
Use Python to reconcile revenue, operating income, net income, operating margin, and the sum of the three business segments.
The model must only explain the reconciled numbers provided to it—no web searches for extra numbers and no investment advice.
The UI must include Overview, Segments, fiscal-year switching, click-to-filter by segment, and Data & Sources.
Run the code and verify interactively with Playwright rather than delivering a static mockup.
```

## Step 2 · Review the final report and Changes diff

Check the completion report confirming Python reconciliation, single SDK session (`available_tools=["task_complete"]`, `custom_agents=[]`), and Playwright verification, then inspect edits under `Lab2/Code/`.

| Final report | Changes diff |
|---|---|
| ![Lab 2 final report](../site/img/lab-manual/2.2a-final-report-focus.webp) | ![Changes panel](../site/img/lab-manual/2.2b-changes-all-36-focus.webp) |

<details>
<summary>Optional: run fetch, reconciliation, single-agent analysis, and server manually (macOS / Linux / Windows)</summary>

**macOS / Linux:**

```bash
.venv/bin/python tools/fetch_sources.py
.venv/bin/python Lab2/Code/finance.py
.venv/bin/python Lab2/Code/analyze.py
.venv/bin/python Lab2/Code/app.py
```

**Windows (PowerShell):**

```powershell
.\.venv\Scripts\python.exe tools\fetch_sources.py
.\.venv\Scripts\python.exe Lab2\Code\finance.py
.\.venv\Scripts\python.exe Lab2\Code\analyze.py
.\.venv\Scripts\python.exe Lab2\Code\app.py
```

</details>

## Step 3 · Open the Finance Observatory in the App Browser

Send this prompt in the same session:

```text
Verify Lab2/Code/app.py is running on port 8013 (start it in the background if needed) and open http://127.0.0.1:8013/ in the built-in Browser.
```

![Finance Observatory open in App built-in Browser](../site/img/lab-manual/2.3b-dashboard-focus.webp)

## Step 4 · Verify KPI cards, segment filtering, and FY2024 switching

1. **All segments · FY2025**: Revenue **$281,724M** (YoY **+14.93%**) · Operating income **$128,528M** · Operating margin **45.62%** · Net income **$101,832M**.
2. Click **Intelligent Cloud**: Revenue **$106,265M** (YoY **+21.50%**) · Operating income **$44,589M** · Operating margin **41.96%**; Net income displays "Not disclosed". The three AI findings on the right stay fixed to the reconciled annual figures and do not re-call the model on filter clicks.
3. Keep Intelligent Cloud selected and switch to **FY2024**: Revenue **$87,464M** · Operating income **$37,813M** · Operating margin **43.23%**, with YoY intentionally omitted.

| Four KPI cards (All segments · FY2025) | Intelligent Cloud filter |
|---|---|
| ![Four KPI cards](../site/img/lab-manual/2.4-four-cards-focus.webp) | ![Intelligent Cloud filter](../site/img/lab-manual/2.5-intelligent-cloud-focus.webp) |

| FY2024 view | Data & Sources tab |
|---|---|
| ![FY2024 view](../site/img/lab-manual/2.6-fy2024-focus.webp) | ![Data and Sources tab](../site/img/lab-manual/2.7b-sources-tab-focus.webp) |

## Step 5 · Inspect Segments & Data Sources tabs and run tests

Verify the **Segments** tab shows restated FY2024/FY2025 segment figures and the **Data & Sources** tab shows the AR25 URL, segment-sum reconciliation JSON, and SHA-256 hash. Then run the tests in your terminal:

#### macOS / Linux

```bash
.venv/bin/python -m pytest -q tests/test_labs.py -k "financial or single_agent"
```

#### Windows (PowerShell)

```powershell
.\.venv\Scripts\python.exe -m pytest -q tests\test_labs.py -k "financial or single_agent"
```

**Check:** Terminal reports **2 passed** (exact reconciled figures and `Lab2/Code/output/analysis.json` proving a single `mai-code-2` session with zero sub-agents).

**Deliverables:** `Lab2/Code/finance.py`, `Lab2/Code/analyze.py`, `Lab2/Code/output/analysis.json`, `Lab2/Code/data/`, `Lab2/Code/app.py`.
