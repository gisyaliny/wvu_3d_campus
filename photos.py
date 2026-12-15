"""Street photos per building: a 2024 subset of Mapillary 360° panoramas, facade views, VLM wall reading.

    python photos.py fetch     needs MAPILLARY_API_KEY; -> data/mapillary.json, data/mapillary/<id>.jpg (2048 px)
    python photos.py read      needs the VLM (GEOPRO3D_VLM_URL, default http://localhost:11438)
                               -> output/photos/<building>_<k>.jpg, data/facades.json

Not all ~1,400 panoramas from 2024 are used: every building keeps at most VIEWS_PER_BUILDING views, the
panoramas that see one of its walls most frontally, unoccluded by another footprint, 4-40 m away
(4-90 m for buildings with no closer view, e.g. halls facing a lawn such as Woodburn Circle).
Only those panoramas are downloaded. Mapillary imagery is CC BY-SA 4.0: the creator is kept per view.

The VLM returns JSON parameters only (wall material, colour, floors); geometry stays rule-generated.
"""
import hashlib
import json
import os
import sys
import urllib.request
from collections import Counter

import geopandas as gpd
import numpy as np
import shapely
from PIL import Image
from pyproj import Transformer

from wvu_site import CRS, DATA, GEOPRO3D, OUT, bbox_lonlat, use_geopro3d

use_geopro3d()                                  # puts GeoPro3D on sys.path
from geopro3d.perceive import VLM  # noqa: E402
from geopro3d.photos import Facade, Photo, pano_view, views  # noqa: E402

sys.path.insert(0, str(GEOPRO3D / "scripts"))   # research workspace scripts; the library is pip-installed
import fetch_mapillary as fm  # noqa: E402

YEAR = "2024"
VIEWS_PER_BUILDING = 2
MIN_WALL = 6.0            # m; shorter footprint edges are not treated as facades
IMG = DATA / "mapillary"
PHOTOS = OUT / "photos"

# WVU wall reading. Enumerations, so the answer can drive materials without free-text parsing.
MATERIALS = ["brick", "stone", "concrete", "stucco", "glass", "metal", "wood", "other", "not_visible"]
COLORS = ["red", "brown", "tan", "white", "grey", "other"]
SCHEMA = {"type": "object", "properties": {
    "visible": {"type": "boolean"},
    "wall_material": {"type": "string", "enum": MATERIALS},
    "wall_color": {"type": "string", "enum": COLORS},
    "trim": {"type": "string", "enum": ["none", "stone", "concrete", "white", "other"]},
    "floors": {"type": ["integer", "null"], "minimum": 1, "maximum": 30},
    "confidence": {"type": "number", "minimum": 0, "maximum": 1}},
    "required": ["visible", "wall_material", "wall_color", "trim", "floors", "confidence"]}
PROMPT = """This image is rendered from a street-level 360-degree panorama on a university campus. It should \
show one building wall in its centre; short red ticks at the top and bottom edges mark the two ends of that wall.
Report, for the wall between the red ticks only:
- visible: false if the wall is mostly hidden (trees, vehicles, another building) or the image shows no building there.
- wall_material: the main cladding of the upper floors (brick, stone, concrete, stucco, glass curtain wall, metal panels, wood).
- wall_color: the overall colour of that material.
- trim: material of window surrounds / bands / cornices if they differ from the wall, else none.
- floors: number of storeys above ground visible on this wall, null if unsure.
- confidence: 0-1 for wall_material."""
# Second, separate question per view (window rhythm): kept apart so the cached material reading above is unchanged.
RHYTHM_SCHEMA = {"type": "object", "properties": {
    "ends_visible": {"type": "boolean"},
    "roofline_visible": {"type": "boolean"},
    "window_columns": {"type": ["integer", "null"], "minimum": 1, "maximum": 60}},
    "required": ["ends_visible", "roofline_visible", "window_columns"]}
RHYTHM_PROMPT = """This image is rendered from a street-level 360-degree panorama. Short red ticks at the top and \
bottom edges mark the two ends of one building wall. For the wall between the red ticks only, report:
- ends_visible: true if both ends of the wall (both tick positions) fall on that building and the wall is not cut off.
- roofline_visible: true if the top of the wall (roof edge or parapet) is visible, so every storey can be counted.
- window_columns: how many vertical columns of windows one upper floor has across the wall between the ticks \
(a pair or group of windows set close together counts as one column); null if they cannot be counted."""


def fetch():
    token = os.environ.get("MAPILLARY_API_KEY")
    if not token:
        sys.exit("set MAPILLARY_API_KEY")
    fm.FIELDS = fm.FIELDS.replace("thumb_original_url", "thumb_2048_url")
    imgs = [d for d in fm.query_images(bbox_lonlat(30), token) if d.get("is_pano")]
    feats = [fm.to_feature(d) for d in imgs]
    for f, d in zip(feats, imgs):
        f["assets"]["hd"]["href"] = d.get("thumb_2048_url", "")       # signed, expires: used once below
    feats = [f for f in feats if f["properties"]["datetime"].startswith(YEAR)]
    print(f"{len(imgs)} panoramas in the box, {len(feats)} from {YEAR}")
    chosen = select(feats)
    need = {v["photo"] for vs in chosen.values() for v in vs}
    IMG.mkdir(parents=True, exist_ok=True)
    keep, hashes = [], {}
    for f in feats:
        if f["id"] not in need:
            continue
        p = IMG / f"{f['id']}.jpg"
        if not p.exists():
            req = urllib.request.Request(f["assets"]["hd"]["href"], headers={"User-Agent": fm.USER_AGENT + "; data fetcher"})
            tmp = p.with_suffix(".part")
            tmp.write_bytes(urllib.request.urlopen(req, timeout=120).read())
            tmp.replace(p)
        hashes[f["id"]] = hashlib.sha256(p.read_bytes()).hexdigest()
        f["assets"]["hd"]["href"] = ""                                 # never store the signed URL
        keep.append(f)
    (DATA / "mapillary.json").write_text(json.dumps({"type": "FeatureCollection", "features": keep,
        "query": {"source": "Mapillary Graph API v4 /images", "license": fm.LICENSE, "year": YEAR,
                  "panoramas_in_box": len(imgs), "panoramas_year": len(feats), "downloaded": len(keep),
                  "views_per_building": VIEWS_PER_BUILDING, "size": "thumb_2048"}, "sha256": hashes}), encoding="utf-8")
    print(f"downloaded {len(keep)} panoramas for {len(chosen)} buildings")


def facades(b):
    """Footprint edges >= MIN_WALL as Facades (outward normal to the right of p->q)."""
    out = []
    for i, r in b.iterrows():
        poly = shapely.geometry.polygon.orient(max(getattr(r.geometry, "geoms", [r.geometry]), key=lambda g: g.area), 1.0)
        c = np.asarray(poly.exterior.coords)[:, :2]
        for k in range(len(c) - 1):
            if np.hypot(*(c[k + 1] - c[k])) >= MIN_WALL:
                out.append(Facade(f"{r.cleabs}:{k}", r.cleabs, c[k], c[k + 1], float(r.altitude_minimale_sol),
                                  float(r.altitude_minimale_toit), max(1, round(r.hauteur / 3.5))))
    return out


def photos_of(feats):
    to = Transformer.from_crs(4326, CRS, always_xy=True)
    out = []
    for f in feats:
        x, y = to.transform(*f["geometry"]["coordinates"][:2])
        p = f["properties"]
        out.append(Photo(f["id"], x, y, p["view:azimuth"], 360.0, False, p["datetime"], None, "", p["license"],
                         p["geovisio:producer"], pano=True))
    return out


def select(feats):
    """building id -> [{photo, facade, score, dist_m}] (best VIEWS_PER_BUILDING, distinct walls and panoramas)."""
    b = gpd.read_file(DATA / "buildings.json").to_crs(CRS)
    polys = list(b.geometry)
    tree = shapely.STRtree(polys)
    ph = [p for p in photos_of(feats) if p.azimuth is not None]
    out, fas = {}, facades(b)
    for fa in fas:
        _best_view(fa, ph, tree, 40.0, out)
    unseen = {fa.lot for fa in fas} - set(out)
    for fa in fas:                                          # second pass: buildings still without a view
        if fa.lot in unseen:
            _best_view(fa, ph, tree, 90.0, out)
    for lot, vs in out.items():
        vs.sort(key=lambda v: -v["score"])
        pick, used = [], set()
        for v in vs:
            if v["photo"] not in used:
                pick.append(v)
                used.add(v["photo"])
            if len(pick) == VIEWS_PER_BUILDING:
                break
        out[lot] = pick
    return out


def _best_view(fa, ph, tree, max_dist, out):
    """Append the best unoccluded panorama view of wall `fa` to out[fa.lot]."""
    mid = (fa.p + fa.q) / 2 + fa.normal * 0.5
    for p, score, info in views(fa, ph, k=6, min_dist=4.0, max_dist=max_dist):
        sight = shapely.LineString([(p.x, p.y), tuple(mid)])
        # occluded if the line of sight crosses any footprint (own included: mid is 0.5 m outside it)
        if not len(tree.query(sight, predicate="intersects")):
            out.setdefault(fa.lot, []).append({"photo": p.id, "facade": fa.id, "score": round(float(score), 3), **info})
            return


def read():
    fc = json.loads((DATA / "mapillary.json").read_text(encoding="utf-8"))
    feats = {f["id"]: f for f in fc["features"]}
    chosen = select(list(feats.values()))
    b = gpd.read_file(DATA / "buildings.json").to_crs(CRS)
    fa = {f.id: f for f in facades(b)}
    ph = {p.id: p for p in photos_of(feats.values())}
    vlm = VLM(os.environ.get("GEOPRO3D_VLM_URL", "http://localhost:11438"),
              os.environ.get("GEOPRO3D_VLM_MODEL", "qwen3.8-flash-next-q6"), DATA / "vlm_cache",
              api_key=os.environ.get("GEOPRO3D_VLM_KEY", "llama-local"))
    PHOTOS.mkdir(parents=True, exist_ok=True)
    result = {}
    for lot, vs in sorted(chosen.items()):
        obs = []
        for k, v in enumerate(vs):
            p, f = ph[v["photo"]], fa[v["facade"]]
            img = Image.open(IMG / f"{p.id}.jpg")
            marked, cam = pano_view(img, p, f, max_side=768, marks=True)
            clean, _ = pano_view(img, p, f, max_side=768, marks=False)
            name = f"{lot}_{k}.jpg"
            clean.save(PHOTOS / name, quality=82)
            a = vlm.ask(PROMPT, [marked], SCHEMA)
            obs.append({**a, "file": name, "photo": p.id, "date": p.datetime[:10], "creator": p.author,
                        "facade": v["facade"], "dist_m": v["dist_m"], "cam": cam})
        result[lot] = {"views": obs, **consensus(obs)}
    meta = {"model": vlm.model, "digest": vlm.digest(), "calls": vlm.calls, "cache_hits": vlm.hits,
            "buildings_with_views": len(result), "views": sum(len(r["views"]) for r in result.values()),
            "materials": dict(Counter(r["wall_material"] for r in result.values() if r["wall_material"]))}
    (DATA / "facades.json").write_text(json.dumps({"meta": meta, "buildings": result}, indent=1), encoding="utf-8")
    print(json.dumps(meta, indent=1))


def rhythm():
    """Ask RHYTHM_PROMPT of every view already in facades.json; adds ends_visible, roofline_visible and
    window_columns to each view (the material reading is not repeated)."""
    doc = json.loads((DATA / "facades.json").read_text(encoding="utf-8"))
    fc = json.loads((DATA / "mapillary.json").read_text(encoding="utf-8"))
    ph = {p.id: p for p in photos_of(fc["features"])}
    fa = {f.id: f for f in facades(gpd.read_file(DATA / "buildings.json").to_crs(CRS))}
    vlm = VLM(os.environ.get("GEOPRO3D_VLM_URL", "http://localhost:11438"),
              os.environ.get("GEOPRO3D_VLM_MODEL", "qwen3.8-flash-next-q6"), DATA / "vlm_cache",
              api_key=os.environ.get("GEOPRO3D_VLM_KEY", "llama-local"))
    n = sum(len(b["views"]) for b in doc["buildings"].values())
    k = 0
    for b in doc["buildings"].values():
        for v in b["views"]:
            k += 1
            p, f = ph[v["photo"]], fa[v["facade"]]
            marked, _ = pano_view(Image.open(IMG / f"{p.id}.jpg"), p, f, max_side=768, marks=True)
            v.update(vlm.ask(RHYTHM_PROMPT, [marked], RHYTHM_SCHEMA))
            if k % 25 == 0:
                print(k, "/", n, flush=True)
    doc["meta"]["rhythm"] = {"calls": vlm.calls, "cache_hits": vlm.hits, "digest": vlm.digest()}
    (DATA / "facades.json").write_text(json.dumps(doc, indent=1), encoding="utf-8")
    print(json.dumps(doc["meta"]["rhythm"]))


def consensus(obs):
    """Majority over visible views weighted by confidence; None where no view saw the wall."""
    ok = [o for o in obs if o["visible"] and o["wall_material"] != "not_visible"]
    if not ok:
        return {"wall_material": None, "wall_color": None, "floors_seen": None, "confidence": 0.0}
    vote = lambda k: max({o[k] for o in ok}, key=lambda v: sum(o["confidence"] for o in ok if o[k] == v))
    m = vote("wall_material")
    fl = [o["floors"] for o in ok if o["floors"]]
    return {"wall_material": m, "wall_color": vote("wall_color"), "trim": vote("trim"),
            "floors_seen": int(np.median(fl)) if fl else None,
            "confidence": round(float(np.mean([o["confidence"] for o in ok if o["wall_material"] == m])), 2)}


if __name__ == "__main__":
    {"fetch": fetch, "read": read, "rhythm": rhythm}[sys.argv[1]]()
