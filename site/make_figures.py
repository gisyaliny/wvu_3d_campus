"""Figures for site/how-it-works.html, made from the same data and code as the model (run after build.py).

    python site/make_figures.py   ->  site/img/how_*.jpg

Crop: 300 x 220 m around Woodburn Circle (wvu_site.CENTRE_LONLAT). Every panel reads the files build.py
used (data/, output/) or calls the same GeoPro3D functions (layers.landcover_inputs, landcover.classify,
site.build_lots, rules.RuleSet), so the figures show the pipeline as run, not a schematic.
"""
import json
import re
import sys
from pathlib import Path

import geopandas as gpd
import matplotlib
import numpy as np
import rasterio
from matplotlib.colors import ListedColormap
from matplotlib.patches import Patch
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
from pyproj import Transformer
from rasterio.windows import from_bounds

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

import build as B  # noqa: E402  (sets up GeoPro3D on the WVU site, as build.py does)
from wvu_site import CENTRE_LONLAT, CRS, DATA, OUT  # noqa: E402
from geopro3d import landcover as lc  # noqa: E402
from geopro3d import layers as L  # noqa: E402
from geopro3d import rules as R  # noqa: E402
from geopro3d import site as S  # noqa: E402

IMG = HERE / "img"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10, "axes.titlesize": 11, "axes.titleweight": "bold"})
cx, cy = Transformer.from_crs(4326, CRS, always_xy=True).transform(*CENTRE_LONLAT)
BOX = (cx - 150, cy - 110, cx + 150, cy + 110)
EXT = (BOX[0], BOX[2], BOX[1], BOX[3])
LC_COLORS = [lc.COLORS[lc.CLASSES[i]] for i in range(len(lc.CLASSES))]


def save(fig, name):
    fig.savefig(IMG / name, dpi=130, bbox_inches="tight", pil_kwargs={"quality": 88})
    plt.close(fig)
    print("->", IMG / name)


def crop(path, bands=1):
    with rasterio.open(path) as r:
        a = r.read(bands, window=from_bounds(*BOX, r.transform), boundless=True)
    return a


def axfmt(ax, title):
    ax.set_title(title, loc="left")
    ax.set_xticks([]), ax.set_yticks([])
    ax.set_xlabel(""), ax.set_ylabel("")
    ax.set_aspect("equal")
    ax.set_xlim(BOX[0], BOX[2]), ax.set_ylim(BOX[1], BOX[3])


def scalebar(ax, m=50):
    x0, y0 = BOX[0] + 10, BOX[1] + 10
    ax.plot([x0, x0 + m], [y0, y0], color="k", lw=3)
    ax.text(x0 + m / 2, y0 + 4, f"{m} m", ha="center", fontsize=8)


# ---------------------------------------------------------------- land cover, step by step
def fig_landcover():
    st = B.site()
    shape, tr, _ = L.grid(st)
    inp, roads = L.landcover_inputs(st, shape, tr)
    inp.pop("height")
    win = from_bounds(*BOX, tr)
    sl = (slice(int(win.row_off), int(win.row_off + win.height)), slice(int(win.col_off), int(win.col_off + win.width)))
    rgb = np.moveaxis(crop(DATA / "ortho_rgb.tif", [1, 2, 3]), 0, -1)
    # street classes alone: the same classify() with vegetation switched off (NDVI -1, no canopy)
    street = lc.classify(**{**inp, "ndvi": np.full(shape, -1.0), "canopy": np.zeros(shape)}, res=abs(tr.a), ndvi_min=0.0)
    thr = lc.ndvi_threshold(inp["ndvi"], inp["canopy"], ~inp["building"])
    final = crop(OUT / "landcover" / "landcover.tif")
    cmap = ListedColormap(LC_COLORS)

    fig, ax = plt.subplots(2, 3, figsize=(16, 8.6))
    a = ax[0, 0]; a.imshow(rgb, extent=EXT); axfmt(a, "1  Inputs: NAIP 2022 aerial image (0.6 m)"); scalebar(a)
    a = ax[0, 1]; a.imshow(rgb, extent=EXT, alpha=0.35)
    rc = roads.cx[BOX[0]:BOX[2], BOX[1]:BOX[3]]
    open_ = rc["acces_vehicule_leger"].isin(L.OPEN_TO_CARS) & (rc["nature"] != "Sentier")
    rc[open_].buffer(rc[open_]["largeur_de_chaussee"].astype(float) / 2, cap_style="flat").plot(ax=a, color="#5f6368", alpha=0.6)
    rc[open_].plot(ax=a, color="k", lw=1.2)
    rc[~open_].plot(ax=a, color="#c2185b", lw=1, ls="--")
    axfmt(a, "2  OSM centrelines: carriageway = ± width / 2")
    a.legend(handles=[Patch(color="#5f6368", label="carriageway (width from OSM / class default)"),
                      Patch(color="#c2185b", label="footway, path, steps (no cars)")], loc="upper right", fontsize=8)
    a = ax[0, 2]; a.imshow(street[sl], cmap=cmap, vmin=0, vmax=len(LC_COLORS) - 1, extent=EXT, interpolation="nearest")
    axfmt(a, "3  Street space: roadway, sidewalk band, pedestrian")
    a = ax[1, 0]; im = a.imshow(inp["ndvi"][sl], cmap="RdYlGn", vmin=-0.3, vmax=0.6, extent=EXT)
    a.contour(inp["ndvi"][sl] >= thr, levels=[0.5], colors="k", linewidths=0.4, extent=EXT, origin="upper")
    axfmt(a, f"4  NAIP colour-infrared NDVI; green where ≥ {thr:.2f}")
    fig.colorbar(im, ax=a, fraction=0.035, pad=0.01)
    a = ax[1, 1]; chm = crop(OUT / "canopy" / "chm.tif")
    a.imshow(np.where(chm > 2, chm, np.nan), cmap="Greens", vmin=0, vmax=25, extent=EXT)
    gpd.read_file(DATA / "lc_buildings.json").to_crs(CRS).cx[BOX[0]:BOX[2], BOX[1]:BOX[3]].boundary.plot(ax=a, color="#444", lw=0.6)
    axfmt(a, "5  LiDAR canopy (> 2 m) and building footprints")  # after the plot: geopandas resets labels
    a = ax[1, 2]; a.imshow(final, cmap=cmap, vmin=0, vmax=len(LC_COLORS) - 1, extent=EXT, interpolation="nearest")
    axfmt(a, "6  Result: 10-class land cover (0.5 m grid)")
    a.legend(handles=[Patch(color=lc.COLORS[c], label=c) for c in ("building", "roadway", "sidewalk", "pedestrian",
                                                                   "green", "water", "courtyard", "parking")],
             loc="lower right", fontsize=8, ncol=2, framealpha=0.9)
    fig.tight_layout()
    save(fig, "how_landcover.jpg")


# ---------------------------------------------------------------- LiDAR: classes, a profile, roof error, trees
def fig_lidar(lots):
    x, y, z, c, _ = B.lidar_points()
    m = (x > BOX[0]) & (x < BOX[2]) & (y > BOX[1]) & (y < BOX[3])
    x, y, z, c = x[m], y[m], z[m], c[m]
    rng = np.random.default_rng(0)
    k = rng.choice(len(x), size=min(len(x), 250_000), replace=False)
    fig, ax = plt.subplots(1, 3, figsize=(17, 5.6), gridspec_kw={"width_ratios": [1, 1.25, 1]})
    a = ax[0]
    col = np.select([c[k] == 2, c[k] == 6, c[k] == 5, c[k] == 9], ["#a1887f", "#d84315", "#43a047", "#1e88e5"], "#bdbdbd")
    a.scatter(x[k], y[k], s=0.15, c=col, linewidths=0)
    axfmt(a, "1  USGS 3DEP 2018 returns, derived classes")
    a.legend(handles=[Patch(color=v, label=t) for t, v in (("ground", "#a1887f"), ("building (inside OSM footprint)", "#d84315"),
                                                           ("vegetation (NDVI ≥ 0.15)", "#43a047"), ("water", "#1e88e5"))],
             loc="upper right", fontsize=8, markerscale=20)
    # profile: a west-east band through the centre (2 m wide), points and the fitted roof parts
    a = ax[1]
    band = np.abs(y - cy) < 1.0
    a.scatter(x[band] - BOX[0], z[band], s=1, c=np.where(c[band] == 6, "#d84315", np.where(c[band] == 5, "#43a047", "#9e9e9e")))
    import shapely
    line = shapely.LineString([(BOX[0], cy), (BOX[2], cy)])
    for lot in lots:
        if not lot.polygon.intersects(line):
            continue
        seg = lot.polygon.intersection(line)
        for g in getattr(seg, "geoms", [seg]):
            if g.length < 0.5:
                continue
            x0, x1 = g.bounds[0] - BOX[0], g.bounds[2] - BOX[0]
            eave = lot.base_z + float(lot.attrs.get("eave", 0))        # rules: extrude(eave) from base_z
            a.plot([x0, x0, x1, x1], [lot.base_z, eave, eave, lot.base_z], color="k", lw=1.2)
    a.set_title("2  Profile W–E through Woodburn Circle: returns and fitted roof parts (black)", loc="left")
    a.set_xlabel("m along profile"), a.set_ylabel("elevation (m, NAVD88)")
    # per-building roof error vs held-out LiDAR
    a = ax[2]
    err = {}
    import csv
    for r in csv.DictReader(open(OUT / "lidar_validation_buildings.csv", encoding="utf-8")):
        err[r["lot"]] = float(r["parts_rules_rmse"])
    b = gpd.read_file(DATA / "buildings.json").to_crs(CRS)
    b["rmse"] = b["cleabs"].map(err)
    b = b.cx[BOX[0]:BOX[2], BOX[1]:BOX[3]]
    a.imshow(np.moveaxis(crop(DATA / "ortho_rgb.tif", [1, 2, 3]), 0, -1), extent=EXT, alpha=0.35)
    b.plot(ax=a, column="rmse", cmap="magma_r", vmin=0, vmax=4, legend=True, legend_kwds={"shrink": 0.6, "label": "roof RMSE (m)"},
           missing_kwds={"color": "#ddd"})
    axfmt(a, "3  Roof height error per building (held-out LiDAR)")
    fig.tight_layout()
    save(fig, "how_lidar.jpg")


# ---------------------------------------------------------------- rules, stage by stage on one building
def replace_rule(text, name, body):
    """Replace the definition of rule `name` (its line and indented continuation lines) by `name --> body`."""
    lines, out, skip = text.splitlines(), [], False
    for ln in lines:
        if re.match(rf"^{name}\s+-->", ln):
            out.append(f"{name} --> {body}")
            skip = True
            continue
        if skip and (ln.startswith((" ", "\t")) and ln.strip()):
            continue
        skip = False
        out.append(ln)
    return "\n".join(out)


STAGES = [
    ("1  Lot: footprint part + LiDAR heights", {"Mass": 'color("#cfd8dc")', "Roof": 'color("#90a4ae")'}),
    ("2  comp(f): street / side / party / roof", {"Facade": 'color("#e57373")', "Blind": 'color("#bdbdbd")',
                                                  "Roof": 'color("#90a4ae")'}),
    ("3  split(y): ground storey | floors | cornice", {"GroundStorey": 'color("#ffb74d")', "Floor": 'color("#4fc3f7")',
                                                      "Cornice": 'color("#8d6e63")'}),
    ("4  repeat {~bay_w: Bay}*: window bays", {"Bay": 'color("#81c784")', "GroundBay": 'color("#aed581")',
                                               "Door": 'color("#6d4c41")'}),
    ("5  full rules: windows, sills, doors", {}),
]


def fig_rules(lots, bid="way_154524440"):
    text = (B.HERE / "rules" / "wvu.gpr").read_text(encoding="utf-8")
    mine = [lot for lot in lots if lot.id.split("#")[0].split("_p")[0] == bid or lot.id.startswith(bid)]
    fig = plt.figure(figsize=(19, 4.6))
    for i, (title, over) in enumerate(STAGES):
        t = text
        for name, body in over.items():
            t = replace_rule(t, name, body)
        rs = R.RuleSet(t, B.HERE / "rules")
        leaves = [lf for lot in mine for lf in rs.generate(lot)]
        a = fig.add_subplot(1, len(STAGES), i + 1, projection="3d")
        polys, cols = [], []
        sun = np.array([0.4, -0.6, 0.7]); sun /= np.linalg.norm(sun)
        for lf in leaves:
            for f in lf.faces:
                p = lf.vertices[f]
                n = np.cross(p[1] - p[0], p[2] - p[0]); nn = np.linalg.norm(n)
                shade = 0.55 + 0.45 * abs(float(n @ sun) / nn) if nn > 0 else 0.8
                rgb = np.array(matplotlib.colors.to_rgb(lf.attrs.get("color", "#cccccc"))) * shade
                polys.append(p); cols.append(np.clip(rgb, 0, 1))
        a.add_collection3d(Poly3DCollection(polys, facecolors=cols, edgecolors="none"))
        V = np.concatenate([lf.vertices for lf in leaves])
        c0, half = (V.min(0) + V.max(0)) / 2, (V.max(0) - V.min(0)).max() / 2
        a.set_xlim(c0[0] - half, c0[0] + half), a.set_ylim(c0[1] - half, c0[1] + half), a.set_zlim(V[:, 2].min() - 0.75 * half, V[:, 2].min() + 1.25 * half)
        a.view_init(elev=18, azim=-62)
        a.set_box_aspect(None, zoom=1.45)
        a.set_axis_off()
        a.set_title(title, fontsize=10, loc="left")
    fig.tight_layout()
    save(fig, "how_rules.jpg")
    return len(mine)


# ---------------------------------------------------------------- furniture and crossings on the aerial image
def fig_street():
    rgb = np.moveaxis(crop(DATA / "ortho_rgb.tif", [1, 2, 3]), 0, -1)
    f = [x["properties"] for x in json.load(open(OUT / "furniture" / "furniture.geojson", encoding="utf-8"))["features"]]
    cw = gpd.read_file(OUT / "crossings" / "crossings.geojson").to_crs(CRS)
    fig, ax = plt.subplots(1, 2, figsize=(16, 6))
    a = ax[0]; a.imshow(rgb, extent=EXT)
    style = {"street_light": ("o", "#f9ab00"), "utility_pole": ("|", "#6d4c41"), "traffic_sign": ("D", "#d93025"),
             "waste": ("^", "#188038"), "bench": ("s", "#8d6e63"), "bus_stop": ("*", "#1a73e8")}
    for cat, (mk, colr) in style.items():
        q = [p for p in f if p["cat"] == cat and BOX[0] < p["x"] < BOX[2] and BOX[1] < p["y"] < BOX[3]]
        a.scatter([p["x"] for p in q], [p["y"] for p in q], marker=mk, c=colr, s=40 if mk != "|" else 80,
                  edgecolors="k" if mk not in "|" else None, linewidths=0.4, label=f"{cat.replace('_', ' ')} ({len(q)})")
    axfmt(a, "Street furniture kept after the multi-view check")
    a.legend(loc="upper right", fontsize=8, framealpha=0.9)
    a = ax[1]; a.imshow(rgb, extent=EXT)
    poly = cw[cw.geometry.geom_type == "Polygon"]
    poly[poly["kept"]].plot(ax=a, facecolor="none", edgecolor="#00e5ff", lw=2)
    poly[~poly["kept"]].plot(ax=a, facecolor="none", edgecolor="#ff5252", lw=1.2, ls="--")
    axfmt(a, "Crossing candidates: kept (cyan) and dropped (red, dashed)")
    fig.tight_layout()
    save(fig, "how_street.jpg")


def main():
    IMG.mkdir(exist_ok=True)
    fig_landcover()
    a, fac = B.facade_attrs()
    st = B.site(a, B.photo_walls(fac))
    lots, _ = S.build_lots(st)
    fig_lidar(lots)
    print("rule-stage lots:", fig_rules(lots))
    fig_street()


if __name__ == "__main__":
    main()
