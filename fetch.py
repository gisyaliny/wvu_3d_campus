"""Download the WVU site inputs into data/ (run once; cached).

    python fetch.py            -> data/lidar.npz       USGS 3DEP points in the site box (+30 m), x/y relative to the box centre
                                  data/osm.json        OpenStreetMap buildings, highways, land-cover areas (ODbL)
                                  data/ortho_rgb.tif, ortho_irc.tif   NAIP 2022 natural colour / colour-infrared (NIR, R, G)
                                  data/osm_furniture.json, mapillary_features.json, mapillary_sign_images.json
                                                       street furniture (OSM; Mapillary detections, CC BY-SA; needs MAPILLARY_API_KEY)
                                  data/fema_nfhl.json  FEMA National Flood Hazard Layer: flood zones, base flood
                                                       elevations, cross-sections (public domain; flood.py)
                                  data/manifest.json   sources, request time, counts, sha256
"""
import hashlib
import json
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone

import numpy as np

from wvu_site import CRS, DATA, EPT, UA, bbox, bbox_lonlat

MARGIN = 30.0                      # metres of LiDAR around the box (terrain edges, trees at the border)
OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]


def get(url, data=None, timeout=180, retries=3, headers=None):
    for k in range(retries):
        try:
            req = urllib.request.Request(url, data=data, headers={**UA, **(headers or {})})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception:
            if k == retries - 1:
                raise
            time.sleep(5 * (k + 1))


def lidar():
    """Every EPT node intersecting the box (all depths: EPT stores a disjoint subset of points per node)."""
    import laspy
    from pyproj import Transformer
    ept = json.loads(get(EPT + "ept.json"))
    src = int(ept["srs"]["horizontal"])
    B = ept["bounds"]
    b = bbox()
    lo = (b[0] - MARGIN, b[1] - MARGIN, b[2] + MARGIN, b[3] + MARGIN)
    to_src = Transformer.from_crs(CRS, src, always_xy=True)
    xs, ys = to_src.transform([lo[0], lo[2], lo[0], lo[2]], [lo[1], lo[1], lo[3], lo[3]])
    q = (min(xs), min(ys), max(xs), max(ys))

    def cube(d, x, y):
        s = [(B[i + 3] - B[i]) / 2 ** d for i in range(2)]
        return B[0] + x * s[0], B[1] + y * s[1], B[0] + (x + 1) * s[0], B[1] + (y + 1) * s[1]

    nodes = []

    def walk(key, h):
        d, x, y, z = map(int, key.split("-"))
        a = cube(d, x, y)
        if a[2] < q[0] or a[0] > q[2] or a[3] < q[1] or a[1] > q[3] or key not in h:
            return
        if h[key] == -1:                                   # count lives in a sub-hierarchy file
            h = json.loads(get(f"{EPT}ept-hierarchy/{key}.json"))
        if h[key] > 0:
            nodes.append(key)
        for dx in (0, 1):
            for dy in (0, 1):
                for dz in (0, 1):
                    walk(f"{d + 1}-{2 * x + dx}-{2 * y + dy}-{2 * z + dz}", h)
    walk("0-0-0-0", json.loads(get(EPT + "ept-hierarchy/0-0-0-0.json")))
    cache = DATA / "_ept"
    cache.mkdir(parents=True, exist_ok=True)
    to_crs = Transformer.from_crs(src, CRS, always_xy=True)
    parts = []
    for i, key in enumerate(nodes):
        f = cache / f"{key}.laz"
        if not f.exists():
            f.with_suffix(".part").write_bytes(get(f"{EPT}ept-data/{key}.laz", timeout=600))
            f.with_suffix(".part").rename(f)
        las = laspy.read(f)
        x, y = to_crs.transform(np.asarray(las.x), np.asarray(las.y))
        m = (x >= lo[0]) & (x < lo[2]) & (y >= lo[1]) & (y < lo[3])
        if m.any():
            parts.append((x[m], y[m], np.asarray(las.z)[m], np.asarray(las.classification)[m]))
        if i % 100 == 0:
            print(f"  lidar node {i + 1}/{len(nodes)}", flush=True)
    x, y, z, c = (np.concatenate([p[k] for p in parts]) for k in range(4))
    cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
    np.savez_compressed(DATA / "lidar.npz", x=(x - cx).astype("float32"), y=(y - cy).astype("float32"),
                        z=z.astype("float32"), cls=c.astype("uint8"))
    vals, cnt = np.unique(c, return_counts=True)
    area = (lo[2] - lo[0]) * (lo[3] - lo[1])
    return {"dataset": EPT, "srs": src, "vertical": ept["srs"].get("vertical"), "nodes": len(nodes),
            "points": int(len(x)), "points_per_m2": round(len(x) / area, 1),
            "classes": {int(v): int(n) for v, n in zip(vals, cnt)}, "licence": "public domain (USGS 3DEP)"}


OSM_QUERY = """[out:json][timeout:180];
(
  way["building"]({s},{w},{n},{e}); relation["building"]({s},{w},{n},{e});
  way["highway"]({s},{w},{n},{e});
  way["place"="square"]({s},{w},{n},{e}); way["area:highway"]({s},{w},{n},{e});
  way["leisure"~"^(park|garden|playground|pitch)$"]({s},{w},{n},{e}); relation["leisure"~"^(park|garden)$"]({s},{w},{n},{e});
  way["landuse"~"^(grass|flowerbed|village_green)$"]({s},{w},{n},{e});
  way["natural"~"^(water|grassland|scrub)$"]({s},{w},{n},{e}); relation["natural"="water"]({s},{w},{n},{e});
  way["amenity"="parking"]({s},{w},{n},{e});
  node["highway"="street_lamp"]({s},{w},{n},{e}); node["amenity"~"^(bench|waste_basket)$"]({s},{w},{n},{e});
  node["leisure"="picnic_table"]({s},{w},{n},{e});
);
out geom;"""


def osm():
    w, s, e, n = bbox_lonlat(margin=60.0)
    q = OSM_QUERY.format(s=s, w=w, n=n, e=e)
    for url in OVERPASS:
        try:
            raw = get(url, data=urllib.parse.urlencode({"data": q}).encode(), timeout=240, retries=2)
            break
        except Exception as ex:                                  # noqa: BLE001 - try the mirror
            print("  overpass", url, type(ex).__name__, flush=True)
    else:
        raise RuntimeError("all Overpass endpoints failed")
    (DATA / "osm.json").write_bytes(raw)
    els = json.loads(raw)["elements"]
    return {"source": "Overpass API", "elements": len(els), "licence": "ODbL 1.0 (© OpenStreetMap contributors)"}


def naip(year="2022"):
    """NAIP quarter-quads covering the box, mosaicked and cropped on the box at native resolution."""
    import rasterio
    from rasterio.merge import merge
    lon = bbox_lonlat(margin=10.0)
    body = json.dumps({"collections": ["naip"], "bbox": lon, "datetime": f"{year}-01-01/{year}-12-31", "limit": 20}).encode()
    items = json.loads(get("https://planetarycomputer.microsoft.com/api/stac/v1/search", data=body,
                           headers={"Content-Type": "application/json"}))["features"]
    if not items:
        raise RuntimeError(f"no NAIP {year} item over the site")
    token = json.loads(get("https://planetarycomputer.microsoft.com/api/sas/v1/token/naip"))["token"]
    srcs = [rasterio.open(f"{it['assets']['image']['href']}?{token}") for it in items]
    b = bbox()
    from rasterio.warp import transform_bounds
    if str(srcs[0].crs) != CRS:
        raise RuntimeError(f"NAIP in {srcs[0].crs}, expected {CRS}")
    mos, tr = merge(srcs, bounds=transform_bounds(CRS, srcs[0].crs, *b))
    prof = dict(driver="GTiff", height=mos.shape[1], width=mos.shape[2], crs=CRS, transform=tr, compress="deflate",
                dtype=mos.dtype)
    with rasterio.open(DATA / "ortho_rgb.tif", "w", count=3, **prof) as w:
        w.write(mos[:3])
    with rasterio.open(DATA / "ortho_irc.tif", "w", count=3, **prof) as w:   # NIR, R, G as IGN's IRC ortho
        w.write(mos[[3, 0, 1]])
    for s_ in srcs:
        s_.close()
    return {"items": [it["id"] for it in items], "gsd_m": items[0]["properties"].get("gsd"),
            "licence": "public domain (USDA NAIP)"}


def furniture():
    """Street-furniture points, reusing GeoPro3D's fetcher: OSM nodes and Mapillary map features (objects
    detected in street photos), plus the camera positions of each sign detection. Needs MAPILLARY_API_KEY."""
    import os
    from wvu_site import GEOPRO3D
    sys.path.insert(0, str(GEOPRO3D / "scripts"))
    import fetch_furniture as F
    bb = bbox_lonlat(margin=30.0)
    out = {"osm_furniture.json": {"source": "Overpass API", "licence": "ODbL 1.0",
                                  "features": F.osm(bb, DATA / "osm_furniture.json")}}
    token = os.environ["MAPILLARY_API_KEY"]                     # never printed
    out["mapillary_features.json"] = {"source": "graph.mapillary.com/map_features", "licence": "CC BY-SA 4.0",
                                      "features": F.mapillary(bb, token, DATA / "mapillary_features.json")}
    out["mapillary_sign_images.json"] = {"source": "graph.mapillary.com/<feature id>?fields=images",
                                         "licence": "CC BY-SA 4.0", "features": F.sign_images(
                                             token, DATA / "mapillary_features.json", DATA / "mapillary_sign_images.json")}
    return out


NFHL = "https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer"
NFHL_LAYERS = {"zones": 28, "bfe": 16, "xs": 14}     # Flood Hazard Zones, Base Flood Elevations, Cross-Sections


def fema():
    """FEMA NFHL features intersecting the site box (+300 m, so the river reach and its cross-sections
    upstream/downstream are included), as one JSON of GeoJSON collections keyed by NFHL_LAYERS."""
    w, s, e, n = bbox_lonlat(margin=300.0)
    out = {}
    for key, lid in NFHL_LAYERS.items():
        q = urllib.parse.urlencode({"geometry": f"{w},{s},{e},{n}", "geometryType": "esriGeometryEnvelope",
                                    "inSR": 4326, "spatialRel": "esriSpatialRelIntersects", "outFields": "*",
                                    "returnGeometry": "true", "outSR": 4326, "f": "geojson"})
        fc = json.loads(get(f"{NFHL}/{lid}/query?{q}", retries=8))   # FEMA's server resets some TLS handshakes
        if "features" not in fc:
            raise RuntimeError(f"NFHL layer {lid}: {str(fc)[:300]}")
        out[key] = fc
    (DATA / "fema_nfhl.json").write_text(json.dumps(out), encoding="utf-8")
    return {"source": NFHL, "layers": NFHL_LAYERS, "licence": "public domain (FEMA)",
            "features": {k: len(v["features"]) for k, v in out.items()}}


def main():
    DATA.mkdir(parents=True, exist_ok=True)
    mf = DATA / "manifest.json"
    log = json.loads(mf.read_text(encoding="utf-8")) if mf.exists() else {}
    log.update({"crs": CRS, "bbox": bbox(), "requested": datetime.now(timezone.utc).isoformat(timespec="seconds")})
    steps = {"lidar.npz": lidar, "osm.json": osm, "ortho_rgb.tif": naip, "mapillary_features.json": furniture,
             "fema_nfhl.json": fema}
    for name, fn in steps.items():
        if (DATA / name).exists() and "--refresh" not in sys.argv:
            print(name, "cached")
            continue
        r = fn()
        if fn is furniture:                                      # writes three files
            log.update(r)
        else:
            log[name] = r
        print(name, json.dumps(r)[:300], flush=True)
    for name in ("lidar.npz", "osm.json", "ortho_rgb.tif", "ortho_irc.tif", "osm_furniture.json",
                 "mapillary_features.json", "mapillary_sign_images.json", "fema_nfhl.json"):
        if (DATA / name).exists():
            log.setdefault(name, {})["sha256"] = hashlib.sha256((DATA / name).read_bytes()).hexdigest()
    mf.write_text(json.dumps(log, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
