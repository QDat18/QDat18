"""Vẽ lại banner động và mục "Latest pushes" từ dữ liệu công khai trên GitHub. Chỉ dùng thư viện chuẩn.

Chạy: python build.py
Sửa câu hỏi, câu trả lời, nhóm repo trong profile.json. Không gọi mô hình AI nào.
Hình ván Ô ăn quan do game/tools/ve-van.js vẽ riêng, không đổi theo ngày.
"""

import json
import math
import os
import re
import urllib.request
from html import escape
from pathlib import Path

HERE = Path(__file__).parent
CONFIG = json.loads((HERE / "profile.json").read_text(encoding="utf-8"))
USER = CONFIG["user"]
FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
THEMES = {
    "light": {"ink": "#1f2328", "soft": "#59636e", "line": "#d1d9e0", "dot": "#afb8c1", "accent": "#0969da", "bg": "#ffffff"},
    "dark": {"ink": "#f0f6fc", "soft": "#9198a1", "line": "#30363d", "dot": "#4d5661", "accent": "#4493f8", "bg": "#0d1117"},
}
RUN = 9.0  # số giây của một lượt hỏi đáp


def fetch(url: str) -> str:
    headers = {"User-Agent": "profile-builder"}
    token = os.environ.get("GITHUB_TOKEN")
    if token and url.startswith("https://api.github.com/"):
        headers["Authorization"] = f"Bearer {token}"
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=30) as reply:
        return reply.read().decode("utf-8")


def repos() -> list[dict]:
    found, page = [], 1
    while True:
        part = json.loads(fetch(f"https://api.github.com/users/{USER}/repos?per_page=100&sort=pushed&page={page}"))
        found += part
        if len(part) < 100:
            return [r for r in found if r["name"].lower() != USER.lower()]
        page += 1


class Css:
    """Mỗi phần tử có một đoạn thời gian hiện ra trong vòng lặp."""

    def __init__(self, length: float):
        self.length, self.rules, self.n = length, [], 0

    def at(self, seconds: float) -> str:
        return f"{100 * seconds / self.length:.2f}%"

    def add(self, frames: str, timing: str = "ease-out") -> str:
        self.n += 1
        self.rules.append(f"@keyframes k{self.n}{{{frames}}}.k{self.n}{{animation:k{self.n} {self.length}s {timing} infinite}}")
        return f"k{self.n}"

    def show(self, start: float, end: float) -> str:
        a, b, c, d = (self.at(s) for s in (max(start, 0.01), start + 0.35, end - 0.35, end))
        return self.add(f"0%,{a}{{opacity:0}}{b},{c}{{opacity:1}}{d},100%{{opacity:0}}")


def text(x, y, value, size, color, extra="") -> str:
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" {extra}>{escape(value)}</text>'


def group_of(name: str) -> int:
    for i, group in enumerate(CONFIG["groups"]):
        if any(word.lower() in name.lower() for word in group["match"]):
            return i
    return len(CONFIG["groups"]) - 1


def hero(names: list[str], c: dict) -> str:
    runs = CONFIG["runs"]
    css = Css(RUN * len(runs))
    hub = (640, 220)
    spots, seen = {}, [0] * len(CONFIG["groups"])
    for name in sorted(names):
        g = group_of(name)
        n = seen[g]
        seen[g] += 1
        far, turn = 11.5 * math.sqrt(n), n * 2.39996
        group = CONFIG["groups"][g]
        spots[name] = (group["x"] + far * math.cos(turn), group["y"] + far * math.sin(turn))
    out = []
    for g, group in enumerate(CONFIG["groups"]):
        out.append(f'<line x1="{hub[0]}" y1="{hub[1]}" x2="{group["x"]}" y2="{group["y"]}" stroke="{c["line"]}" stroke-width="1.5"/>')
        reach = 11.5 * math.sqrt(max(seen[g], 1))
        low = group["y"] - reach - 8 if group["y"] < hub[1] - 50 else group["y"] + reach + 21
        out.append(text(group["x"], round(low), group["label"], 14, c["soft"], 'text-anchor="middle"'))
    for x, y in spots.values():
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.5" fill="{c["dot"]}" stroke="{c["bg"]}" stroke-width="1.5"/>')
    out.append(f'<circle cx="{hub[0]}" cy="{hub[1]}" r="19" fill="{c["accent"]}" opacity=".25"/>')
    out.append(f'<circle cx="{hub[0]}" cy="{hub[1]}" r="9" fill="{c["accent"]}"/>')
    out.append(text(10, 48, CONFIG["name"], 36, c["ink"], 'font-weight="700" letter-spacing="-.6"'))
    for i, line in enumerate(CONFIG["line"]):
        out.append(text(10, 80 + 25 * i, line, 18, c["soft"]))
    for i, run in enumerate(runs):
        t, end = i * RUN, (i + 1) * RUN - 0.1
        still = 1 if i == 0 else 0  # người tắt hiệu ứng động chỉ thấy lượt đầu
        target = next((spots[n] for n in names if run["repo"].lower() in n.lower()), hub)

        def part(start, body):
            out.append(f'<g class="{css.show(t + start, end)}" opacity="{still}">{body}</g>')

        typed = []
        for j, line in enumerate(run["question"]):
            a, b = t + 0.2 + 0.9 * j, t + 1.0 + 0.9 * j
            k = css.add(f"0%,{css.at(a)}{{transform:scaleX(0)}}{css.at(b)},100%{{transform:scaleX(1)}}", "linear")
            typed.append(f'<clipPath id="q{i}{j}"><rect class="{k} left" x="10" y="{136 + 28 * j}" width="440" height="30"/></clipPath>')
            typed.append(text(10, 158 + 28 * j, line, 22, c["ink"], f'font-weight="600" clip-path="url(#q{i}{j})"'))
        part(0.1, "".join(typed))
        part(2.2, text(10, 222, f"Searched {len(names)} public repos", 15, c["soft"]))
        length = math.dist(hub, target)
        draw = css.add(f"0%,{css.at(t + 2.3)}{{stroke-dashoffset:{length:.0f}}}{css.at(t + 3.1)},100%{{stroke-dashoffset:0}}")
        x, y = target
        part(2.3, f'<line class="{draw}" x1="{hub[0]}" y1="{hub[1]}" x2="{x:.1f}" y2="{y:.1f}" stroke="{c["accent"]}" stroke-width="2.5" stroke-dasharray="{length:.0f}"/>')
        part(3.0, f'<circle cx="{x:.1f}" cy="{y:.1f}" r="8" fill="{c["accent"]}" stroke="{c["bg"]}" stroke-width="2"/>')
        part(3.2, text(10, 246, f"Opened [1] {run['source']}", 15, c["accent"]))
        for j, line in enumerate(run["answer"]):
            line += " [1]" if j == len(run["answer"]) - 1 else ""
            part(3.9 + 0.35 * j, text(10, 290 + 27 * j, line, 20, c["ink"]))
    out.append(text(10, 402, "A replay, not a live model. Each answer comes from the cited README.", 13, c["soft"]))
    label = f"{CONFIG['name']}. " + " ".join(CONFIG["line"]) + " " + " ".join(" ".join(r["question"] + r["answer"]) for r in runs)
    return frame(840, 415, label, css, out)


def frame(w: int, h: int, label: str, css: Css, out: list[str]) -> str:
    style = "".join(css.rules) + ".left{transform-box:fill-box;transform-origin:left}@media(prefers-reduced-motion:reduce){*{animation:none!important}}"
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" font-family="{FONT}">'
        f"<title>{escape(label)}</title><style>{style}</style>{''.join(out)}</svg>\n"
    )


def latest(found: list[dict]) -> str:
    rows = []
    for repo in found[:5]:
        title = next((v for k, v in CONFIG["titles"].items() if k.lower() in repo["name"].lower()), repo["name"])
        rows.append(f"- [{title}]({repo['html_url']}), {repo['pushed_at'][:10]}")
    return "\n".join(rows)


def main() -> None:
    found = repos()
    names = [r["name"] for r in found]
    for theme, colors in THEMES.items():
        (HERE / f"assets/hero-{theme}.svg").write_text(hero(names, colors), encoding="utf-8", newline="\n")
    readme = HERE / "README.md"
    old = readme.read_text(encoding="utf-8")
    new = re.sub(r"(<!-- latest -->\n).*?(\n<!-- /latest -->)", lambda m: m[1] + latest(found) + m[2], old, flags=re.S)
    readme.write_text(new, encoding="utf-8", newline="\n")
    print(f"{len(names)} repo")


if __name__ == "__main__":
    main()
