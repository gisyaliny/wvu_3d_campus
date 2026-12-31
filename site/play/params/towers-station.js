// Towers PRT station. Local metres: u east-north-east, v south-south-east from
// the middle of the easternmost berth; heights are absolute. Roof outlines and
// levels: aerial photograph and 2018 laser survey. Interior: photographs, so
// sizes below the roofs are estimates. See docs/game/towers54.md.
import {tracks54} from './towers54.js';

const at=(id,n=.5)=>{const p=tracks54[id];return p[Math.round((p.length-1)*n)];};
const [ox,oz]=at(106922903),[ax,az]=at(106922903,.3),[bx,bz]=at(106922903,.7);
export const turn=Math.atan2(bx-ax,bz-az),origin=[ox,oz];
const c=Math.cos(turn),s=Math.sin(turn);
export const place=(u,v)=>[ox+c*u+s*v,oz-s*u+c*v];
export const local=([x,z])=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)];
const photo=text=>text.trim().split(/\s+/).map(q=>{const [x,z]=q.split(',');return local([-1282+x*88/1932,-1389+z*88/1932]);});
export const level={floor:319.6,track:323.12,deck:323.74,eaves:327.72,top:328.65};
// Channel centre line at a given v.
export const lane=id=>{
  const p=tracks54[id].map(local).sort((a,b)=>a[1]-b[1]);
  return v=>{
    const i=Math.min(p.length-1,Math.max(1,p.findIndex(q=>q[1]>=v))),[a,b]=[p[i-1],p[i]];
    return a[0]+(b[0]-a[0])*Math.max(0,Math.min(1,(v-a[1])/(b[1]-a[1])));
  };
};
export const islands=[
  {west:lane(106922893),east:lane(106922903),v:[-15.5,15],portal:'west to east',
    roof:photo('890,192 1228,95 1300,285 1375,480 1425,700 1500,1020 1168,1120 1075,800 1010,560 955,420'),
    raised:photo('1040,520 1192,480 1230,580 1270,705 1112,752 1080,650')},
  {west:lane(106922858),east:lane(106922876),v:[-9.5,14],
    roof:photo('345,545 682,448 735,600 790,740 820,880 845,1015 518,1110 430,850 385,690'),
    raised:photo('482,655 638,612 690,740 720,892 568,940 540,820')}
];
// Entrance under the east channel: half width, stair half width, wing walls.
export const portal={half:5.6,stair:2.55,pier:.45,front:1.75,wing:[7.2,8.4]};
const [gx,gz]=place(portal.front+1.6,0);
export const entry={x:gx,z:gz,yaw:Math.atan2(-c,-s)};

/** Walls that stop a walker in the passages below both islands. */
export const walls=islands.flatMap(({west,east},k)=>{
  const e=east(0)+(k?1.6:portal.front),w=west(0)+(k?-1.6:-1.6),{half,stair,wing}=portal;
  return [[[e,-half],[w,-half]],[[e,half],[w,half]],[[e-1.6,-stair],[e-1.6,stair]],
    [[e-1.6,-stair],[w+1.4,-stair]],[[e-1.6,stair],[w+1.4,stair]],[[w+1.4,-stair],[w+1.4,stair]],
    ...(k?[[[w,-half],[w,half]]]:[[[e,-half],[wing[0],-wing[1]]],[[e,half],[wing[0],wing[1]]]])];
});
const line=([[u,v],[p,q]],gap,r)=>{const n=Math.ceil(Math.hypot(p-u,q-v)/gap);return Array.from({length:n+1},(_,i)=>[...place(u+(p-u)*i/n,v+(q-v)*i/n),r]);};
/** Circles that stop walkers and drivers: passage walls and every lane on the ground. */
export function towersBlocks(prt,groundAt){
  const below=q=>{const [u,v]=local([q.x,q.z]);return Math.abs(v)<7.6&&u<4&&u>-36;};   // the walls close these
  const lanes=[...prt.towers.branches.map(b=>b.line),...prt.towers.yard].flatMap(p=>p.filter((q,i)=>i%2===0&&q.y-groundAt(q.x,q.z)<3.15&&!below(q)));
  const {first,last}=prt.towers,shared=[];
  // The paired deck stays on the ground as far as Lincoln Hall.
  for(let d=first-85;d<last+240;d+=1.5)if(d<=first+60||d>=last-60){
    const q=prt.sample(d),low=Math.max(...[-3.2,0,3.2].map(r=>groundAt(q.x+r*Math.cos(q.yaw),q.z+r*Math.sin(q.yaw))));
    if(q.y-low<3.8)shared.push([q.x,q.z,3.35]);
  }
  return [...walls.flatMap(w=>line(w,.55,.3)),...lanes.map(q=>[q.x,q.z,1.6]),...shared];
}
