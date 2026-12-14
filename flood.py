"""Monongahela River inundation for the WVU site, compared with the FEMA flood map.

    python flood.py      -> output/flood/ (geopro3d.flood outputs + fema_compare.json)

Reference surface: the FEMA effective 1 % annual-chance water-surface elevations (WSEL_REG, ft NAVD88) at the
Monongahela cross-sections of the National Flood Hazard Layer (data/fema_nfhl.json, fetch.py), interpolated over
the site by inverse distance (power 2) to the cross-section lines. Offset d = 0 is therefore FEMA's 1 % flood level;
the river seed is the LiDAR water class (data/water.json). The LiDAR DTM is NAVD88 metres (USGS 3DEP).

Comparison: our flooded area at offset d against the FEMA AE zone (1 % annual chance, floodway included) inside the
site box, permanent water and building footprints excluded from both: critical success index CSI = TP/(TP+FP+FN),
hit rate TP/(TP+FN), false-alarm ratio FP/(TP+FP), swept over d. The FEMA map is itself a model (its own hydraulics
and older topography), so agreement is consistency with the regulatory map, not validation against observed floods.
"""
import json
import sys

import geopandas as gpd
import numpy as np
import rasterio
import rasterio.features
import shapely

from wvu_site import CRS, DATA, OUT, use_geopro3d

use_geopro3d()
import build as B  # noqa: E402
from geopro3d import flood as F  # noqa: E402
from geopro3d import site as S  # noqa: E402

FT = 0.3048
RIVER = "Monongahela River"


def fema(key):
    d = json.loads((DATA / "fema_nfhl.json").read_text(encoding="utf-8"))
    return gpd.GeoDataFrame.from_features(d[key]["features"], crs=4326).to_crs(CRS)


def surface(shape, tr):
    """FEMA 1 % WSEL (m NAVD88) on the DTM grid: IDW (power 2) of the Monongahela cross-section values by
    distance to each cross-section line."""
    xs = fema("xs")
    xs = xs[(xs.WTR_NM == RIVER) & (xs.WSEL_REG > 0)]
    rows, cols = np.indices(shape)
    x, y = rasterio.transform.xy(tr, rows.ravel(), cols.ravel())
    pts = shapely.points(np.asarray(x), np.asarray(y))
    num = np.zeros(pts.shape)
    den = np.zeros(pts.shape)
    for _, f in xs.iterrows():
        wgt = 1.0 / np.maximum(shapely.distance(pts, f.geometry), 1.0) ** 2
        num += wgt * f.WSEL_REG * FT
        den += wgt
    return (num / den).reshape(shape), {"cross_sections": [{"id": f.XS_LTR, "wsel_ft": f.WSEL_REG} for _, f in xs.iterrows()]}


def compare(t, tr, open_, ds):
    """FEMA AE vs ours for each offset in ds, on open (non-water, non-building, valid) cells."""
    z = fema("zones")
    ae = rasterio.features.geometry_mask(z[z.FLD_ZONE == "AE"].geometry, t.shape, tr, invert=True) & open_
    x02 = rasterio.features.geometry_mask(z[z.ZONE_SUBTY.fillna("").str.startswith("0.2 PCT")].geometry, t.shape, tr,
                                          invert=True) & open_
    a = abs(tr.a) ** 2
    rows = []
    for d in ds:
        ours = (t <= d) & open_
        tp, fp, fn = (np.sum(ours & ae), np.sum(ours & ~ae), np.sum(~ours & ae))
        rows.append({"d": round(float(d), 2), "ours_m2": round(float(ours.sum() * a)), "csi": round(tp / max(tp + fp + fn, 1), 3),
                     "hit": round(tp / max(tp + fn, 1), 3), "far": round(fp / max(tp + fp, 1), 3),
                     "in_x02_m2": round(float(np.sum(ours & x02) * a))})
    best = max(rows, key=lambda r: r["csi"])
    return {"fema_ae_m2": round(float(ae.sum() * a)), "fema_x02_m2": round(float(x02.sum() * a)), "at_0": next(r for r in rows if r["d"] == 0),
            "best": best, "sweep": rows}


def boundary_check(surf, z, tr, water):
    """DTM minus FEMA WSEL along the AE zone boundary (away from the box edge and the river): if the FEMA line were
    drawn where the 1 % water surface meets this DTM, the median would be ~0."""
    zs = fema("zones")
    box = shapely.box(*rasterio.transform.array_bounds(*z.shape, tr))
    line = shapely.union_all(zs[zs.FLD_ZONE == "AE"].geometry).intersection(box).boundary
    pts = [line.interpolate(s) for s in np.arange(0, line.length, 2.0)]
    pts = [p for p in pts if box.exterior.distance(p) > 3 and water.distance(p) > 5]
    rc = np.array([rasterio.transform.rowcol(tr, p.x, p.y) for p in pts])
    v = z[rc[:, 0], rc[:, 1]] - surf[rc[:, 0], rc[:, 1]]
    v = v[np.isfinite(v)]
    return {"n": int(len(v)), "dz_m_p10_p50_p90": np.round(np.percentile(v, [10, 50, 90]), 2).tolist()}


def main():
    st = B.site()
    with rasterio.open(S.street_dtm(st)) as r:
        z, tr, nod = r.read(1).astype(float), r.transform, r.nodata
    z[z == nod] = np.nan
    surf, meta = surface(z.shape, tr)
    water = shapely.union_all(gpd.read_file(DATA / "water.json").to_crs(CRS).geometry)
    meta.update({"surface": "FEMA NFHL effective 1 % annual-chance WSEL (Monongahela cross-sections), IDW; d = offset (m)",
                 "datum": "NAVD88 (FEMA ft converted at 0.3048; 3DEP DTM metres)"})
    run = F.build(st, surf, water, lo=-6.0, hi=6.0, meta=meta)
    t = run["spill"]
    blocked = rasterio.features.geometry_mask(gpd.read_file(DATA / "buildings.json").to_crs(CRS).geometry, z.shape, tr, invert=True)
    open_ = ~blocked & ~rasterio.features.geometry_mask([water], z.shape, tr, invert=True) & np.isfinite(z)
    cmp = compare(t, tr, open_, np.round(np.arange(-3.0, 6.01, 0.1), 2))
    cmp["boundary_check"] = boundary_check(surf, z, tr, water)
    (OUT / "flood" / "fema_compare.json").write_text(json.dumps(cmp, indent=1), encoding="utf-8")
    print(json.dumps(run["summary"], indent=1))
    print(json.dumps({k: v for k, v in cmp.items() if k != "sweep"}, indent=1))
    if "--sweep" in sys.argv:
        for r in cmp["sweep"][::5]:
            print(r)


if __name__ == "__main__":
    main()
