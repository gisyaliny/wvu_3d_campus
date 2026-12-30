// R29. Stationing follows the original Prospect -> Willey tangent. Positive
// t is driver left (opposite the signed offsets in corridor profiles).
import {northGrid} from './north-high.js';
export const northWay=106844507;
export const streetXY=northGrid({axis:[0,0,0]});
export const driveways29=[[40.25,46.2],[56.55,62.55]];
export const northRange=[5.6,105.6];
export function northBands(roads){
  const rows=roads.filter(r=>r.way===northWay&&r.profile?.edgePair)
    .sort((a,b)=>a.profile.at-b.profile.at);
  if(rows.length!==6)return null;
  // Keep the measured edges fixed throughout each parking run. Taper
  // on the vacant side of a transition, never inside a measured stall.
  const keys=[];
  for(const [i,r] of rows.entries()){
    const {at,edgePair,sidewalk,bays}=r.profile;
    const start=i===0?northRange[0]:at+(rows[i-1].profile.bays?1.35:bays?0:.85);
    const stop=i===rows.length-1?northRange[1]:rows[i+1].profile.at-(bays?0:1.35);
    for(const s of [start,stop])keys.push([s,-edgePair[0],-edgePair[1],...sidewalk]);
  }
  const samples=new Set([...keys.map(k=>k[0]),...driveways29.flat()]);
  for(let j=6;j<northRange[1];j+=1.5)samples.add(j);
  const nodes=[...samples].sort((a,b)=>a-b).map(s=>{
    const i=Math.max(1,keys.findIndex(k=>k[0]>=s));
    const a=keys[i-1],b=keys[i],q=(s-a[0])/(b[0]-a[0]);
    const [,l,r,L,R]=a.map((v,j)=>v+(b[j]-v)*q);
    return {s,l,r,L,R};
  });
  const panels=[];
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i],mid=(a.s+b.s)/2;
    panels.push({a,b,drive:driveways29.some(([l,r])=>mid>l&&mid<r)});
  }
  return panels;
}
export function northKerbs(panels,world){
  const out=[];
  for(const {a,b,drive} of panels)for(const side of ['l','r']){
    if(side==='l'&&drive)continue;
    const A=streetXY(a.s,a[side]),B=streetXY(b.s,b[side]);
    const x=(A[0]+B[0])/2,z=(A[1]+B[1])/2,d=Math.hypot(B[0]-A[0],B[1]-A[1]);
    const u=world.groundAt(...A),v=world.groundAt(...B);
    if(!world.canStand(x,z)||Math.abs(v-u)>.32*d)continue;
    out.push({way:northWay,x,z,y:(u+v)/2,dx:(B[0]-A[0])/d,dz:(B[1]-A[1])/d,
      l:Math.hypot(d,v-u),slope:Math.atan2(v-u,d),paint:side==='r'||a.s>=52.1,
      station:a.s,side});
  }
  return out;
}
