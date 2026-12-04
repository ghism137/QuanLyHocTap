#!/usr/bin/env python3
"""Kiểm tra mọi link trong content/links.txt (chạy sau build_content.py, trên máy có mạng).

Chạy:  python3 scripts/check_links.py
Một số trang (LeetCode, Codeforces) chặn request tự động và trả 403; script đánh dấu là 'không xác định' chứ không phải hỏng.
"""
import concurrent.futures as cf
import sys
import urllib.error
import urllib.request
from pathlib import Path

LINKS = Path(__file__).resolve().parent.parent / "content" / "links.txt"
UA = {"User-Agent": "Mozilla/5.0 (link-check for QuanLyHocTap)"}


def check(url: str) -> tuple[str, str]:
    try:
        req = urllib.request.Request(url, headers=UA, method="GET")
        with urllib.request.urlopen(req, timeout=15) as r:
            return url, f"OK {r.status}"
    except urllib.error.HTTPError as e:
        if e.code in (403, 429, 503):
            return url, f"? {e.code} (bị chặn bot, mở tay để kiểm tra)"
        return url, f"HỎNG {e.code}"
    except Exception as e:  # noqa: BLE001
        return url, f"HỎNG {type(e).__name__}"


def main() -> int:
    urls = [u for u in LINKS.read_text(encoding="utf-8").split() if u.startswith("http")]
    broken = 0
    with cf.ThreadPoolExecutor(max_workers=8) as ex:
        for url, status in ex.map(check, urls):
            if status.startswith("HỎNG"):
                broken += 1
            print(f"{status:40} {url}")
    print(f"\n{len(urls)} link, {broken} hỏng.")
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
