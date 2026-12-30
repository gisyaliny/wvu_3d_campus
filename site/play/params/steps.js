import {stationPoint} from './prt-stations.js';

// OSM way IDs, metres east and south. Retain raw points on data.region.roads.
// Align the replacement walk to the open band NW of the apartment roof,
// the south side of Brooks and the landing of the hillside steps.
const hillside=[103.09,-142.82],corner=[293.94,112.10];
function register(r){
  const p=r.points;
  switch(r.way){
    case 611598045:return {...r,points:[p[0],[-32.2,-650.97],[-46.9,-645.11],...p.slice(1)]};
    case 1583422958:return {...r,width:1.65,points:[p[0],p[1],[-77,-40.07],[-80.5,-39.33],...p.slice(4)]};
    case 580589206:return {...r,points:[p[0],hillside,p[2]]};
    case 580589207:return {...r,points:[hillside,...p.slice(1)]};
    case 1551086880:case 1551086883:return {...r,points:[corner,...p.slice(1)],width:1.7};
    default:return r;
  }
}

function rect(point,a,b,w){
  const ring=[point(a,-w),point(b,-w),point(b,w),point(a,w)];
  const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);
  return {ring,x0:Math.min(...x),x1:Math.max(...x),z0:Math.min(...z),z1:Math.max(...z)};
}

// Covered, tunnel=yes, layer=-1. The door lies exactly on the solid facade.
// Reserve the last metre for the lower landing, extending to the original door.
function engineering(data,r,ground){
  const [[x,z],[a,b]]=r.points,L=Math.hypot(a-x,b-z),dx=(a-x)/L,dz=(b-z)/L;
  const pt=(u,v=0)=>[x+dx*u-dz*v,z+dz*u+dx*v];
  const end=L-1,run=end-.35,w=.85,drop=2.68,top=ground(x,z);
  const height=u=>top-drop*Math.min(1,Math.max(0,u/run));
  // Keep the survey surface under the transverse upper approach 1349411497.
  const deck=4.52,cut=rect(pt,0,deck,w);
  data.cuts.push(cut);
  for(const sign of [-1,1])data.blockers.push(rect((u,v)=>pt(u,sign*w+v),.06,deck,.055));
  const well={...rect(pt,0,L,w),cut,deck,x,z,dx,dz,L,pt,top,w,run,height};
  return {well,road:{...r,width:2*w,points:[pt(0),pt(run),pt(end)],
    levels:[top,height(run),height(end)]}};
}

// At Health Sciences the surveyed upper walk (335698751) crosses the
// lower walk (1019347610). Fit two separate flights around the model pier
// and below the platform soffit. Keep the bottom OSM node unchanged.
function health(data,r,ground){
  const s=data.prt.stations[4],c=Math.cos(s.yaw),h=Math.sin(s.yaw);
  const pt=(u,v)=>stationPoint(s,u,v);
  const local=(x,z)=>[(x-s.x)*c+(z-s.z)*h,(z-s.z)*c-(x-s.x)*h];
  const [lo,start]=local(...r.points[0]),[hi,end]=local(...data.roads.find(p=>p.way===335698751).points[2]);
  const w=.8,bend=3.32,joint=bend-w,lip=end+w;
  const top=340.70,mid=Math.min(338.85,s.y-2.31),bottom=ground(...r.points[0]);
  const ramp=(v,a,b,y,t)=>y+(t-y)*Math.max(0,Math.min(1,(v-a)/(b-a)));
  function height(u,v){
    if(v>=joint&&v<=bend+w&&u>=hi-w&&u<=lo+w)return mid;
    if(Math.abs(u-lo)<=w&&v>=start&&v<joint)return ramp(v,start,joint,bottom,mid);
    if(Math.abs(u-hi)<=w&&v>=end-w&&v<joint)return ramp(v,joint,lip,mid,top);
  }
  const a=pt(lo,joint),b=pt(lo,bend),d=pt(hi,bend),e=pt(hi,joint),f=pt(hi,1);
  const roads=new Map();
  const add=(id,points,levels)=>roads.set(id,{points,levels,width:2*w});
  add(1349457851,[r.points[0],a,b,d,e],[bottom,mid,mid,mid,mid]);
  add(1349457853,[e,f],[mid,height(hi,1)]);
  add(1349457852,[f,pt(hi,lip),pt(hi,end)],[height(hi,1),top,top]);
  // Shared by collision and rendering. Put columns outside the lower walk.
  const posts=[];
  for(const u of [hi-w-.025,lo+w+.025])for(const v of [joint,bend+w])posts.push([u,v,mid]);
  for(const u of [hi-w-.025,hi+w+.025])posts.push([u,end-w,top]);
  for(const [u,v] of posts)data.blockers.push(rect((x,z)=>pt(u+x,v+z),-.052,.052,.052));
  return {s,pt,local,roads,height,lo,hi,start,end,joint,bend,lip,w,top,mid,bottom,posts};
}

export function prepareSteps(data,ground){
  const road=id=>data.roads.find(r=>r.way===id);
  const {well,road:down}=engineering(data,road(1349411501),ground);
  const raised=health(data,road(1349457851),ground);
  data.stepSites={well,raised};
  data.roads=data.roads.map(r=>r.way===down.way?down:
    raised.roads.has(r.way)?{...r,...raised.roads.get(r.way)}:register(r));
}

// The third-person camera can pass through the upper landing when the player
// descends below grade. Ease into an eye-level view inside the stairwell.
export function stairCamera(well,x,y,z){
  if(!well||Math.abs(x-well.x)>10||Math.abs(z-well.z)>10)return 0;
  const a=x-well.x,b=z-well.z,d=a*well.dx+b*well.dz,v=a*well.dz-b*well.dx;
  if(d>well.deck&&y>well.top-1)return 0;
  const weight=Math.min(1,d+1.25,well.L+1-d,(well.w+.32-Math.abs(v))/.32);
  return Math.max(0,weight);
}
