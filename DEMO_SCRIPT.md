# Demo script (about 10 minutes)

Before the meeting: copy these folders to the laptop and open each page once. Each page is about 45 MB
and works without internet. Only the Avignon 360° panoramas need a connection.

- `WVU-3D/output/explore.html` (WVU)
- `GeoPro3D/output/geopro3d_avignon_thiers/street_r_thiers/explore_en.html` (Avignon, English)

Keep `BRIEF.md` (or its figures) open in a second window.

## 1. What and why (1 min) — BRIEF.md, workflow figure

- "Open data in, editable 3D city model out. Every window, door, tree and ground patch is an object with
  attributes and a source."
- "The AI only reads parameters from photos; our own rule language builds the geometry. So the model is
  reproducible and can be edited by changing a parameter, not by redrawing."

## 2. Avignon, the development street (3 min) — `explore_en.html`

1. It opens in **Walk** mode on Rue Thiers, **Realistic** look. Walk a few metres (W/S keys, mouse to look).
2. Point out:
   - shopfronts and doors placed from photos;
   - kerbs, sidewalk and roadway textures, all from the land-cover layer;
   - LiDAR trees;
   - street lamps and benches at their mapped positions.
3. Click a shop in the left list ("Facilities"). The card shows the sign text, category, and whether
   one or several photos support it.
4. Switch to **Analysis**. The same geometry is shown in measurement colours.
5. Tick **Land-cover colours**: roadway, sidewalk, squares, green, courtyards, the city wall.
6. Optional, needs internet: drag the yellow figure onto the street to open a 360° panorama of that spot.

## 3. How much to trust it (2 min) — source-sensitivity figure

- **Roofs:** about 1.3–1.4 m error against held-out LiDAR; voxels at 5 m triple that. This is why we
  keep a vector model and voxelise only for analysis.
- **Photos:**
  - Floor count and "is there a shop" agree well between two photo sources.
  - The exact ground-floor type does not. That is the current weak point, and we say so.
- **Land cover:** agrees with the French national AI land cover on 88 % of visible ground.

## 4. WVU downtown campus (3 min) — `WVU-3D/output/explore.html`

1. It opens in **Orbit** with the analysis colouring. Rotate, then zoom to Woodburn Circle and the
   Mountainlair area.
2. Tick **Land-cover colours**: the river, parking lots, roads, campus walkways and lawns.
3. Say:
   - "Same code, US inputs: USGS 3DEP LiDAR, NAIP and OSM. Built in about 15 minutes of compute."
   - "Roof heights are within 1.6 m per building (median) against held-out LiDAR, close to Avignon's 1.4 m."
   - "Facades here are rule defaults: we have not read any WVU photos yet. About 1,400 Mapillary
     panoramas from 2024 cover the campus. That would be the next step, and where local knowledge
     would help."
4. Things they may notice, and the answer:
   - **The PRT guideway is missing.** There is no OSM outline for it, and the US LiDAR has no building
     class. It is a known gap.
   - **Some buildings look generic.** Correct: no photos yet, so procedural.

## 5. Ask (1 min)

- Which campus questions would they want answered? For example shade on walkways, sun on facades, or
  tree cover.
- Would they help check facades on a few campus streets?
- Are there campus data sources better than OSM, such as facilities GIS or building heights?
