import {eastReturn} from './clinic-edges.js';
// J.W. Ruby Memorial, u/v in metres from vertex 2 at 29.1 degrees.
// Full-width runs define disjoint decks. Only the portion inside the OSM
// outline is meshed. The hospital service court and the ward gap remain low.
// Absolute heights from USGS EPT depths 0..12, see tools/survey_ruby.py.
export const rubyDecks=[
  // [start v, end v, [end u, roof y], ...] starting at u=-32.
  [-50,48, [0,345],[84,358.2],[96,370.7],[205,365.8]],
  [48,57, [0,345],[26,358.3],[50,374],[84,358.5],[96,366.1],[205,365.9]],
  [57,63, [0,345],[26,358.3],[205,374]],
  [63,72, [0,345], [3,358.3],[26,358.3],[52,374],[74,365.6],[84,374],[87,366.8],[96,349.2],[205,374]],
  [72,84, [-8,345],[84,373.9],[87,366.8],[96,349.2],[205,374]],
  [84,93, [-8,345],[29,373.9],[49,350.8],[84,373.9],[96,349.2],[205,374]],
  [93,105, [29,373.9],[49,350.8],[96,373.9],[128,374],[205,341.3]],
  [105,207, [27,344.45],[49,350.8],[96,344.45],[128,374],[205,341.3]],
].flatMap(([t,b,...runs])=>runs.map(([r,y],i)=>[i?runs[i-1][0]:-32,t,r,b,y]));

// Connected penthouses and service bays. Preserve separate floors at the
// south end, where the wards project over the much lower glazed entry.
export const rubySteps=[
  [36,-3,83,6,361.9],[54,11,69,18,362.6],[77,17,87,25,353.7],[69,25,84.5,41,353.7],[84.5,25,87,31,353.7],
  [84.5,31,87,57,366.32],[84.5,38,87,46,367.92],[87,48,94,52,370.7],[94,30,96,48,366.7],
  [84,0,96,10,366.8],[91,12,108,30,371.85],[87,12,91,22,368.1],[84,15,87,25,353.7],
  [-8,66,3,72,373.9],[5,59,17,70,360.95],[28,51,48,76,378.7],[32,51,45,76,382.25],
  // Low service courtyards between the north and south wards.
  [51,62.5,61,73,358.24],[61,62.5,75,73,353.69],
  [60.5,63,62,73,362],[68,63,69.5,73,365.9],[62,66,75,68,365.9],
  [27.5,82.25,49.5,105,349.05],[35.75,86.5,41.5,104,351.4],
  [32.75,74.5,44.5,86.5,378.4],
  // The eastern return crosses the old map recess. Two small upper decks
  // meet a low roof on the courtyard side, ahead of the service wing.
  [82,96.25,90.5,105,373.88],[89,96.25,98.5,100.25,378.41],
  [90.5,100.25,98.5,105,eastReturn.roof],
  [98.5,97,102,103,349.2],[155,93,168,95,374],
  [75,62.5,84,66,358.22],[84,63,96,66,341.3],
  [118,53,121,65,351.75],[121,50,125,60,370.2],[121,60,125,65,351.75],[96,81,102,90,379.95],[108,69,126,79,380.31],
  [112,79,120,99,379.32],[186,71,197,79,380.1],
  [103,123,110,130,378.9],[105,113,110,123,375.85],
];

export const rubySouth={
  // 2018 returns distinguish the *wall* at v≈105 from three open roofs.
  front:{
    wall:105, centre:38.55, wings:[[-13.75,27.5],[49.5,90.5]], endPier:5.12,
    returnWall:[[82.32,96.25],[96.88,96.25]],eastReturn,
    upperSill:349.55, rowPitch:4.05, paneHeight:1.84, rows:6,
    baseTop:348.73, transom:344.18, lowerBays:6, column:.74,
    // [u0,u1,v0,v1,roof elevation,thickness]
    high:[27.25,49.85,104,117.2,350.51,.76],
    wingsRoof:[12.1,65,105,113,344.42,1.24],
    awning:[13,64,112.8,120.78,336.39,.22],
    gate:[29,48.1,125.8,126.9,340.17],gateOpening:12.25,
    // 949 inlier returns along v=75..86.3, fitted circular profile.
    crown:{u:38.65,y:379.585,r:2.859,v0:74.5,v1:86.5,segments:24},
    glazing:[32.75,44.5,86.5,351.4,378.4],
    // Freestanding stone columns, ground positions in the same frame as the roof.
    piers:[-6.6,-2.2,2.2,6.6].map(d=>[38.55+d,112.35,.83,1.04,350.3]),
  },
  signs:[[6.6,105,26.4,371.87,1.76,'J.W. Ruby Memorial Hospital']],
  atrium:{edge:40,fraction:1,spansNext:true,role:'atrium',width:19.95,top:349.01,
    canopy:[12,24.92,5.23],doors:[5.6,2.7],sign:['Main Hospital',8.8,.88],
    columns:[[-.47,.909],[.47,.909],[-.47,.46],[.47,.46]]},
  // Canopy returns are at 336-337 m over u=132..141, v=94..124.
  // The feature in the southeast corner faces +u, not the south end wall.
  door:{edge:29,fraction:.419,role:'southeast',width:18.7,top:345.25,
    canopy:[17.6,14.69,4.15],doors:[4.1,2.61],sign:['WVU Heart and Vascular Institute',10.8,.58]},
  // Appearance from IKM exterior views. Dimensions below are estimated.
  ward:{pitch:4.18,rows:6,sill:348.35,window:1.79,bay:3.2,pier:.092},
  tower:{base:332.26,breakY:345.18,upper:373.95,shadeY:375.77,
    brickStart:155,returnEdge:30,endBay:6.75,glassBase:345.2,shadeDepth:1.86,shadeBay:4.2},
  columns:[[-.43,.80],[.43,.80],[-.43,.39],[.43,.39]],columnSize:.38,
  entry:{bladeHeight:13.7,bladeWidth:.48,upperCanopy:6.75,clearance:9.22},
  plant:[[12,62,2],[37,54,2],[64,14,1],[114,72,3],[114,85,1],[189,75,2]],
};
