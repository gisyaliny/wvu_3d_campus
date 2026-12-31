// Stopping tracks at Beechurst. Through trips stay on the common centreline and
// pass below the platforms; trips that begin or end here use the loops.
import {tracks51,berths51,running51} from './params/beechurst51.js';
const lane=1.65,lerp=(a,b,t)=>a+(b-a)*t;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*t*(10+t*(6*t-15));};

/** Even spacing and rounded corners through hand-measured or fitted points. */
export function curve(points,step=.8,passes=10){
  const p=points.map(([x,z,y=running51])=>[x,z,y]),d=[0];
  for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const n=Math.max(2,Math.round(d.at(-1)/step));let j=1,out=[];
  for(let i=0;i<=n;i++){
    const s=d.at(-1)*i/n;while(j<p.length-1&&d[j]<s)j++;
    const t=(s-d[j-1])/(d[j]-d[j-1]);out.push(p[j].map((v,k)=>lerp(p[j-1][k],v,t)));
  }
  for(let k=0;k<passes;k++)out=out.map((q,i)=>i&&i<n?q.map((v,m)=>(out[i-1][m]+2*v+out[i+1][m])/4):q);
  return out;
}
export const centre51=Object.fromEntries(Object.entries(tracks51).map(([k,p])=>[k,curve(p)]));
const near=(line,[x,z])=>line.reduce((k,p,i)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(line[k][0]-x,line[k][1]-z)?i:k,0);

/** Follow one track, then change to the next where they meet. */
export function joined(...parts){
  let out=parts[0];
  for(const next of parts.slice(1)){
    // The end inside the other track decides which of the two is cut.
    const head=next[0],i=near(out,head),tail=out.at(-1),j=near(next,tail);
    const a=Math.hypot(out[i][0]-head[0],out[i][1]-head[1]),b=Math.hypot(next[j][0]-tail[0],next[j][1]-tail[1]);
    out=a<=b?[...out.slice(0,i),...next]:[...out,...next.slice(j+1)];
  }
  return curve(out,.8,8);
}
const atX=(line,x)=>line.reduce((k,p,i)=>Math.abs(p[0]-x)<Math.abs(line[k][0]-x)?i:k,0);

/** Track between a berth and the common line. `side` is the direction of travel along the route. */
export function stoppingLeg(route,stop,points,side,ahead,reach=[30,170]){
  const arc=[0];
  for(let i=1;i<points.length;i++)arc.push(arc[i-1]+Math.hypot(...points[i].map((v,k)=>v-points[i-1][k])));
  const length=arc.at(-1),[ex,ez]=points.at(-1),way=ahead?1:-1;
  // Distance on the common line where the wheels of both tracks coincide.
  let span=0,best=Infinity;
  for(let d=reach[0];d<reach[1];d+=.25){
    const p=route.sample(stop.d+way*d);
    const e=Math.hypot(p.x+side*lane*Math.cos(p.yaw)-ex,p.z+side*lane*Math.sin(p.yaw)-ez);
    if(e<best){best=e;span=d;}
  }
  const line=points.map(([x,z,y],i)=>{
    const back=length-arc[i],mix=smooth(back/24);
    if(mix===1)return [x,z,y];
    const p=route.sample(stop.d+way*(span-back));
    return [lerp(p.x+side*lane*Math.cos(p.yaw),x,mix),lerp(p.z+side*lane*Math.sin(p.yaw),z,mix),lerp(p.y,y,mix)];
  });
  function sample(d){
    // Same speed as the common line at the switch, at rest at the berth.
    const t=d/span,s=Math.min(length-1e-6,d+(length-span)*t*(2-t));
    let lo=0,hi=arc.length-1;while(hi>lo+1){const m=lo+hi>>1;if(arc[m]<=s)lo=m;else hi=m;}
    const f=(s-arc[lo])/(arc[hi]-arc[lo]),q=line[lo].map((v,k)=>lerp(v,line[hi][k],f));
    const tangent=i=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
      return [Math.atan2(b[0]-a[0],a[1]-b[1]),Math.atan2(b[2]-a[2],Math.hypot(b[0]-a[0],b[1]-a[1]))];};
    const [ya,pa]=tangent(lo),[yb,pb]=tangent(hi);
    return {x:q[0],z:q[1],y:q[2],yaw:ya+wrap(yb-ya)*f,pitch:lerp(pa,pb,f)};
  }
  return {line,length,span,sample,ahead};
}

export function createBeechurstRoute(route){
  const stop=route.stations[1],C=centre51;
  const cut=(line,x,after)=>{const i=atX(line,x);return after?line.slice(i):line.slice(0,i+1);};
  // Direction +1 runs towards Health Sciences. Each leg starts at its berth.
  const legs={
    in1:joined(C.east.slice(0,near(C.east,C.s45[0])+1),cut(C.s45,berths51.south)).reverse(),
    out1:joined(cut(C.n8,berths51.north,true),C.east.slice(near(C.east,C.n8.at(-1))+1)),
    'in-1':joined(C.west.slice(0,near(C.west,C.n8[0])+1),cut(C.n8,berths51.north)).reverse(),
    'out-1':joined(cut(C.s45,berths51.south,true),C.west.slice(near(C.west,C.s45.at(-1))+1)),
  };
  const leg=(...a)=>stoppingLeg(route,stop,...a);
  const made={in1:leg(legs.in1,1,false),out1:leg(legs.out1,1,true),'in-1':leg(legs['in-1'],-1,true),'out-1':leg(legs['out-1'],-1,false)};
  /** Centreline pose of a trip, moved to the loops when it stops here. */
  function pose(p,from,to){
    if(from!==1&&to!==1)return p;
    const side=to>from?1:-1,arriving=to===1,l=made[(arriving?'in':'out')+side];
    const d=Math.abs(p.d-stop.d);
    if(d>=l.span)return p;
    const q=l.sample(d),turn=arriving?Math.PI:0,yaw=wrap(q.yaw+turn);
    // rail.position() adds the 1.65 m lane offset.
    return {...p,x:q.x-lane*Math.cos(yaw),z:q.z-lane*Math.sin(yaw),y:q.y,yaw,pitch:arriving?-q.pitch:q.pitch,branch:true};
  }
  const all=Object.values(C);
  function clear(x,z,r=0){
    if(x< -152||x> -72||z< -50||z>106)return true;
    if(x> -124&&x< -76&&z> -4&&z<56)return false;
    const rr=(r+2.6)**2;
    return all.every(line=>line.every(p=>(p[0]-x)**2+(p[1]-z)**2>rr));
  }
  /** Side of the common line where a loop runs beside it, so no rail between. */
  const lined=Object.fromEntries([-1,1].map(side=>[side,[]]));
  for(let d=-170;d<=170;d++){
    const p=route.sample(stop.d+d),c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    for(const side of [-1,1]){
      let gap=Infinity;
      for(const line of [C.east,C.west])for(const [x,z] of line){
        const u=(x-p.x)*c+(z-p.z)*s,v=(z-p.z)*c-(x-p.x)*s;
        if(Math.abs(v)<.7&&u*side>0)gap=Math.min(gap,u*side);
      }
      lined[side].push(gap);
    }
  }
  const open=(d,side)=>{const i=Math.round(d-stop.d+170);return lined[side][i]<5.3;};
  // Passing vehicles run below the platforms: the chase camera stays at this height there.
  const low={from:stop.d-38,to:stop.d+40,height:2.1};
  return {pose,clear,open,low,legs:made,centres:C};
}
