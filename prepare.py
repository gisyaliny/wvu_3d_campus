"""Turn the raw WVU downloads (fetch.py) into the inputs GeoPro3D's pipeline reads.

    python prepare.py -> data/terrain.tif, surface.tif     0.5 m DTM (ground + water returns) and DSM
                         data/lidar_cls.npy               per-point class with building (6) and high vegetation (5) derived
                         data/buildings.json, lc_buildings.json   OSM footprints with LiDAR heights (BD TOPO field names)
                         data/roads.json, lc_roads.json   OSM highways as centrelines (BD TOPO field names)
                         data/osm_landcover.json, water.json
                         data/prepare.json                counts and thresholds

Transfer note: this 3DEP collection (WV FEMA R3, 2018) classifies only ground (2), water (9) and noise (7, 18);
everything else is "unclassified" (1). Avignon's LiDAR HD has building (6) and vegetation (3-5) classes.
Here a non-ground return more than 2 m above the DTM is
  building   inside an OSM footprint (grown 0.5 m for eaves),
  vegetation outside footprints where NAIP NDVI >= NDVI_MIN,
  left unclassified otherwise (cars, walls, bridges, roofs missing from OSM).
"""
import json

import geopandas as gpd
import numpy as np
import rasterio
import rasterio.features
import shapely
import shapely.geometry
from rasterio.transform import from_origin
from scipy import interpolate, ndimage

from wvu_site import CRS, DATA, HIGHWAY, bbox, lidar_points

RES = 0.5
NDVI_MIN = 0.15          # NAIP 2022-10-22 (autumn): trees still green; roofs / asphalt < 0.05
HAG_MIN = 2.0
GROUND = (2, 9)
NOISE = (7, 18)


def grid():
    b = bbox()
    w, h = int((b[2] - b[0]) / RES), int((b[3] - b[1]) / RES)
    return (h, w), from_origin(b[0], b[3], RES, RES)


def cells(x, y, shape, tr):
    col, row = ~tr * (x, y)
    row, col = np.floor(row).astype(int), np.floor(col).astype(int)
    ok = (row >= 0) & (row < shape[0]) & (col >= 0) & (col < shape[1])
    return row, col, ok


def dtm(x, y, z, c, shape, tr):
    """Mean ground elevation per cell; gaps (under buildings) linearly interpolated from 1 m samples."""
    g = np.isin(c, GROUND)
    row, col, ok = cells(x[g], y[g], shape, tr)
    s, n = np.zeros(shape), np.zeros(shape)
    np.add.at(s, (row[ok], col[ok]), z[g][ok])
    np.add.at(n, (row[ok], col[ok]), 1)
    d = np.where(n > 0, s / np.maximum(n, 1), np.nan)
    hole = np.isnan(d)
    if hole.any():
        r, q = np.nonzero(~hole)
        k = (r % 2 == 0) & (q % 2 == 0)                        # 1 m samples keep the triangulation small
        f = interpolate.LinearNDInterpolator(np.c_[r[k], q[k]], d[r[k], q[k]])
        hr, hq = np.nonzero(hole)
        d[hr, hq] = f(np.c_[hr, hq])
        still = np.isnan(d)
        if still.any():
            _, (ri, ci) = ndimage.distance_transform_edt(still, return_indices=True)
            d = d[ri, ci]
    return d, float(hole.mean())


def write(name, a, tr, nodata=-9999.0):
    prof = dict(driver="GTiff", height=a.shape[0], width=a.shape[1], count=1, dtype="float32", crs=CRS,
                transform=tr, nodata=nodata, compress="deflate")
    with rasterio.open(DATA / name, "w", **prof) as w:
        w.write(np.nan_to_num(a, nan=nodata).astype("float32"), 1)


def register(bpoly, x, y, z, c, d, tr, reach=4.0, step=0.25):
    """Shift (dx, dy) of the OSM footprints that best overlaps the LiDAR roofs (non-ground returns > 2.5 m),
    by IoU near the footprints. OSM outlines are traced on imagery and can sit a metre or two off."""
    row, col, ok = cells(x, y, d.shape, tr)
    hag = np.full(len(x), -1.0)
    hag[ok] = z[ok] - d[row[ok], col[ok]]
    m = ok & (c == 1) & (hag > 2.5)
    roof = np.zeros(d.shape, bool)
    roof[row[m], col[m]] = True
    roof = ndimage.binary_closing(roof)
    near = ndimage.binary_dilation(rasterio.features.geometry_mask(bpoly.geometry, d.shape, tr, invert=True),
                                   iterations=int(2 * reach / RES))
    best = (-1.0, 0.0, 0.0)
    for dx in np.arange(-reach, reach + 1e-9, step):
        for dy in np.arange(-reach, reach + 1e-9, step):
            fp = rasterio.features.geometry_mask(bpoly.geometry.translate(dx, dy), d.shape, tr, invert=True)
            iou = (fp & roof & near).sum() / max(((fp | roof) & near).sum(), 1)
            best = max(best, (float(iou), float(dx), float(dy)))
    fp0 = rasterio.features.geometry_mask(bpoly.geometry, d.shape, tr, invert=True)
    iou0 = (fp0 & roof & near).sum() / max(((fp0 | roof) & near).sum(), 1)
    return best[1], best[2], round(float(iou0), 3), round(best[0], 3)


def osm_features():
    """OSM elements -> GeoDataFrames (buildings, highways, areas) in CRS; relations keep their outer rings."""
    els = json.loads((DATA / "osm.json").read_text(encoding="utf-8"))["elements"]
    polys, lines, nodes = [], [], []
    for el in els:
        tags = el.get("tags", {})
        oid = f"{el['type']}/{el['id']}"
        if el["type"] == "node":
            nodes.append({"osm_id": oid, **tags, "geometry": shapely.Point(el["lon"], el["lat"])})
            continue
        rings = ([el["geometry"]] if el["type"] == "way" and "geometry" in el else
                 [m["geometry"] for m in el.get("members", []) if m.get("role") == "outer" and m.get("geometry")])
        for ring in rings:
            pts = [(p["lon"], p["lat"]) for p in ring]
            closed = len(pts) >= 4 and pts[0] == pts[-1]
            if "highway" in tags and not (closed and tags.get("area") == "yes"):
                lines.append({"osm_id": oid, **tags, "geometry": shapely.LineString(pts)})
            elif closed:
                polys.append({"osm_id": oid, **tags, "geometry": shapely.make_valid(shapely.Polygon(pts))})
    g = lambda rows: gpd.GeoDataFrame(rows, crs=4326).to_crs(CRS) if rows else gpd.GeoDataFrame(geometry=[], crs=CRS)
    return g(polys), g(lines), g(nodes)


def ndvi_at(x, y):
    with rasterio.open(DATA / "ortho_irc.tif") as r:
        nir, red = r.read(1).astype(float), r.read(2).astype(float)
        row, col, ok = cells(x, y, nir.shape, r.transform)
    v = np.full(len(x), np.nan)
    nd = (nir - red) / np.maximum(nir + red, 1)
    v[ok] = nd[row[ok], col[ok]]
    return v


def water_polygons(x, y, c, shape, tr, min_area=200.0):
    """Water surfaces from the LiDAR water class (9): cells with water returns, closed over gaps (water often
    returns no pulse), as polygons. OSM rivers are multipolygon relations split over many ways; this does not
    depend on how OSM tags them."""
    w = c == 9
    row, col, ok = cells(x[w], y[w], shape, tr)
    m = np.zeros(shape, bool)
    m[row[ok], col[ok]] = True
    m = ndimage.binary_opening(ndimage.binary_closing(m, iterations=6), iterations=2)
    geoms = [shapely.geometry.shape(g) for g, v in rasterio.features.shapes(m.astype("uint8"), mask=m, transform=tr)]
    geoms = [g.simplify(0.5) for g in geoms if g.area >= min_area]
    return gpd.GeoDataFrame({"source": ["3DEP class 9"] * len(geoms)}, geometry=geoms, crs=CRS)


def num(v):
    try:
        f = float(str(v).split()[0].replace(",", "."))
        return f if np.isfinite(f) else None
    except (TypeError, ValueError, IndexError):
        return None


USAGE = {"university": "Enseignement", "college": "Enseignement", "school": "Enseignement",
         "dormitory": "Résidentiel", "residential": "Résidentiel", "apartments": "Résidentiel", "house": "Résidentiel",
         "detached": "Résidentiel", "semidetached_house": "Résidentiel",
         "retail": "Commercial et services", "commercial": "Commercial et services", "office": "Commercial et services",
         "hotel": "Commercial et services", "church": "Religieux", "chapel": "Religieux", "parking": "Annexe",
         "garage": "Annexe", "garages": "Annexe", "shed": "Annexe"}


def buildings(bpoly, x, y, z, c, d, tr):
    """BD TOPO-like properties from OSM tags + LiDAR (the pipeline refits heights per roof part anyway)."""
    row, col, ok = cells(x, y, d.shape, tr)
    hag = np.full(len(x), np.nan)
    hag[ok] = z[ok] - d[row[ok], col[ok]]
    tree = shapely.STRtree(shapely.points(np.c_[x, y]))
    feats, skipped = [], 0
    for _, b in bpoly.iterrows():
        geom = b.geometry
        idx = tree.query(geom, predicate="contains")
        roof = idx[(c[idx] == 6)]
        ring = np.asarray(shapely.get_parts(geom)[0].exterior.coords)[:, :2] if not geom.is_empty else None
        if ring is None or len(roof) < 20:
            skipped += 1
            continue
        rr, cc, okr = cells(ring[:, 0], ring[:, 1], d.shape, tr)
        if not okr.any():
            skipped += 1
            continue
        ground = float(np.nanmin(d[rr[okr], cc[okr]]))
        top = z[roof]
        eave_alt, ridge_alt = float(np.percentile(top, 50)), float(np.percentile(top, 98))
        if eave_alt - ground < HAG_MIN:
            skipped += 1
            continue
        kind = b.get("building")
        levels = num(b.get("building:levels"))
        feats.append({"cleabs": b["osm_id"].replace("/", "_"), "hauteur": round(eave_alt - ground, 2),
                      "altitude_minimale_sol": round(ground, 2), "altitude_minimale_toit": round(eave_alt, 2),
                      "altitude_maximale_toit": round(ridge_alt, 2),
                      "nombre_d_etages": int(levels) if levels else None,
                      "usage_1": USAGE.get(kind, "Indifférencié"), "usage_2": None, "nombre_de_logements": None,
                      "osm_building": kind, "name": b.get("name") if isinstance(b.get("name"), str) else None,
                      "geometry": geom})
    gdf = gpd.GeoDataFrame(feats, crs=CRS)
    return gdf, skipped


def roads(lines):
    rows = []
    for _, r in lines.iterrows():
        hw = r.get("highway")
        if hw not in HIGHWAY:
            continue
        car, width = HIGHWAY[hw]
        w = num(r.get("width"))
        rows.append({"cleabs": r["osm_id"].replace("/", "_"), "nature": hw,
                     "nom_collaboratif_gauche": r["name"].upper() if isinstance(r.get("name"), str) else None,
                     "acces_vehicule_leger": "Libre" if car else "Restreint aux ayants droit",
                     "largeur_de_chaussee": w if w else width, "geometry": r.geometry})
    return gpd.GeoDataFrame(rows, crs=CRS)


def main():
    shape, tr = grid()
    x, y, z, c, _ = lidar_points(raw=True)
    keep = ~np.isin(c, NOISE)
    x, y, z, c = x[keep], y[keep], z[keep], c[keep].copy()
    d, hole = dtm(x, y, z, c, shape, tr)
    write("terrain.tif", d, tr)
    # DSM: highest return per cell, else ground
    row, col, ok = cells(x, y, shape, tr)
    s = d.copy()
    np.fmax.at(s, (row[ok], col[ok]), z[ok])
    write("surface.tif", s, tr)

    bpoly, lines, nodes = osm_features()
    bpoly = bpoly[bpoly["building"].notna()] if "building" in bpoly else bpoly.iloc[:0]
    dx, dy, iou0, iou1 = register(bpoly, x, y, z, c, d, tr)
    bpoly = bpoly.set_geometry(bpoly.geometry.translate(dx, dy))
    # derived classes
    hag = np.full(len(x), -1.0)
    hag[ok] = z[ok] - d[row[ok], col[ok]]
    high = (c == 1) & (hag > HAG_MIN)
    grown = shapely.union_all(bpoly.geometry.buffer(0.5).values)
    inside = np.zeros(len(x), bool)
    hi = np.flatnonzero(high)
    inside[hi[shapely.contains_xy(grown, x[hi], y[hi])]] = True
    c[inside] = 6
    out = high & ~inside
    nd = ndvi_at(x[out], y[out])
    veg = np.flatnonzero(out)[nd >= NDVI_MIN]
    c[veg] = 5
    # store classes for every original point (noise kept as-is) in fetch order
    full = np.load(DATA / "lidar.npz")["cls"].copy()
    full[np.flatnonzero(keep)] = c
    np.save(DATA / "lidar_cls.npy", full)

    bld, skipped = buildings(bpoly, x, y, z, c, d, tr)
    for name in ("buildings.json", "lc_buildings.json"):
        bld.to_file(DATA / name, driver="GeoJSON")
    rd = roads(lines)
    for name in ("roads.json", "lc_roads.json"):
        rd.to_file(DATA / name, driver="GeoJSON")
    areas = bpoly.iloc[:0]
    allp, _, _ = osm_features()
    if len(allp):
        areas = allp[allp.get("building").isna()] if "building" in allp else allp
    areas.to_crs(4326).to_file(DATA / "osm_landcover.json", driver="GeoJSON")
    water = water_polygons(x, y, c, shape, tr)
    water.to_file(DATA / "water.json", driver="GeoJSON")
    if len(nodes):
        nodes.to_crs(4326).to_file(DATA / "osm_furniture.json", driver="GeoJSON")
    s = {"osm_shift_m": [dx, dy], "footprint_iou": [iou0, iou1], "grid": f"{shape[1]}x{shape[0]} @ {RES} m", "dtm_gap_share": round(hole, 3),
         "dtm_range_m": [round(float(np.nanmin(d)), 1), round(float(np.nanmax(d)), 1)],
         "points": int(len(x)), "derived_building_points": int(inside.sum()), "derived_vegetation_points": int(len(veg)),
         "unclassified_above_2m": int(high.sum() - inside.sum() - len(veg)), "ndvi_min": NDVI_MIN,
         "osm_buildings": int(len(bpoly)), "buildings_kept": int(len(bld)), "buildings_skipped": skipped,
         "roads": int(len(rd)), "roads_open_to_cars": int((rd["acces_vehicule_leger"] == "Libre").sum()),
         "landcover_areas": int(len(areas)), "water_m2": round(float(water.area.sum())), "furniture_nodes": int(len(nodes))}
    (DATA / "prepare.json").write_text(json.dumps(s, indent=1), encoding="utf-8")
    print(json.dumps(s))


if __name__ == "__main__":
    main()
