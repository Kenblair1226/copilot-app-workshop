# 从一个想法，到一个工作助理

[简体中文](README.md) | [繁體中文](README.traditional.md)

## GitHub Copilot App 动手实验 · Python 版

欢迎加入虚构的「晨光创意工作室」。你不是程序员，而是负责团队活动、业务分析与每周安排的业务同事。接下来的核心动手实验（以及一份选做附录），会带你从“把需求说清楚”走到“让单 Agent 讲清财报”，在时间充裕时再延伸到“让多个 Agent 分工协作”。

**这里的 Copilot 是 GitHub Copilot App，不是 Microsoft 365 Copilot。** 不要求计算机专业背景，但需要按步骤打开终端、复制命令，并核对执行结果。

**核心课程时长：80 分钟（约 1.5 小时）**，两个核心 Lab 按 35 + 45 分钟安排，留出充足时间进行课前核对、实作与交流；时间充裕或课后进阶时，可继续完成 **Appendix（55 分钟，合计 135 分钟）**。

| 章节 | 类型 | 建议时间 | 你的委托 | 新学到的 App 能力 | 交付作品 |
|---|---|---:|---|---|---|
| [Lab 0](#lab-0-课前准备与行前提醒) | 课前准备 | 约 15 分钟（课前） | 完成环境与权限预检 | 安装登录、模型权限、Python 环境、Open local folder | 就绪的本地环境与能力探测记录 |
| [Lab 1](Lab1/README.md) | 核心实验 | 35 分钟 | 为团队做一个中国象棋小游戏 | 本地文件夹、会话、模型、Autopilot、反馈与验证 | HTML 游戏 + Python 规则引擎 |
| [Lab 2](Lab2/README.md) | 核心实验 | 45 分钟 | 向同事讲清微软财报 | SDK、单 Agent、来源约束、分析视图 | Power BI 风格财报页面 + Python 单 Agent |
| [Appendix](Appendix/README.md) | 附录（选做） | 55 分钟 | 把邮件和会议整理成本周待办 | 多 Agent 分工、Canvas 扩展、权限与持久化 | Python 工作助理 + Canvas 薄适配器 |
| **合计** | **核心 / 含附录** | **80 分钟 / 135 分钟** |  |  |  |

所有实验的目标模型都是 **GPT-6 Luna**，SDK 中的准确 ID 是 `gpt-6-luna`。不能用页面上写着模型名称，来代替实际模型调用证明。本课程的真实调用记录保存在各目录的 `Code/` 中。

## Lab 0 课前准备与行前提醒

> **行前提醒：** 请尽量在开课前完成以下准备（约 10–15 分钟），避免现场下载依赖或排查账号权限占用核心 Lab 实作时间。

### 课前必读提醒事项

- [ ] **确认使用正确的产品**：本课程使用 **GitHub Copilot App**（桌面客户端），**不是** Microsoft 365 Copilot，也不是浏览器聊天窗口。
- [ ] **提前确认 GPT-6 Luna 模型权限**：登录 GitHub Copilot App 后，打开模型选择器确认能看到 **GPT-6 Luna**（SDK ID 为 `gpt-6-luna`）。如果没有，请先解决账号或组织的模型权限，**不要悄悄换成另一个模型继续当作本实验通过**。
- [ ] **App 与 Copilot CLI 需分别确认登录**：GitHub Copilot App 已登录不代表 Copilot CLI / Python SDK 也已完成登录；如未登录请提前执行 `copilot login`，切勿把密码或令牌粘贴到提示词、代码或截图中。
- [ ] **提前装好 Python 环境与 Playwright Chromium**：创建 `.venv`、安装 `requirements.txt` 与下载 Chromium 需要稳定网络和数分钟时间，建议课前执行并跑通 `python tools/probe.py`。
- [ ] **注意本地文件夹会话的覆盖风险**：本课程用 **Open local folder** 打开课程根目录，**不会自动创建 Git 分支或隔离 worktree**。请按顺序为每个 Lab 新建独立会话，并在提示词中约束只修改对应目录（`Lab1/Code/`、`Lab2/Code/`、`Appendix/Code/`），避免多个会话同时改写同一文件。
- [ ] **选做 Appendix 的隐私与组织政策提醒**：附录（多 Agent 与 Canvas）默认使用明确标注的虚构练习资料；若计划延伸体验本人 Outlook 实操，请先确认组织数据政策，只采集本人明确选定的内容并在人工脱敏后执行。

### 1. 准备工具与检查版本

在自己的电脑上安装 GitHub Copilot App，并用有 Copilot 权限的账号登录，同时准备 **Python 3.11+** 与 **Copilot CLI**。不同系统与工具版本可能有差异，开始前请运行版本预检命令。

打开系统终端，进入本课程文件夹。后文出现的命令，除明确写出 `cd` 的片段外，**都在包含本 README 的课程根目录执行**。

```bash
python3 --version
copilot --version
```

如 Copilot CLI 尚未登录，运行 `copilot login` 并在它打开的官方页面完成登录。不要把密码或令牌粘贴到提示词、代码或截图中。App 和 SDK 的登录状态需要分别确认，不能假设一个成功就代表另一个也成功。

### 2. 建立 Python 环境

macOS / Linux：

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt --index-url https://packagefeedproxy.microsoft.io/pypi/simple/
python -m playwright install chromium
python tools/probe.py
```

Windows PowerShell 的前两条改为：

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

如果 PowerShell 组织策略禁止激活，不要修改组织策略；可直接使用 `.\.venv\Scripts\python.exe` 替代后文的 `python`。

**通过条件：** `verification/capabilities.json` 中有 `gpt-6-luna`，命令没有认证错误。若提示权限或登录错误，先处理错误再继续。

### 3. 在 App 打开课程

在 App 的 **Sessions** 旁点 **+**，选择 **Open local folder**，打开整个课程根目录。按顺序完成核心 Lab（时间充裕再做 Appendix），每个实验新建一个会话，并在提示词中约束只修改相应目录的 `Code/`。

这是本地文件夹实验，**没有自动创建 Git 分支或隔离 worktree**。不要让多个会话同时修改同一文件。App 标签和按钮随版本变化时，以 [官方会话文档](https://docs.github.com/en/copilot/how-tos/github-copilot-app/agent-sessions) 和当前 `/` 命令列表为准。

## 课程演示范围

每个实验都配有可运行的 Python 代码和明确的验收步骤；公开页面使用虚构练习数据和经过筛选的作品截图。

| 范围 | 课程内容 |
|---|---|
| Lab 1 | Python 象棋规则引擎与浏览器小游戏；按步骤检查走棋、悔棋和重开 |
| Lab 2 | 基于 Microsoft FY2025 年报数据的 Python 分析和交互式经营观察室 |
| Appendix（选做） | 用明确标注的虚构邮件与日历资料练习多 Agent、排程和 Canvas 工作流 |
| 个人账户资料 | 真实邮箱、日历和账户登录只属于学员本地授权实操；不包含在公开演示中 |
| Canvas | SDK 协议、扩展注册和 App 原生侧栏是不同验收面；请按当前 App 能力分别检查 |

公开页面只发布课程说明、源码和筛选后的教学截图。本机运行日志、个人账户资料和私人截图不属于课程公开材料。

## 四个词，先弄明白

| 名词 | 用日常工作理解 |
|---|---|
| Plan | 先交方案；你看清楚做什么、用什么资料、如何验收，再批准 |
| Autopilot | 方案明确后，让助理连续执行；不代表可以忽略账号权限、数据保护或组织政策 |
| Agent / SDK | Agent 是带职责的助理；SDK 是让 Python 程序调用它的工具箱，不是另一个聊天窗口 |
| Canvas | App 旁边的交互工作面；它的网页渲染内容和 Canvas 注册协议不是同一回事 |

**Python 统一约定：** 后端、计算、Agent、采集、排程、测试与运行入口使用 Python。浏览器交互仍需要少量 HTML/CSS/JavaScript。App 扩展的官方入口必须是 `extension.mjs`，Appendix 的该入口仅做注册和转发，不在 JavaScript 中实现业务逻辑。

## 目录与证据

```text
Lab1/README.md       Lab1/Code/       Lab1/screenshots/       （核心实验 1）
Lab2/README.md       Lab2/Code/       Lab2/screenshots/       （核心实验 2）
Appendix/README.md   Appendix/Code/   Appendix/screenshots/   （附录·选做）
tools/               共享 Python 工具
tests/               业务规则测试
```

`01-execution-record.png` 是 **真实 JSON 记录渲染后的浏览器截图**，不是伪造的 App 模式选择截图。各 README 每步都会注明图片的性质；需要学员补拍的 App 原生图片单独列出，不能用运行记录替换。

公开 Pages 构建只复制各实验的虚构演示截图；本机验收报告及个人账户截图不会发布。

## 讲师复核

核心依赖安装完成后，可以重复执行：

```bash
python -m pytest -q tests/test_labs.py
python Appendix/Code/canvas_smoke.py
python tools/verify.py
```

第三条会启动短期本地服务、验证全部作品、保存截图，然后关闭自己启动的服务；**不是启动后就永久在线**。学员体验时请按各目录的 `app.py` 命令启动，并保持终端开启。

真实扩展的验证见 Appendix，需要先从当前 `extensions_manage guide` 获取 SDK 路径。`tools/verify.py` 不读取真实 Outlook，不自动重跑收费模型调用，也不把私人数据写进截图。

模型调用与网络下载会消耗时间和额度。已有 `generation.json`、`analysis.json`、`plan.json` 是此次运行结果；重新调用时措辞可能不同，验收应看约束与功能，不要求逐字相同。
