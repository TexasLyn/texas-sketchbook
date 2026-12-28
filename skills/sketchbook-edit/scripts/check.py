"""Structural checks for fenced Sketchbook components. Standard library only."""
import math
import re
import sys
from pathlib import Path

COLORS = set("lavender lemon mint sky coral apricot teal rose periwinkle lime sand lilac".split())
SCENES = set("flight idea lab build write".split())
SPEAKERS = "think cheer debug"
SIMPLE = set("note question number steps compare fold aside chart".split())
BOARDS = {
    "poster": (1, 1, SPEAKERS),
    "explain": (1, 4, SPEAKERS),
    "pyramid": (2, 6, "all 1 2 3 4 5 6"),
    "branch": (2, 6, "split merge"),
    "boundary": (3, 3, "shared forward"),
    "trend": (2, 8, "step bars"),
}


def numeric(s):
    return re.fullmatch(r"[0-9]+(?:\.[0-9]+)?", s) and math.isfinite(float(s))


def validate(args, rows, first):
    kind, color, mode = (args + ["", "", ""])[:3]
    if kind == "art":
        if color not in SCENES or mode and mode not in COLORS or len(args) > 3:
            yield first, "插画格式为 sketch art 场景名 [色名]"
        return
    if kind not in SIMPLE and kind not in BOARDS:
        yield first, "未知组件 " + kind
        return
    if color and color not in COLORS:
        yield first, "未知色名 " + color
    if len(args) > (3 if kind in BOARDS else 2):
        yield first, "参数过多"
    if not rows or not rows[0].strip():
        yield first, "缺少首行文字"
        return
    if kind in BOARDS:
        low, high, modes = BOARDS[kind]
        if mode and mode not in modes.split():
            yield first, "可用模式 " + modes
        if not low <= len(rows)-1 <= high:
            yield first, f"首行后应有 {low} 至 {high} 行内容"
        if kind == "pyramid" and mode in list("123456") and int(mode) >= len(rows):
            yield first, "聚焦层号超出范围"
        for i, row in enumerate(rows[1:], first+2):
            key, _, value = row.partition("|")
            if not key.strip() and kind != "poster" or not row.strip():
                yield i, "内容行为空或缺少名称"
            if kind == "trend" and not numeric(value.strip()):
                yield i, "趋势数据格式为 类别 | 非负数字"
    elif kind == "chart":
        for i, row in enumerate(rows, first+1):
            fields = row.rsplit(None, 1)
            if len(fields) != 2 or not numeric(fields[-1]) or fields[0].endswith("|"):
                yield i, "条形图格式为 类别 空格 非负数字"
    elif kind in {"compare", "fold"} and len(rows) < 2:
        yield first, "需要至少两行"


def check(path):
    errors, count, fence = [], 0, ""
    for n, line in enumerate(path.read_text(encoding="utf-8-sig").splitlines(), 1):
        if not fence:
            m = re.match(r"^ {0,3}(`{3,}|~{3,})(.*)$", line)
            if not m:
                continue
            fence, info = m[1], m[2].split()
            start, rows = n, []
        elif re.fullmatch(r" {0,3}" + re.escape(fence[0]) + "{%d,}" % len(fence) + r"\s*", line):
            if info[:1] == ["sketch"]:
                count += 1
                errors.extend(validate(info[1:], rows, start))
            fence = ""
        else:
            rows.append(line)
    if fence:
        errors.append((start, "代码围栏未闭合"))
    for line, msg in errors:
        print(f"{path}:{line} {msg}")
    print(f"{path} · {count} 个组件，{len(errors)} 个结构问题")
    return len(errors)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise SystemExit("usage: python3 check.py FILE.md ...")
    raise SystemExit(int(bool(sum(check(Path(f)) for f in sys.argv[1:]))))
