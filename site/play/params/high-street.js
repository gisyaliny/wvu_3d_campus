import {high16Drops,high16Blocks,alley,northWall} from './high16.js';
// Pole feet (east, south), height, local crossarm angle, transformers,
// direction of the lamp boom (clockwise from east, in radians).
// Coordinates balance 2018 returns, panorama bearings and live curb edges.
export const poles={
  wesley:[136.21,251.37,9.15,.56,0,.57],
  shop:[163.46,239.14,12.75,-1.02,1,null],
  blue:[163.5,224.15,12.95,.56,0,-2.58],
  rise:[171.94,215.82,10.35,.56,0,null],
  crest:[177.09,203.94,11.02,.56,0,null],
  bend:[185.5,254.5,11.68,-1.02,0,null],
  west:[61.36,313.25,11.72,-.99,3,null],
  loop:[86.36,330.43,10.52,-.99,0,-.99],
  south:[107.15,344.97,11.65,-.99,1,-.99],
  east:[119.51,353.31,11.94,-.99,3,null],
  terminal:[134.08,362.89,11.8,-.99,2,-.99],
};
// Three upper wires on insulators. The lower bundle has a different
// attachment height, width and sag. No connections between parallel roads.
export const spans=[
  ['west','loop',.58,4],['loop','south',.38,5],['south','east',.25,4],
  ['east','terminal',.32,4],['shop','blue',.24,2],['blue','rise',.23,2],
  ['rise','crest',.25,2],['shop','bend',.52,3],
];
export const feeds=[
  ['shop','wesley',10.32,8.92,.72],['shop','wesley',10.03,8.46,.78],
  ['shop','wesley',7.66,6.86,.65],[[127.58,291.42],alley.feed,7.62,6.22,.48],
  ['west',[76.37,329.48],7.44,6.41,.41],['south',[112.12,331.18],7.1,5.12,.36],
  ['east',[122.63,339.07],8.7,7.1,.42],
  [[127.58,291.42],alley.lamp,7.63,9.47,.67],
  [[127.58,291.42],alley.lamp,7.48,9.26,.8],...high16Drops,
  ['wesley',northWall.hook,6.23,northWall.height,.121],
];
// Mapillary 1376257106328164 and 337640802519571. Meters form pairs
// between bays. Final accessible-space classification still unknown.
// #6108. Paired heads, mounting collars and visible service anchors.
export const fittings29={socket:.136,foot:.099,brace:.24,cleats:[.09,.91],spacing:.104};
// Leave 0.32 m between the curb and stem. The old 0.53 m offset
// squeezed the player between the first meter and the Canteen facade.
export const meters=[[151.77,249.21],[145.38,259.37],[133.63,277.04]];
export const cans=[[78.78,324.67],[73.17,320.94],[100.74,349.42],[89.92,341.99]];
export const signs=[
  ['ONE WAY',158.08,239.85,-2.58],['STOP',165.1,232.27,.56],
  ['DO NOT BLOCK',110.49,347.54,-.99],['119',111.92,334.52,-2.56],
  ['ONE WAY',96.11,319.46,.56],['P',127.18,290.98,-1.02],
];
export const lanterns=[[89.77,339.57],[103.69,345.16]];
export const lotLight=[127.58,291.42];
export const bluePost=[164.36,222.78];
export const streetBlocks=[
  ...Object.values(poles).map(([x,z])=>[x,z,.165]),
  ...meters.map(p=>[...p,.068]),...cans.map(p=>[...p,.28]),
  ...signs.map(([,x,z])=>[x,z,.056]),...lanterns.map(p=>[...p,.132]),
  [...lotLight,.108],[...bluePost,.133],...high16Blocks,
];
// Covers projected from the calibrated panorama onto the terrain. Radii
// distinguish small valve lids from cast-iron street covers.
export const lids=[
  [136.3,253.41,.32],[139.37,252.8,.149],[149.94,237.28,.23],
  [160.34,232.1,.34],[154.14,234.75,.34],[110.08,295.6,.314],
  [82.16,325.19,.163],[70.88,317.49,.148],[107.85,335.2,.343],
  [99.30,341.05,.315],[97.70,338.05,.326],[105.23,329.75,.25],
  [157.53,233.10,.347],[164.21,231.09,.32],
];
export const drains=[[101.47,328.42,.58],[90.39,331.94,.57],[107.79,318.3,2.13]];
// Prospect in the orthophoto follows the building gap. Join the survey
// tangent, leaving the existing turn node and adjoining road intact.
export function fitProspect(road){
  if(road.way!==944088549||road.points.length!==3)return road;
  const [start,mid,end]=road.points;
  if(mid[0]!==193.28||end[0]!==154.09)return road;
  return {...road,points:[start,mid,[180.72,246.02],[163.98,235.44],[157.67,231.62],end]};
}
