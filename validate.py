"""Roof-height check of the WVU model against held-out 3DEP returns (GeoPro3D examples/avignon_lidar.py, unchanged).

    python validate.py -> output/lidar_validation.json, lidar_validation_buildings.csv

Read only the LiDAR-fitted variants (lidar_rules, parts_lod1, parts_rules): they measure heights on the
"train" checkerboard cells and are scored on the "test" cells. The bd_* variants use buildings.json heights,
which prepare.py measured from all returns, so at WVU they are not independent of the test cells.
"""
from wvu_site import HERE, patch, use_geopro3d

av = use_geopro3d()
import avignon_lidar  # noqa: E402

patch(avignon_lidar)
avignon_lidar.RULES = HERE / "rules" / "wvu.gpr"

if __name__ == "__main__":
    import json
    avignon_lidar.main()
    p = av.OUT / "lidar_validation.json"                # the Avignon script hard-codes its LiDAR label
    r = json.loads(p.read_text(encoding="utf-8"))
    r["lidar"] = ("USGS 3DEP WV_FEMAR3_Southcentral_B2_2018; building returns = non-ground > 2 m inside OSM "
                  "footprints (prepare.py); test cells only")
    r["note"] = "bd_* variants use heights measured from all returns (prepare.py): not independent at WVU"
    p.write_text(json.dumps(r, indent=1), encoding="utf-8")
