// Presentation only: every financial total, margin, and filter view is computed in Python.
let data;
let year = "2025";
let selectedSegment = "all";

const formatNumber = value =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
const formatPercent = value => `${value.toFixed(2)}%`;
const currentView = () => data.views[year][selectedSegment];

function renderCards(view) {
  const cards = [
    {
      label: "營收",
      value: formatNumber(view.revenue),
      note: view.yoy_pct === null
        ? "FY2025 年報列示的可比口徑"
        : `年增 ${view.yoy_pct >= 0 ? "+" : ""}${formatPercent(view.yoy_pct)}`,
    },
    {
      label: "營業利益",
      value: formatNumber(view.operating_income),
      note: "本業經營活動的利益，不是淨利",
    },
    {
      label: "營業利益率",
      value: formatPercent(view.margin_pct),
      note: "營業利益 ÷ 營收，由 Python 計算",
    },
    {
      label: "淨利",
      value: view.net_income === null ? "未揭露" : formatNumber(view.net_income),
      note: view.net_income === null ? "年報未揭露分部淨利" : "全公司口徑，扣除所得稅等項目",
    },
  ];

  const container = document.querySelector("#cards");
  container.replaceChildren(...cards.map(card => {
    const element = document.createElement("article");
    element.className = "metric-card";
    const label = document.createElement("h3");
    label.textContent = card.label;
    const value = document.createElement("p");
    value.className = "metric-value";
    value.textContent = card.value;
    const note = document.createElement("small");
    note.textContent = card.note;
    element.append(label, value, note);
    return element;
  }));
}

function renderBars() {
  const container = document.querySelector("#bars");
  const buttons = data.segments.map(segment => {
    const button = document.createElement("button");
    button.className = "bar-row";
    button.type = "button";
    button.setAttribute("aria-pressed", String(selectedSegment === segment.name));
    button.setAttribute("aria-label", `篩選分部：${segment.name}`);

    const heading = document.createElement("span");
    heading.className = "bar-heading";
    const name = document.createElement("b");
    name.textContent = segment.name;
    const value = document.createElement("span");
    value.textContent = formatNumber(segment.revenue[year]);
    heading.append(name, value);

    const track = document.createElement("span");
    track.className = "bar-track";
    const fill = document.createElement("span");
    fill.className = "bar-fill";
    fill.style.width = `${segment.bar_pct[year]}%`;
    track.append(fill);
    button.append(heading, track);
    button.onclick = () => {
      selectedSegment = segment.name;
      render();
    };
    return button;
  });
  container.replaceChildren(...buttons);
}

function renderSegmentTable() {
  const body = document.querySelector("#segment-table");
  const rows = data.segments.map(segment => {
    const segmentView = data.views[year][segment.name];
    const row = document.createElement("tr");
    if (selectedSegment === segment.name) row.className = "is-selected";

    const nameCell = document.createElement("th");
    nameCell.scope = "row";
    const select = document.createElement("button");
    select.type = "button";
    select.className = "segment-link";
    select.textContent = segment.name;
    select.onclick = () => {
      selectedSegment = segment.name;
      render();
    };
    nameCell.append(select);
    row.append(nameCell);

    for (const value of [
      formatNumber(segmentView.revenue),
      formatNumber(segmentView.operating_income),
      formatPercent(segmentView.margin_pct),
    ]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    return row;
  });
  body.replaceChildren(...rows);
  document.querySelector("#segment-year").textContent = `金額：百萬美元 · ${year === "2025" ? "FY2025" : "FY2024"}`;
}

function render() {
  const view = currentView();
  renderCards(view);
  renderBars();
  renderSegmentTable();
  document.querySelector("#selected-segment").textContent =
    selectedSegment === "all" ? "全部業務" : selectedSegment;
}

function analysisFindings(result) {
  const findings = result.findings.map(finding => {
    const item = document.createElement("article");
    item.className = "finding";
    const heading = document.createElement("h3");
    heading.textContent = finding.heading;
    const explanation = document.createElement("p");
    explanation.textContent = finding.explanation;
    const metric = document.createElement("small");
    metric.textContent = `年報指標：${finding.metric}`;
    item.append(heading, explanation, metric);
    return item;
  });
  return findings;
}

function renderAnalysis(result) {
  const trace = result.trace;
  const traceText =
    `真實 SDK 會話 · ${trace.model} / ${trace.reasoning_effort} · ${trace.mode}\n會話 ID 僅儲存在本機 analysis.json\n` +
    `${result.caveat}\n觀察固定針對 FY2025；篩選只更新 Python 核對後的資料檢視，不會重新呼叫 Agent。`;
  for (const suffix of ["", "-page"]) {
    document.querySelector(`#analysis-title${suffix}`).textContent = result.title;
    document.querySelector(`#findings${suffix}`).replaceChildren(...analysisFindings(result));
    document.querySelector(`#trace${suffix}`).textContent = traceText;
  }
}

function renderSource() {
  document.querySelector("#provenance").textContent =
    JSON.stringify(data.source, null, 2);
  document.querySelector("#reconciliation").textContent =
    JSON.stringify(data.reconciliation, null, 2);
  document.querySelector("#comparability").textContent = data.comparability;
}

function setupControls() {
  document.querySelector("#year").onchange = event => {
    year = event.target.value;
    render();
  };
  document.querySelector("#clear").onclick = () => {
    selectedSegment = "all";
    render();
  };
  const activateView = view => {
    for (const tab of document.querySelectorAll(".tabs button")) {
      const active = tab.dataset.view === view;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    }
    for (const section of document.querySelectorAll("[data-panel]")) {
      section.hidden = section.id !== view;
    }
    for (const link of document.querySelectorAll("[data-side-view]")) {
      const active =
        link.dataset.sideView === view ||
        (view !== "insights" && link.dataset.sideView === "overview");
      link.classList.toggle("active", active);
    }
  };
  for (const button of document.querySelectorAll(".tabs button")) {
    button.onclick = () => activateView(button.dataset.view);
  }
  for (const button of document.querySelectorAll("[data-side-view]")) {
    button.onclick = () => activateView(button.dataset.sideView);
  }
}

async function load() {
  setupControls();
  try {
    const [dataResponse, analysisResponse] = await Promise.all([
      fetch("/api/data"),
      fetch("/api/analysis"),
    ]);
    const [loadedData, analysis] = await Promise.all([
      dataResponse.json(),
      analysisResponse.json(),
    ]);
    if (!dataResponse.ok) throw new Error(loadedData.error || "財報資料載入失敗");
    if (!analysisResponse.ok) throw new Error(analysis.error || "單 Agent 分析載入失敗");
    data = loadedData;
    render();
    renderAnalysis(analysis);
    renderSource();
    document.querySelector("#loading").hidden = true;
  } catch (error) {
    document.querySelector("#loading").hidden = true;
    document.querySelector("#error").textContent =
      `${error.message}。請執行 Lab2/Code/analyze.py 並檢查 Python 服務。`;
  }
}

load();
