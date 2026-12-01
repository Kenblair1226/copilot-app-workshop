"""Persist source provenance and small factual extracts, not copied marketing pages."""
import hashlib
import json
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "annual": "https://www.microsoft.com/investor/reports/ar25/index.html",
}


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Copilot-HOL/1.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def main():
    for name, url in SOURCES.items():
        raw = fetch(url)
        soup = BeautifulSoup(raw, "html.parser")
        folder = ROOT / "Lab2" / "Code" / "data"
        folder.mkdir(parents=True, exist_ok=True)
        provenance = {
            "url": url,
            "retrieved_at": datetime.now(timezone.utc).isoformat(),
            "sha256": hashlib.sha256(raw).hexdigest(),
            "title": soup.title.get_text(" ", strip=True) if soup.title else name,
        }
        (folder / "source.json").write_text(json.dumps(provenance, indent=2))
        wanted = []
        for i, table in enumerate(soup.find_all("table")):
            text = table.get_text(" ", strip=True)
            if ("281,724" in text or "128,528" in text or
                    ("120,810" in text and "106,820" in text)):
                rows = [[cell.get_text(" ", strip=True) for cell in row.find_all(["td", "th"])]
                        for row in table.find_all("tr")]
                wanted.append({"table": i, "rows": rows})
        (folder / "tables.json").write_text(json.dumps(wanted, ensure_ascii=False, indent=2))
        print(json.dumps(wanted, ensure_ascii=False)[:22000])


if __name__ == "__main__":
    main()
