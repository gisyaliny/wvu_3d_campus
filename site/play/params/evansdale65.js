// Corrections of round 65: Engineering Sciences wing, arts-center north side, power line, courtyard, tank.
// Levels and plans from the 2018 laser survey, outlines from the 2026 county orthophoto, wall openings read off
// street photographs (looked at only). Metres, x east, z south, absolute y. See docs/game/evansdale65.md.
import {joint65} from './statler69.js';
import {pair,along,strip,sheet} from './evansdale62.js';

// ---- Engineering Sciences, low wing. Grey glazed brick, dark fascia, window strips in pairs.
const A=[-1644.3,-1230.1],C=[-1657.5,-1212],D=[-1612.5,-1175.3];
export const science65={
  id:'way_106948875',origin:[-1687.8,-1202.4],axis:[.795,.606],check:[25,-1687.8,-1202.4,-1658.9,-1181],
  top:346.2,low:344.3,base:340.7,
  // Ring of the 346.2 m roof and of the strip along the courtyard, two metres lower.
  plan:r=>[...r.slice(0,4),A,C,D,...r.slice(6,16),...joint65,...r.slice(22)],
  strip:r=>[A,r[4],r[5],r[6],D,C],
  pitch:5.05,pane:.94,gap:.22,
  // Openings by the ring corner where the wall starts: [metres from it, width, kind]. Other walls get even bays.
  // west and southwest: photographs 4089 and 1459; south: 9184 (its doors are part of an earlier set, extras45).
  walls:{
    2:[[4.9,2.7,'tall'],[10.7,2.7,'tall'],[16.6,2.7,'tall'],[22.4,2.7,'tall'],[26.7,1.9,'entry'],[30.9,2.5,'tall'],[36.5,2.5,'tan'],[42.3,2.9,'roller'],[45.5,1,'steel']],
    23:Array.from({length:13},(_,j)=>[2.8+5.4*j,2.1,'high']),
    24:[[3,2.9,'roller'],[7.3,1.8,'glass'],[9.9,1.25,'tall'],[15,2.4,'tall'],[21.5,2.3,'roller'],[30.1,2.3,'tall']]
  },
  // Low brick stores in front of the southwest wall: [from, to, depth, height].
  stores:[[22.7,27.1,2.2,2.9],[16.4,19.6,1.6,2.8]]
};
// An earlier set of wall panels (round 44) hid these walls behind flat slabs.
const old=[[[-1688.6,-1205.1],[-1660.1,-1242.2]],[[-1602.4,-1137.1],[-1658.9,-1181]],[[-1658.9,-1181],[-1687.8,-1202.4]]];
export const kept65=([x,y,z])=>y>=349||!old.some(([[a,b],[c,d]])=>{
  const l=Math.hypot(c-a,d-b),t=((x-a)*(c-a)+(z-b)*(d-b))/l,o=((x-a)*(d-b)-(z-b)*(c-a))/l;return t>-1&&t<l+1&&Math.abs(o)<3;
});
// Pyramid roof lights of the rooms below the courtyard: [x, z, length, depth, height above the kerb].
export const pyramids65=[
  ...[-1,0,1].map(i=>[-1624.85+i*3.05*.795,-1201.45+i*3.05*.606,3.05,2.4,1.3]),
  [-1632.9,-1210.9,2.6,1.9,1],[-1630.4,-1209,2.6,1.9,1],[-1616.2,-1198.3,2.3,1.9,1],
  [-1614.8,-1194.3,3.9,3.9,1.7],[-1611.1,-1194.1,2.3,1.9,1],[-1608.9,-1192.4,2.3,1.9,1],
];

// ---- Arts center, in its own frame: u along the east wing, v away from the drum (negative = north).
export const arts65={
  // North wall v=-29.5, block at its west end, raised link, notch in the east wing.
  north:-29.5,westBlock:[-24.3,-15.4,-38.8,-29,328.55],link:[16.3,21.9,-28.95,-16.7,337.35],
  east:[[25.8,-54.6],[57.75,-54.6],[57.75,-11.12],[21.8,-11.12],[21.8,-50.3],[25.8,-50.3]],
  // Light full-height strips: along the north wall (u), on the two west faces (v).
  strips:{north:[16.2,12.6,9.2,2.6,-3.9,-10,-12.8],east:[-49.9,-46.1,-38.7,-31.7],back:[-61.8,-55.8,-50.7]},
  // Steel doors .95 x 2.05 m with a lamp above and bumper posts beside them.
  doors:{north:[4.75,-5.95],back:[-51.6],block:[-21.5]},
  collectors:[-61,-56.7],ducts:[-61,-58.4,-57,-54.5],
  // Roofed steel gallery on the north wall of the annex: u0, u1, outer edge, wall, deck, roof. Read from
  // panoramas 5676 and 8936 (they agree within .5 m); the laser roof has the same outer edge.
  gallery:[25.8,40.65,-65.1,-62,324.45,328.62],
  skip:[24.6,-53.4],container:[19.9,-43.9,-31.7]
};
const P=([u,v])=>{const m=Math.hypot(.9177,.3973);return [-1797+(.9177*u-.3973*v)/m,-1421+(.3973*u+.9177*v)/m];};
export const artsPoint=P;
export const artsOutline=r=>[...r.slice(0,7),...[[-24.2,-28.4],[-24.3,-38.8],[-15.4,-38.8],[-15.4,-29.5],[21.8,-29.5],[21.8,-50.3],[25.9,-50.3],[25.9,-62],
  [40.65,-62],[40.65,-56.78],[60.15,-56.78],[60.15,-65],[70.2,-65],[70.2,-47.15],[57.75,-47.15],[57.75,-11.12]].map(P),...r.slice(21)];

// ---- 138 kV line of the substation: gantry, lattice tower, wooden pole, tower beyond the river.
// Wire ends [x, z, y] per span; sags from the laser returns along each span.
const tower=[-1654.5,-1032.8],pole=[-1706.5,-961],far=[-1985,-567];
const unit=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l];};
const at=([x,z],[a,b],t,y)=>[x-b*t,z+a*t,y];
const south=unit(tower,pole),river=unit(pole,far),yard=unit([-1634.5,-1075],tower),tiers=[0,-1.95,-3.9];
const gantry=(t,y)=>at([-1634.5,-1075],yard,t,y);
export const line65={
  // The far tower has two laser returns only, at its top; its shape is estimated.
  towers:[{at:tower,top:345.6,body:338.8,dir:south,arms:tiers.map(d=>336.4+d),reach:1.95,foot:2.3,waist:.55},
    {at:far,top:296,body:295.3,dir:river,arms:tiers.map(d=>293+d),reach:2.4,foot:3.4,waist:.7}],
  pole:{at:pole,top:319,arms:tiers.map(d=>316.3+d),reach:1.8,dir:unit(tower,far)},
  // [from, to, sag at mid-span, conductor?]
  wires:[
    ...[[-5.5,-1.95,2],[-3.8,-1.95,1],[-2.1,-1.95,0],[3.35,1.95,2],[2.1,1.95,1],[.5,1.95,0]].map(([t,s,i])=>[gantry(t,339.6),at(tower,south,s,335.4+tiers[i]),[2,1.2,.6][i],1]),
    ...[-8.4,8.4].map(t=>[gantry(t,341.1),at(tower,south,0,338.5),.45,0]),
    [at(tower,south,0,338.5),at(pole,south,0,318.7),2.2,0],[at(pole,river,0,318.7),at(far,river,0,295.3),45.9,0],
    ...[-1,1].flatMap(s=>tiers.flatMap(d=>[
      [at(tower,south,s*1.95,335.4+d),at(pole,south,s*1.7,315.5+d),2.6,1],[at(pole,river,s*1.7,315.5+d),at(far,river,s*2.2,292.1+d),45.9,1]])),
  ],
  hut:[-1647.7,-1034.3]
};
// Steel tank beside the cart road between the tracks (laser: 324.9 to 329.0 m), and the yellow cabinet next to it.
export const tank65={at:[-1610,-1376.3],radius:1.38,height:4.05,cabinet:[-1612.4,-1377.7]};

const S='65',fill=kind=>p=>[S,kind,p],lot=fill('lot'),walk=fill('walk'),grass=fill('grass'),pave=fill('pave');
const teeth=(line,...d)=>[[S,'gold',line],...d.flatMap(n=>along(line,2.72,n))];
const arts=[
  // The lot reaches the north wall of the building.
  lot([[-1756,-1502.5],[-1751,-1494],[-1748.5,-1488],[-1748.4,-1478],P([20,-66]),P([25.9,-66]),P([25.9,-50.3]),P([21.8,-50.3]),P([21.8,-29.5]),P([-15.4,-29.5]),P([-15.4,-38.8]),P([-24.3,-38.8]),[-1801.3,-1468.4],[-1791.6,-1511],[-1766,-1508]]),
  ...teeth([[-1777.1,-1504.6],[-1788.4,-1465.3]],5.4,-5.4),...teeth([[-1763.9,-1482.4],[-1770.9,-1456]],5.4,-5.4),
  [S,'hatchGold',[[-1765,-1501],[-1753.8,-1501.5],[-1750,-1494],[-1748.8,-1488],[-1748.9,-1484.5],[-1765,-1491.3]]],
];
const court=[
  walk([[-1636.6,-1209.4],[-1634.2,-1212.6],[-1605.5,-1190.7],[-1608.2,-1187.6]]),
  pave(strip([[-1634,-1213.4],[-1621.3,-1204.9],[-1607.6,-1195.4]],2.2)),pave(strip([[-1618.7,-1205.2],[-1608,-1219.4]],2.3)),
];
export const patches65=[arts,court].map(sheet);

export function blocks65(){
  const out=[];
  const run=([x,z],[a,b],r)=>{const n=Math.ceil(Math.hypot(a-x,b-z)/.7);for(let k=0;k<=n;k++)out.push([x+(a-x)*k/n,z+(b-z)*k/n,r]);};
  const {towers,pole:mast,hut}=line65;
  for(const {at:[x,z],dir:[a,b],foot} of towers)for(const s of [-1,1])for(const t of [-1,1])out.push([x+(a*s-b*t)*foot,z+(b*s+a*t)*foot,.3]);
  out.push([...mast.at,.35],[...hut,1.5],[...tank65.at,tank65.radius],[...tank65.cabinet,.8]);
  for(const [x,z,w] of pyramids65)out.push([x,z,w/2]);
  const a=arts65;
  for(const v of a.collectors)run(P([24.9,v-.9]),P([24.9,v+.9]),.7);
  out.push([...P(a.skip),1]);
  run(P([a.container[0],a.container[1]+1]),P([a.container[0],a.container[2]-1]),1.25);
  return out;
}
