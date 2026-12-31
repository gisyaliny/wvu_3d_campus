// OSM through tracks at Towers. Both lists are in increasing route distance,
// so the Health Sciences -> Engineering ways must be read backwards.
import {tracks54,legs54} from './params/towers54.js';
import {curve,stoppingLeg} from './beechurst-route.js';
export {buildTowersGuideway} from './towers-guideway.js';

const north = [907143092,907143095,103248269,103248304,907143089];
const south = [106922875,907143093,907143094,106922844,243119876,907143090];
const start = -218, end = 192;
const lane = 1.65;
const lerp = (a,b,t) => a + (b-a)*t;
const wrap = a => Math.atan2(Math.sin(a),Math.cos(a));
const ramp = u => {
  const t = Math.max(0,Math.min(1,u));
  return t*t*t*(10+t*(-15+6*t));
};
function point(p,side) {
  return {x:p.x + side*lane*Math.cos(p.yaw), z:p.z + side*lane*Math.sin(p.yaw)};
}

function chain(paths,side) {
  const raw = [];
  for (const id of side>0 ? north : south) {
    if (!paths.get(id)) throw Error('Missing Towers guideway '+id);
    // The same axis with surveyed running levels; bare ways lie outside the survey.
    const points = tracks54[id] ?? paths.get(id);
    for (const [x,z,y] of side>0 ? points : points.slice().reverse()) {
      const last = raw.at(-1);
      const ds = last ? Math.hypot(x-last.x,z-last.z) : 0;
      if (!last || ds>1e-6) raw.push({x,z,y,d:(last?.d || 0)+ds});
    }
  }
  function project(p) {
    let best = Infinity, result;
    for (let i=1;i<raw.length;i++) {
      const a=raw[i-1], b=raw[i], dx=b.x-a.x, dz=b.z-a.z;
      const f=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz)));
      const error=(p.x-a.x-f*dx)**2+(p.z-a.z-f*dz)**2;
      if(error<best){best=error;result=lerp(a.d,b.d,f);}
    }
    return result;
  }
  function sample(d) {
    const i=Math.max(1,raw.findIndex(p=>p.d>=d));
    const a=raw[i-1],b=raw[i],t=(d-a.d)/(b.d-a.d);
    return {x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),y:a.y===undefined||b.y===undefined?undefined:lerp(a.y,b.y,t)};
  }
  return {project,sample};
}

// Join each measured alignment to the corresponding axle line. Keep a shared
// clock with the two stopping lanes so all four can use the same trip state.
function branch(paths,side,base) {
  const way=chain(paths,side);
  const from=way.project(point(base[0],side)),to=way.project(point(base.at(-1),side));
  const raw=base.map((_,i)=>way.sample(lerp(from,to,i/(base.length-1))));
  const line=base.map((p,i)=>{
    const center=point(p,side);
    const mix=ramp(Math.min(i/60,(base.length-1-i)/58));
    let sx=0,sz=0,sy=0,total=0;
    for(let j=Math.max(0,i-14);j<=Math.min(raw.length-1,i+14);j++){
      const w=Math.exp(-.5*((j-i)/4.8)**2);
      sx+=raw[j].x*w;sz+=raw[j].z*w;sy+=(raw[j].y??base[j].y)*w;total+=w;
    }
    const x=lerp(center.x,sx/total,mix), z=lerp(center.z,sz/total,mix);
    const gap=side*((x-center.x)*Math.cos(p.yaw)+(z-center.z)*Math.sin(p.yaw));
    return {x,z,y:lerp(p.y,sy/total,mix),d:p.d,gap:Math.max(0,gap),mix};
  });
  const last=line.length-1;
  for(let i=0;i<=last;i++) {
    const p=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(last,i+1)];
    p.yaw=i&&i<last ? Math.atan2(b.x-a.x,a.z-b.z) : base[i].yaw;
  }
  const profile=line.map((p,i)=>{
    let sum=0,n=0;
    for(let j=Math.max(0,i-8);j<=Math.min(last,i+8);j++){
      const w=9-Math.abs(j-i);
      sum+=line[j].y*w;n+=w;
    }
    return lerp(base[i].y,sum/n,p.mix);
  });
  for(let i=0;i<=last;i++) {
    const a=Math.max(0,i-1),b=Math.min(last,i+1);
    line[i].y=profile[i];
    line[i].pitch=i&&i<last
      ? Math.atan2(profile[b]-profile[a],Math.hypot(line[b].x-line[a].x,line[b].z-line[a].z))
      : base[i].pitch;
  }
  return {side,line};
}

export function createTowersRoute(region,route,world) {
  const paths=new Map(region.trackIds.map((id,i)=>[Number(id),region.tracks[i]]));
  const station=route.stations[3],first=station.d+start,last=station.d+end;
  const base=Array.from({length:end-start+1},(_,i)=>route.sample(first+i));
  const branches=[branch(paths,1,base),branch(paths,-1,base)];
  const at=(side,i)=>branches[side>0?0:1].line[i];
  function pose(p,through) {
    if(!through || p.d<=first || p.d>=last)return p;
    const i=Math.floor(p.d-first),f=p.d-first-i;
    const side=Math.cos(p.yaw-base[i].yaw)>0?1:-1;
    const a=at(side,i),b=at(side,i+1);
    const yaw=wrap(a.yaw+wrap(b.yaw-a.yaw)*f+(side<0?Math.PI:0));
    // rail.position() adds the normal 1.65 m right offset. Return a virtual
    // centre here so the wheels land on the surveyed single-lane axis.
    return {...p,
      x:lerp(a.x,b.x,f)-lane*Math.cos(yaw),
      z:lerp(a.z,b.z,f)-lane*Math.sin(yaw),
      y:lerp(a.y,b.y,f),yaw,pitch:side*lerp(a.pitch,b.pitch,f),
    };
  }
  // Trips that begin or end here use the channels between the two islands.
  // Each leg starts at its berth. The strong smoothing rounds the mapped corners at the switches.
  const leg=(id,...a)=>{
    const points=curve(legs54[id],.8,24);
    return stoppingLeg(route,station,id.startsWith('in')?points.reverse():points,...a,[120,260]);
  };
  const legs={in1:leg('in1',1,false),'out-1':leg('out-1',-1,false),'in-1':leg('in-1',-1,true),out1:leg('out1',1,true)};
  function stopping(p,from,to) {
    if(from!==3&&to!==3)return p;
    const arriving=to===3,l=legs[(arriving?'in':'out')+(to>from?1:-1)],d=Math.abs(p.d-station.d);
    if(d>=l.span)return p;
    const q=l.sample(d),yaw=wrap(q.yaw+(arriving?Math.PI:0));
    return {...p,x:q.x-lane*Math.cos(yaw),z:q.z-lane*Math.sin(yaw),y:q.y,yaw,pitch:arriving?-q.pitch:q.pitch,branch:true};
  }
  const through=new Set([...north,...south].map(String));
  const yard=Object.entries(tracks54).filter(([id])=>!through.has(id)).map(([,p])=>{
    const line=curve(p,1,6).map(([x,z,y])=>({x,z,y}));
    line.forEach((q,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];q.yaw=Math.atan2(b.x-a.x,a.z-b.z);});
    return line;
  });
  /** Both lanes have left the shared deck here. */
  function apart(d) {
    if(d<=first || d>=last)return false;
    const i=Math.round(d-first);
    return Math.max(at(1,i).gap,at(-1,i).gap)>.8;
  }
  function open(d,side) {
    if(d<=first || d>=last)return false;
    const {gap}=at(side,Math.round(d-first));
    return gap>.03 && gap<4.1;
  }
  function clear(x,z,r=0) {
    if(Math.abs(x-station.x)>260+r || Math.abs(z-station.z)>180+r)return true;
    const rr=(r+2.05)**2;
    return [...branches.map(b=>b.line),...yard].every(line=>!line.some(p=>(p.x-x)**2+(p.z-z)**2<rr));
  }
  return {pose,stopping,clear,open,apart,branches,yard,legs,first,last};
}
