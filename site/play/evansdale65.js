// Substation power line, courtyard roof lights of Engineering Sciences, tank by the tracks. Data: params/evansdale65.js.
import * as T from './vendor/three.module.min.js';
import {solid62} from './evansdale62.js';
import {line65 as L,pyramids65,tank65 as K} from './params/evansdale65.js';

const galv=0x9ba09e,glass=0xa9bfc6,wood=0x6b5544,ceramic=0x6b4a3b;
/** Height of a wire between its ends; the sag is that of a parabola at mid-span. */
export const hang=([a,b,sag],t)=>[a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t-4*sag*t*(1-t),a[1]+(b[1]-a[1])*t];

export function buildEvansdale65(scene,world,{box,post},low){
  const g=world.groundAt,{quad,extrude,mesh,tube}=solid62(low);
  // Lattice towers: tapering legs, crossed bracing, three pairs of arms and an earth-wire peak.
  for(const {at:[x,z],top,body,dir:[a,b],arms,reach,foot,waist} of L.towers){
    const y0=g(x,z)-.4,n=low?5:9,corner=(y,i)=>{
      const t=Math.min(1,(y-y0)/(arms[2]-y0)),w=foot+(waist-foot)*t,s=[[-1,-1],[1,-1],[1,1],[-1,1]][i%4];
      return [x+(a*s[0]-b*s[1])*w,y,z+(b*s[0]+a*s[1])*w];
    };
    const level=Array.from({length:n+1},(_,i)=>y0+(body-y0)*(1-(1-i/n)**1.35));
    for(let i=0;i<4;i++)for(let k=0;k<n;k++){
      const p=corner(level[k],i),q=corner(level[k+1],i),r=corner(level[k],i+1),s=corner(level[k+1],i+1);
      tube(p,q,.07,galv);tube(p,s,.035,galv);tube(r,q,.035,galv);tube(q,s,.035,galv);
    }
    tube([x,body-.5,z],[x+.001,top,z],.05,galv);
    for(const y of arms)for(const s of [-1,1]){
      const tip=[x-b*s*reach,y,z+a*s*reach];
      for(const e of [-1,1]){tube([x-b*s*waist+a*e*waist,y,z+a*s*waist+b*e*waist],tip,.045,galv);tube([x-b*s*waist+a*e*waist,y+.8,z+a*s*waist+b*e*waist],tip,.035,galv);}
      tube(tip,[tip[0]+.001,y-1,tip[2]],.07,ceramic);
    }
  }
  {
    const {at:[x,z],top,arms,reach,dir:[a,b]}=L.pole,y=g(x,z)-.5;
    tube([x,y,z],[x+.001,top,z],.2,wood);
    for(const h of arms){
      tube([x+b*reach,h,z-a*reach],[x-b*reach,h,z+a*reach],.09,wood);
      for(const s of [-1,1])tube([x-b*s*(reach-.1),h,z+a*s*(reach-.1)],[x-b*s*(reach-.1)+.001,h-.8,z+a*s*(reach-.1)],.07,ceramic);
    }
  }
  const [hx,hz]=L.hut,hy=g(hx,hz);box(hx,hy+1.1,hz,2.6,2.4,2.6,0xb9b2a4,-.64);box(hx,hy+2.38,hz,3,.12,3,0xd6d9da,-.64);box(hx-.8,hy+1.02,hz-1.07,.91,2.03,.1,0x66727b,-.64);

  // Glazed pyramids on low kerbs; ridge bars on the hips.
  for(const [x,z,w,d,h] of pyramids65){
    const y=Math.max(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>g(x+(.795*s*w-.606*t*d)/2,z+(.606*s*w+.795*t*d)/2))),p=(s,t,e=0,u=0)=>[x+(.795*s*(w+e)-.606*t*(d+e))/2,y+.4+u,z+(.606*s*(w+e)+.795*t*(d+e))/2];
    const c=[[-1,-1],[1,-1],[1,1],[-1,1]],tip=[x,y+.4+h,z];
    extrude(c.map(q=>{const [u,,v]=p(...q,.2);return [u,v];}),y-.3,y+.4,0xc9ccca,0xdfe2e1);
    c.forEach((q,i)=>{const r=c[(i+1)%4];quad(p(...q,0,.01),p(...r,0,.01),tip,tip,i%2?glass:0xc4d4d9);tube(p(...q,0,.01),tip,.035,0xe9ebea);});
  }
  // White steel tank with a manhole, and the yellow cabinet.
  const [x,z]=K.at,y=g(x,z);
  post(x,y+K.height/2,z,K.radius,K.height,0xf0f0ec);post(x,y+K.height+.03,z,K.radius+.05,.08,0xd9dad6);post(x-.35,y+K.height+.15,z-.3,.25,.2,0x3b4043);
  for(const h of [1.3,2.7])post(x,y+h,z,K.radius+.015,.05,0xd0d2ce);
  const [cx,cz]=K.cabinet;box(cx,g(cx,cz)+.9,cz,1.75,1.9,.95,0xe2bd4a,-.6);
  mesh(scene,'Evansdale power line, roof lights and tank');

  // Wires are one pixel wide: a tube of 3 cm would flicker at this distance.
  const points=[],n=low?10:24;
  for(const w of L.wires)for(let i=0;i<n;i++)points.push(...hang(w,i/n),...hang(w,(i+1)/n));
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const wires=new T.LineSegments(geo,new T.LineBasicMaterial({color:0x3a3f44,transparent:true,opacity:.75}));wires.name='Evansdale overhead wires';scene.add(wires);
}
