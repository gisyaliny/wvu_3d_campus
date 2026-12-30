"""Web version of the WVU demo (after build.py): site/ = landing page + explorer + photos + figures.

    python site.py   -> site/index.html, site/explore.html, site/geo.txt, site/photos/, site/img/
    (site/how-it-works.html and its figures: python site/make_figures.py; this script leaves them in place)

Differences from output/explore.html (the single offline file):
  - the geometry is a base64 text file beside the page (geo.txt), fetched with a progress line;
  - three.js loads from unpkg.com instead of being embedded;
  - street photos are re-encoded at 640 px for the web.
Each file stays under 32 MiB and the folder under 64 MiB (artifact hosting limits).
"""
import base64
import gzip
import html
import json
import shutil

import numpy as np
from PIL import Image

import build
from build import DATA, OUT, se
from wvu_site import HERE

SITE = HERE / "site"
MiB = 1 << 20


def compact_geometry(blob):
    """Keep the viewer's gzip format, reserving room for the play/ models."""
    raw = gzip.decompress(blob)
    packed = gzip.compress(raw, compresslevel=8, mtime=0)
    return packed if len(packed) < len(blob) else blob


def jpg(src, dst, max_side, q=80):
    im = Image.open(src).convert("RGB")
    im.thumbnail((max_side, max_side), Image.LANCZOS)
    im.save(dst, "JPEG", quality=q, optimize=True)


def main():
    # replace only what this script writes: how-it-works.html, make_figures.py and img/how_*.jpg
    # (the step-by-step page, made by site/make_figures.py) stay
    shutil.rmtree(SITE / "photos", ignore_errors=True)
    for name in ("explore.html", "explore_v2.html", "geo.txt", "index.html"):
        (SITE / name).unlink(missing_ok=True)
    (SITE / "photos").mkdir(parents=True)
    (SITE / "img").mkdir(exist_ok=True)
    run = json.loads((OUT / "model" / "run.json").read_text(encoding="utf-8"))
    data, blob = build.page_data(np.array(run["glb_origin"]))
    data["geoUrl"] = "geo.txt"                  # base64: artifact hosting serves text, not .bin
    (SITE / "geo.txt").write_bytes(base64.b64encode(compact_geometry(blob)))
    page = se.PAGE.replace("https://cdn.jsdelivr.net/npm/", "https://unpkg.com/").replace("__GEO__", "")
    (SITE / "explore.html").write_text(page.replace("__DATA__", json.dumps(data, ensure_ascii=False, separators=(",", ":"))),
                                       encoding="utf-8")
    for p in (OUT / "photos").glob("*.jpg"):
        jpg(p, SITE / "photos" / p.name, 640, 78)
    for name, src in IMAGES.items():
        if src.exists():
            jpg(src, SITE / "img" / name, 1600, 84)
    (SITE / "index.html").write_text(landing(run, data), encoding="utf-8")
    sizes = {p.relative_to(SITE).as_posix(): p.stat().st_size for p in SITE.rglob("*") if p.is_file()}
    big = {k: round(v / MiB, 1) for k, v in sizes.items() if v > 1 * MiB}
    total = sum(sizes.values()) / MiB
    print(f"site/: {len(sizes)} files, {total:.1f} MiB; largest {big}")
    assert max(sizes.values()) < 32 * MiB and total < 64 * MiB, "over the artifact limits"


IMAGES = {"select.jpg": OUT / "shot_select.png", "real.jpg": OUT / "shot_real.png", "river.jpg": OUT / "shot_river_walk.png",
          "workflow.jpg": HERE / "figures" / "geopro3d_workflow.png", "materials.jpg": HERE / "figures" / "material_pick.png",
          "sources.jpg": HERE / "figures" / "avignon_source_sensitivity.png", "landcover.jpg": HERE / "figures" / "wvu_landcover.png"}


def landing(run, data):
    v = json.loads((OUT / "lidar_validation.json").read_text(encoding="utf-8"))
    fac = json.loads((DATA / "facades.json").read_text(encoding="utf-8"))["meta"]
    pick = json.loads((DATA / "material_pick.json").read_text(encoding="utf-8"))
    mp = json.loads((DATA / "mapillary.json").read_text(encoding="utf-8"))["query"]
    seen = sum(1 for b in data["bldgs"] if b["wall"])
    mats = sorted(((m, n) for m, n in fac["materials"].items()), key=lambda t: -t[1])
    nb = len(data["bldgs"])
    rm = v["per_building_medians"]["parts_rules"]["rmse"]
    w1 = v["points"]["parts_rules"]["within_1m"]
    trees = (data.get("layers") or {}).get("trees")
    e = html.escape
    bars = "".join(f'<div class="bar"><span>{e(m)}</span><i style="width:{100 * n / mats[0][1]:.0f}%"></i><b>{n}</b></div>' for m, n in mats)
    picks = "".join(f"<tr><td>{e(s.replace('wall_', '').replace('_', ' '))}</td><td>{r['views']}</td><td>{e(r['ranking'][0]['id'])}</td>"
                    f"<td>{r['ranking'][0]['dist']}</td><td>{e(r['ranking'][1]['id'])} ({r['ranking'][1]['dist']})</td></tr>"
                    for s, r in pick.items())
    return TEMPLATE.format(nb=nb, parts=run["lots"], rm=rm, w1=round(100 * w1, 1), trees=f"{trees:,}" if trees else "–",
                           seen=seen, pano_box=f"{mp['panoramas_in_box']:,}", pano_dl=mp["downloaded"], views=fac["views"],
                           bars=bars, picks=picks, model=e(fac["model"]), tri=f"{run['triangles']:,}",
                           load_mb=round(((SITE / "geo.txt").stat().st_size + (SITE / "explore.html").stat().st_size) / 1e6))


TEMPLATE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>WVU downtown campus in 3D</title>
<meta name="claude:search" content="Project page for a queryable 3D model of a university downtown campus built from open LiDAR, aerial imagery, OpenStreetMap and street-level panoramas. Readers open a 3D explorer to select and query buildings, colour them by attribute, and switch to a photo-matched realistic look with a river. Reads like a short research write-up with figures and a results table.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Spectral:wght@500&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#0d0e18);--ink:light-dark(#14110f,#e9e8f0);--mute:light-dark(#5b5f6a,#a3a6b4);--acc:light-dark(#1d2bd8,#8f99ff);--line:light-dark(#e3e4ea,#262838);--soft:light-dark(#f3f4f8,#161827)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16.5px/1.6 Inter,system-ui,sans-serif;overflow-x:clip}}
main,header .in,footer .in{{max-width:1180px;margin:0 auto;padding:0 20px}}
h1,h2{{font-family:Spectral,Georgia,serif;font-weight:500;line-height:1.08;margin:0}}
h1{{font-size:clamp(32px,5vw,52px);max-width:18ch}}h2{{font-size:clamp(26px,3.2vw,36px);margin:56px 0 12px}}
p{{max-width:68ch}}a{{color:var(--acc)}}
header{{padding:36px 0 20px}}.lede{{font-size:18px;color:var(--mute);margin:14px 0 22px}}
.cta{{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:10px;background:var(--acc);color:#fff;text-decoration:none;font-weight:600}}
.cta:focus-visible{{outline:3px solid var(--ink);outline-offset:3px}}
.hero{{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:32px;align-items:center}}
.hero img,figure img{{width:100%;height:auto;display:block;border-radius:8px;border:1px solid var(--line)}}
.kpi{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;background:var(--line);border:1px solid var(--line);border-radius:10px;overflow:hidden;margin:34px 0 0}}
.kpi div{{background:var(--bg);padding:16px 18px}}.kpi b{{display:block;font:500 34px/1.1 Spectral,serif;color:var(--acc)}}.kpi span{{font-size:14px;color:var(--mute)}}
.two{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}}
figure{{margin:0}}figcaption{{font-size:14px;color:var(--mute);margin-top:6px}}
ul{{padding-left:20px;max-width:68ch}}li{{margin:4px 0}}
.bar{{display:grid;grid-template-columns:7.5em minmax(0,1fr) 3em;gap:10px;align-items:center;margin:6px 0;font-size:15px}}
.bar i{{display:block;height:14px;background:var(--acc);border-radius:3px}}.bar b{{font-weight:600;text-align:right}}
table{{border-collapse:collapse;width:100%;font-size:15px}}th,td{{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}}th{{font-weight:600;color:var(--mute)}}
.scroll{{overflow-x:auto}}.note{{font-size:14px;color:var(--mute)}}
.limits{{background:var(--soft);border-radius:10px;padding:6px 22px 12px;margin-top:20px}}
footer{{margin-top:64px;padding:22px 0 36px;border-top:1px solid var(--line);font-size:14px;color:var(--mute)}}
@media(max-width:820px){{.hero,.two{{grid-template-columns:minmax(0,1fr)}}.kpi{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
</style></head><body>
<header><div class="in hero">
<div><h1>WVU's downtown campus as a queryable 3D model, built only from open data</h1>
<p class="lede">Every one of the {nb} buildings can be selected, searched and coloured by height, use, wall material or model error.
Walls are read from 2024 street-level panoramas; heights come from USGS LiDAR.</p>
<a class="cta" href="explore.html">Open the 3D explorer</a> <a class="cta" href="how-it-works.html" style="background:transparent;color:var(--acc);border:1.5px solid var(--acc)">How it is built, step by step</a>
<p class="note">The explorer loads about {load_mb} MB. Works in a current desktop browser.</p>
<p><a href="play/"><b>Play Almost Heaven</b></a> · Walk, cycle or take the PRT across Downtown, Evansdale and Health Sciences.</p></div>
<figure><img src="img/select.jpg" alt="Realistic 3D view of the campus with Woodburn Hall selected and its property card open"><figcaption>Woodburn Hall selected: its properties and the two 2024 street photos its wall was read from.</figcaption></figure>
</div>
<div class="in"><div class="kpi">
<div><b>{nb}</b><span>buildings, {parts} roof-height parts</span></div>
<div><b>{rm} m</b><span>median roof RMSE vs held-out LiDAR</span></div>
<div><b>{seen}</b><span>buildings with walls read from photos</span></div>
<div><b>{trees}</b><span>single trees from LiDAR</span></div></div></div></header>
<main>
<h2>What you can do in the explorer</h2>
<div class="two"><ul>
<li><b>Select and query.</b> Click a building: its outline lights up and a card lists name, use, height, footprint area, floors, wall material, model error against LiDAR and the street photos used.</li>
<li><b>Search and fly to.</b> Type part of a name (e.g. <i>Woodburn</i>) and press Enter.</li>
<li><b>Colour by attribute.</b> Use, height, footprint area, wall material from photos, or model-vs-LiDAR error, with a legend and counts.</li>
<li><b>Two looks.</b> <i>Analysis</i> for measurement; <i>Realistic</i> with CC0 materials matched to WVU photos and an animated river surface.</li>
<li><b>Walk.</b> Street-level navigation on the LiDAR terrain (W/A/S/D).</li>
<li><b>Flood.</b> Raise the Monongahela with a slider around FEMA's 1 % flood level and see which ground, walls and doors get wet; FEMA's flood zones as outlines.</li>
<li><b>Shareable views.</b> <code>explore.html?b=way_154524440</code> opens a building; <code>?cb=height</code> sets the colouring.</li></ul>
<figure><img src="img/real.jpg" alt="Realistic look of the campus with brick and stone materials"><figcaption>Realistic look: wall maps chosen by matching CC0 textures to the colours of WVU facade photos.</figcaption></figure></div>

<h2>How the model is built</h2>
<p>The pipeline is GeoPro3D, developed on a street in Avignon (France) and transferred here with only the inputs and style defaults changed.
A vision-language model reads photos into a JSON parameter set; it never produces geometry. Rules of our own turn the parameters into geometry, so each element is labelled observed or rule default.</p>
<figure><img src="img/workflow.jpg" alt="Workflow diagram from open data sources through the rule engine to the 3D model and attribute tables"><figcaption>GeoPro3D workflow, shown on the development example (Rue Thiers, Avignon; IGN BD TOPO, LiDAR HD, CoSIA, OSM, Mapillary/Panoramax). Letters A–E mark the inputs each generation step reads; arrows mark use of another step's product. At WVU, input B is USGS 3DEP LiDAR 2018, NAIP 2022 and OpenStreetMap, and C is Mapillary 2024.</figcaption></figure>

<h2>Street photos: a subset chosen per building</h2>
<div class="two"><div>
<p>The campus box holds {pano_box} Mapillary 360° panoramas from 2024. Rather than read them all, each building keeps at most two views:
the panoramas that see one of its walls most frontally, 4–40 m away, with no other footprint in the line of sight.
That leaves {pano_dl} panoramas and {views} rendered wall views, read by a local model ({model}).</p>
<p class="note">Wall material per building (majority over its views):</p>{bars}</div>
<figure><img src="img/river.jpg" alt="Street-level view along the Monongahela River bank with trees and reflective water"><figcaption>Walk mode at the river bank. The water level is the LiDAR median inside the water polygons; ripples drift downstream (north).</figcaption></figure></div>

<h2>Materials picked from WVU photos, not Avignon's</h2>
<p>For each wall class, the median CIELAB colour of the wall pixels in all its photo views is compared with Poly Haven (CC0) candidate textures; the closest is used.
Lightness counts half, since photo exposure is not surface albedo. Roofs, which the street cannot see, are tinted per building with the NAIP 2022 colour inside the footprint.</p>
<div class="scroll"><table><thead><tr><th>Wall class</th><th>Views</th><th>Picked</th><th>Colour distance</th><th>Runner-up</th></tr></thead><tbody>{picks}</tbody></table></div>
<figure style="margin-top:18px"><img src="img/materials.jpg" alt="Photo colour swatch per wall class next to candidate textures ranked by colour distance"><figcaption>Photo colour (left) and candidates ranked by distance.</figcaption></figure>

<h2>How good is it?</h2>
<div class="scroll"><table><thead><tr><th>Check</th><th>WVU</th><th>Avignon (same check)</th></tr></thead><tbody>
<tr><td>Roof height, per-building median RMSE vs held-out LiDAR</td><td><b>{rm} m</b></td><td>1.42 m</td></tr>
<tr><td>Held-out roof points within 1 m</td><td><b>{w1} %</b></td><td>78.1 %</td></tr>
<tr><td>Rule failures</td><td>0 of {parts} parts</td><td>0</td></tr></tbody></table></div>
<p class="note">Held-out = a 2 m checkerboard of LiDAR cells not used to fit the roofs. The explorer's “Model vs LiDAR” colouring shows where the error sits; most large errors are buildings with structures OSM does not outline.</p>
<p>In Avignon, the same method was compared across photo sources and against an independent facade tool (OpenFACADES):
floor counts and wall material are stable across sources; fine ground-floor detail is not.</p>
<figure><img src="img/sources.jpg" alt="Charts comparing results across data sources for height, facade attributes, imputation and land cover in Avignon"><figcaption>Avignon source-sensitivity analysis.</figcaption></figure>

<div class="limits"><h2 style="margin-top:18px">Limits, stated plainly</h2><ul>
<li>Wall material, storey count and window spacing are the VLM's reading of one or two views; they are not checked against human labels at WVU.</li>
<li>Storey count and window spacing are read from the photos where the view allows; window shape, doors and trim are rule defaults.</li>
<li>Structures without an OSM outline (the PRT guideway, some parking decks) are not modelled.</li>
<li>The flood layer is a still water level connected to the river, with no flow, timing or drains. At FEMA's 1 % level it covers 72 % of FEMA's flood zone (CSI 0.71) and almost nothing outside it.</li>
<li>{tri} triangles: the explorer needs a desktop GPU; phones may struggle.</li></ul></div>
</main>
<footer><div class="in">Data: USGS 3DEP LiDAR 2018 and USDA NAIP 2022 (public domain) · footprints and roads © OpenStreetMap contributors (ODbL) ·
street photos © Mapillary contributors (CC BY-SA 4.0), credited per photo in the explorer · textures Poly Haven / ambientCG (CC0) · three.js (MIT).
Model generated with GeoPro3D (MIT), a research prototype; not an official university product.</div></footer>
</body></html>
"""

if __name__ == "__main__":
    main()
