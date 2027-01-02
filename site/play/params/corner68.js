// Evansdale Crossing, corner below the mural: sidewalk, two bus shelters, stone wall, stairs and planter;
// ticket house beside the north gate of the stadium. Plans from the 2026 county orthophoto, levels from the 2018
// laser survey, looks from street panoramas 5971, 7885 and 1870. Metres, x east, z south, absolute y unless noted.
// See docs/game/corner68.md.
import {inside,sheet} from './evansdale62.js';
import {frames} from './entry-yard.js';
const L=frames.long.pt;

// Foot of the stone wall from the west to the stairs: [x, z, top].
export const wall68=[[-1612,-1418.5,320.6],[-1609.5,-1419.1,320.5],[-1607,-1419.5,320.5],[-1604.5,-1419.7,320.4],[-1602,-1419.6,320.3],[-1600,-1419.2,320.2],
  [-1597.5,-1418.6,320],[-1595.5,-1418.2,319.8],[-1593.5,-1418,319.4],[-1590,-1417.7,319.2],[-1587.5,-1417.4,319.2],[-1585,-1416.6,319.3],[-1582.5,-1415.8,319.4],[-1580,-1414.6,319.4],
  [-1577.5,-1413.1,319.5],[-1575,-1411.5,319.9],[-1572.3,-1409.7,320.1],[-1570,-1408.2,320.1],[...L(-18.5,2.6),320.1],[...L(-16,2),320.1],[...L(-15.3,1.6),320.1],[...L(-14.6,1.45),320.2],[...L(-11,1.45),320.2]];
// Concrete wing of the mural wall: its coping falls with the bank.
export const wing68={from:[-1572.25,-1400.6],to:[-1571.1,-1408.4],top:[325.43,320.65],width:.4};
// Planter between the stairs and the street, in the frame of the long front.
export const planter68={u:[-15,-5.6],v:[4.95,6.75],top:[319.6,321.05]};
// Shelters: north-west, north-east, south-east, south-west corner of the roof. Open towards the street.
export const shelters68=[[[-1580,-1418],[-1577.1,-1416.7],[-1578,-1414.65],[-1580.9,-1415.95]],[[-1576.6,-1416.25],[-1573.9,-1415],[-1574.75,-1413],[-1577.45,-1414.25]]];

/** Side street and sidewalk, moved onto the kerbs of the orthophoto. */
const moved=new Map([['-1604.32,-1423.47',[-1604.3,-1425.2]],['-1591.76,-1422.13',[-1591.8,-1423.4]],['-1584.07,-1422.87',[-1584.1,-1423.6]],
  ['-1611.42,-1421.16',[-1611.4,-1420.1]],['-1604.76,-1422.47',[-1604.8,-1421.1]],['-1594.38,-1420.31',[-1594.4,-1419.5]],['-1587.47,-1419.69',[-1587.5,-1419.6]],['-1578.72,-1421.29',[-1579,-1420.2]],
  // Between the middle and the street-side rail of both flights.
  ['-1567.88,-1410.04',L(-16.5,4)],['-1554.51,-1396.18',L(-2.2,4)]]);
const key=([x,z])=>x.toFixed(2)+','+z.toFixed(2);
export const road68=road=>road.points.some(p=>moved.has(key(p)))?{...road,points:road.points.map(p=>moved.get(key(p))??p)}:road;

// Ticket house: corners of its roof from the west corner along the back (north-west, north-east, south-east,
// south-west side), heights above its floor.
export const tickets68={roof:[[-108.4,-1805.1],[-103.05,-1808],[-99.8,-1801.5],[-104.9,-1798.5]],inset:.35,wall:2.65,top:3.55,
  windows:[-2.1,-1.05,0,1.05,2.1],sign:[2.65,.76],
  hedge:[[-113.3,-1801.5],[-109.6,-1804.6],[-106.2,-1807.1],[-102.6,-1809.1],[-98.6,-1810.4]]};
const shrink=(ring,d)=>{const c=[0,1].map(k=>ring.reduce((s,p)=>s+p[k],0)/4);return ring.map(p=>{const v=[c[0]-p[0],c[1]-p[1]],l=Math.hypot(...v);return [p[0]+v[0]/l*d*1.414,p[1]+v[1]/l*d*1.414];});};
export const ticketWalls=shrink(tickets68.roof,tickets68.inset);

const S='68',foot=wall68.map(([x,z])=>[x,z]);
const kerb=[[-1610,-1421.3],[-1605,-1422.2],[-1601.5,-1421.9],[-1595,-1420.6],[-1590,-1420.4],[-1585,-1420.6],[-1580,-1421.7],[-1577,-1421.9],[-1574,-1421.1],[-1571,-1418.8],[-1570,-1416.5],[-1567,-1412.5],[-1562.6,-1407.5]];
export const walk68=[...kerb,L(-15,6.75),L(-15,4.95),L(-14.5,4.9),L(-14.5,1.5),...foot.slice(0,-2).reverse()];
const corner=[
  [S,'pave',walk68],[S,'pave',[L(-11.3,1.5),L(-11.3,4.95),L(-5.6,4.95),L(-5.6,-.9),L(-11,-.9)]],
  // Gutter between the kerb wall and the street.
  [S,'pave',[L(-15,6.75),L(46.5,6.95),L(46.5,8.3),L(-13,8.3)]],
  [S,'bed',[...foot.slice(16),L(-11,-1),L(-5.6,-1),L(-5.6,-3.9),L(-19,-3.9)]],
];
const gate=[[S,'pave',[[-114.4,-1801.8],[-112.9,-1800.9],[-109.4,-1803.8],[-106,-1806.3],[-102.4,-1808.3],[-98.4,-1809.6],[-96.6,-1809],[-97.5,-1796],[-106,-1793],[-112,-1796]]]];
export const patches68=[corner,gate].map(sheet);

export const trees68=list=>list.filter(([x,z])=>!inside(x,z,tickets68.roof)&&!inside(x,z,walk68));

export function blocks68(){
  const out=[],run=([x,z],[a,b],r,step=.7)=>{const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/step));for(let k=0;k<=n;k++)out.push([x+(a-x)*k/n,z+(b-z)*k/n,r]);};
  // Wall and wing with the strip of ground hidden behind them.
  const back=(p,q,d)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*d,(q[0]-p[0])/l*d];return [[p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]]];};
  for(let i=1;i<wall68.length;i++){const deep=i<wall68.length-5;run(...back(wall68[i-1],wall68[i],deep?1.2:.3),deep?.95:.3,deep?.8:.5);}
  run(...back([-1571.35,-1406.7],wing68.from,1.1),1.25,1);
  const {u,v}=planter68,box=[L(u[0],v[0]+.2),L(u[1],v[0]+.2),L(u[1],v[1]-.2),L(u[0],v[1]-.2)];
  box.forEach((p,i)=>run(p,box[(i+1)%4],.2,.5));
  for(const [a,b,c,d] of shelters68){run(b,c,.08,.5);run(c,d,.08,.5);run(d,a,.08,.5);}
  const h=tickets68.hedge;for(let i=1;i<h.length;i++)run(h[i-1],h[i],.5);
  return out;
}
