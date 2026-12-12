"""WVU downtown campus (Morgantown, WV): site configuration for the GeoPro3D transfer test.

GeoPro3D's Avignon scripts (GeoPro3D/examples) read their inputs from module constants (DATA, OUT, CRS)
and French schemas (IGN BD TOPO fields, LiDAR HD class codes). This module points those constants at the
WVU data and converts US sources into the same inputs:

  buildings   OpenStreetMap footprints; heights and ground altitudes measured from USGS 3DEP LiDAR
  roads       OpenStreetMap highways -> centrelines with car access and carriageway width
  LiDAR       USGS 3DEP WV_FEMAR3_Southcentral_B2_2018 (public domain), read from the public EPT archive
  imagery     USDA NAIP 2022, 0.6 m, RGB + NIR (public domain), via Microsoft Planetary Computer
  street view Mapillary (CC BY-SA 4.0) - not used for facades in this first transfer

What changes between sites is kept here and in fetch.py; nothing in the geopro3d package is WVU-specific.
"""
import os
import sys
from pathlib import Path

import pyproj

os.environ["PROJ_DATA"] = pyproj.datadir.get_data_dir()      # see GeoPro3D/examples/avignon.py

HERE = Path(__file__).resolve().parent
GEOPRO3D = Path(os.environ.get("GEOPRO3D_ROOT", HERE.parent / "GeoPro3D"))
DATA = HERE / "data"
OUT = HERE / "output"
CRS = "EPSG:26917"                     # NAD83 / UTM zone 17N, metres
CENTRE_LONLAT = (-79.9550, 39.6352)    # Woodburn Circle
HALF = (450.0, 350.0)                  # half extent east-west, north-south (m): ~0.9 x 0.7 km
UA = {"User-Agent": "GeoPro3D/0.0.1 (open-source procedural city modelling; data fetcher)"}
EPT = "https://s3-us-west-2.amazonaws.com/usgs-lidar-public/WV_FEMAR3_Southcentral_B2_2018/"
# OSM highway -> (open to cars, default carriageway width m) when the way has no width tag
HIGHWAY = {"primary": (True, 9.0), "secondary": (True, 8.0), "tertiary": (True, 7.0), "residential": (True, 6.0),
           "unclassified": (True, 6.0), "service": (True, 4.0), "living_street": (True, 5.0),
           "primary_link": (True, 6.0), "secondary_link": (True, 6.0), "tertiary_link": (True, 6.0),
           "pedestrian": (False, 4.0), "footway": (False, 2.0), "path": (False, 2.0), "steps": (False, 2.0),
           "cycleway": (False, 2.0)}


def bbox():
    """Site box in CRS: (left, bottom, right, top)."""
    x, y = pyproj.Transformer.from_crs(4326, CRS, always_xy=True).transform(*CENTRE_LONLAT)
    return (round(x - HALF[0]), round(y - HALF[1]), round(x + HALF[0]), round(y + HALF[1]))


def bbox_lonlat(margin=0.0):
    t = pyproj.Transformer.from_crs(CRS, 4326, always_xy=True)
    b = bbox()
    xs, ys = t.transform([b[0] - margin, b[2] + margin, b[0] - margin, b[2] + margin],
                         [b[1] - margin, b[1] - margin, b[3] + margin, b[3] + margin])
    return min(xs), min(ys), max(xs), max(ys)


def use_geopro3d():
    """Import GeoPro3D's example modules with their site constants pointed at WVU. Returns the avignon module."""
    for p in (GEOPRO3D, GEOPRO3D / "examples"):
        if str(p) not in sys.path:
            sys.path.insert(0, str(p))
    import avignon
    for k, v in {"DATA": DATA, "OUT": OUT, "CRS": CRS, "RULES": HERE / "rules" / "wvu.gpr",
                 "SITE": "wvu_downtown"}.items():
        setattr(avignon, k, v)
    avignon.lidar_points = lidar_points
    return avignon


def patch(*modules):
    """Modules that did `from avignon import DATA, OUT, CRS, lidar_points` keep their own copies: repoint them."""
    for m in modules:
        for k, v in {"DATA": DATA, "OUT": OUT, "CRS": CRS, "lidar_points": lidar_points}.items():
            if hasattr(m, k):
                setattr(m, k, v)


def lidar_points(raw=False):
    """All site LiDAR returns in CRS: x, y, z, class, box centre. Classes are ASPRS codes with building (6) and
    high vegetation (5) derived by prepare.py (data/lidar_cls.npy); raw=True gives the delivered classes."""
    import numpy as np
    a = np.load(DATA / "lidar.npz")
    b = bbox()
    cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
    cls = a["cls"] if raw or not (DATA / "lidar_cls.npy").exists() else np.load(DATA / "lidar_cls.npy")
    return a["x"] + cx, a["y"] + cy, a["z"].astype(float), cls, (cx, cy)
