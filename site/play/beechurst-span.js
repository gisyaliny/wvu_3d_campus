// Local replacements for the two Beechurst skew crossings. Geometry stays
// in the parent guideway's colour batch in both settings.
import {bee} from './params/prt-beechurst.js';

const S=bee.steel,signs=[-1,1];
const plate=0x473832,dark=0x242025,web=0x3a3031,lip=0x594944,pipe=0x776b62;
const shade=0x514c47,stone=0x897f76,rim=0xa39b92;
export function beamSpan(d) {
  return S.sections.find(rows=>d>=rows[0][0]&&d<=rows.at(-1)[0]);
}
export function widthAt(rows,d,side){
  const i=rows.findIndex(a=>a[0]>=d),j=side<0?1:2;
  if(i<0)return rows.at(-1)[j];
  if(!i)return rows[0][j];
  const a=rows[i-1],b=rows[i];
  return a[j]+(b[j]-a[j])*(d-a[0])/(b[0]-a[0]);
}
function local(route,d){
  const p=route.sample(route.stations[1].d+d),c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  return (u,h,t=0)=>[p.x+c*u+s*t,p.y+h,p.z+s*u-c*t];
}
export function beechurstBlocks(route){
  if(!route?.pilot)return [];
  return S.piers.map(([d,u,w,b])=>{
    const pt=local(route,d);
    return {ring:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      const [x,,z]=pt(u+i*w/2,0,j*b/2);
      return [x,z];
    })};
  });
}

// Each outer web has a recessed upper shelf, a stiffened lower flange and
// a grated daylight slot. These shoulders do not carry any simulated cars.
// With the surveyed loops drawn on their own, `open` marks the sides they run on.
export function beamBay(rows,d,run,a,b,quad,tube,low,open){
  const {slab,foot,flange,edge}=S;
  const strip=(u,h,v,y,tint)=>quad(a(u,h),b(u,h),b(v,y),a(v,y),tint);
  strip(-3.22,slab,3.22,slab,0x302a2b);
  for(const s of signs){
    // The river side of the line past the station is painted a pale tan.
    const pale=s<0&&d>-62,skin=pale?0xc3b19b:web,bar1=pale?0xb9a690:plate,cap=pale?0xcdbda8:lip;
    const l=open?3.22:widthAt(rows,d-run,s),r=open?3.22:widthAt(rows,d,s);
    const at=(p,w)=>(u,h)=>p(s*(w+u),h);
    const start=at(a,l),end=at(b,r);
    const wing=(u,h,v,y,color)=>quad(start(u,h),end(u,h),end(v,y),start(v,y),color);
    // Main I-sections and the utilities carried below each running lane.
    for(const u of S.ribs){
      const x=s*u;
      strip(x,slab,x,foot,web);
      strip(x-flange,foot,x+flange,foot,dark);
      for(const k of signs)strip(x+k*flange,foot,x+k*flange,foot+.052,lip);
    }
    for(const u of low?[2.66]:[.62,2.66,2.80]){
      const x=u*s;
      tube(a(x,-.72),b(x,-.72),.054,pipe,low?4:6);
    }
    strip(s*3.22,0,s*3.22,slab,plate);
    // Outboard span separates from the through deck near the station.
    const g=w=>Math.min(1.3,(w-3.22)*(s<0?.42:.15));
    if(l>3.24||r>3.24){
      const panel=(h,tint)=>quad(a(s*(3.22+g(l)),h),b(s*(3.22+g(r)),h),end(0,h),start(0,h),tint);
      panel(-.04,0x706863);
      panel(slab,web);
      quad(a(s*(3.22+g(l)),slab),b(s*(3.22+g(r)),slab),b(s*(3.22+g(r)),-.04),a(s*(3.22+g(l)),-.04),plate);
      const left=start(-Math.max(0,l-3.22)*.55,0);
      const right=end(-Math.max(0,r-3.22)*.55,0);
      const h=(p,k)=>[p[0],p[1]+k,p[2]];
      quad(h(left,slab),h(right,slab),h(right,-1.14),h(left,-1.14),web);
      wing(-.04,-.25,-.04,-1.1,dark);
    }
    if(open?.(s))continue;
    wing(-.24,-.07,.16,-.07,cap);
    wing(.16,-.07,.16,slab,bar1);
    wing(0,slab,0,edge,skin);
    wing(-.18,edge,.18,edge,dark);
    wing(.18,edge,.18,edge+.08,cap);
    wing(-.18,edge,-.18,edge+.08,lip);
    // Open rails in place of the opaque parapet. A narrow shoulder
    // leaves the tie brackets readable against the sky.
    for(const h of low?[.14,S.rail]:[.14,.37,S.rail]){
      wing(.24,h-.045,.24,h+.043,bar1);
      wing(.18,h+.043,.27,h+.043,cap);
    }
    // Interpolate brackets on the same chord as the web, including low LOD.
    const n=Math.max(1,Math.round(run/S.post));
    for(let j=0;j<n;j++){
      const t=(j+.5)/n, w=l+(r-l)*t;
      function pt(u,h){
        const x=a(s*u,h),y=b(s*u,h);
        return x.map((v,i)=>v+(y[i]-v)*t);
      }
      const bar=(x,h,y,k,r,tint)=>tube(pt(x,h),pt(y,k),r,tint,4);
      bar(w+.24,-.24,w+.24,S.rail,.073,plate);
      bar(w,-.66,w+.24,-.21,.065,plate);
      bar(3.02,-.21,w+.47,-.21,.083,plate);
      if(!low){
        bar(w+.027,edge+.06,w+.027,-.25,.048,lip);
        bar(2.97,-.76,w,-.48,.047,dark);
        if(w>4.45)bar(3.18,-.82,w-.18,-1.11,.065,dark);
      }
    }
  }
}

// Concrete bent with a flared haunch, raised cheeks and separate steel
// bearings. The eastern supports are wide abutments; the western shafts
// follow the manually matched panorama bearings.
export function beamPier(route,world,pier,quad){
  const [d,u,w,b,abutment]=pier,pt=local(route,d),rows=beamSpan(d);
  const ends=signs.map(s=>widthAt(rows,d,s));
  const depth=b/2;
  const v=(u,h,s)=>pt(u,h,s*depth);
  function block(l,r,y,h,tint){
    for(const s of signs)quad(v(l,y,s),v(r,y,s),v(r,h,s),v(l,h,s),tint);
    for(const x of [l,r])quad(v(x,y,1),v(x,y,-1),v(x,h,-1),v(x,h,1),tint);
    for(const k of [y,h])quad(v(l,k,-1),v(r,k,-1),v(r,k,1),v(l,k,1),tint);
  }
  const top=S.edge-.085;
  const base=Math.min(...signs.flatMap(i=>signs.map(j=>{
    const [x,y,z]=v(u+i*w/2,0,j);
    return world.heightAt(x,z)-y;
  })))-.38;
  const neck=top-(abutment?1.44:1.78);
  block(u-w/2,u+w/2,base,neck,abutment?stone:0x696259);
  for(const s of signs){
    const extent=ends[s>0?1:0]+.34;
    const x=u+s*w/2,reach=extent-s*x;
    // Smooth transitions from vertical shaft into a broad cantilever.
    const profile=[[0,neck],[.028,neck+.19],[.083,neck+.35],[.17,neck+.45],
      [.54,top-.97],[.73,top-.86],[.86,top-.69],[.95,top-.42],[1,top]];
    for(let i=1;i<profile.length;i++){
      const [a,y]=profile[i-1],[j,h]=profile[i];
      const l=x+s*a*reach,r=x+s*j*reach;
      for(const k of signs)quad(v(l,top,k),v(r,top,k),v(r,h,k),v(l,y,k),stone);
      quad(v(l,y,1),v(r,h,1),v(r,h,-1),v(l,y,-1),shade);
      quad(v(l,top,1),v(r,top,1),v(r,top,-1),v(l,top,-1),rim);
    }
    // Curled ends wrap the bearings clear of the outside flange.
    const edge=extent-.12;
    const band=[[edge,top-.34,extent,top],[extent+.03,top+.5,extent+.32,top+.39],
      [extent+.08,top+1,extent+.41,top+.98],[extent+.08,.45,extent+.41,.45]];
    for(let i=1;i<band.length;i++){
      const [a,y,b0,k]=band[i-1],[c,h,f,g]=band[i];
      for(const n of signs)quad(v(s*a,y,n),v(s*b0,k,n),v(s*f,g,n),v(s*c,h,n),stone);
      quad(v(s*a,y,1),v(s*c,h,1),v(s*c,h,-1),v(s*a,y,-1),shade);
      quad(v(s*b0,k,1),v(s*f,g,1),v(s*f,g,-1),v(s*b0,k,-1),rim);
    }
    block(s*(extent-.5),s*(extent-.23),top,S.edge,plate);
    for(const pad of S.ribs)block(s*(pad-.21),s*(pad+.21),top,S.foot,web);
  }
  block(u-w/2,u+w/2,neck,top,stone);
}
