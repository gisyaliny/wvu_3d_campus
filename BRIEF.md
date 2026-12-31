# GeoPro3D — editable, evidence-linked 3D city models from open data

**Status:** research prototype; the GeoPro3D library is MIT, this repository is not (see `LICENSE`); assets CC0 only. Development site: Rue Thiers, Avignon (France).
First transfer: WVU downtown campus, Morgantown (this folder).

## What it does

GeoPro3D builds block-scale 3D city models in which every building, floor, facade element, tree and
ground surface is a separate object with attributes and a recorded source.

- **Building mass and roofs** come from official footprints and airborne LiDAR. Footprints are split
  into roof-height parts, and roof parameters are fitted to the LiDAR returns.
- **Facades** are read from street-level photos. A local vision-language model outputs only a JSON
  parameter set (floors, bays, ground-floor type, shops, doors, shutters, wall material). It never
  produces geometry.
- **A rule language of our own (GPR)** turns those parameters into deterministic geometry. Each element
  is labelled *observed* (with the photo IDs) or *procedural* (rule default).
- **Context layers:** terrain, single trees from LiDAR, 10-class land cover, and street furniture.
- **Outputs:** GLB/OBJ, GeoJSON/CSV attribute tables, and a single-file web viewer. Voxel export to
  VoxCity for sun and sky-view analysis is planned. VoxCity is the analysis back end; GeoPro3D supplies
  the element-level vector model.

![workflow](figures/geopro3d_workflow.png)

*GeoPro3D workflow, shown on the development example (Rue Thiers, Avignon; IGN BD TOPO, LiDAR HD, CoSIA, OSM, Mapillary/Panoramax). Letters A–E mark the inputs each generation step reads; arrows mark use of another step's product. At WVU, input B is USGS 3DEP LiDAR 2018, NAIP 2022 and OpenStreetMap, and C is Mapillary 2024.*

## Evidence so far (Avignon, Rue Thiers)

| Layer | Comparison | Result | Kind |
|---|---|---|---|
| Building height | BD TOPO heights vs LiDAR roof parts; vector vs voxels 1/2/5 m | roof RMSE 1.72 → 1.26 m (vector); 4.28 m at 5 m voxels | accuracy (held-out LiDAR) |
| Street imagery | Panoramax vs Mapillary photos, 62 facades | floors 69 % (±1 floor: 98 %); has a shop 79 %; exact ground-floor type 37 %; wall material 81 % | agreement |
| Facade method | ours vs OpenFACADES, 65 facades | floors 83 % (±1: 100 %); wall material 66 % | agreement |
| Facades without photos | rule default / nearest other building / HGNN | ground floor 22 / 35 / 42 %; shutters 13 / 47 / 53 % (5 seeds, sd 4–10 points) | vs photo consensus |
| Land cover | ours vs IGN CoSIA 2024 (AI land cover) | 88 % of visible-ground cells agree | vs reference product |
| Trees | LiDAR trees vs summer street photos | 87 % of 94 views show green where a tree is modelled | photo check |

"Agreement" rows compare two sources. They are not accuracy against human labels, which we do not have.
What the table shows:
- Coarse facade attributes (floor count, presence of a shop, wall material) are stable across photo sources.
- Fine attributes (exact ground-floor type, window-column count) are not.
- Borrowing parameters from neighbouring buildings beats rule defaults. A graph neural network (HGNN) is
  slightly better on average but within the seed-to-seed spread, so we use the simpler method.

![source sensitivity](figures/avignon_source_sensitivity.png)

## Transfer test: WVU downtown campus

The same pipeline, with French inputs replaced by US open data:

| Input | Source |
|---|---|
| LiDAR | USGS 3DEP (2018) |
| Imagery for vegetation index | NAIP (2022) |
| Footprints and roads | OpenStreetMap |

The rule file only changes its style defaults (brick, no shutters).

| | WVU | Avignon (same check) |
|---|---|---|
| Buildings | 204 footprints → 530 roof-height parts, 0 rule failures | 403 footprints |
| Roof height, per-building median RMSE vs held-out LiDAR | **1.59 m** | 1.42 m |
| Held-out roof points within 1 m | **72.5 %** | 78.1 % |
| Trees from LiDAR | 1,927 | 942 |

What had to change, and how it was handled:
- **LiDAR classes.** The US LiDAR has no building or vegetation classes, so they are derived from the
  footprints and the NAIP vegetation index.
- **Footprint offset.** OSM footprints sit 1.9 m off the LiDAR roofs; a global shift is estimated
  automatically.
- **Water.** The river is taken from LiDAR water returns.

![WVU orbit view, analysis colouring](figures/wvu_orbit.png)

## Limits we state plainly

- **WVU facades:** wall material and colour are read from a 2024 Mapillary subset (≤ 2 views per building,
  348 of 3,431 panoramas; 195 of 204 buildings). Windows, doors and floor heights are still rule defaults; e.g.
  Woodburn Hall has 7 modelled floors but 4 are visible in the photo (3 m storey default too low for historic halls).
- **Unmodelled structures.** Structures without an OSM outline are not modelled: the PRT guideway,
  some parking structures.
- **Realistic materials** at WVU are matched to WVU photo colours (CIELAB distance to CC0 candidates); the
  match is by colour only, and the photo-median colour is greyer than the real brick (overcast light, shadows).
- **Facade accuracy** is reported as agreement between sources, not against human ground truth.

## Possible collaboration

- **Facades.** Facade reading from Mapillary panoramas on campus, with a check by people who know the buildings.
- **Analysis.** Sun, shade and sky-view analysis on the campus model (VoxCity), at floor or facade level.
- **Scale and sources.** Extending to West Virginia statewide LiDAR, and comparing OSM, Microsoft and
  Overture footprints as sources.
