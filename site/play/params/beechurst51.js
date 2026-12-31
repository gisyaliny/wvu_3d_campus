// Beechurst PRT station. X east, Z south, absolute heights, metres.
// Track centres and running levels: 2018 USGS returns along the OSM guideways.
// Roof outlines: roof fits in params/prt-stations.js. Method, evidence and the
// list of estimates: docs/game/beechurst51.md.

// Running level of the through tracks. They drop into a cut and pass below the
// two platforms. [z, level], valid between the two groups of switches.
export const through51={z:[-32,82],rows:[[-32,269.98],[-24.6,269.94],[-19,269.75],[-13.5,269.28],
  [-8,268.45],[-1.8,267.6],[4,266.68],[10,266.6],[45,266.6],[50,266.66],[55,267.3],[60.5,268],
  [66.5,268.8],[72,269.5],[77,269.95],[82,269.98]]};

// Outer loops in the direction of travel, then the four boarding channels.
export const tracks51={
  west:[[-149.5,-41.45,269.98],[-145.92,-36.63,269.98],[-142.28,-31.86,269.98],[-138.72,-27.02,269.98],
    [-135.23,-22.12,269.99],[-131.6,-17.34,270.05],[-127.95,-12.53,270.19],[-124.53,-7.26,270.32],
    [-123.03,-1.25,270.34],[-122.33,4.78,270.35],[-121.73,10.78,270.35],[-121.06,16.73,270.35],
    [-120.52,22.7,270.35],[-119.98,28.67,270.35],[-119.42,34.64,270.34],[-118.8,40.56,270.34],
    [-118.07,46.49,270.35],[-117.4,52.58,270.35],[-117.3,59.05,270.34],[-119.24,65.64,270.23],
    [-122.73,70.82,270.08],[-126.3,75.65,269.99],[-129.89,80.49,269.97],[-133.49,85.43,269.97],
    [-136.99,90.35,269.97],[-140.59,95.17,269.98],[-145.25,100.6,269.98]],
  east:[[-148.6,103.4,269.98],[-143,99.9,269.98],[-137.7,96.6,269.98],[-132.99,93.7,269.98],[-128.53,90.7,269.97],
    [-124.08,87.5,269.97],[-119.56,83.94,269.96],[-115.1,79.84,269.96],[-110.4,75.94,269.98],
    [-105.78,72.02,270.01],[-101.18,68.44,270.05],[-96.24,65.7,270.13],[-90.86,63.81,270.22],
    [-85.03,62.2,270.31],[-80.3,58.6,270.34],[-78.6,52.9,270.35],[-78.88,46.87,270.35],
    [-79.56,40.9,270.35],[-80.18,34.93,270.35],[-80.87,28.97,270.35],[-81.41,23,270.35],
    [-81.94,17.02,270.35],[-82.82,11.08,270.35],[-83.29,5.09,270.35],[-84,-.86,270.35],
    [-86.25,-6.18,270.34],[-90.77,-9.13,270.33],[-96.52,-10.33,270.28],[-102.46,-11.8,270.2],
    [-108.21,-14,270.1],[-113.55,-16.9,270.03],[-118.47,-20.47,269.99],[-123.15,-24.27,269.98],
    [-127.8,-28.05,269.98],[-133,-32.3,269.98],[-138.4,-36.7,269.98],[-143,-40.8,269.98],[-149,-46.3,269.98]],
  n8:[[-122.6,1.6],[-121.6,5],[-118.7,8.3],[-114.7,10.3],[-108,10.35],[-98,9.4],[-91.7,8.55],
    [-88.4,7],[-86,4.2],[-84.5,.6],[-84.05,-1.5]],
  n21:[[-121.45,12.6],[-120.2,16.2],[-118,19.7],[-115.2,21.8],[-111.8,22.5],[-107,22.2],[-90.2,20.2],
    [-87,18.7],[-84.6,15.8],[-83,12],[-82.6,10]],
  s29:[[-119.95,26],[-118.8,28.6],[-116.5,30.6],[-113,31.9],[-110,32.2],[-106,31.9],[-92,30.4],
    [-88.5,29.3],[-85,26.9],[-82.6,23.4],[-81.7,20.6]],
  s45:[[-78.5,53.4],[-79.5,50.3],[-81.8,47.7],[-85,46],[-88.7,45.3],[-98,45.75],[-107,46.35],
    [-111.8,47.3],[-115,49.6],[-116.9,53],[-117.35,57]],
};
export const running51=270.35,floor51=270.985;
// Trips to and from the north use the north platform, the Walnut side the south
// one, as the one-way channels allow. Berths are at these x coordinates.
export const berths51={north:-101,south:-100};
// Vehicles standing at the other berths. [track, x]
// The row of photo 7, one vehicle on the north loop and the rows of photo 10.
export const parked51=[['n8',-95.2],['n8',-101],['n8',-106.7],['n8',-112.4],['east',-90.5,-9],['n21',-96.5],['n21',-103],
  ['s29',-111],['s29',-105.6],['s29',-100.2],['s45',-100],['s45',-105.3],['east',-79.3,43]];

// Local u runs along the roof from its west edge, v from its north edge.
const frame=([x,z],[a,b],length,width)=>{
  const l=Math.hypot(a-x,b-z),c=(a-x)/l,s=(b-z)/l;
  return {length,width,at:(u,v)=>[x+c*u-s*v,z+s*u+c*v],
    to:(X,Z)=>[c*(X-x)+s*(Z-z),c*(Z-z)-s*(X-x)]};
};
const cols=(us,vs)=>us.flatMap(u=>vs.map(v=>[u,v]));
export const platforms51=[
  {name:'north',...frame([-114.78,11.13],[-90.05,8.51],24.87,11.69),u:[.5,25.6],v:[1.4,10.35],
    columns:cols([1.6,8.9,16.2,23.4],[2.9,8.8]),wall:[8.2,20.6,5.1],stair:[1.7,9.7,7.1],
    ends:[true,true],skylight:[14.2,5],boxes:[[16.4,4.4],[17.4,5.3],[18.3,4.5],[19.6,5.1]]},
  {name:'south',...frame([-119.19,33.17],[-81.06,29.35],38.32,14.65),u:[1.6,36.6],v:[1.35,12.9],
    columns:cols([3,9.4,15.8,22.2,28.6,35],[3.1,11.2]),wall:[13.6,29.8,6.5],stair:[7,15,8.6],
    ends:[false,false],skylight:[21,7.2],boxes:[]},
];
export const roof51={top:274.48,fascia:.44},plaza51=266.45,stairWidth51=2.3;

// Concrete retaining walls: [x, z, top], ground on the low side.
export const walls51=[
  // North mound above the cut (photo 7), then the same shape at the south.
  [[-89.4,6.6,270.1],[-93.2,6.2,270],[-97,4.9,269.6],[-101.2,.3,268.9],[-105.6,-4.7,268.9],[-110,-9.3,269.4],[-113.1,-12.4,269.7]],
  [[-90,48,270.05],[-94.2,50.4,269.7],[-98.2,57,268.9],[-102.4,62.6,268.9],[-106.5,67.3,269.3],[-109.3,70.3,269.6]],
  // East side of the cut below both platforms.
  [[-90.15,8.4,270],[-90,20,270],[-89.4,30,270],[-89.7,47.6,270]],
];
// Ground levels for tools/grade48.py: polygons in the order they are applied.
export const pads51=[
  {name:'bench',ring:[[-90,7],[-76.5,7],[-75.5,48],[-90,48]],level:269.95},
  {name:'plaza',ring:[[-117,9],[-112,6.5],[-102,6],[-96,4],[-90,8],[-90,48],[-95,49],[-103,52],[-112,51],[-115.5,45],[-116.5,28]],level:plaza51},
];
// Way in from the lower walk, between the two platforms. It faces the station.
export const entry51={x:-110.6,z:26.7,yaw:1.4657};
// Spiked black fence outside the east loop, a lamp and an emergency pillar.
export const fence51=[[-76.2,56],[-76.1,46],[-77.3,30],[-78.6,18],[-79.9,6],[-80.9,-3],[-82.4,-8.6],[-86.4,-12.4],[-92,-13.6]];
export const lamps51=[[-86.4,-13],[-77.3,-7],[-74.1,24]];
export const emergency51=[-85.6,-18.7];
export const lift51={x:-99.4,z:27,w:3.4,d:3.6,top:272.05};
// Hammerhead bents of the west loop: positions along z on the loop centre.
export const bents51=[-4.5,13.8,32,49.2,62.9];
// Boxes that stop walkers at plaza level: [x, z, radius].
export const blocks51=[
  ...platforms51.flatMap(p=>p.columns.map(([u,v])=>[...p.at(u,v),.36])),
  ...lamps51.map(p=>[...p,.16]),[...emergency51,.3],
  ...[-1,0,1].flatMap(i=>[-1,0,1].map(j=>[lift51.x+i*1.2,lift51.z+j*1.25,.72])),
];
walls51.push([[-117.1,9.6,266.95],[-117.3,18,266.95],[-116.9,23.6,266.95]],[[-116.9,29.8,266.95],[-116.4,37,266.95],[-115.6,45,266.95]]);
