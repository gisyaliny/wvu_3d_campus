// Statler College corner on Evansdale Drive: block wing with its overhang, tower, sign wall. Plans and levels from the 2018
// laser survey (roofs, wall tops, ground) and the county orthophoto; windows from panoramas 2089 and 4256 and a visitor's
// photograph. Metres, x east, z south, y above sea level. See docs/game/campus69.md.
// Frame along the street front: u to the south-east, v towards the street.
export const L=(u,v)=>[-1571.9+.795*u-.606*v,-1095.6+.606*u+.795*v];
export const soffit=344.05,roofs=[
  {name:'main',top:353.4,low:soffit,ring:[L(-.75,-1.8),L(-21.7,-1.8),L(-27.5,-9.3),L(-41,-9.3),L(-41,-13.7),L(-22.3,-13.7),L(-22.3,-19.2),L(-.75,-19.2)]},
  {name:'plant',top:357.75,low:353.2,ring:[L(-22.3,-13.7),L(-41,-13.7),L(-42.6,-25.7),L(-22.3,-26.7)]},
  {name:'link',top:349.2,low:336,ring:[L(-.75,-19.2),L(-22.3,-19.2),L(-22.3,-26.7),L(-5.2,-26.7)]},
  {name:'store',top:346.6,low:333,ring:[[-1601.7,-1136.7],[-1604.6,-1131.7],[-1598.3,-1127.5],[-1594.2,-1133.3]]},
  {name:'lobby',top:343.8,low:337,ring:[[-1558.3,-1128.6],[-1555.2,-1118.8],[-1558.4,-1112.7],[-1561.6,-1111.3],L(-.75,-19.2),L(-5.2,-26.7)]},
];
// Storeys below the overhang: street wall runs east, then the east front goes on up the slope.
const west=[-1588.9,-1104.6],east=L(-.75,-7.9);
export const base={top:344.9,low:333,ring:[east,west,[-1588.7,-1119.7],L(-41,-9.3),L(-41,-26.2),L(-5.2,-26.2),L(-.75,-19.2)]};
// Where the street wall leaves the shadow of the overhang, and the round column under the corner.
export const emerge=[-1579.4,-1103.57],column69=L(-1.6,-2.7);
// Outline of the low wing of params/evansdale65.js without this corner.
export const joint65=[L(-9.2,-26.4),L(-41,-26.4),L(-42,-9.4)];
// Openings as [from, to, sill, head] with distances along the wall.
export const lights={
  front:Array.from({length:6},(_,i)=>1.45+3.26*i).flatMap(s=>[[s,s+1.4,350.25,351.85],[s,s+1.4,345.95,347.6]]),   // from the corner westwards
  side:[1.5,4.4,14.4].map(s=>s-.7).flatMap(s=>[[s,s+1.4,350.25,351.85],[s,s+1.4,345.95,347.6]]).concat([[13.7,15.1,341.4,343]]),
  rear:[1.6,4.9,8.2,11.5].flatMap(s=>[[s,s+1.3,350.25,351.85],[s,s+1.3,345.95,347.6]]),
  stair:[6.5,11.8,340.2,353.4],ribbon:[0,18.6,340.5,soffit],
};
// Tower of Engineering Sciences: white glazed brick, pairs of window strips.
export const tower69={ring:[L(-44.8,-36.9),L(-79.1,-36.9),L(-79.1,-65.2),L(-44.8,-65.2)],low:343,top:381.1,plant:{at:[-1590.2,-1170.8],size:[23.2,20],top:385.9},pairs:[5,4,5,4],storey:3.85};
// Sign wall round the accessible parking: return beside the stairs, sign face, return at the east end.
export const signWall=[[-1558.75,-1098.3],[-1562.45,-1094.2],[-1550.4,-1085],[-1546.6,-1090.9]],signTop=341.48;
export const walk69={lamp:[-1562.1,-1102.8],ped:[-1563.4,-1088.7],rail:[[-1565.8,-1103.75],[-1561.5,-1101.2]],shrub:[-1566.7,-1098.8]};
// Collision outline of Engineering Sciences: its mapped outline follows the overhang, people walk beneath it.
export const statlerOutline=r=>[...r.slice(0,19),east,west,L(-28,-9),...r.slice(21)];
export function blocksStatler(){
  const out=[[...column69,.7],[...walk69.lamp,.2],[...walk69.ped,.1]];
  for(const line of [signWall,walk69.rail])for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],n=Math.ceil(Math.hypot(a-x,b-z)/.5);
    for(let k=0;k<=n;k++)out.push([x+(a-x)*k/n,z+(b-z)*k/n,line===signWall?.3:.08]);
  }
  return out;
}
