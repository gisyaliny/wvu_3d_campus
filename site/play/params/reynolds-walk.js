// X east, Z south, absolute elevation last. OSM 1204559521/23/24.
// 2018 returns constrain the approaches only. The street truss was replaced
// after the survey. Heights there use two 2024 views and the west terrace.
import {podium,stair} from './reynolds49.js';
import {platforms51,floor51,plaza51,stairWidth51} from './beechurst51.js';
const terrace=podium.terrace+.03;
export const concourse={
  west:[-146.06,25.93,267.58], junction:[-116.91,23.37,266.43],
  north:[-121.63,-12.73,265.47], elbow:[-106.17,-16.05,266.62],
  end:[-101.5,-16.96], station:[-111.05,22.86],
  width:4.14, approach:3.55, bays:12, truss:2.16,
  piers:[3.43,25.1]
};

export function walkwayRuns(ground){
  const {west,junction,north,elbow,end,station,width,approach}=concourse;
  const tie=a=>[...a,ground(...a)];
  function span(a,b,w){
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),c=dx/length,s=dz/length;
    const at=(u,v=0,h=0)=>[a[0]+u*c-v*s,a[1]+u*s+v*c,a[2]+u*(b[2]-a[2])/length+h];
    return {a,b,c,s,length,at,w:w/2};
  }
  return [span(west,junction,width),span(junction,north,approach),
    span(north,elbow,approach),span(elbow,tie(end),approach),span(junction,tie(station),width),
    // Terrace of Reynolds Hall and the stair from it to the street.
    span([-148.35,30,terrace],[-151.6,2.9,terrace],5.5),
    span(stair.top,tie(stair.bottom.slice(0,2)),stair.width)];
}

// Terrain probes (no previous height), traffic and underpass walks remain
// at street level. Use the previous foot elevation for the separate deck.
export function concourseLayers(base,ground){
  const runs=walkwayRuns(ground);
  // Island platforms of the station, each with a stair from the lower walk.
  function platform(x,z,y){
    if(x< -120||x> -79||z<8||z>48||y<plaza51-.5)return;
    for(const p of platforms51){
      const [u,v]=p.to(x,z),[s0,s1,sv]=p.stair,half=stairWidth51/2;
      const e=Math.min(u-p.u[0],p.u[1]-u,v-p.v[0],p.v[1]-v);
      if(e< -.3)continue;
      const out=(a,b)=>{const [X,Z]=p.at(0,0),[A,B]=p.at(a,b);return [A-X,B-Z];};
      const t=(u-s0)/(s1-s0),step=plaza51+(floor51-plaza51)*t,side=half-Math.abs(v-sv);
      if(u>s0-.2&&u<=s1&&side>-.3){
        if(side>-.1&&Math.abs(y-step)<=.46)
          return {h:Math.max(plaza51,step),edge:side<.3,normal:out(0,sv>v?1:-1),clear:true};
        if(Math.abs(y-floor51)<=.46)return {h:floor51,edge:true,normal:u<s0+.3?out(-1,0):out(0,sv>v?-1:1)};
        // Below the raised half of the flight there is no headroom.
        if(t>.42&&y<step)return {h:ground(x,z),edge:true,normal:out(u>s1-.3?1:0,sv>v?-1:1)};
        continue;
      }
      if(Math.abs(y-floor51)>.46)continue;
      const w=p.wall,near=Math.abs(v-w[2])<.55&&u>w[0]-.35&&u<w[1]+.35;
      if(e<.35||near)return {h:floor51,edge:true,normal:near?out(0,v<w[2]?-1:1):
        out(u-p.u[0]===e?1:p.u[1]-u===e?-1:0,v-p.v[0]===e?1:p.v[1]-v===e?-1:0)};
      return {h:floor51,edge:false,normal:[1,0],clear:!p.columns.some(([a,b])=>Math.hypot(u-a,v-b)<.75)};
    }
  }
  function raised(x,z,y){
    if(!Number.isFinite(y))return;
    const deck=platform(x,z,y);
    if(deck)return deck;
    if(x< -154||x> -100||z< -20||z>31)return;
    let best=Infinity,hit;
    for(const [i,r] of runs.entries()){
      const {a,c,s,w,length}=r,dx=x-a[0],dz=z-a[1],u=c*dx+s*dz,v=c*dz-s*dx;
      if(u< -w||u>length+w||Math.abs(v)>w)continue;
      if(i>=3&&u>=length||!i&&u<-1.2)continue;
      const t=Math.max(0,Math.min(u,length)),d=(v*v+(u-t)**2)/(w-.62)**2;
      if(d>=best)continue;
      const h=r.at(t)[2];
      if(Math.abs(y-h)>.46)continue;
      best=d;
      // The terrace lies inside the building outline that stops street walkers.
      hit={h,edge:d>1,normal:[-s,c],inside:i>4||x<-144};
    }
    return hit;
  }
  return {
    heightAt(x,z,y){return raised(x,z,y)?.h??base.heightAt(x,z,y)},
    obstacleAt(x,z,y){
      const hit=raised(x,z,y);
      if(hit?.edge)return hit.normal;
      if(hit?.inside||hit?.clear)return null;
      return base.obstacleAt(x,z,y);
    }
  };
}
