"""Canvas child process: one JSON readiness line on stdout; Python owns the app."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from app import apis
from store import Store
from tools.web import make_server

ROOT = Path(__file__).parent


if __name__ == "__main__":
    store = Store(ROOT / "output/plan.json")
    store.read()
    get, post = apis(store)
    server = make_server(ROOT, 0, get_api=get, post_api=post)
    print(json.dumps({"url": f"http://127.0.0.1:{server.server_port}/"}), flush=True)
    try:
        server.serve_forever()
    finally:
        server.server_close()
