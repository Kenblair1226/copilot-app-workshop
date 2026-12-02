"""Install the Canvas extension into the current local session only.

By default the session is found automatically: a folder under
<COPILOT_HOME>/session-state whose workspace.yaml points at this course root,
that holds an in-use lock of a running process, and whose event log was
written most recently (the session running this command). An explicit
--session-id still works. Nothing is installed into the global directory.
"""
import argparse
import ctypes
import json
import os
import shutil
import sys
from pathlib import Path
from uuid import UUID

ROOT = Path(__file__).resolve().parent
COURSE_ROOT = ROOT.parents[1]
# Two live sessions written within this many seconds of each other are
# treated as a tie rather than guessing between them.
TIE_SECONDS = 5
PROCESS_QUERY_LIMITED_INFORMATION = 0x1000
STILL_ACTIVE = 259
ERROR_ACCESS_DENIED = 5


def copilot_home():
    return Path(os.environ.get("COPILOT_HOME", Path.home() / ".copilot"))


def normalize_path(raw):
    text = str(raw)
    if text.startswith("\\\\?\\UNC\\"):
        text = "\\\\" + text[8:]
    elif text.startswith("\\\\?\\"):
        text = text[4:]
    return os.path.normcase(str(Path(text).resolve()))


def workspace_cwd(session):
    """Read the cwd line of workspace.yaml without a YAML dependency."""
    try:
        for line in (session / "workspace.yaml").read_text(encoding="utf-8").splitlines():
            if line.startswith("cwd:"):
                return line.split(":", 1)[1].strip().strip("'\"")
    except OSError:
        return None
    return None


def pid_alive(pid):
    if pid <= 0:
        return False
    if os.name == "nt":
        kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
        handle = kernel32.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, False, pid)
        if not handle:
            return ctypes.get_last_error() == ERROR_ACCESS_DENIED
        try:
            code = ctypes.c_ulong()
            if not kernel32.GetExitCodeProcess(handle, ctypes.byref(code)):
                return False
            return code.value == STILL_ACTIVE
        finally:
            kernel32.CloseHandle(handle)
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True  # exists, owned by someone else
    except OSError:
        return False
    return True


def has_live_lock(session, alive=pid_alive):
    for lock in session.glob("inuse.*.lock"):
        parts = lock.name.split(".")
        if len(parts) == 3 and parts[1].isdigit() and alive(int(parts[1])):
            return True
    return False


def last_activity(session):
    times = [p.stat().st_mtime for p in (session / "events.jsonl", session / "workspace.yaml") if p.exists()]
    return max(times, default=session.stat().st_mtime)


def find_session(home=None, course_root=COURSE_ROOT, alive=pid_alive):
    """Return the UUID of the live session working in course_root."""
    state = (home or copilot_home()) / "session-state"
    if not state.is_dir():
        raise ValueError(f"找不到 {state}。請在 Copilot App 的本機會話裡執行本命令。")
    root = normalize_path(course_root)
    candidates = []
    for session in state.iterdir():
        try:
            UUID(session.name)
        except ValueError:
            continue
        if not any(session.glob("inuse.*.lock")):
            continue
        cwd = workspace_cwd(session)
        if not cwd:
            continue
        try:
            if normalize_path(cwd) != root:
                continue
        except OSError:
            continue
        if has_live_lock(session, alive):
            candidates.append((last_activity(session), session.name))
    if not candidates:
        raise ValueError(
            f"沒有找到正在 {Path(course_root).resolve()} 中執行的本機會話。"
            "請在 App 中用 Run on: This computer、Where to work: Current checkout 開啟課程根目錄後，在該會話裡執行本命令。"
        )
    candidates.sort(reverse=True)
    if len(candidates) > 1 and candidates[0][0] - candidates[1][0] < TIE_SECONDS:
        listed = "、".join(name for _, name in candidates)
        raise ValueError(
            f"有多個會話同時在使用 {Path(course_root).resolve()}：{listed}。"
            "請關閉其他會話後重試，或用 --session-id 明確指定。"
        )
    return candidates[0][1]


def install(session_id, home=None):
    UUID(session_id)
    session = (home or copilot_home()) / "session-state" / session_id
    if not session.is_dir():
        raise ValueError("此本機會話目錄不存在。請使用 App 目前本機會話的真實 ID，不要猜測。")
    target = session / "extensions/hol-weekboard"
    entry = target / "extension.mjs"
    if entry.exists():
        raise FileExistsError("已存在同名擴充；為避免覆蓋，先檢查目前會話已有內容。")
    target.mkdir(parents=True)
    shutil.copyfile(ROOT / "canvas-extension/extension.mjs", entry)
    (target / "config.json").write_text(json.dumps({
        "python": sys.executable,
        "bridge": str(ROOT / "bridge.py"),
    }, indent=2), encoding="utf-8")
    print(f"已安裝會話級擴充：{target}")
    print("請在同一 App 會話請求 extensions_reload，再 list/inspect/open 驗收。")
    return target


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--session-id", default="auto",
                        help="本機會話 UUID；預設 auto，自動找到正在課程根目錄中執行的會話")
    args = parser.parse_args()
    session_id = find_session() if args.session_id == "auto" else args.session_id
    if args.session_id == "auto":
        print(f"已自動辨識目前會話：{session_id}")
    install(session_id)
