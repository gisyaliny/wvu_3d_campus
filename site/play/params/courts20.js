import {honorsFront as h,frame19,halls19} from './downtown19.js';
import {summit19 as s,summitPoint as project} from './summit19.js';
import {honorsBlocks} from './honors21.js';

const clamp=x=>Math.min(1,Math.max(0,x));
const honor=halls19[h.id];
export const honorPoint=frame19(honor);
export const stairTop=i=>i===0?-1.52:h.lip;
export const stairFoot=i=>i===0?1.11:h.edge;
export const railStart=i=>stairTop(i)-(i===0?.06:.31);
const [[lo],[hi]]=s.wall;
export function wallV(u){
  const [a,b]=s.wall;
  return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);
}
// The air survey sees the grade break below the coping. The local four-metre
// surface does not, so the retaining wall separates two independent surfaces.
export function parkingY(u,v,ground){
  const [x,z]=project(u,v),g=ground(x,z),front=wallV(u);
  if(v<30||v>front||u<-.8||u>45)return g;
  const w=clamp((v-30)/2.4)*clamp((u+.8)/6.6)*clamp((45-u)/4);
  const edge=clamp((front-v)/3.9+Math.min(clamp((u-lo)/2.5),clamp((hi-u)/2.5)));
  const y=s.parking[1]+.21*clamp((front-v)/13)+.08*clamp((36-v)/3);
  return g+(y-g)*w*edge;
}

export function honorLevel(u,v,ground){
  const g=ground(...honorPoint(u,v));
  if(v<h.back||v>=stairFoot(0)+.95||u<h.west||u>h.east)return g;
  for(const [i,[a,b,y]] of h.stair.entries()){
    if(u<a||u>b)continue;
    const t=stairTop(i),edge=stairFoot(i);
    if(v>edge)return y+(g-y)*clamp((v-edge)/.95);
    return h.sill+(y-h.sill)*clamp((v-t)/(edge-t));
  }
  return h.sill+(g-h.sill)*clamp((v-h.lip)/(h.edge-h.lip));
}

export function courtSurfaces(base,ground){
  return (x,z,y)=>{
    if(x>-147&&x<-121&&z>-317&&z<-295){
      const dx=x-honor.origin[0],dz=z-honor.origin[1],[c,sn]=honor.axis;
      const u=dx*c+dz*sn,v=dz*c-dx*sn;
      if(v>=h.back&&v<=stairFoot(0)+.95&&u>=h.west&&u<=h.east)return honorLevel(u,v,ground);
    }
    if(x>-195&&x<-128&&z>-426&&z<-353){
      const dx=x-s.origin[0],dz=z-s.origin[1];
      const u=-dx*s.sin-dz*s.cos,v=-dx*s.cos+dz*s.sin;
      if(u>-.8&&u<45&&v>30&&v<=wallV(u))return parkingY(u,v,ground);
      const N=s.north;
      if(u>=N.u&&u<=N.u+N.width&&v>=N.foot&&v<=N.end){
        const g=ground(...project(N.u+N.width/2,N.foot));
        return g+(N.level-g)*clamp((v-N.foot)/(N.top-N.foot));
      }
    }
    return base(x,z,y);
  };
}

export function prepareCourts20(data){
  const summit=data.buildings.find(b=>b.id===s.id);
  const honors=data.buildings.find(b=>b.id===h.id);
  if(!summit||!honors)return;
  data.courts20=true;
  function block(f,uv){data.blockers.push({ring:uv.map(p=>f(...p))});}
  const {center:k,width:W,depth:D}=s.vestibule,west=s.base[3][1];
  const plan=s.base.slice();
  plan.splice(4,0,[k-W/2,west],[k-W/2,west-D],[k+W/2,west-D],[k+W/2,west]);
  summit.collisionRing=plan.map(v=>project(...v));
  for(const x of [k-1.064,k+1.064])
    block(project,[[x-.27,west],[x+.27,west],[x+.27,west-.48],[x-.27,west-.48]]);
  const box=(x,X,z,Z)=>block(honorPoint,[[x,z],[X,z],[X,Z],[x,Z]]);
  honorsBlocks(box);
  const [a,b,v]=h.screen;
  box(a,b,v-.14,v+.14);
  box(a,a+.12,h.back,v);
  box(b-.12,b,h.back,v);
  box(h.stair[0][1],h.stair[1][0],h.lip,h.edge);
  for(const [i,[x,X]] of h.stair.entries())for(const p of [x+.05,X-.05])
    box(p-.04,p+.04,railStart(i),stairFoot(i));
  for(const u of h.pillars){
    block(honorPoint,Array.from({length:12},(_,j)=>[u+.37*Math.cos(j*Math.PI/6),h.v+.37*Math.sin(j*Math.PI/6)]));
  }
  const w=s.wallWidth/2;
  block(project,[[lo,wallV(lo)-w],[hi,wallV(hi)-w],[hi,wallV(hi)+w],[lo,wallV(lo)+w]]);
  const N=s.north,X=N.u+N.width;
  block(project,[[X-.12,N.foot],[X,N.foot],[X,N.end],[X-.12,N.end]]);
  block(project,[[N.u,N.end-.09],[X,N.end-.09],[X,N.end],[N.u,N.end]]);
  const [meter,offset]=s.meter;
  for(const [[u,v],a,b] of [[s.lamp,.16,.16],[s.sign,.11,.8],[s.bench,1.05,.32],
      [s.guard,1.3,.078],[[meter,wallV(meter)+offset],.118,.09]])
    block(project,[[u-a,v-b],[u+a,v-b],[u+a,v+b],[u-a,v+b]]);
  // Interpolation under the deck must stay beneath the new hard surface.
  const {width,depth,x0,z0,terrain:{cols,rows,heights}}=data;
  const dx=width/(cols-1),dz=depth/(rows-1);
  for(let j=Math.floor((-416-z0)/dz);j<=(-350-z0)/dz;j++)
    for(let i=Math.floor((-196-x0)/dx);i<=(-148-x0)/dx;i++){
      const X=x0+i*dx-s.origin[0],Z=z0+j*dz-s.origin[1],u=-X*s.sin-Z*s.cos,v=-X*s.cos+Z*s.sin;
      if(u< -1||u>45||v<27||v>47)continue;
      const index=j*cols+i;
      heights[index]=Math.min(heights[index],286.23);
    }
}
