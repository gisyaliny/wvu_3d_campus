# WVU-3D — GeoPro3D transfer test on the WVU downtown campus

A first transfer of the GeoPro3D pipeline (developed on Avignon, France) to a US site: the WVU downtown
campus in Morgantown, WV (about 0.9 × 0.7 km centred on Woodburn Circle).

Open `output/explore.html` in a browser (double-click; no server, no internet needed).
It opens in orbit mode with the analysis colouring; drag to rotate, right-drag to pan, wheel to zoom.
Tick "Land-cover colours" for the ground classes.

## Reproduce

Requires the GeoPro3D repository next to this folder (`../GeoPro3D`, or set `GEOPRO3D_ROOT`) and its Python
environment (`GeoPro3D/.venv-voxcity`).

```bash
PY=../GeoPro3D/.venv-voxcity/Scripts/python.exe   # Windows; adapt on Linux/macOS
$PY fetch.py      # USGS 3DEP LiDAR, OSM, NAIP -> data/ (cached; ~5 min)
$PY prepare.py    # DTM/DSM, derived LiDAR classes, footprint registration, BD TOPO-style inputs
$PY build.py      # trees, land cover, buildings (rules/wvu.gpr), output/explore.html (~5 min)
$PY validate.py   # roof heights vs held-out LiDAR -> output/lidar_validation.json (~8 min)
```

| File | Role |
|---|---|
| `wvu_site.py` | site box, CRS (EPSG:26917), sources; points GeoPro3D's site constants at this folder |
| `fetch.py` | downloads; `data/manifest.json` records sources, counts and sha256 |
| `prepare.py` | converts US data into the inputs GeoPro3D reads (see "What had to change") |
| `rules/wvu.gpr` | `GeoPro3D/rules/avignon.gpr` with US campus style defaults (brick, no shutters, grey roofs) |
| `build.py`, `validate.py` | run GeoPro3D's own scripts unchanged on this site |

## Sources and licences

| Layer | Source | Licence |
|---|---|---|
| LiDAR (11.3 M points, 15.5 pts/m²) | USGS 3DEP `WV_FEMAR3_Southcentral_B2_2018`, public EPT archive on AWS | public domain |
| Imagery (NIR for NDVI) | USDA NAIP 2022-10-22, 0.6 m | public domain |
| Building footprints, roads, land-use areas | OpenStreetMap | ODbL 1.0 |

## What had to change for a US site

| Step | Avignon | WVU | How it was handled |
|---|---|---|---|
| Footprints and heights | IGN BD TOPO (heights included) | OSM outlines (no heights) | heights measured from LiDAR per footprint |
| LiDAR classes | building (6), vegetation (3–5) delivered | only ground, water, noise | building = non-ground > 2 m inside a footprint; vegetation = outside, NAIP NDVI ≥ 0.15 |
| Footprint registration | no offset | OSM 1.9 m off the LiDAR roofs | global shift (+1.25 m E, −1.5 m N) found by IoU search; IoU 0.64 → 0.67 |
| Water | BD TOPO / OSM polygons | OSM river is a multipolygon relation | water area from LiDAR water returns (class 9) |
| Land-cover reference | IGN CoSIA (AI land cover) | none comparable | NDVI only (CoSIA is optional in the code) |
| Facades | street photos → VLM parameters → rules | not run yet | rule defaults (procedural), labelled as such |
| Realistic materials | chosen from Avignon street photos | not chosen | realistic look switched off; analysis look only |

GeoPro3D code changed by this transfer (all generic, committed in GeoPro3D): a crash when a site has no
structures; an English interface and offline three.js in the viewer.

## Results

| | WVU | Avignon (same check) |
|---|---|---|
| Buildings modelled | 204 OSM footprints → 530 roof-height parts | 403 BD TOPO footprints |
| Roof height error, per-building median RMSE (held-out LiDAR, 2 m checkerboard) | **1.59 m** | 1.42 m |
| Held-out roof points within 1 m of the model | **72.5 %** | 78.1 % |
| Trees (LiDAR) | 1,927; median height 11.9 m | 942 (Rue Thiers site) |
| Rule failures | 0 | 0 |

Land cover (share of open ground): green 24 %, courtyard 16 %, pedestrian 16 %, water 16 %, roadway 11 %,
sidewalk 10 %, parking 8 %.

## Known limits

- Facades are rule defaults: window rows and entrances are generated, not observed. About 1,400 Mapillary
  panoramas (2024) cover the site and are the next input.
- 1.03 M non-ground LiDAR returns stay unclassified: roofs missing from OSM, the PRT guideway, parking
  structures, vehicles, and some trees the October NDVI misses. Structures without an OSM outline are not modelled.
- One global footprint shift; per-building offsets (roof lean in the traced imagery) remain.
- The DTM is interpolated under buildings (36 % of cells have no ground return).
