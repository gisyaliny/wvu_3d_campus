// Kerbs of the surveyed lots. Their surfaces are painted last, so mapped drives and lots underneath give way
// to them, and the kerb is laid first: every road that is painted later opens its own mouth.
import {inside} from './params/evansdale62.js';

const box=ring=>{const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)];};
export const surfaces65=patches=>patches.flatMap(p=>p.lines.filter(l=>l[1]==='lot'||l[1]==='road').map(([,,ring])=>({ring,box:box(ring)})));
const meets=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
export const hit=(list,x,z)=>list.some(({ring,box:b})=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]&&inside(x,z,ring));

// The parts of a drive that no surveyed surface covers; the same array when it is clear of them all.
export function uncovered65(points,surfaces){
  const frame=box(points),near=surfaces.filter(s=>meets(s.box,frame));
  if(!near.length)return [points];
  const parts=[];
  let run=null,cut=false;
  const put=p=>{
    if(hit(near,...p)){run=null;cut=true;return;}
    if(!run)parts.push(run=[]);
    run.push(p);
  };
  put(points[0]);
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)));
    for(let k=1;k<=n;k++)put([a+(c-a)*k/n,b+(d-b)*k/n]);
  }
  return cut?parts.filter(p=>p.length>1):[points];
}
// A mapped lot gives way when most of it lies under surveyed surfaces.
export function replaced65({ring},surfaces){
  const frame=box(ring),near=surfaces.filter(s=>meets(s.box,frame));
  if(!near.length)return false;
  let all=0,under=0;
  const [x0,z0,x1,z1]=frame,step=Math.max(1.5,Math.min(x1-x0,z1-z0)/12);
  for(let x=x0+step/2;x<x1;x+=step)for(let z=z0+step/2;z<z1;z+=step)
    if(inside(x,z,ring)){all++;if(hit(near,x,z))under++;}
  return under>.6*all;
}
export function kerbs65(c,surfaces,x,z,reach){
  const view=[x-reach,z-reach,x+reach,z+reach],near=surfaces.filter(s=>meets(s.box,view));
  c.save();c.lineJoin='round';c.setLineDash([]);
  for(const [w,color] of [[.62,'#aaa69f'],[.32,'#c6c2b9']])for(const {ring} of near){
    c.beginPath();for(const p of ring)c.lineTo(...p);c.closePath();
    c.lineWidth=w;c.strokeStyle=color;c.stroke();
  }
  c.restore();
}
