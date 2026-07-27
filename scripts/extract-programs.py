#!/usr/bin/env python3
"""Extract the MEXT Kasumigaseki Tour Day PDF into searchable JSON."""

from __future__ import annotations

import argparse
import json
import re
import unicodedata
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Any

import pdfplumber


FIELD_MAP = {
    "プログラム名": "title",
    "内容": "description",
    "共催・協力": "collaboration",
    "協力": "collaboration",
    "監修": "collaboration",
    "会場": "venue",
    "日時": "date",
    "対象": "target",
    "事前申込み": "registration",
    "問合せ": "contact",
    "参考URL": "reference",
    "備考": "notes",
}

CATEGORY_RULES = {
    "科学・技術": (
        "科学", "実験", "研究", "宇宙", "ロボット", "AI", "デジタル", "電気",
        "エネルギー", "プログラミング", "顕微鏡", "セラミックス", "技術",
    ),
    "工作・ものづくり": (
        "工作", "作ろう", "つくろう", "制作", "ペーパークラフト", "ぬり絵",
        "アクセサリー", "組み立て", "ものづくり",
    ),
    "自然・環境": (
        "自然", "環境", "生き物", "動物", "植物", "海", "川", "森林",
        "魚", "昆虫", "気象", "地球", "リサイクル", "農業",
    ),
    "社会・行政": (
        "仕事", "公務員", "裁判", "国会", "税", "外交", "行政", "法律",
        "省", "庁", "検査", "警察", "金融", "消費者",
    ),
    "文化・ことば": (
        "文化", "歴史", "芸術", "美術", "音楽", "ことば", "言葉", "読書",
        "図書", "伝統", "文字", "公文書",
    ),
    "健康・安全": (
        "健康", "医療", "薬", "食品", "安全", "防災", "交通", "消防",
        "救急", "からだ", "体", "命",
    ),
    "ゲーム・クイズ": (
        "ゲーム", "クイズ", "なぞ", "謎", "スタンプ", "探し", "チャレンジ",
        "ミッション", "輪投げ", "ダーツ",
    ),
}


def compact(value: str | None) -> str:
    if not value:
        return ""
    lines = [re.sub(r"[ \t\u3000]+", " ", line).strip() for line in value.splitlines()]
    return "".join(line for line in lines if line)


def normalized(value: str) -> str:
    return unicodedata.normalize("NFKC", value).lower()


def extract_agency(page_text: str, page_number: int) -> str:
    for line in page_text.splitlines()[:8]:
        match = re.match(r"(.+?)\s+R8\.7\.23現在", line.strip())
        if match:
            return compact(match.group(1))
    raise ValueError(f"府省庁名を取得できませんでした: page {page_number}")


def extract_url(value: str) -> str:
    match = re.search(r"https?://[^\s\u3000＜＞「」]+", value)
    if not match:
        return ""
    return match.group(0).rstrip("。、，．）)]")


def classify_days(date_text: str, venue: str) -> list[str]:
    text = normalized(f"{date_text} {venue}")
    days: list[str] = []
    july_context = "7月" in text
    if re.search(r"7月\s*29日|7/29", text) or (
        july_context and "29日" in text
    ):
        days.append("7/29")
    if re.search(r"7月\s*30日|7/30", text) or (
        july_context and "30日" in text
    ):
        days.append("7/30")
    if "オンライン" in text or not days:
        days.append("online")
    return days


def classify_audiences(target: str) -> list[str]:
    text = normalized(target)
    audiences: list[str] = []
    rules = (
        ("preschool", ("幼児", "未就学")),
        ("elementary", ("小学生", "小学校")),
        ("junior-high", ("中学生", "中学校")),
        ("high-school-plus", ("高校", "高等学校", "大学生", "大人", "一般", "以上")),
        ("guardian-family", ("保護者", "親子", "家族", "同伴")),
    )
    for key, words in rules:
        if any(word in text for word in words):
            audiences.append(key)
    return audiences or ["other"]


def classify_registration(value: str) -> str:
    text = normalized(value)
    not_required = "不要" in text or "申込なし" in text
    required_markers = (
        "事前申込制", "事前予約制", "要事前", "申込が必要", "予約が必要",
        "応募フォーム", "申込フォーム", "抽選", "先着順", "要(", "要（",
    )
    required = any(marker in text for marker in required_markers)
    if not_required and required:
        return "mixed"
    if not_required:
        return "not-required"
    if required or re.search(r"(^|[①-⑳])要($|[（(])", text):
        return "required"
    return "check"


def classify_format(venue: str, description: str, title: str) -> str:
    text = normalized(f"{venue} {description} {title}")
    online = any(word in text for word in ("オンライン", "web", "ホームページに掲載", "動画配信"))
    in_person = bool(venue) and not any(
        word in normalized(venue) for word in ("オンラインのみ", "オンライン掲載", "web掲載")
    )
    if online and in_person:
        return "hybrid"
    if online:
        return "online"
    return "in-person"


def classify_categories(title: str, description: str) -> list[str]:
    text = normalized(f"{title} {description}")
    categories = [
        category
        for category, words in CATEGORY_RULES.items()
        if any(normalized(word) in text for word in words)
    ]
    return categories[:3] or ["見学・体験"]


def table_to_program(
    table: list[list[str | None]],
    agency: str,
    page_number: int,
    index: int,
) -> dict[str, Any]:
    values: dict[str, str] = {target: "" for target in FIELD_MAP.values()}
    for row in table:
        if not row:
            continue
        key = compact(row[0])
        value = compact("\n".join(cell or "" for cell in row[1:]))
        target = FIELD_MAP.get(key)
        if target:
            values[target] = compact(f"{values[target]} {value}")

    title = values["title"]
    if not title:
        raise ValueError(f"プログラム名が空です: page {page_number}, table {index}")

    url = extract_url(values["reference"])
    if not url:
        url = extract_url(values["registration"])

    return {
        "id": f"program-{index:03d}",
        "agency": agency,
        **values,
        "url": url,
        "page": page_number,
        "days": classify_days(values["date"], values["venue"]),
        "audiences": classify_audiences(values["target"]),
        "registrationType": classify_registration(values["registration"]),
        "format": classify_format(values["venue"], values["description"], title),
        "categories": classify_categories(title, values["description"]),
    }


def extract(pdf_path: Path, source_url: str) -> dict[str, Any]:
    programs: list[dict[str, Any]] = []
    with pdfplumber.open(pdf_path) as pdf:
        for page_number, page in enumerate(pdf.pages, start=1):
            page_text = page.extract_text() or ""
            agency = extract_agency(page_text, page_number)
            for table in page.extract_tables():
                programs.append(
                    table_to_program(table, agency, page_number, len(programs) + 1)
                )

    agencies = sorted({program["agency"] for program in programs})
    jst = timezone(timedelta(hours=9))
    return {
        "meta": {
            "title": "令和8年度 こども霞が関見学デー",
            "sourceDate": "2026-07-23",
            "eventDates": ["2026-07-29", "2026-07-30"],
            "sourceFile": pdf_path.name,
            "sourceUrl": source_url,
            "generatedAt": datetime.now(jst).isoformat(timespec="seconds"),
            "totalPrograms": len(programs),
            "totalAgencies": len(agencies),
            "totalPages": 144,
        },
        "agencies": agencies,
        "programs": programs,
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("pdf", type=Path)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("app/data/programs.json"),
    )
    parser.add_argument(
        "--source-url",
        default="https://www.mext.go.jp/a_menu/ikusei/kengaku/",
    )
    args = parser.parse_args()

    data = extract(args.pdf, args.source_url)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"{data['meta']['totalPrograms']} programs / "
        f"{data['meta']['totalAgencies']} agencies -> {args.output}"
    )


if __name__ == "__main__":
    main()
