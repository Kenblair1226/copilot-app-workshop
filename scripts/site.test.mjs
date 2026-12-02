import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const site = path.join(root, "_site");

const README_DIRS = ["", "Lab1", "Lab2", "Appendix"];
// Common Simplified-only characters (encoded as Unicode escapes so this test file contains zero Simplified glyphs)
const SIMPLIFIED_ONLY_RE = new RegExp(
    "[" +
    "\\u7b80\\u4f53\\u6237\\u53d1\\u8bbe\\u8fd0\\u68c0\\u8ba1\\u56fe\\u8282\\u9875\\u9009\\u5f55\\u9a8c\\u6570\\u8d26" +
    "\\u89c8\\u95ed\\u5173\\u6001\\u6362\\u51fb\\u7f51\\u6807\\u663e\\u8f93\\u5199\\u590d\\u6267\\u8f7d\\u94fe\\u9519" +
    "\\u8bf7\\u786e\\u987b\\u8fdb\\u7ec4\\u9879\\u603b\\u8ba9\\u8bf4\\u7ed9\\u8fd9\\u4f1a\\u65f6\\u8fc7\\u52a8\\u5f00" +
    "\\u4e1a\\u52a1\\u51c0\\u6da6\\u8425\\u7b5b\\u90ae\\u5386\\u865a\\u7ec3\\u4e60\\u8bae\\u8bc1\\u8bb0\\u5b66\\u5b9e" +
    "\\u4e3a\\u4e2a\\u5bf9\\u6ca1\\u8fd8\\u5e05\\u5c06\\u9a6c\\u8f66\\u7ea2\\u76d8\\u62e9\\u70b9\\u73b0\\u8f6e\\u7ed3" +
    "]"
);

test("build outputs single-page bilingual manual, redirect, .nojekyll, and all 100 UI screenshots", async () => {
    await access(path.join(site, "index.html"));
    await access(path.join(site, "lab-manual", "index.html"));
    await access(path.join(site, ".nojekyll"));

    const srcImgs = (await readdir(path.join(site, "img", "lab-manual")))
        .filter(f => f.endsWith(".webp"))
        .sort();
    const repoImgs = (await readdir(path.join(root, "site", "img", "lab-manual")))
        .filter(f => f.endsWith(".webp"))
        .sort();

    assert.equal(repoImgs.length, 100, "expected 100 UI screenshots in site/img/lab-manual/");
    assert.deepEqual(srcImgs, repoImgs, "built _site/img/lab-manual/ must match source screenshots");

    const srcSetupImgs = (await readdir(path.join(site, "img", "setup")))
        .filter(f => /\.(?:png|jpe?g|webp)$/i.test(f))
        .sort();
    const repoSetupImgs = (await readdir(path.join(root, "site", "img", "setup")))
        .filter(f => /\.(?:png|jpe?g|webp)$/i.test(f))
        .sort();

    assert.equal(repoSetupImgs.length, 8, "expected 8 account-binding screenshots in site/img/setup/");
    assert.deepEqual(srcSetupImgs, repoSetupImgs, "built _site/img/setup/ must match source screenshots");

    const redirectHtml = await readFile(path.join(site, "lab-manual", "index.html"), "utf8");
    assert.match(redirectHtml, /location\.search/);
    assert.match(redirectHtml, /location\.hash/);
});

test("site contains only Traditional Chinese and English editions (no Simplified Chinese)", async () => {
    const html = await readFile(path.join(site, "index.html"), "utf8");

    assert.match(html, /data-set-lang="tw"/);
    assert.match(html, /data-set-lang="en"/);
    assert.doesNotMatch(html, /data-set-lang="cn"|data-lang="cn"/);
    assert.doesNotMatch(html, /\u7b80\u4f53\u4e2d\u6587|簡體中文/);
    assert.match(html, /<article class="edition" data-lang="tw" lang="zh-Hant"/);
    assert.match(html, /<article class="edition" data-lang="en" lang="en"/);

    // Strip script/style before checking visible prose for stray Simplified Chinese characters
    const visibleText = html
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ");
    const simpMatch = visibleText.match(SIMPLIFIED_ONLY_RE);
    assert.equal(simpMatch, null, `Found Simplified Chinese character in built manual: "${simpMatch?.[0]}"`);
});

test("site includes complete 3-OS command switcher (macOS, Linux, Windows)", async () => {
    const html = await readFile(path.join(site, "index.html"), "utf8");

    assert.match(html, /data-set-os="mac"/);
    assert.match(html, /data-set-os="linux"/);
    assert.match(html, /data-set-os="win"/);

    // Every edition must have mac, linux, and win command blocks
    const macBlocks = (html.match(/class="code cmd os-mac"/g) || []).length;
    const linuxBlocks = (html.match(/class="code cmd os-linux"/g) || []).length;
    const winBlocks = (html.match(/class="code cmd os-win"/g) || []).length;

    assert.ok(macBlocks >= 20, `expected >= 20 macOS command blocks, got ${macBlocks}`);
    assert.ok(linuxBlocks >= 20, `expected >= 20 Linux command blocks, got ${linuxBlocks}`);
    assert.ok(winBlocks >= 20, `expected >= 20 Windows command blocks, got ${winBlocks}`);
    assert.equal(macBlocks, winBlocks, "mac and win command block counts should stay balanced");

    // Verify Windows PowerShell venv activation & Python path exist
    assert.match(html, /\\\.venv\\Scripts\\python\.exe/);
    assert.match(html, /Set-ExecutionPolicy/);
    assert.match(html, /\.venv\/bin\/python/);
});

test("site has zero unresolved template tokens, zero broken internal links/images, and matched tw/en anchors", async () => {
    const html = await readFile(path.join(site, "index.html"), "utf8");

    assert.doesNotMatch(html, /<(?:shot|prompt|diagram|cmd)\b/);
    assert.doesNotMatch(html, /<!--(?:TW_BODY|EN_BODY)-->/);

    // Verify all img src and data-full attributes resolve to existing files in _site/
    const imgRefs = new Set();
    for (const m of html.matchAll(/(?:src|data-full)="(img\/lab-manual\/[^"]+)"/g)) {
        imgRefs.add(m[1]);
        await access(path.join(site, m[1]));
    }
    assert.equal(imgRefs.size, 100, "all 100 UI screenshot assets should be referenced in _site/index.html");

    const setupImgRefs = new Set();
    for (const m of html.matchAll(/src="(img\/setup\/[^"]+)"/g)) {
        setupImgRefs.add(m[1]);
        await access(path.join(site, m[1]));
    }
    assert.equal(setupImgRefs.size, 8, "all 8 account-binding screenshots should be referenced in _site/index.html");

    // Verify all internal hash links resolve to existing IDs
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
    for (const m of html.matchAll(/href="#([^"]+)"/g)) {
        assert.ok(ids.has(m[1]), `broken internal anchor href="#${m[1]}"`);
    }

    // Verify tw-* and en-* section anchors match 1-to-1
    const twIds = [...ids].filter(id => id.startsWith("tw-")).map(id => id.slice(3)).sort();
    const enIds = [...ids].filter(id => id.startsWith("en-")).map(id => id.slice(3)).sort();
    assert.ok(twIds.length >= 40, `expected >= 40 section anchors per language, got ${twIds.length}`);
    assert.deepEqual(twIds, enIds, "tw-* and en-* section anchor sets must match 1-to-1");

    // Verify SVG arrowhead markers have unique IDs (no duplicate IDs)
    const idList = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    const uniqueIds = new Set(idList);
    assert.equal(idList.length, uniqueIds.size, "HTML document must not contain duplicate id attributes");
});

test("site excludes removed video lab, third-party setup scripts, and private live-account details", async () => {
    const html = await readFile(path.join(site, "index.html"), "utf8");
    assert.match(html, /https:\/\/mykey\.itdnd\.us\//);
    assert.doesNotMatch(html, /HyperFrames|edge-tts|ffmpeg/i);
    assert.doesNotMatch(html, /bootstrap\.sh|setup\.sh|doctor\.py|packagefeedproxy/i);
    assert.doesNotMatch(html, /20 [\u4e2a個]忙碌事件/);
    assert.doesNotMatch(html, /live-calendar-sunday\.png/);
    assert.doesNotMatch(html, /verification\/native-ui/);
    await assert.rejects(access(path.join(site, "Appendix", "Code", "private")));
});

test("repository READMEs are Traditional Chinese + English only (no *.traditional.md) with matching time boxes and valid links", async () => {
    for (const dir of README_DIRS) {
        // Legacy *.traditional.md files must be removed
        await assert.rejects(access(path.join(root, dir, "README.traditional.md")));

        const twPath = path.join(root, dir, "README.md");
        const enPath = path.join(root, dir, "README.en.md");
        const [tw, en] = await Promise.all([readFile(twPath, "utf8"), readFile(enPath, "utf8")]);

        // Language switch header
        assert.match(tw, /\[繁體中文\]\(README\.md\) \| \[English\]\(README\.en\.md\)/, `${dir || "root"}/README.md switch`);
        assert.match(en, /\[繁體中文\]\(README\.md\) \| \[English\]\(README\.en\.md\)/, `${dir || "root"}/README.en.md switch`);

        // Zero Simplified Chinese in zh-TW and EN READMEs
        const twSimp = tw.match(SIMPLIFIED_ONLY_RE);
        assert.equal(twSimp, null, `${dir || "root"}/README.md contains Simplified character: "${twSimp?.[0]}"`);
        const enSimp = en.match(SIMPLIFIED_ONLY_RE);
        assert.equal(enSimp, null, `${dir || "root"}/README.en.md contains Simplified character: "${enSimp?.[0]}"`);

        // Must include both macOS/Linux and Windows PowerShell commands + UI screenshots
        for (const [label, content] of [["README.md", tw], ["README.en.md", en]]) {
            assert.match(content, /macOS/i, `${dir || "root"}/${label} missing macOS commands`);
            assert.match(content, /Linux/i, `${dir || "root"}/${label} missing Linux commands`);
            assert.match(content, /Windows/i, `${dir || "root"}/${label} missing Windows commands`);
            assert.match(content, /PowerShell/i, `${dir || "root"}/${label} missing PowerShell commands`);
            assert.match(content, /site\/img\/lab-manual\/[^)]+\.webp/, `${dir || "root"}/${label} missing App UI screenshots`);

            // Verify every local markdown link/image path resolves on disk
            for (const m of content.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
                const rawTarget = m[1].trim();
                if (/^(?:https?:|mailto:|#)/i.test(rawTarget)) continue;
                const filePart = rawTarget.split("#")[0];
                if (!filePart) continue;
                const resolved = path.resolve(path.join(root, dir), filePart);
                await access(resolved);
            }

            // Exclude removed content and private live-account details
            assert.doesNotMatch(content, /HyperFrames|edge-tts|ffmpeg/i, `${dir || "root"}/${label}`);
            assert.doesNotMatch(content, /20 [\u4e2a個]忙碌事件|live-calendar-sunday\.png|verification\/native-ui/, `${dir || "root"}/${label}`);
        }
    }

    // Time boxes: Lab 1 (35 min) + Lab 2 (45 min) = 80 min core; + Appendix (55 min) = 135 min total
    const lab1Tw = await readFile(path.join(root, "Lab1", "README.md"), "utf8");
    const lab2Tw = await readFile(path.join(root, "Lab2", "README.md"), "utf8");
    const appTw = await readFile(path.join(root, "Appendix", "README.md"), "utf8");
    assert.equal(Number(lab1Tw.match(/預計 \*\*(\d+) 分鐘\*\*/)?.[1]), 35);
    assert.equal(Number(lab2Tw.match(/預計 \*\*(\d+) 分鐘\*\*/)?.[1]), 45);
    assert.equal(Number(appTw.match(/預計 \*\*(\d+) 分鐘\*\*/)?.[1]), 55);

    const lab1En = await readFile(path.join(root, "Lab1", "README.en.md"), "utf8");
    const lab2En = await readFile(path.join(root, "Lab2", "README.en.md"), "utf8");
    const appEn = await readFile(path.join(root, "Appendix", "README.en.md"), "utf8");
    assert.equal(Number(lab1En.match(/Time box: \*\*(\d+) minutes\*\*/)?.[1]), 35);
    assert.equal(Number(lab2En.match(/Time box: \*\*(\d+) minutes\*\*/)?.[1]), 45);
    assert.equal(Number(appEn.match(/Time box: \*\*(\d+) minutes\*\*/)?.[1]), 55);
});

test("all repository code, data, and docs contain zero Simplified Chinese or Simplified locale tags", async () => {
    const SKIP_DIRS = new Set([".git", "_site", "node_modules", ".venv", "__pycache__", ".pytest_cache", ".playwright-mcp"]);
    const TEXT_EXTS = new Set([".md", ".html", ".htm", ".js", ".mjs", ".css", ".py", ".json", ".txt", ".yml", ".yaml"]);
    const SIMPLIFIED_LOCALE_RE = new RegExp("\\bzh[-_]" + "CN\\b", "i");

    async function walk(dir) {
        const entries = await readdir(dir, { withFileTypes: true });
        const files = [];
        for (const entry of entries) {
            if (SKIP_DIRS.has(entry.name)) continue;
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                files.push(...(await walk(full)));
            } else if (TEXT_EXTS.has(path.extname(entry.name).toLowerCase())) {
                files.push(full);
            }
        }
        return files;
    }

    const files = await walk(root);
    for (const file of files) {
        const rel = path.relative(root, file);
        const text = await readFile(file, "utf8");
        const simp = text.match(SIMPLIFIED_ONLY_RE);
        assert.equal(simp, null, `${rel} contains Simplified Chinese character: "${simp?.[0]}"`);
        assert.doesNotMatch(text, SIMPLIFIED_LOCALE_RE, `${rel} contains Simplified Chinese locale tag`);
    }
});


