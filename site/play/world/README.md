# Almost Heaven · Morgantown game map

The 8.064 × 11.648 km game area includes a 4.2 × 4.4 km campus survey and a detailed Downtown core. Retrieve
both databases via the links in the game's settings. The standalone HTML embeds both.
OpenStreetMap geometry, names, paths, stations and tracks ©
[OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
Both game databases are distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
The separate code, artwork and materials retain their respective terms.

## Regional database

* `region/wvu.gz` is ordinary gzip-compressed JSON, UTF-8, available at the root of
  this repository. `python tools/serve_ride.py` maps the same file at `/region/wvu.gz`.
  The browser also accepts the decompressed JSON response. The database contains
  unmerged geometry. The runtime keeps the detailed Downtown survey inside it.
* `x0 = -2602`, `z0 = -3350`. Same UTM frame as the core. At each of 1101 rows
  reset height to zero and accumulate the next 1051 `dh` deltas in decimetres.
  Sample spacing is 4 m. `greens` is a 2100 × 2200 binary vegetation mask at 2 m,
  row-major from the northwest, most significant bit first. `buildings` with `lidar:1`
  have a point-cloud roof estimate. Remaining heights use tags or assumptions.
  A fitted residential `gable` stores [edge index, eave height, ridge rise] in
  metres above the base and eave respectively. Its ridge joins the midpoints of
  that edge and its opposite. Other regional roofs generally use a flat top.
  House colours and most window spacings are illustrative.
  `trees` are crown candidates. `tracks` and `trackIds` hold the original guideway
  lines and their OSM identifiers. `stations` are map anchors, not turnstiles.
* The `city` extension spans local (−3050, −4694) to (5014, 6954). Its 1009 × 1457
  elevation grid uses the same row-wise decimetre deltas at 8 m intervals. It adds
  outer building footprints, replaces the road, water and land sets at full extent,
  and includes OSM place names, municipal rings, stops, signals, crossings and lamps.
  A separate 2018 point sample from the same USGS EPT dataset estimates rooflines
  and tree crowns around First Ward, South Park and Sabraton. Tree inference,
  uncovered façades, lane paint, mast locations, the Deckers Creek width, stair
  treads and signal timings are illustrative. The boundary comes from OSM
  [relation 240034](https://www.openstreetmap.org/relation/240034). City routes
  are intended only for the game. See `docs/game/city.md` for the build sequence.
* Map sources are the 2026-12-27 [Geofabrik West Virginia extract](https://download.geofabrik.de/north-america/us/west-virginia.html),
  [USGS 3DEP terrain](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer),
  USGS 2018 WV_FEMAR3_Southcentral_B2_2018 LiDAR, and
  [USDA NAIP 2022](https://planetarycomputer.microsoft.com/dataset/naip) red and near-infrared imagery.
  The tree and roof estimates combine surveys of different dates. Tree counts are approximate.
* The five PRT stops follow [WVU's station list](https://prt.wvu.edu/stations).
  Car proportions and station details are reconstructions. The paired guideways use a
  smoothed centreline and an approximate vertical profile. OSM tunnel ways 96847175,
  106922861, 96711154 and 106922900 locate two road crossings. These have separate
  street decks and cut guideways. Non-stopping cars take directional bypasses at Towers.
  Switches, other bypasses, schedules, access and service disruptions are simplified.
  The on-screen student ID is fictional. No real ID or account is requested.
* Four dormitory towers use the 2018 roof returns within the Evansdale Residential
  Complex. The glass pedestrian link at Engineering uses the OSM walkway and an
  estimated fifth-floor height. The upper walk, ground route and train are separate
  surfaces. Interior fittings, signage, lighting and the level transitions are
  reconstructions. See [WVU Housing](https://housing.wvu.edu/housing-options/residence-halls/braxton-tower)
  and [Evansdale Crossing](https://evansdalecrossing.wvu.edu/amenities).
* For a rebuild, place `west-virginia-261227.osm.pbf` in `output/morgantown/`.
  From a Python environment with NumPy, SciPy, rasterio, pyproj, Shapely 2,
  requests, osmium, laspy and lazrs, run these scripts in order. Online survey
  endpoints are needed only when preparing data. The scripts cache intermediate
  files under `output/`. Recheck way IDs, terrain and route tests after input changes.

```sh
python tools/morgantown.py
python tools/region_survey.py
python tools/region_cover.py
python tools/build_region.py
```

## Downtown core

The game reads `campus.json`, `ground.png` and three ground JPEGs directly.
Keep the fallback brick texture `region/wall_brick.jpg` beside `region/wvu.gz` and
`region/scenery.gz` when serving the game. The research viewer,
the survey files and the Python environment are unnecessary at runtime.

## Rebuild the core

Run the following from the repository root with Python 3.10+, NumPy and Pillow.

```sh
python tools/export_campus.py
python -m unittest discover -s tests -p test_export_campus.py
```

The tests use the checked-in game files. Rebuilding also needs the local
GeoPro3D data products that the repository excludes from Git. See the root
README for the survey preparation and model build.

| Local input | Game use |
| --- | --- |
| `data/manifest.json` | Reference frame and bounds |
| `data/terrain_street.tif` | Ground elevation at mesh vertices |
| `data/buildings.json`, `data/facades.json` | Footprints, names, height, floors and facade appearance |
| `data/roads.json`, `data/water.json` | Road centrelines and riverbank polygons |
| `output/canopy/trees.geojson` | Tree positions and dimensions |
| `output/landcover/landcover.tif` | Surface classes and water-level sampling mask |

## Coordinates and fields

All distances are in metres. The 900 × 700 m core uses NAD83 / UTM
zone 17N (EPSG:26917). Its centre is `origin = [589675, 4387791]` in projected
eastings and northings. Local `x = easting − 589675` increases east and
`z = 4387791 − northing` increases south. Vertical `y` uses the survey elevation.

* `terrain.heights[row * cols + col]` holds 226 × 176 values, starting at
  (−450, −350) in the northwest and ending at (450, 350) in the southeast.
  Vertices are 4 m apart. Each value averages an 8 × 8 window of half-metre
  cells around the vertex, replicating edge values. Use the southwest-to-northeast
  cell diagonal for the mesh and movement.
* `buildings` has 204 records with `id`, `name`, `kind`, `ring`, `base`, `height`,
  `floors`, `material` and `color`. The roof reference is `base + height`,
  based on the median measured roof elevation. The minimum footprint elevation
  is taken from the full-resolution survey, so foundations should extend below
  the coarser terrain on slopes. The 37 buildings crossing a map edge keep their
  full outlines. Clamp terrain sampling at the edge.
* Building and water rings are clockwise on a north-up map, with no repeated
  closing point. Each point is `[x,z]`. The two `water` polygons share
  `waterLevel`, a 0.10 m rendering offset above the median ground in water cells.
* `roads` contains 443 paths with `kind`, `name`, `width` and `points`. Cropping
  the 530 source lines preserves approximately 25.66 km of centrelines inside
  the map. A path that leaves and re-enters can produce multiple records.
* `trees` contains 1,927 values of `[x,z,height,crownRadius]`. Heights are relative
  to the terrain. The tree crowns are estimates from LiDAR and imagery.
* `ground.png` is an indexed 1800 × 1400 surface map with north at the top.
  Sample image coordinates `u = x / 900 + 0.5` and `v = z / 700 + 0.5` from its
  upper left. With Three.js's default flipped texture use `1 - v` for the UV.
  The palette maps the GeoPro3D land-cover classes to game colours.

## Sources and limitations

Footprints, roads and names © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
The map database is available in this directory under
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Terrain, water and tree
measurements use USGS 3DEP 2018, with USDA NAIP 2022 imagery for vegetation.
Both US government inputs are public domain.

Wall material and colour categories use existing readings from 2024 street
photos © Mapillary contributors ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
The research viewer credits individual photographs. No photographs are in this
game data pack. Missing material and colour default to red brick. Floors use
OSM levels first, then the median count from visible roofs in the photos,
then a height estimate calibrated from those counts.

The game uses the existing research viewer's local Poly Haven [CC0 materials](https://polyhaven.com/license).
The exported JPEGs correspond to the colour maps for
[Leafy Grass](https://polyhaven.com/a/leafy_grass),
[Granite Tile 04](https://polyhaven.com/a/granite_tile_04),
[Asphalt 02](https://polyhaven.com/a/asphalt_02) and
[Red Brick 03](https://polyhaven.com/a/red_brick_03). `tools/ground55.py`
rearranges patches of Asphalt 02 into the road surface and lays joints over
[Concrete Floor 02](https://polyhaven.com/a/concrete_floor_02) for the
sidewalks; both sources are CC0. These are separate from the
survey exporter. The four WebP images are renders of the game. Recreate them
with `python tools/capture_ride.py` while `python tools/serve_ride.py` is running.

### Scenery resources

`region/scenery.gz` contains reusable model parts and material maps. It is
separate from the ODbL map data. It uses the local UCA-3D project's original
branch meshes, leaf layouts and crown renders from `scripts/immersive_trees.py`.
The three broadleaf forms, garden plantings and seasons are illustrations.
Tree positions, ground and dimensions stay in WVU's frame. No Arkansas
terrain, tree locations, models of UCA buildings or campus photographs are included.

* Leaf photographs by para, entries 10, 14, 17, 30 in
  [Paramecij's vegetation base texture pack](https://opengameart.org/content/paramecijs-vegetation-base-texture-pack),
  and [Bark Brown 02](https://polyhaven.com/a/bark_brown_02) by Rob Tuytel, CC0.
* [Modular Street Seating](https://polyhaven.com/a/modular_street_seating)
  by Stuart Attenborrow and Modern Wastebin from
  [Viennese Iconic Street Objects](https://blendswap.com/blend/12738)
  by simonrepp, CC0. UCA-3D's optimized models have been fitted to existing
  WVU benches and bins. Fixture designs are approximate.
* Poly Haven CC0 [Red Brick 03](https://polyhaven.com/a/red_brick_03) colour,
  normal and roughness maps from the local UCA-3D reference library.
  [Concrete](https://polyhaven.com/a/concrete) colour and normals, and
  [Asphalt 02](https://polyhaven.com/a/asphalt_02) and
  [Granite Tile 04](https://polyhaven.com/a/granite_tile_04) height maps
  from the local GeoPro3D material library. These only affect lighting and colour.

Game logic and the custom campus architecture were written for this project.
The sky colours and the near and far sun shadows follow the author's UCA campus
game. The film curve in `film55.js` is Hajime Uchimura's published
Gran Turismo tone curve (CEDEC 2017).
[WVU's Woodburn photo essay](https://stories.wvu.edu/icon) informed the lawn
displays and seasonal lighting. The Mountainlair, Downtown and Wise libraries,
Health Sciences Center and Ruby Memorial models use the project survey and
photographic references. Those images are not embedded. Model notes and
attribution are in docs/game/landmarks.md. The pavement joints and crossing
paint are scenery inferred from mapped paths, not a field inventory.
The clock tower, roof profiles, doors, garden, racks, transit lines,
art, pedestrians and activities contain artistic reconstructions or inventions.
The runtime applies per-building survey corrections from site/play/params
before mapping, navigation, collision and rendering. See docs/game/calibration.md
for data lineage, accuracy limits and comparisons. Downloaded OSM outlines
remain in their original export frame. Door locations and traversability
of real streets are approximate. The gallery and shuttle lines are fictional.
Places cite their sources individually. Several represent earlier uses of the sites.
This map is for gameplay and does not provide real-world directions.

### Morgantown streets and access

Five named corridors use the City of Morgantown
[public engineering network](https://gis.morgantownwv.gov/arcgis/rest/services/Engineering/Morgantown_Road_Network_Public/FeatureServer)
for lane counts (6), nominal widths (7) and centerlines (14). OSM supplies
way IDs, connectivity, turn tags and approach directions. Selected markings
were interpreted on [WV GIS Technical Center orthophotography](https://services.wvgis.wvu.edu/arcgis/rest/services/Imagery_BaseMaps_EarthCover/wv_imagery_WVGISTC_leaf_off_mosaic/MapServer).
The comparison images are separate from both game packages. Signal phases,
curbs, parking dimensions, stair profiles, door locations and many bridge
heights are estimated. See docs/game/p0.md in the repository for the
calibration procedure, sources and limits of the comparisons.

### Fixed streetscape details

The derived Downtown point list in `params/downtown-objects.js` combines
© OpenStreetMap contributors (https://www.openstreetmap.org/copyright, ODbL)
with Mapillary map features © Mapillary contributors, used under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Positions
were filtered, converted to local metres and partly refined using USGS returns.
The source IDs and changes are in docs/game/downtown-objects.json. The
Mapillary-derived data retains CC BY-SA 4.0. OSM data retains ODbL 1.0.
North High and Beechurst details reference 2024 panoramas by jdgat on
[Mapillary](https://www.mapillary.com/) under CC BY-SA 4.0. The street
review credits the individual images. No panoramic photos are bundled
in the game. See docs/game/round11.md for reference URLs and assumptions.

### Window measurements and occlusion

Window fractions in params/observed.js are derived from rectilinear views
of three panoramas by jdgat, © Mapillary contributors, CC BY-SA 4.0.
Image IDs, marked corners and perspective-corrected samples are recorded in
docs/game/bay-observations.json. The derived measurements retain CC BY-SA 4.0.
UCA-3D supplied the perspective solver, ground contact and Blender baking
tools and the grass detail kernel. Occlusion textures were baked locally
from WVU and Morgantown geometry. See docs/game/round13.md for scope.

### Street-level checks, round 14

Visual reference from the user's local OpenClaw WVU collection, © Google
Street View, July and August 2026 according to the index. Selected views
and approximate camera registrations are documented in docs/game/round14.md.
Original panorama pixels stay in the local survey workspace and private
comparison viewer. They are excluded from the game and scenery packets.

### Brooks Hall, round 22

The bank uses Grass004 by Lennart Demes, ambientCG, CC0 1.0.
https://ambientcg.com/a/Grass004
The original 1K colour scan is stored as ground_bank.jpg. Its appearance
changes with the local ground slope, shade and vegetation in the game.
Archived engineering references are separate from game assets.


People, vehicles and movement
The movement code, the car models and the bicycle come from Emory Virtual
Campus by Xiao Huang, used here with the author's permission. They remain the
author's work and are not covered by this repository's own terms.
https://github.com/alanhuang116/emory-virtual-campus
The bodies, clothes and recorded gestures are Microsoft Rocketbox (MIT, below),
in the version prepared for that project. Colours and vehicle paint are ours.
Gait curves: Fukuchi, Fukuchi and Duarte, walking and running data sets,
CC BY 4.0, https://doi.org/10.6084/m9.figshare.5722711 and
https://doi.org/10.6084/m9.figshare.4543435 (resampled for the game).
Further clips: Mesh2Motion, CC0 1.0. Backpack: Google Scanned Objects,
CC BY 4.0, simplified and dyed.
Stadium crowd: "Free Crowd Cheering Sounds" by Gregor Quendel, CC BY 4.0, cut and
looped, https://opengameart.org/content/free-crowd-cheering-sounds

Microsoft Rocketbox Avatar Library, Mar Gonzalez-Franco, Eyal Ofek and contributors.
https://github.com/microsoft/Microsoft-Rocketbox/tree/0943055db6ec570bcef9f2c8b41c9e5467c808f9
MIT License

Copyright (c) 2020 Microsoft

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
