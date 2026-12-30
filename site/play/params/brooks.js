import {compass25} from './brooks-compass25.js';
// R16 Brooks Hall. Local u follows OSM 16 → 18, v runs uphill (east).
// Absolute y in m. See docs/game/brooks16.md for observations and limits.
export const hall={
  id:'way_117906318',deck:286.06,south:-7.14,north:54.23,
  east:53.45,court:19.23,
  // Registration against #5784. Entrance pair sits off centre in the glass wall.
  stairOffset:.69,
  // Door centre (u,v), sill, glazed opening width, landing or canopy [top, width, projection].
  doors:{
    bridge:[8.74,53.45,286.47,3.4,[286.47,3.5,1.78]],
    lower:[.6,53.45,281.78,3.6,[285.51,8.1,1.86]],
    south:compass25.door,
    stair:[38.69,22.22,270.71,5.88,[274.65,6.42,1.77]],
    court:[46,19.23,270.65,2.19]
  },
  // Rectangle u-min/max, v-min/max, top and treatment.
  caps:[
    [-7.14,-3.45,24.84,53.45,289.87,'perimeter'],
    [-3.45,8.7,49.86,53.45,289.87,'perimeter'],
    [8.7,14.53,46.4,53.45,290.53,'perimeter'],
    [13.08,14.53,26.46,46.4,290.7,'perimeter'],
    [-.97,11.45,31.45,45.21,290.57,'green'],
    [-1.62,6.9,47.28,49.35,288.52,'metal'],
    [3.35,8.5,27.43,31.45,290.42,'green'],
    [-7.14,1.19,20.73,24.84,292.82,'tower'],
    [-3.45,10.6,24.84,27.43,290.45,'green'],
    [1.19,10.6,20.73,24.84,289.9,'green'],
    [2.85,6.7,13.36,20.73,292.9,'tower'],
    [-2.45,2.85,13.36,20.73,290.41,'green'],
    [8.2,16,13.53,17.46,289.04,'metal'],
    [16,27.5,13.35,16.5,289.04,'metal'],
    [27.5,53.45,13.5,15.66,288.42,'metal']
  ],
  // Estimated bays. Sign distinguishes paired and single lights. Coordinates
  // along u for east-facing walls, v for north- and south-facing walls.
  bays:{
    court:[53.26,-49.08,-46,-40.97],
    east:[12.24,8.7,5.04,3.05,.6,-2.14,-5.13], // signed u, paired except 5.04, 3.05, -2.14
    north:[-29.2,32.42,35.4,-39.64,43.44,-47.6,51.3],
    south:[-23.43,-28.45,31.73,34.59,-38.55,-42.61,46.66,49.63,52.05],
    recess:[-34.65,32.11,29.31,-26.58,-23.39,20.62,-17.36],
    end:[-10.29,13.81,-16.38],corner:[-57.33]
  },
  levels:[270.71,274.62,278.51,282.45,286.47]
};
// Single-station inverse projection, USGS support and extrapolations:
// docs/game/brooks20.md. First-floor glass remains recessed .19 m.
export const courtFace={
  stairU:36.27,glass:[20.83,25.12],bars:[22.89,24.82],
  rails:[275.12,276.02,276.96,277.79,278.61,279.56,280.63,281.62,282.30,283.4,284.4,285.42],
  // Height to outside frame, height to transom, paired door width, push bars.
  doors:{stair:[274.13,273.19,2.66,271.82],court:[273.46,272.86,1.73,271.83]},
  shade:[22.44,.49,[20.16,21.37,22.54,23.78,24.98]],
  sidelights:[20.97,24.83],lamps:[43.23,47.48],outlet:[41.92,271.37],
  metal:[287.96,290.70,26.46,53.45,3.72],lamp:[.33,.22,273.36],
  exit:[46,273.18,.51,.201,.78],
  // Actual first-floor horizontal light sizes differ from the upper rhythm.
  lower:[[40.97,2.07,271.86,273.56],[49.08,1.99,271.75,273.46],[53.26,1.21,271.57,273.26]],
  brick:[.205,.068]
};
// R21. Preserve the #5784 side door grid (u runs toward the stair)
// and close the western perimeter across the survey's original segments.
export const bond={
  start:-60.6,y:270.65,westFrom:9,
  outline:[0,1,2,3,4,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,0],
  tiles:[5,14]
};
// Local depths measured inwards from the brick face. Inferred from one
// panorama only. See docs/game/brooks21.md for visibility and limitations.
export const vestibule={
  outside:.19,bead:.019,
  stair:{depth:4.82,second:2.61,clear:2.33,head:2.39,mat:[.23,2.54,2.87],
    window:[1.01,1.93,1.04,1.62],columns:[.45,.38,.89,.19],
    lamps:[[1.03,.77],[2.14,-1.55],[3.61,.28]]},
  court:{depth:3.74,mat:[.23,2.95,1.87],call:[1.21,1.29],lamps:[[1.42,.03],[3.08,.03]]},
  // Ceiling lines and twin tubes visible through the stair's upper glazing.
  floors:[275.25,279.24,283.31],tube:[23.36,.68,.83,.051,.185],
  // Hinge centres as proportions of leaf height, derived from the side door.
  hinges:[.018,.334,.66,.974],stop:.079
};
// R25. The plaza entrance uses a photo fit. The separate upper bridge
// and both vestibule interiors are still inferred, not measured.
export const portals23={
  // opening height, leaf height, paired door width, hardware centre
  south:{opening:2.29,head:2.29,pair:1.98,push:1.042,depth:3.13,
    mat:[3.85,1.97],light:[1.304,1.979],trim:[.09,.084,.28]},
  bridge:{opening:2.89,head:2.20,pair:1.98,push:1.06,depth:3.42,
    // Adjacent roof masses share a party face through this room.
    roofJoin:[8.70,289.87],
    mat:[2.06,2.33],light:[2.02,2.142],trim:[.083,.098,.298],ledge:.119},
  lamp:[.238,.215,.214],grip:[.116,.035,.347],gasket:.016,
  // Windows around each opening, within 6 m of the axis and 5 m up.
  return:[6,5,.046,.093,.013],inset:.19
};
export function brooksFrame(r){
  const [x,z]=r[16],a=r[18][0]-x,b=r[18][1]-z,l=Math.hypot(a,b);
  return (u,v)=>[x+(a*u-b*v)/l,z+(b*u+a*v)/l];
}
