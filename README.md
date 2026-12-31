# WVU-3D — GeoPro3D transfer test on the WVU downtown campus

A first transfer of the GeoPro3D pipeline (developed on Avignon, France) to a US site: the WVU downtown
campus in Morgantown, WV (about 0.9 × 0.7 km centred on Woodburn Circle).

Open `output/explore.html` in a browser (double-click; no server, no internet needed; keep `output/photos/` beside it).
It opens in orbit mode with the analysis colouring; drag to rotate, right-drag to pan, wheel to zoom.

- **Click a building** to select it: outline, property card (name, use, height, area, floors, wall material read
  from photos, model-vs-LiDAR error) and its street photos. **Search** by name or OSM id; Enter flies to it.
- **Colour buildings by** use, height, footprint area, wall material, or model-vs-LiDAR error (legend with counts).
- **Realistic** look: CC0 wall maps matched to WVU photo colours, NAIP roof tints, animated river surface.
- URL options: `?b=way_154524440` (select a building), `?cb=height` (colouring), `?look=real`, `?mode=walk`.

`site/` is the same viewer for the web (geometry in `geo.txt`, base64, three.js from unpkg) plus a landing page
and a step-by-step method page (`site/how-it-works.html`; figures from `site/make_figures.py`). Published with
GitHub Pages from the repository root: https://gisyaliny.github.io/wvu_3d_campus/ (redirects to `site/`).
Street photos in `site/photos/` © Mapillary contributors, CC BY-SA 4.0, credited per photo in the explorer.

## Reproduce

Requires the GeoPro3D library (`pip install geopro3d`, https://github.com/gisyaliny/geopro3d) and the GeoPro3D
research workspace next to this folder (`../GeoPro3D`, or set `GEOPRO3D_ROOT`) for its example and fetch scripts,
with its Python environment (`GeoPro3D/.venv-voxcity`).

```bash
PY=../GeoPro3D/.venv-voxcity/Scripts/python.exe   # Windows; adapt on Linux/macOS
$PY fetch.py      # USGS 3DEP LiDAR, OSM, NAIP -> data/ (cached; ~5 min)
$PY prepare.py    # DTM/DSM, derived LiDAR classes, footprint registration, BD TOPO-style inputs
$PY photos.py fetch   # 2024 Mapillary panoramas: <= 2 views per building (needs MAPILLARY_API_KEY)
$PY photos.py read    # facade views + VLM wall reading -> data/facades.json (needs the VLM server; cached)
$PY materials.py      # CC0 wall maps matched to the photo colours -> assets/picks.json
$PY validate.py       # roof heights vs held-out LiDAR -> output/lidar_validation.json (~8 min)
$PY build.py          # trees, land cover, buildings (rules/wvu.gpr), output/explore.html (~5 min)
$PY site.py           # web version -> site/
```

| File | Role |
|---|---|
| `wvu_site.py` | site box, CRS (EPSG:26917), sources; points GeoPro3D's site constants at this folder |
| `fetch.py` | downloads; `data/manifest.json` records sources, counts and sha256 |
| `prepare.py` | converts US data into the inputs GeoPro3D reads (see "What had to change") |
| `rules/wvu.gpr` | `GeoPro3D/rules/avignon.gpr` with US campus style defaults (brick, no shutters, grey roofs) |
| `photos.py` | per-building panorama subset, facade views (`output/photos/`), VLM wall reading |
| `materials.py` | picks CC0 wall textures by CIELAB distance to the photo colours (`data/material_pick.json`, `figures/material_pick.png`) |
| `build.py`, `validate.py` | run GeoPro3D's own scripts unchanged on this site; `build.py` adds the photo attributes, building table and river |
| `site.py` | web build: landing page, explorer, `geo.txt`, web-size photos |

## Sources and licences

Code and models of this project: all rights reserved, see [LICENSE](LICENSE). Ask before you use any of it, by
[opening an issue](https://github.com/gisyaliny/wvu_3d_campus/issues). Material by others keeps its own terms:

| Layer | Source | Licence |
|---|---|---|
| LiDAR (11.3 M points, 15.5 pts/m²) | USGS 3DEP `WV_FEMAR3_Southcentral_B2_2018`, public EPT archive on AWS | public domain |
| Imagery (NIR for NDVI) | USDA NAIP 2022-10-22, 0.6 m | public domain |
| Building footprints, roads, land-use areas | OpenStreetMap | ODbL 1.0 |
| Street panoramas (2024 subset) | Mapillary, creator stored per view | CC BY-SA 4.0 |
| Wall / roof textures | Poly Haven (picked by `materials.py`), ambientCG | CC0 |

## What had to change for a US site

| Step | Avignon | WVU | How it was handled |
|---|---|---|---|
| Footprints and heights | IGN BD TOPO (heights included) | OSM outlines (no heights) | heights measured from LiDAR per footprint |
| LiDAR classes | building (6), vegetation (3–5) delivered | only ground, water, noise | building = non-ground > 2 m inside a footprint; vegetation = outside, NAIP NDVI ≥ 0.15 |
| Footprint registration | no offset | OSM 1.9 m off the LiDAR roofs | global shift (+1.25 m E, −1.5 m N) found by IoU search; IoU 0.64 → 0.67 |
| Water | BD TOPO / OSM polygons | OSM river is a multipolygon relation | water area from LiDAR water returns (class 9) |
| Land-cover reference | IGN CoSIA (AI land cover) | none comparable | NDVI only (CoSIA is optional in the code) |
| Facades | street photos → VLM parameters → rules | 3,431 panoramas (2024) | subset ≤ 2 views per building (348 panoramas); VLM reads wall material/colour only |
| Realistic materials | chosen from Avignon street photos | Avignon picks did not fit | re-picked by CIELAB match to WVU facade photos (`materials.py`) |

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

- Only wall material and colour are observed (195 of 204 buildings); window rows, entrances and storey heights
  are rule defaults (e.g. Woodburn Hall: 7 modelled floors vs 4 seen in the photo).
- 1.03 M non-ground LiDAR returns stay unclassified: roofs missing from OSM, the PRT guideway, parking
  structures, vehicles, and some trees the October NDVI misses. Structures without an OSM outline are not modelled.
- One global footprint shift; per-building offsets (roof lean in the traced imagery) remain.
- The DTM is interpolated under buildings (36 % of cells have no ground return).
