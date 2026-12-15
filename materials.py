"""Pick CC0 wall materials for the realistic look from the WVU street photos (after photos.py read).

    python materials.py   -> assets/picks.json (WVU slots), data/material_pick.json (scores), figures/material_pick.png
                             maps downloaded to GeoPro3D/data/assets/materials/wvu_<slot>/ (Avignon's slots untouched)

Method, per wall-material class the VLM reported (brick, stone, concrete, stucco):
  1. photo colour = median CIELAB of the wall pixels in all facade views with that class (centre of the view,
     without dark window glass, sky and foliage);
  2. candidate colour = median CIELAB of each candidate's 1k diffuse map (Poly Haven, CC0);
  3. pick = smallest colour distance, lightness weighted 0.5 (street-photo exposure is not albedo).
Brick is split by the VLM's colour (red/brown vs tan/white) since campus brick comes in both.
Roof colour is not visible from the street: it is the NAIP 2022 median inside each footprint (build.py).
"""
import json
import sys
import urllib.request

import numpy as np
from PIL import Image

from wvu_site import DATA, HERE, OUT, use_geopro3d

use_geopro3d()
from wvu_site import GEOPRO3D as GP  # noqa: E402  research workspace (scripts/); the library is pip-installed
sys.path.insert(0, str(GP / "scripts"))
import assets as A  # noqa: E402   GeoPro3D scripts/assets.py (fetch_polyhaven, md5-checked)

UA = "GeoPro3D/0.0.1 (open-source procedural city modelling; asset fetcher)"
CAND = {   # slot -> Poly Haven texture ids (CC0), wall textures only
    "wall_brick": ["red_brick", "red_brick_03", "red_bricks_02", "red_bricks_04", "large_red_bricks", "brick_wall_001",
                   "brick_wall_02", "brick_wall_006", "brown_brick_02", "factory_brick", "medieval_red_brick"],
    "wall_brick_light": ["yellow_brick", "yellow_bricks", "castle_brick_02_white", "white_bricks", "white_sandstone_bricks_03"],
    "wall_stone": ["white_sandstone_bricks", "white_sandstone_bricks_03", "sandstone_brick_wall_01", "stone_brick_wall_001",
                   "castle_wall_varriation", "stacked_stone_wall", "stone_wall_02", "yellow_stone_wall"],
    "wall_concrete": ["concrete_wall_008", "concrete_wall_007", "concrete_slab_wall", "precast_concrete_wall",
                      "concrete_panels", "concrete_tile_facade", "concrete"],
}
SIZE_M = {"wall_brick": 1.4, "wall_brick_light": 1.4, "wall_stone": 2.0, "wall_concrete": 2.5}   # tile width (m)
SLOT_OF = lambda m, c: ("wall_brick_light" if c in ("tan", "white") else "wall_brick") if m == "brick" else \
    {"stone": "wall_stone", "concrete": "wall_concrete", "glass": "wall_concrete", "metal": "wall_concrete"}.get(m)


def rgb2lab(rgb):
    """sRGB (0-1, ... x 3) -> CIELAB, D65."""
    c = np.where(rgb > 0.04045, ((rgb + 0.055) / 1.055) ** 2.4, rgb / 12.92)
    xyz = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T
    xyz /= np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def lab2rgb(lab):
    L, a, b = lab
    fy = (L + 16) / 116
    f = np.array([fy + a / 500, fy, fy - b / 200])
    xyz = np.where(f > 0.2069, f ** 3, (f - 16 / 116) / 7.787) * np.array([0.95047, 1.0, 1.08883])
    c = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]]) @ xyz
    return np.clip(np.where(c > 0.0031308, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055, 12.92 * c), 0, 1)


def wall_lab(path):
    """Wall pixels of a facade view: centre 50 % x 50 %, minus glass (L < 22), sky (blue, bright) and foliage."""
    im = np.asarray(Image.open(path).convert("RGB"), float) / 255
    h, w, _ = im.shape
    c = im[h // 4: 3 * h // 4, w // 4: 3 * w // 4].reshape(-1, 3)
    lab = rgb2lab(c[None])[0]
    L, a, b = lab.T
    keep = (L > 22) & ~((b < -8) & (L > 55)) & ~((a < -6) & (b > 5))
    return lab[keep]


def tex_lab(tid):
    d = DATA / "material_candidates"
    d.mkdir(parents=True, exist_ok=True)
    p = d / f"{tid}.jpg"
    if not p.exists():
        files = json.load(urllib.request.urlopen(urllib.request.Request(f"https://api.polyhaven.com/files/{tid}",
                                                                        headers={"User-Agent": UA}), timeout=60))
        url = files["Diffuse"]["1k"]["jpg"]["url"]
        p.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=120).read())
    im = np.asarray(Image.open(p).convert("RGB").resize((256, 256)), float) / 255
    return np.median(rgb2lab(im), axis=(0, 1))


def dist(x, y):
    d = x - y
    return float(np.sqrt((0.5 * d[0]) ** 2 + d[1] ** 2 + d[2] ** 2))


def main():
    fac = json.loads((DATA / "facades.json").read_text(encoding="utf-8"))["buildings"]
    pix = {k: [] for k in CAND}
    for r in fac.values():
        for v in r["views"]:
            s = SLOT_OF(v["wall_material"], v["wall_color"]) if v["visible"] else None
            if s in pix and v["confidence"] >= 0.6:
                pix[s].append(wall_lab(OUT / "photos" / v["file"]))
    report, picks = {}, {}
    for slot, cands in CAND.items():
        if not pix[slot]:
            continue
        target = np.median(np.concatenate(pix[slot]), axis=0)
        scores = sorted(((dist(tex_lab(t), target), t) for t in cands))
        report[slot] = {"views": len(pix[slot]), "photo_lab": np.round(target, 1).tolist(),
                        "ranking": [{"id": t, "dist": round(d, 1), "lab": np.round(tex_lab(t), 1).tolist()} for d, t in scores]}
        best = scores[0][1]
        picks[slot] = {"source": "polyhaven", "id": best, "size_m": SIZE_M[slot], "tint": False, "dir": "wvu_" + slot,
                       "why": f"closest CIELAB colour to {len(pix[slot])} WVU facade views read as {slot[5:]} "
                              f"(distance {scores[0][0]:.1f}; see data/material_pick.json)"}
        A.fetch_polyhaven(best, _slot_dir("wvu_" + slot))
    # stucco keeps GeoPro3D's tinted plaster; roofs: tinted slate, colour from NAIP per building (build.py)
    base = json.loads((GP / "assets" / "picks.json").read_text(encoding="utf-8"))["materials"]
    for slot in ("wall", "stone", "painted_wood", "wood", "metal", "fabric", "ground", "ground_roadway",
                 "ground_sidewalk", "ground_pedestrian", "ground_green", "ground_courtyard"):
        if slot in base:
            picks.setdefault(slot, base[slot])
    picks["roof"] = {"source": "polyhaven", "id": "roof_slates_02", "size_m": 3.0, "tint": True,
                     "why": "neutral slate, tinted per building by the NAIP 2022 roof colour"}
    A.fetch_polyhaven("roof_slates_02", _slot_dir("wvu_roof"))
    picks["roof"]["dir"] = "wvu_roof"
    (HERE / "assets").mkdir(exist_ok=True)
    (HERE / "assets" / "picks.json").write_text(json.dumps({"_note": __doc__.split("\n")[0], "materials": picks}, indent=1),
                                                encoding="utf-8")
    (DATA / "material_pick.json").write_text(json.dumps(report, indent=1), encoding="utf-8")
    figure(report)
    print(json.dumps({s: r["ranking"][0] | {"views": r["views"]} for s, r in report.items()}, indent=1))


def _slot_dir(slot):
    d = GP / "data" / "assets" / "materials" / slot
    d.mkdir(parents=True, exist_ok=True)
    return d


def figure(report):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    fig, axes = plt.subplots(len(report), 1, figsize=(11, 2.2 * len(report)))
    for ax, (slot, r) in zip(np.atleast_1d(axes), report.items()):
        ax.axis("off")
        ax.set_title(f"{slot}: {r['views']} facade views; photo colour (left), candidates by distance", loc="left", fontsize=10)
        ax.add_patch(plt.Rectangle((0, 0), 0.9, 1, color=lab2rgb(np.array(r["photo_lab"], float))))
        for i, c in enumerate(r["ranking"][:6]):
            im = Image.open(DATA / "material_candidates" / f"{c['id']}.jpg").resize((128, 128))
            ax.imshow(im, extent=(1.2 + i * 1.1, 2.2 + i * 1.1, 0, 1))
            ax.text(1.7 + i * 1.1, -0.15, f"{c['id']}\n{c['dist']}", ha="center", va="top", fontsize=7,
                    weight="bold" if i == 0 else "normal")
        ax.set_xlim(0, 8)
        ax.set_ylim(-0.6, 1)
    fig.tight_layout()
    (HERE / "figures").mkdir(exist_ok=True)
    fig.savefig(HERE / "figures" / "material_pick.png", dpi=110)


if __name__ == "__main__":
    main()
