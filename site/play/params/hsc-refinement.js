import {hscSouthWings} from './hsc-south.js';
import {yard66} from './yards66.js';
export {hscMass,hscChamfers} from './hsc-south.js';

// Robert C. Byrd Health Sciences Center, way_1431102988 only.
// 2018 USGS EPT depths 0–12, building coordinates in metres.
// Each entry is [u0, v0, u1, v1, absolute roof elevation].
// Later wings replace intersecting areas. See docs/game/hsc-refinement.md.
export const hscWings=[
  // Start with the continuous low plane of the western court.
  // The frame covers the full statistical fit. Clip it to the OSM boundary.
  [-32,-50,205,207,352.2],

  // The low northern lips have mixed ground and wall returns. Keep a low
  // solid edge within the collision outline rather than extend it east.
  [-32,-50,58,0,349.6],[58,-50,77,12,358.9],
  [77,-50,93,12,349.6],[93,-50,205,12,355.5],
  [64,-39,72,-28,362.5],

  // West wing, its two elevated service roofs and the entrance elevation.
  // The western court at u=26..48, v=52..90 stays on the low plane.
  [-32,0,58,12,355.9],[-32,12,48,52,355.9],
  [6,9,30,24,360.2],[1,33,45,48,358.8],
  [-32,52,26,81,355.9],[8,57,24,81,361.6],
  [-32,81,26,145,354.4],[8,13,27,20,364.4],

  // Central laboratory, cross-wing and two narrow raised plant enclosures.
  [48,12,51,90,361.1],[51,12,63,21,362.6],
  [63,12,205,21,358.9],[51,21,57,83,362.6],
  [51,34,57,67,367.1],[57,21,111,83,367.1],
  [111,21,120,83,363.4],[51,83,120,90,362.6],
  [69,44,75,57,371.7],[93,33,99,45,370.7],

  // East perimeter around the second low court at u=120..145, v=32..67.
  [120,21,205,32,358.9],[120,32,145,67,351.6],
  [145,32,205,67,356.1],
  [120,67,135,90,362.6],[120,81,135,87,366.6],
  [135,70,205,92,358.9],

  ...hscSouthWings,
  ...yard66.wings,
];

// Approximate rooftop units [u, v, count]. All four corners of each pad
// must rest on a single roof. Exact plant types were not surveyed.
export const hscPlant=[
  [11,16,4],[61,32,3],[90,49,3],[71,130,1],[76,146,3],[96,163,4],
];
