#!/usr/bin/env python3
"""Build content-src/*.yaml -> content/data.js (+ data.json) và kiểm tra tính nhất quán.

Chạy:  python3 scripts/build_content.py
Lỗi nội dung (id trùng, prereq không tồn tại, pattern sai…) làm script thoát với mã 1.
"""
import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content-src"
OUT = ROOT / "content"

errors: list[str] = []
warnings: list[str] = []


def err(msg: str) -> None:
    errors.append(msg)


def problem_id(url: str, name: str) -> str:
    """Id ổn định cho bài tập, dùng làm khoá lưu tiến độ (một bài xuất hiện ở nhiều chủ đề vẫn chung trạng thái)."""
    m = re.search(r"cses\.fi/problemset/task/(\d+)", url)
    if m:
        return f"cses-{m.group(1)}"
    m = re.search(r"codeforces\.com/problemset/problem/(\d+)/(\w+)", url)
    if m:
        return f"cf-{m.group(1)}{m.group(2)}"
    m = re.search(r"leetcode\.com/problems/([\w-]+)", url)
    if m:
        return f"lc-{m.group(1)}"
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return f"x-{slug[:60]}"


def load_subject(folder: Path) -> dict:
    meta = yaml.safe_load((folder / "_subject.yaml").read_text(encoding="utf-8"))
    topics = []
    for tier in meta["tiers"]:
        if tier.get("locked"):
            continue
        items = yaml.safe_load((folder / tier["file"]).read_text(encoding="utf-8")) or []
        for t in items:
            t["tier"] = tier["key"]
            topics.append(t)
        tier.pop("file", None)
    meta["topics"] = topics
    return meta


LANGS = {"cpp", "py", "go"}  # khớp LT.LANGS trong js/util.js


def check_langs(tag: str, obj: dict) -> None:
    for l in obj.get("languages") or []:
        if l not in LANGS:
            err(f"{tag} ngôn ngữ '{l}' không hỗ trợ (chỉ {sorted(LANGS)})")


def validate_subject(sub: dict) -> None:
    check_langs(f"[{sub['id']}]", sub)
    for t in sub["topics"] + outline_topics(sub):
        check_langs(f"[{sub['id']}/{t.get('id')}]", t)
    ids = [t["id"] for t in sub["topics"]]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        err(f"[{sub['id']}] id chủ đề trùng: {sorted(dup)}")
    idset = set(ids)
    required = ["id", "title", "stars", "hours", "goals", "knowledge", "problems", "checkpoints"]
    for t in sub["topics"]:
        tag = f"[{sub['id']}/{t.get('id')}]"
        for f in required:
            if f not in t or t[f] in (None, "", []):
                err(f"{tag} thiếu trường bắt buộc '{f}'")
        for p in t.get("prereq", []):
            if p not in idset:
                err(f"{tag} prereq '{p}' không tồn tại")
        pats = {p["id"] for p in t.get("patterns", [])}
        cps = [c["id"] for c in t.get("checkpoints", [])]
        if len(cps) != len(set(cps)):
            err(f"{tag} checkpoint id trùng")
        for pr in t.get("problems", []):
            if not str(pr.get("url", "")).startswith("https://"):
                err(f"{tag} bài '{pr.get('name')}' thiếu url https")
            if pr.get("pattern") and pats and pr["pattern"] not in pats:
                err(f"{tag} bài '{pr.get('name')}' trỏ tới dạng '{pr['pattern']}' không tồn tại")
            pr["pid"] = problem_id(pr.get("url", ""), pr.get("name", ""))
        if not any(p.get("core") for p in t.get("problems", [])):
            warnings.append(f"{tag} không có bài cốt lõi nào")
    # Kiểm tra chu trình tiên quyết
    graph = {t["id"]: t.get("prereq", []) for t in sub["topics"]}
    state: dict[str, int] = {}

    def dfs(u: str, stack: list[str]) -> None:
        state[u] = 1
        for v in graph.get(u, []):
            if state.get(v) == 1:
                err(f"[{sub['id']}] chu trình tiên quyết: {' -> '.join(stack + [u, v])}")
            elif state.get(v) is None:
                dfs(v, stack + [u])
        state[u] = 2

    for u in graph:
        if u not in state:
            dfs(u, [])


def outline_topics(sub: dict) -> list[dict]:
    """Chủ đề dạng đề cương trong bậc chưa soạn (`locked: true`): phần tử của `topics` là dict thay vì chuỗi."""
    return [t for tier in sub["tiers"] if tier.get("locked") for t in tier.get("topics", []) if isinstance(t, dict)]


def validate_outlines(subjects: dict, codes: dict) -> None:
    """Đề cương: id duy nhất, tiên quyết tồn tại. Tiên quyết khác môn viết 'T1·la-eigen' (mã môn · id)."""
    by_code = {codes[sid]: sid for sid in subjects if sid in codes}
    ids_of = {sid: {t["id"] for t in sub["topics"]} | {t.get("id") for t in outline_topics(sub)} for sid, sub in subjects.items()}
    for sid, sub in subjects.items():
        outl = outline_topics(sub)
        ids = [t.get("id") for t in outl] + [t["id"] for t in sub["topics"]]
        dup = {i for i in ids if ids.count(i) > 1}
        if dup:
            err(f"[{sid}] id chủ đề (đề cương) trùng: {sorted(dup)}")
        for t in outl:
            tag = f"[{sid}/{t.get('id')}]"
            for f in ("id", "title", "stars"):
                if t.get(f) in (None, ""):
                    err(f"{tag} đề cương thiếu trường '{f}'")
            for p in t.get("prereq", []):
                if "·" in p:
                    code, pid = p.split("·", 1)
                    other = by_code.get(code)
                    if other is None or pid not in ids_of[other]:
                        err(f"{tag} tiên quyết khác môn '{p}' không tồn tại")
                elif p not in ids_of[sid]:
                    err(f"{tag} tiên quyết '{p}' không tồn tại")
    # id chủ đề là khoá lưu tiến độ chung (state.topics), nên không được trùng giữa các môn
    seen: dict[str, str] = {}
    for sid, ids in ids_of.items():
        for i in ids:
            if i in seen:
                err(f"id chủ đề '{i}' dùng ở cả [{seen[i]}] và [{sid}]")
            seen[i] = sid


def main() -> int:
    subjects_meta = yaml.safe_load((SRC / "subjects.yaml").read_text(encoding="utf-8"))
    schedule = yaml.safe_load((SRC / "schedule.yaml").read_text(encoding="utf-8"))
    refs = yaml.safe_load((SRC / "references.yaml").read_text(encoding="utf-8"))

    subjects = {}
    for s in subjects_meta:
        if s.get("source"):
            sub = load_subject(SRC / s["source"])
            validate_subject(sub)
            subjects[s["id"]] = sub
    validate_outlines(subjects, {s["id"]: s["code"] for s in subjects_meta})
    ref_ids = [r["id"] for r in refs]
    if len(ref_ids) != len(set(ref_ids)):
        err("references.yaml có id trùng")
    # Dấu phẩy không nằm trong nháy ở flow mapping tách thành khoá mới (author: A, B → author 'A', khoá 'B')
    ref_keys = {"id", "title", "author", "type", "subject", "free", "lang", "url", "note"}
    for r in refs:
        extra = set(r) - ref_keys
        if extra:
            err(f"references.yaml [{r.get('id')}] có khoá lạ {sorted(map(str, extra))}: đặt title/author chứa dấu phẩy trong nháy")

    if errors:
        print("LỖI NỘI DUNG:")
        for e in errors:
            print("  -", e)
        return 1

    schedule["daily_minutes"] = {str(k): v for k, v in schedule["daily_minutes"].items()}
    data = {
        "version": 1,
        "subjects": subjects_meta,
        "content": subjects,
        "schedule": schedule,
        "references": refs,
    }
    OUT.mkdir(exist_ok=True)
    text = json.dumps(data, ensure_ascii=False, indent=1)
    (OUT / "data.json").write_text(text, encoding="utf-8")
    # data.js cho phép mở index.html trực tiếp bằng file:// (fetch bị chặn ở đó)
    js = "window.__LT_DATA__ = " + json.dumps(data, ensure_ascii=False).replace("</", "<\\/") + ";\n"
    (OUT / "data.js").write_text(js, encoding="utf-8")

    links = set()
    for sub in subjects.values():
        for t in sub["topics"]:
            for p in t["problems"]:
                links.add(p["url"])
            for r in t.get("refs", []):
                if r.get("url"):
                    links.add(r["url"])
    for r in refs:
        if r.get("url"):
            links.add(r["url"])
    (OUT / "links.txt").write_text("\n".join(sorted(links)) + "\n", encoding="utf-8")

    n_topics = sum(len(s["topics"]) for s in subjects.values())
    n_probs = sum(len(t["problems"]) for s in subjects.values() for t in s["topics"])
    n_hours = sum(t["hours"] for s in subjects.values() for t in s["topics"])
    n_outline = sum(len(outline_topics(s)) for s in subjects.values())
    print(f"OK: {len(subjects)} môn có nội dung hoặc đề cương, {n_topics} chủ đề, {n_outline} chủ đề đề cương, {n_probs} bài tập, {n_hours} giờ ước tính, {len(links)} link.")
    for w in warnings:
        print("  cảnh báo:", w)
    return 0


if __name__ == "__main__":
    sys.exit(main())
