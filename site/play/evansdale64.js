// Evansdale substation, roof plant, arts-center dock and entrance roof. Plans and levels: params/evansdale64.js.
import * as T from './vendor/three.module.min.js';
import {solid62} from './evansdale62.js';
import {strip} from './params/evansdale62.js';
import {halls64,fences64,blocks_,caps64,pipes64,steam64,bays64,porch64 as P,posts64,shrubs64} from './params/evansdale64.js';

const {PI,cos,sin,hypot,atan2,min,max,ceil}=Math;
const white=0xe9ebea,galv=0xa39f92,dark=0x343b45,door=0x8397a6;

export function buildEvansdale64(scene,world,{box,post,leaf},low){
  const g=world.groundAt,{quad,extrude,mesh,tube}=solid62(low);
  const bar=(a,b,w,y0,y1,color)=>box((a[0]+b[0])/2,(y0+y1)/2,(a[1]+b[1])/2,hypot(b[0]-a[0],b[1]-a[1]),y1-y0,w,color,-atan2(b[1]-a[1],b[0]-a[0]));
  const foot=ring=>min(...ring.map(p=>g(...p)))-.5;
  for(const {plan,top,wall,roof} of Object.values(halls64)){
    extrude(plan,foot(plan),top-.12,wall,roof);
    plan.forEach((p,i)=>bar(p,plan[(i+1)%4],.3,top-.16,top+.1,0xdcdedb));
  }
  // Boiler house: louvre and door towards the yard, vents. Service building: two roller doors, metal stack.
  const face=(plan,i,t,w,h,color,lift=0)=>{
    const a=plan[i],b=plan[(i+1)%4],x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    box(x,g(x,z)+lift+h/2,z,w,h,.22,color,-atan2(b[1]-a[1],b[0]-a[0]));
  };
  face(halls64.boiler.plan,0,.3,2.6,1.6,0x6f7a80,2.4);face(halls64.boiler.plan,0,.72,1.1,2.2,door);face(halls64.boiler.plan,3,.5,1.1,2.2,door);
  for(const t of [.27,.72])face(halls64.service.plan,1,t,3,2.4,0xcfd3d2);
  face(halls64.service.plan,0,.5,1.1,2.1,door);
  for(const [x,z] of [[-1658.6,-1084],[-1655.8,-1082.9]])post(x,338.5,z,.5,.9,white);
  post(-1687.2,338,-1098.6,.22,5.2,0xb9bec0);

  for(const [line,h,w,color,closed,rail] of fences64)line.forEach((b,i)=>{
    if(!i&&!closed)return;
    const a=line.at(i-1),n=max(1,Math.round(hypot(b[0]-a[0],b[1]-a[1])/(w<.1?2.6:2)));
    for(let k=0;k<n;k++){
      const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],p=at(k/n),q=at((k+1)/n),y=max(g(...p),g(...q));
      if(w<.1)bar(p,q,w,min(g(...p),g(...q))-.15,y+h,color);
      else{
        // Cast walls have an even coping between their corners, never below its height above the ground.
        const crest=t=>{let y=-1e9;for(let i=0;i<=n;i++)y=max(y,g(...at(i/n))+h-Math.abs(t-i/n)*hypot(b[0]-a[0],b[1]-a[1])*.12);return y;};
        const l=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*w/2,nz=(b[0]-a[0])/l*w/2,y0=crest(k/n),y1=crest((k+1)/n),u=g(...p)-.6,v=g(...q)-.6;
        for(const s of [-1,1])quad([p[0]+nx*s,u,p[1]+nz*s],[q[0]+nx*s,v,q[1]+nz*s],[q[0]+nx*s,y1,q[1]+nz*s],[p[0]+nx*s,y0,p[1]+nz*s],color);
        quad([p[0]+nx,y0,p[1]+nz],[q[0]+nx,y1,q[1]+nz],[q[0]-nx,y1,q[1]-nz],[p[0]-nx,y0,p[1]-nz],0xd5cebd);
        if(!k)quad([p[0]+nx,u,p[1]+nz],[p[0]-nx,u,p[1]-nz],[p[0]-nx,y0,p[1]-nz],[p[0]+nx,y0,p[1]+nz],color);
        if(k===n-1)quad([q[0]+nx,v,q[1]+nz],[q[0]-nx,v,q[1]-nz],[q[0]-nx,y1,q[1]-nz],[q[0]+nx,y1,q[1]+nz],color);
        // A drop of more than .76 m beside a drive needs a guard, 1.07 m high.
        if(rail){
          for(const r of [.55,rail])tube([p[0],y0+r,p[1]],[q[0],y1+r,q[1]],.026,0xb7bcbf);
          tube([p[0],y0-.05,p[1]],[p[0]+.001,y0+rail,p[1]],.026,0xb7bcbf);
          if(k===n-1)tube([q[0],y1-.05,q[1]],[q[0]+.001,y1+rail,q[1]],.026,0xb7bcbf);
        }
      }
      if(w<.1)post(p[0],g(...p)+h/2,p[1],.05,h+.2,0x4a4038);
    }
  });
  for(const [a,b,w,y,t,color,roof] of blocks_){
    const base=y??min(g(...a),g(...b))-.3,top=y===null?max(g(...a),g(...b))+t:t;
    bar(a,b,w,base,top,color);
    // Roof plant keeps a parapet round its roof. Sheds have eaves and a door .91 x 2.03 m.
    if(roof&&base<340&&top-base<6){
      const l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l*.2,(b[1]-a[1])/l*.2],c=[(a[0]+b[0])/2-u[1]*5*(w/2+.02),(a[1]+b[1])/2+u[0]*5*(w/2+.02)];
      bar([a[0]-u[0],a[1]-u[1]],[b[0]+u[0],b[1]+u[1]],w+.4,top-.02,top+.14,roof);
      box(c[0],max(base+.3,g(...c))+1.02,c[1],.91,2.03,.1,0x66727b,-atan2(b[1]-a[1],b[0]-a[0]));
    }else if(roof)bar(a,b,w-.3,top-.05,top+.05,roof);
  }
  for(const [x,z,s,y,h] of caps64)box(x,y+h/2,z,s,h,s,white,-.66);
  // Fans on the arts-center cooling tower, a tank cage beside it, yellow bumpers on the kerb.
  for(const [x,z] of [[-1722.9,-1475.8],[-1719.6,-1478.4]]){post(x,325.95,z,1.75,.5,0xc4cccd);post(x,326.2,z,1.55,.06,0x394246);}
  for(const [x,z] of [[-1716.9,-1485.4],[-1712.3,-1488.8],[-1709.3,-1484.6],[-1713.9,-1481.2]])post(x,g(x,z)+1.5,z,.06,3,galv);
  for(const [x,z] of [[-1731.3,-1486.5],[-1722.4,-1493.9],[-1717.9,-1496.6],[-1713.6,-1498.6]])box(x,g(x,z)+.075,z,3,.15,.2,0xd6a83c,.55);

  for(const [line,y,r] of pipes64)line.forEach((b,i)=>{
    if(!i)return;const a=line[i-1];tube([a[0],y,a[1]],[b[0],y,b[1]],r,white);
    const n=ceil(hypot(b[0]-a[0],b[1]-a[1])/4);
    if(r>.3)for(let k=0;k<n;k++)box(a[0]+(b[0]-a[0])*(k+.5)/n,346.85,a[1]+(b[1]-a[1])*(k+.5)/n,.12,1.4,1.1,galv,-atan2(b[1]-a[1],b[0]-a[0]));
  });
  for(const [line,h,r] of steam64)line.forEach((b,i)=>{
    if(!i)return;
    const a=line[i-1],n=ceil(hypot(b[0]-a[0],b[1]-a[1])/4),at=k=>{const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;return [x,g(x,z)+h,z];};
    for(let k=0;k<n;k++){tube(at(k),at(k+1),r,0xe2e5e4);const [x,y,z]=at(k);box(x,y-h/2,z,.14,h,.14,galv);}
  });

  // Switchyard: four-legged lattice masts, paired beams, insulator strings.
  for(const {x:X,z:Z,top} of bays64){
    for(const x of X)for(const z of Z){
      const y=g(x,z),n=low?3:7,s=(top-y)/n;
      for(const a of [-.28,.28])for(const b of [-.28,.28])box(x+a,(y+top)/2,z+b,.09,top-y,.09,galv);
      for(let i=0;i<n;i++)for(const e of [-.28,.28]){box(x,y+s*(i+.5),z+e,hypot(.56,s),.05,.05,galv,0,(i%2?1:-1)*atan2(s,.56));if(!low)box(x+e,y+s*(i+1)-.03,z,.05,.05,.56,galv);}
    }
    const l=X[0],h=X.at(-1),mid=(Z[0]+Z[1])/2;
    for(const y of [top-.1,top-3.6])for(const z of Z)for(const e of [-.28,.28])bar([l,z+e],[h,z+e],.1,y-.06,y+.06,galv);
    for(const x of X)for(const e of [-.28,.28])bar([x+e,Z[0]],[x+e,Z[1]],.1,top-.16,top-.04,galv);
    for(const y of [top-1.2,top-5.2])for(const z of [mid-1.6,mid,mid+1.6])bar([l-.4,z],[h+.4,z],.07,y,y+.07,0xb9bdbb);
    const n=low?4:8;
    for(let i=0;i<=n;i++){
      const x=l+(h-l)*i/n;
      for(const z of Z){post(x,top-.55,z,.11,.75,0x6b4a3b);post(x,top+.5,z,.05,1.1,galv);post(x,top-4.1,z,.11,.8,0x6b4a3b);}
      if(i%2){const y=g(x,mid);post(x,y+1.3,mid,.12,2.6,galv);box(x,y+2.7,mid,.5,.25,3.6,galv);for(const e of [-1.5,0,1.5])post(x,y+3.3,mid+e,.12,1,0x6b4a3b);}
    }
  }

  extrude(strip(P.line,P.width),P.top-P.depth,P.top,0xddd7c8,dark);
  for(const [x,z] of posts64){const y=g(x,z)-.2,t=P.top-P.depth;box(x,(y+t)/2,z,.6,t-y,.6,0xddd7c8,-atan2(z+1421,x+1797));}
  for(const [i,[x,z]] of shrubs64.entries()){
    const y=g(x,z),tall=i>14?1.5:.8;
    for(const [h,w] of [[.35,1.7],[.8,1.1]])leaf(x,y+tall*h,z,w,tall*.8,w,i%2?0x3f5a30:0x4a6636,i*1.7);
  }
  mesh(scene,'Evansdale substation, dock and roof plant');
}
