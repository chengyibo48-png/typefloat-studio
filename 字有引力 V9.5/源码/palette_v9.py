"""V9 palette pass for the two families that previously converged in hue.

The geometry and skin IDs stay intact.  This script only updates the shared
series palette table consumed by craft.py and forge.py.  Keep it as an
auditable source-of-truth for future rebuilds.
"""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent
SERIES = ROOT / "series.json"
READ_PALETTES = ROOT / "read-palettes.json"

# Indexes map to the material recipe convention used by craft.py.
PALETTES = {
    ("苏打深潜", "青柠浅滩"): [
        "F8F1D2", "185A63", "F27F6A", "60D3C7", "F6C85F",
        "15333D", "FFAB66", "E9FFF1", "FF6658", "2C7B76",
    ],
    ("苏打深潜", "水母夜潜"): [
        "E9D7B9", "0C3145", "EF6B5E", "53B8B2", "D7A85A",
        "081E2C", "F6AF5A", "B6F6EA", "FF7B67", "164C58",
    ],
    ("晚风放送", "黄昏电台"): [
        "D67B45", "442A24", "ED7F49", "F6D79B", "B87333",
        "24171A", "FFB657", "FCE3A7", "E96545", "5A352A",
    ],
    ("晚风放送", "午夜试音"): [
        "292654", "13162B", "D39A4B", "6C4B80", "A9723F",
        "0E1020", "F6B84E", "EFCB7A", "E27945", "3A2E5C",
    ],
}

# Letter ink and the quiet wash behind long sentences.  These are deliberately
# related to the physical finish colors above, so a sentence never falls back
# to the old violet/cyan treatment after a skin switch.
READ = {
    "02A": {
        "colors": ["073C47", "075457", "962E24"],
        "veil": ["E6FAEF", 0.045],
        "title": "盐泡玻璃",
        "rule": "停顿后前两字用深海青，随后转为青绿，标点用深珊瑚色。",
        "finish": "亮泡沿字边上浮，珊瑚光破开后留下两道盐纹。",
    },
    "02B": {
        "colors": ["FFF1CA", "FFB6A2", "95FDE1"],
        "veil": ["06282E", 0.41],
        "title": "沙海生物光",
        "rule": "每行从沙色过渡到珊瑚红与海青，发光只留在笔画外沿。",
        "finish": "触须把琥珀光传至行尾，正文随即沉入青绿。",
    },
    "06A": {
        "colors": ["4A2016", "6A2818", "922A15"],
        "veil": ["FFE3BE", 0.28],
        "title": "铜木宽黑",
        "rule": "宽黑字从深胡桃色过渡到赤铜色，标点前两字像表针一样慢慢回暖。",
        "finish": "声波从字脚外退开，只留一条夕照色细边。",
    },
    "06B": {
        "colors": ["FFE2AB", "FFC777", "FFCFB6"],
        "veil": ["100E29", 0.37],
        "title": "木质靛蓝频谱",
        "rule": "琥珀字面铺在靛蓝底上，重拍用金色，轻拍留一缕杏色，句尾停灯。",
        "finish": "电平条从琥珀高点回落，文字停在木纹的余响里。",
    },
}


def apply() -> None:
    data = json.loads(SERIES.read_text(encoding="utf-8"))
    seen = set()
    for model in data:
        for skin in model["skins"]:
            key = (model["name"], skin["name"])
            if key in PALETTES:
                skin["colors"] = PALETTES[key]
                seen.add(key)
    missing = set(PALETTES) - seen
    if missing:
        raise KeyError(f"palette targets missing from series.json: {sorted(missing)}")
    SERIES.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    readings = json.loads(READ_PALETTES.read_text(encoding="utf-8"))
    by_code = {entry["code"]: entry for entry in readings}
    for code, patch in READ.items():
        if code not in by_code:
            raise KeyError(f"read palette target missing: {code}")
        by_code[code].update(patch)
    READ_PALETTES.write_text(json.dumps(readings, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    apply()
