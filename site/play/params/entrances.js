// Outdoor game destinations. Angles point INTO the doors, from north clockwise.
// Surveyed and estimated values are separated in docs/game/entrances.md.
import {approaches18} from './evansdale18.js';
const wvu='https://',osm=wvu+'www.openstreetmap.org/node/';
export const entries=[
  {id:'engineering',way:106948875,node:12482902387,door:[-1570.09,-1165.42],yaw:-.95055,view:[-1566.91,-1163.25],
    name:'Engineering Sciences · covered entrance',zh:'工程科学楼 · 有盖入口',
    url:osm+12482902387,
    en:'The sloping walk with a handrail meets this door. The stairs alongside it descend below grade.',
    cn:'带扶手的斜道通向这处门厅，旁边的楼梯下通地下层。'},
  {id:'mountainlair',way:154926873,node:9667176029,door:[81.803,28.533],yaw:2.1216,d:3.85,
    name:'Mountainlair · University Avenue',zh:'学生活动中心 · 大学大道正门',
    url:wvu+'mountainlair.wvu.edu/services/elevators',
    en:'The first-floor entrance faces University Avenue. In the building, elevators serve all three levels.',
    cn:'一楼正门朝向大学大道。楼内电梯连接三层。'},
  {id:'downtown',way:118545858,door:[45.796,186.006],yaw:-2.61843,d:2.29,
    name:'Downtown Library · lower doors',zh:'市中心图书馆 · 下层入口',
    url:wvu+'wvrhc.lib.wvu.edu/visit/directions',
    en:'The library has ramps from University Avenue and Prospect Street. This outdoor landing is approximate.',
    cn:'校方记录了从大学大道和普罗斯佩克特街通往图书馆的坡道。此处门前平台为估绘。'},
  {id:'wise',way:118545858,door:[82.49,207.17],yaw:-2.61843,d:3.85,
    name:'Wise Library · atrium doors',zh:'怀斯图书馆 · 中庭入口',
    url:wvu+'library.wvu.edu/libraries/downtown',
    en:'An atrium links Wise Library and the newer Downtown Library. The upper doorway is estimated.',
    cn:'中庭连接怀斯图书馆与较新的市中心图书馆。上层门位为估绘。'},
  {id:'pylons',way:1431102988,node:3428076127,door:[-380.61,-2210.73],yaw:1.36,view:[-384.13,-2208.08],
    name:'Health Sciences · North Pylons',zh:'健康科学中心 · 北楼门廊',
    url:wvu+'pharmacy.hsc.wvu.edu/about/location/directions-to-the-office-of-the-dean/',
    en:'The covered walk approaches the Pylons lobby. Mountaineer Station connects to this route from Level 7.',
    cn:'有盖步道通往北楼门厅，登山者交通站七楼接入这条路线。'},
  {id:'ruby',way:275276055,node:12483649091,door:[-196.251,-1969.402],yaw:-.50789,d:5,
    name:'Ruby Memorial · main doors',zh:'鲁比纪念医院 · 主门',
    url:osm+12483649091,
    en:'The main doorway sits beneath the glass atrium at the covered drop-off.',
    cn:'主门位于玻璃中庭下方，面向有顶落客区。'},
  // The dedicated crossing-access action already owns the lobby shortcut.
  {id:'crossing',way:468562625,node:5605265171,door:[-1515.094,-1358.028],yaw:-2.47442,view:[-1513,-1360.7],
    name:'Evansdale Crossing · Floor 1',zh:'跨线中心 · 一楼正门',url:wvu+'evansdalecrossing.wvu.edu/amenities'},
];

// Way 335698754. Each control point carries ground and canopy heights in metres.
export const pylons=[
  [-427.49,-2169.61,344.13,347.16],[-416.31,-2179.91,345.03,347.59],
  [-408.63,-2184.61,345.32,348.13],[-400.96,-2189.31,345.96,348.64],
  [-392.86,-2194.27,346.32,349.05],[-389.22,-2196.72,346.52,349.28],
  [-389.03,-2200.68,346.54,349.36],[-385.89,-2206.76,346.64,349.47],
  [-382.45,-2209.35,346.74,349.53],[-380.61,-2210.73,346.79,349.57],
];
export const ramp=[[-1563.88,-1167.45],[-1566.91,-1163.25]]; // 1349411502
export function rampPoint(t,w=0){
  const [[a,b],[r,s]]=ramp,dx=r-a,dz=s-b,l=Math.hypot(dx,dz);
  return [a+dx*t+w*dz/l,b+dz*t-w*dx/l];
}
export function entrancePlaces(data,world){
  const ids=new Set(data.buildings.map(b=>b.id));
  return entries.filter(e=>e.id!=='crossing'&&ids.has('way_'+e.way)).map(e=>{
    const [a,b]=e.door;
    const [x,z]=e.view??[a-e.d*Math.sin(e.yaw),b+e.d*Math.cos(e.yaw)];
    return {x,z,y:world.heightAt(x,z),yaw:Math.atan2(a-x,z-b),pitch:e.id==='downtown'?-.166:.045,
      radius:1.65,id:'entrance-'+e.id,kind:'entrance',name:e.name,zh:e.zh,
      alias:'entrance door 入口 门前',url:e.url,description:e.en,descriptionZh:e.cn};
  });
}

const clamp=x=>Math.max(0,Math.min(1,x));
export const parts=pylons.slice(1).map(([a,b,h,r],i)=>{
  const [x,z,y,top]=pylons[i],l=Math.hypot(a-x,b-z),dx=(a-x)/l,dz=(b-z)/l;
  return {x,z,y,top,l,dx,dz,dy:h-y,dh:r-top};
});
export const posts=parts.flatMap(({x,z,top,dx,dz,l,dh},i)=>{
  // Leave the transverse path at the fourth bend clear. Carry this bay
  // between the posts on its two adjacent runs.
  if(i===4||i===parts.length-1)return [];
  const n=Math.ceil(l/6),out=[];
  for(let j=0;j<n;j++)for(const k of [-1.49,1.49]){
    const t=(j+.35)/n;
    out.push([x+t*l*dx-k*dz,z+t*l*dz+k*dx,top+t*dh]);
  }
  return out;
});
export function entranceObstacles(data){
  const blocks=data.buildings.some(b=>b.id==='way_1431102988')?
    posts.map(([x,z])=>({ring:[[x-.08,z-.08],[x+.08,z-.08],[x+.08,z+.08],[x-.08,z+.08]]})):[];
  if(data.buildings.some(b=>b.id==='way_1349411498'))
    blocks.push({ring:[rampPoint(0,.762),rampPoint(.732,.762),rampPoint(.732,.822),rampPoint(0,.822)]});
  return blocks;
}

// Replace only the narrow approach surfaces. Taper into the existing 4 m DEM.
export function fitEntryGround({x0,z0,terrain:{cols,rows,heights}}){
  function edit(x,z,r,fn){
    const left=Math.max(0,Math.ceil((x-r-x0)/4)),near=Math.max(0,Math.ceil((z-r-z0)/4));
    for(let j=near;j<rows&&z0+4*j<=z+r;j++)for(let i=left;i<cols&&x0+4*i<=x+r;i++){
      const ix=i+j*cols;
      heights[ix]=fn(x0+4*i-x,z0+4*j-z,heights[ix]);
    }
  }
  edit(...entries[0].door,26,(a,b,y)=>{
    const u=.826*a+.564*b,v=.564*a-.826*b;
    const f=clamp(Math.min(u+12,23-u,v+12,16-v)/9);
    return y+f*(340.44-.059*clamp(v/7)*7-y);
  });
  for(const [x,z,c,s,h,fall,w,depth,blend] of approaches18){
    edit(x,z,Math.hypot(w,depth)+blend,(a,b,y)=>{
      const u=a*c+b*s,v=a*s-b*c;
      const distance=Math.hypot(Math.max(0,Math.abs(u)-w),Math.max(0,v-depth,-4-v));
      const target=h-fall*Math.min(depth,Math.max(-1,v));
      return y+clamp(1-distance/blend)*(target-y);
    });
  }
  edit(-404,-2191,36,(a,b,y)=>{
    let target=y,best=11;
    for(const p of parts){
      const x=a-404-p.x,z=b-2191-p.z;
      const t=clamp((x*p.dx+z*p.dz)/p.l);
      const dist=Math.hypot(x-p.dx*p.l*t,z-p.dz*p.l*t);
      if(dist<best){target=p.y+p.dy*t;best=dist;}
    }
    return y+clamp((11-best)/8)*(target-y);
  });
}
