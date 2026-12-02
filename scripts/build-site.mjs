import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manualDir = path.join(root, "site", "manual");
const promptsDir = path.join(manualDir, "prompts");
const imgSrcDir = path.join(root, "site", "img", "lab-manual");
const setupImgSrcDir = path.join(root, "site", "img", "setup");
const outDir = path.join(root, "_site");

const UI = {
    tw: {
        copy: "複製",
        done: "已複製",
        failed: "請手動選取複製",
        full: "檢視完整視窗",
        prompt: "提示詞",
    },
    en: {
        copy: "Copy",
        done: "Copied",
        failed: "Select to copy",
        full: "Show the full window",
        prompt: "Prompt",
    },
};

// Architecture diagrams: columns left-to-right.
// Node tuple: [id, kind, twTitle, twSub, enTitle, enSub]
// Edge tuple: [fromId, toId, twLabel, enLabel]
const DIAGRAMS = {
    "lab1-logic": {
        cols: [
            [["you", "person", "學員", "撰寫規格 · 點擊驗收", "Learner", "writes brief · clicks to verify"]],
            [["app", "app", "Copilot App 會話", "Autopilot · MAI-Code-2", "Copilot App session", "Autopilot · MAI-Code-2"]],
            [
                ["files", "code", "Lab1/Code", "讀程式 · 改頁面 · 補測試", "Lab1/Code", "reads code · edits UI · tests"],
                ["pw", "code", "Playwright", "真實點擊驗證", "Playwright", "real click verification"],
            ],
            [["game", "out", "瀏覽器中的象棋", "127.0.0.1:8011", "Chess in browser", "127.0.0.1:8011"]],
        ],
        edges: [
            ["you", "app", "提示詞", "prompt"],
            ["app", "files", "", ""],
            ["app", "pw", "", ""],
            ["files", "game", "app.py", "app.py"],
            ["pw", "game", "", ""],
        ],
    },
    "lab1-code": {
        cols: [
            [
                ["gen", "code", "generate.py", "請 MAI-Code-2 生成頁面外殼", "generate.py", "asks MAI-Code-2 for page shell"],
                ["agent", "code", "tools/agent.py", "受限的 SDK 會話", "tools/agent.py", "locked-down SDK session"],
            ],
            [["cli", "model", "Copilot CLI", "stdio · mai-code-2", "Copilot CLI", "stdio · mai-code-2"]],
            [
                ["html", "data", "generated.html", "頁面外殼 + app.js", "generated.html", "page shell + app.js"],
                ["app", "code", "app.py", "tools/web.py · /api/*", "app.py", "tools/web.py · /api/*"],
            ],
            [["game", "code", "xiangqi.Game", "規則 · 將軍 · 悔棋", "xiangqi.Game", "rules · check · undo"]],
        ],
        edges: [
            ["gen", "cli", "", ""],
            ["agent", "cli", "", ""],
            ["cli", "html", "JSON", "JSON"],
            ["html", "app", "點擊", "clicks"],
            ["app", "game", "合法落點", "legal moves"],
        ],
    },
    "lab2-logic": {
        cols: [
            [["ar", "data", "微軟 2025 年報", "官方網站表格", "Microsoft AR 2025", "official tables"]],
            [["py", "code", "Python 對帳", "營收 · 利益 · 分部加總", "Python reconciles", "revenue · income · sums"]],
            [["agent", "app", "單一分析 Agent", "只解釋已核對數字", "One analysis agent", "explains given figures only"]],
            [["dash", "out", "經營觀察室", "127.0.0.1:8013", "Finance Observatory", "127.0.0.1:8013"]],
        ],
        edges: [
            ["ar", "py", "", ""],
            ["py", "agent", "核對數值", "numbers"],
            ["agent", "dash", "3 條觀察", "3 findings"],
            ["py", "dash", "", ""],
        ],
    },
    "lab2-code": {
        cols: [
            [["fetch", "code", "tools/fetch_sources.py", "擷取表格 · 寫入 sha256", "tools/fetch_sources.py", "tables · sha256"]],
            [["fin", "code", "finance.py", "dataset() · view()", "finance.py", "dataset() · view()"]],
            [
                ["an", "code", "analyze.py", "單會話 · 無子 Agent", "analyze.py", "one session · no sub-agents"],
                ["json", "data", "analysis.json", "觀察內容 + 會話軌跡", "analysis.json", "findings + trace"],
            ],
            [["app", "code", "app.py", "/api/data · /api/analysis", "app.py", "/api/data · /api/analysis"]],
        ],
        edges: [
            ["fetch", "fin", "tables.json", "tables.json"],
            ["fin", "an", "", ""],
            ["an", "json", "", ""],
            ["fin", "app", "", ""],
            ["json", "app", "", ""],
        ],
    },
    "appendix-logic": {
        cols: [
            [
                ["mail", "data", "虛構郵件", "3 封 · 固定時鐘", "Fictional mail", "3 messages · fixed clock"],
                ["cal", "data", "虛構行事曆", "3 場會議", "Fictional calendar", "3 meetings"],
            ],
            [
                ["triage", "app", "郵件整理員", "獨立會話 1", "Mail triage", "session 1"],
                ["reader", "app", "行事曆觀察員", "獨立會話 2", "Calendar reader", "session 2"],
            ],
            [["planner", "app", "每週規劃員", "獨立會話 3 · 僅排序", "Weekly planner", "session 3 · ranks only"]],
            [["board", "out", "本週行動清單", "網頁 + App Canvas", "Weekly action list", "web page + App Canvas"]],
        ],
        edges: [
            ["mail", "triage", "", ""],
            ["cal", "reader", "", ""],
            ["triage", "planner", "待辦 + 原文", "tasks + quotes"],
            ["reader", "planner", "會議", "meetings"],
            ["planner", "board", "Python 排程", "Python schedules"],
        ],
    },
    "appendix-code": {
        cols: [
            [["demo", "code", "collect_demo.py", "Playwright 讀訓練頁", "collect_demo.py", "Playwright reads fixture"]],
            [
                ["plan", "code", "plan.py", "三會話 · 校驗原文證據", "plan.py", "3 sessions · checks quotes"],
                ["sched", "code", "schedule.py", "本週 · 時區 · 避開撞會", "schedule.py", "week · tz · avoids clashes"],
            ],
            [["json", "data", "output/plan.json", "store.py 原子持久化", "output/plan.json", "persisted by store.py"]],
            [
                ["app", "code", "app.py :8014", "網頁互動介面", "app.py :8014", "web UI"],
                ["ext", "code", "extension.mjs", "bridge.py · install_canvas.py", "extension.mjs", "bridge.py · install_canvas.py"],
            ],
        ],
        edges: [
            ["demo", "plan", "collected-demo.json", "collected-demo.json"],
            ["plan", "sched", "", ""],
            ["plan", "json", "", ""],
            ["sched", "json", "", ""],
            ["json", "app", "", ""],
            ["json", "ext", "complete", "complete"],
        ],
    },
};

const NODE_STYLE = {
    person: { fill: "#FFFFFF", stroke: "#2A1E4A", text: "#2A1E4A", dash: "4 3" },
    app: { fill: "#2A1E4A", stroke: "#2A1E4A", text: "#FFFFFF", dash: "" },
    model: { fill: "#ECE8F2", stroke: "#4A3D6E", text: "#2A1E4A", dash: "" },
    code: { fill: "#FFFFFF", stroke: "#C5BCD0", text: "#2A1E4A", dash: "" },
    data: { fill: "#F9F8F4", stroke: "#C5BCD0", text: "#2A1E4A", dash: "2 3" },
    out: { fill: "#F4F2EC", stroke: "#2A1E4A", text: "#2A1E4A", dash: "" },
};

function escapeHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
}

function escapeAttr(text) {
    return escapeHtml(text).replaceAll('"', "&quot;");
}

function renderDiagram(key, lang) {
    const spec = DIAGRAMS[key];
    if (!spec) throw new Error(`Unknown diagram key: ${key}`);

    const w = 186;
    const h = 62;
    const gx = 124;
    const gy = 26;
    const pad = 18;
    const maxRows = Math.max(...spec.cols.map(col => col.length));
    const height = pad * 2 + maxRows * h + (maxRows - 1) * gy + 18;
    const width = pad * 2 + spec.cols.length * w + (spec.cols.length - 1) * gx;

    const pos = new Map();
    spec.cols.forEach((col, ci) => {
        const total = col.length * h + (col.length - 1) * gy;
        const top = (height - total) / 2;
        col.forEach((node, ri) => {
            pos.set(node[0], { x: pad + ci * (w + gx), y: top + ri * (h + gy), node });
        });
    });

    const markerId = `ah-${lang}-${key}`;
    const parts = [
        `<svg class="dg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeAttr(key)}" xmlns="http://www.w3.org/2000/svg">`,
        `<defs><marker id="${markerId}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">`,
        `<path d="M0 0L10 5L0 10z" fill="#4A3D6E"/></marker></defs>`,
    ];
    const labels = [];

    for (const [fromId, toId, twLabel, enLabel] of spec.edges) {
        const a = pos.get(fromId);
        const b = pos.get(toId);
        const label = lang === "tw" ? twLabel : enLabel;
        let x1;
        let y1;
        let x2;
        let y2;
        if (a.x === b.x) {
            x1 = a.x + w / 2;
            y1 = a.y + h;
            x2 = b.x + w / 2;
            y2 = b.y;
        } else {
            x1 = a.x + w;
            y1 = a.y + h / 2;
            x2 = b.x;
            y2 = b.y + h / 2;
        }
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        parts.push(
            `<path d="M${Math.round(x1)} ${Math.round(y1)} C${Math.round(mx)} ${Math.round(y1)} ${Math.round(mx)} ${Math.round(y2)} ${Math.round(x2 - 2)} ${Math.round(y2)}" fill="none" stroke="#8B82A0" stroke-width="1.4" marker-end="url(#${markerId})"/>`
        );
        if (label) {
            labels.push(`<text x="${Math.round(mx)}" y="${Math.round(my - 7)}" class="el">${escapeHtml(label)}</text>`);
        }
    }

    for (const { x, y, node } of pos.values()) {
        const [, kind, twTitle, twSub, enTitle, enSub] = node;
        const title = lang === "tw" ? twTitle : enTitle;
        const sub = lang === "tw" ? twSub : enSub;
        const st = NODE_STYLE[kind];
        const dash = st.dash ? ` stroke-dasharray="${st.dash}"` : "";
        parts.push(`<rect x="${Math.round(x)}" y="${Math.round(y)}" width="${w}" height="${h}" rx="10" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.3"${dash}/>`);
        parts.push(`<text x="${Math.round(x + w / 2)}" y="${Math.round(y + 26)}" class="nt" fill="${st.text}">${escapeHtml(title)}</text>`);
        parts.push(`<text x="${Math.round(x + w / 2)}" y="${Math.round(y + 45)}" class="ns" fill="${st.text}">${escapeHtml(sub)}</text>`);
    }

    parts.push(...labels, "</svg>");
    return `<figure class="diagram"><div class="dg-scroll">${parts.join("")}</div></figure>`;
}

async function renderEdition(rawBody, lang, availableImgs, availableSetupImgs) {
    const ui = UI[lang];

    // Prefix section/heading IDs and intra-page anchors before injecting SVGs so SVG marker IDs stay exact.
    let body = rawBody
        .replace(/id="([^"]+)"/g, (_, id) => `id="${lang}-${id}"`)
        .replace(/href="#([^"]+)"/g, (_, id) => `href="#${lang}-${id}"`);

    body = body.replace(/<shot n="([^"]+)"(\s+portrait)?>([\s\S]*?)<\/shot>/g, (_, name, portraitAttr, rawCap) => {
        const cap = rawCap.trim();
        const altText = cap.replace(/<[^>]+>/g, "").trim() || name;
        const capHtml = cap ? `<figcaption>${cap}</figcaption>` : "";
        const extraClass = portraitAttr ? " portrait" : "";
        if (name.startsWith("setup/")) {
            const fileName = name.slice("setup/".length);
            if (!availableSetupImgs.has(fileName)) {
                throw new Error(`Missing screenshot for <shot n="${name}"> in site/img/setup/`);
            }
            return `<figure class="shot${extraClass}"><img src="img/setup/${fileName}" alt="${escapeAttr(altText)}" loading="lazy">${capHtml}</figure>`;
        }
        const focusName = `${name}-focus.webp`;
        const fullName = `${name}-full.webp`;
        const hasFocus = availableImgs.has(focusName);
        const hasFull = availableImgs.has(fullName);
        if (!hasFocus && !hasFull) {
            throw new Error(`Missing screenshot for <shot n="${name}"> in site/img/lab-manual/`);
        }
        const mainName = hasFocus ? focusName : fullName;
        const fullHtml = hasFocus && hasFull
            ? `<details class="full"><summary>${ui.full}</summary><img src="img/lab-manual/${fullName}" alt="${escapeAttr(altText)}" loading="lazy"></details>`
            : "";
        return `<figure class="shot${extraClass}"><img src="img/lab-manual/${mainName}" alt="${escapeAttr(altText)}" loading="lazy">${capHtml}${fullHtml}</figure>`;
    });

    const promptMatches = [...body.matchAll(/<prompt k="([^"]+)"><\/prompt>/g)];
    for (const match of promptMatches) {
        const key = match[1];
        const promptPath = path.join(promptsDir, `${key}.${lang}.txt`);
        const promptText = (await readFile(promptPath, "utf8")).trim();
        const block =
            `<div class="code prompt"><div class="head"><span>${ui.prompt}</span>` +
            `<button type="button" class="copy" data-done="${escapeAttr(ui.done)}" data-failed="${escapeAttr(ui.failed)}">${ui.copy}</button></div>` +
            `<pre>${escapeHtml(promptText)}</pre></div>`;
        body = body.replace(match[0], () => block);
    }

    body = body.replace(/<cmd(?: os="(mac|linux|win)")?>([\s\S]*?)<\/cmd>/g, (_, onlyOs, inner) => {
        const macMatch = inner.match(/<mac>([\s\S]*?)<\/mac>/);
        const linuxMatch = inner.match(/<linux>([\s\S]*?)<\/linux>/);
        const winMatch = inner.match(/<win>([\s\S]*?)<\/win>/);
        const blocks = [];
        if (macMatch || linuxMatch || winMatch) {
            if (macMatch) blocks.push(["mac", "macOS", macMatch[1]]);
            if (linuxMatch) blocks.push(["linux", "Linux", linuxMatch[1]]);
            if (winMatch) blocks.push(["win", "Windows PowerShell", winMatch[1]]);
        } else if (onlyOs === "mac") {
            blocks.push(["mac", "macOS", inner]);
        } else if (onlyOs === "linux") {
            blocks.push(["linux", "Linux", inner]);
        } else if (onlyOs === "win") {
            blocks.push(["win", "Windows PowerShell", inner]);
        } else {
            blocks.push(["all", "macOS · Linux · Windows", inner]);
        }
        return blocks
            .map(([cls, label, text]) =>
                `<div class="code cmd os-${cls}"><div class="head"><span>${label}</span>` +
                `<button type="button" class="copy" data-done="${escapeAttr(ui.done)}" data-failed="${escapeAttr(ui.failed)}">${ui.copy}</button></div>` +
                `<pre>${escapeHtml(text.replace(/^\r?\n|\r?\n$/g, ""))}</pre></div>`
            )
            .join("");
    });

    body = body.replace(/<out label="([^"]+)">([\s\S]*?)<\/out>/g, (_, label, inner) =>
        `<div class="code output"><div class="head"><span>${escapeHtml(label)}</span></div>` +
        `<pre>${escapeHtml(inner.replace(/^\r?\n|\r?\n$/g, ""))}</pre></div>`
    );

    body = body.replace(/<diagram k="([^"]+)"><\/diagram>/g, (_, key) => renderDiagram(key, lang));

    return body;
}

function buildToc(body) {
    const items = [];
    for (const match of body.matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)) {
        const [, level, id, inner] = match;
        const text = inner.replace(/<[^>]+>/g, "").trim();
        items.push(`<li class="l${level}"><a href="#${id}">${escapeHtml(text)}</a></li>`);
    }
    return `<ol>${items.join("")}</ol>`;
}

function renderRedirectPage() {
    return `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<title>Redirecting to GitHub Copilot App Learner Manual…</title>
<meta http-equiv="refresh" content="0; url=../">
<script>location.replace("../" + location.search + location.hash);</script>
</head>
<body><p>Redirecting to <a href="../">GitHub Copilot App Learner Manual</a>…</p></body>
</html>
`;
}

async function ensureSafeOutput() {
    if (!outDir.startsWith(`${root}${path.sep}`)) {
        throw new Error("Refusing to clean an output path outside the repository.");
    }
    await rm(outDir, { recursive: true, force: true });
    await mkdir(path.join(outDir, "img", "lab-manual"), { recursive: true });
    await mkdir(path.join(outDir, "img", "setup"), { recursive: true });
    await mkdir(path.join(outDir, "lab-manual"), { recursive: true });
}

await ensureSafeOutput();

const imgFiles = (await readdir(imgSrcDir)).filter(file => file.endsWith(".webp")).sort();
const availableImgs = new Set(imgFiles);
const setupImgFiles = (await readdir(setupImgSrcDir))
    .filter(file => /\.(?:png|jpe?g|webp)$/i.test(file))
    .sort();
const availableSetupImgs = new Set(setupImgFiles);
await Promise.all([
    ...imgFiles.map(file => copyFile(path.join(imgSrcDir, file), path.join(outDir, "img", "lab-manual", file))),
    ...setupImgFiles.map(file => copyFile(path.join(setupImgSrcDir, file), path.join(outDir, "img", "setup", file))),
]);

const [template, twSource, enSource] = await Promise.all([
    readFile(path.join(manualDir, "template.html"), "utf8"),
    readFile(path.join(manualDir, "zh-TW.html"), "utf8"),
    readFile(path.join(manualDir, "en.html"), "utf8"),
]);

const twBody = await renderEdition(twSource, "tw", availableImgs, availableSetupImgs);
const enBody = await renderEdition(enSource, "en", availableImgs, availableSetupImgs);

const editions = [
    `<article class="edition" data-lang="tw" lang="zh-Hant" hidden>${twBody}</article>`,
    `<article class="edition" data-lang="en" lang="en" hidden>${enBody}</article>`,
].join("\n");

const tocs = [
    `<nav class="toc" data-lang="tw" hidden>${buildToc(twBody)}</nav>`,
    `<nav class="toc" data-lang="en" hidden>${buildToc(enBody)}</nav>`,
].join("\n");

const indexHtml = template
    .replace("<!--EDITIONS-->", () => editions)
    .replace("<!--TOCS-->", () => tocs);

await Promise.all([
    writeFile(path.join(outDir, "index.html"), indexHtml, "utf8"),
    writeFile(path.join(outDir, "lab-manual", "index.html"), renderRedirectPage(), "utf8"),
    writeFile(path.join(outDir, ".nojekyll"), "", "utf8"),
]);

const kb = Math.round(Buffer.byteLength(indexHtml, "utf8") / 1024);
console.log(`Built bilingual (zh-TW / en) 3-OS manual at _site/index.html (${kb} KB) with ${imgFiles.length} UI screenshots and ${setupImgFiles.length} setup screenshots.`);
