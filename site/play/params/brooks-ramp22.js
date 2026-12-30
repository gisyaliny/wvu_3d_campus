// Local north and east in Brooks Hall's survey frame. Heights are absolute
// metres. 3DEP readings and photographic estimates in docs/game/access22.md.
import {service,serviceLevel} from './brooks-north22.js';
const n=Math.hypot(7.41,35.83),c=-7.41/n,s=-35.83/n;
export const northPoint=(u,v)=>[-119.29+c*u-s*v,-39.96+s*u+c*v];
export const ramp={
  face:service.face,sill:service.opening[1],door:service.opening[0],head:62.46,
  // Two runs with a near-level intermediate landing.
  profile:[[62.46,270.68],[68.27,270.20],[70.25,270.16],[75.55,269.70]],
  wall:[5.20,5.95,80.39,270.90],divide:7.86,side:9.46,walkEnd:79.88,
  stepEnd:63.99,steps:5,foot:269.87,outer:service.enclosure[3]-.11,
  rail:[1.01,.84,.44],railEnd:8.02,bin:[63.15,9.92,.61,.68],
  // Low retaining edges, upper outline estimated from point clusters.
  bed:[[84,11.72],[84.34,11.06],[85.55,9.72],[86.51,7.78],[87.31,6.12],
    [89.6,5.83],[90.19,11.80],[85.49,12.83],[84.42,12.55]],
  tree:[87.54,10.12,270.4,4.01],crown:[1.04,9,.38],stakes:[.36,1.88]
};
const R=ramp,clamp=t=>Math.max(0,Math.min(1,t));
export function runLevel(u){
  const points=R.profile;
  for(let i=1;i<points.length;i++){
    const [a,y]=points[i-1],[b,h]=points[i];
    if(u<=b)return y+(h-y)*clamp((u-a)/(b-a));
  }
  return points.at(-1)[1];
}
// A continuous supporting surface for both sloping runs and the short
// flight. End the raised strip flush with the parking pad on three sides.
export function rampLevel(u,v,ground){
  if(u<R.face||v<R.wall[1]||u>R.walkEnd||v>R.outer)return ground;
  const foot=R.profile.at(-1)[0];
  if(u<=R.head)return R.sill;
  if(v<R.divide&&u<=foot)return runLevel(u);
  if(v>=R.divide&&v<R.side&&u<=R.stepEnd)
    return R.sill+(R.foot-R.sill)*(u-R.head)/(R.stepEnd-R.head);
  const walk=Math.max(serviceLevel(u,v)+.046,ground+.015);
  const high=R.foot+(walk-R.foot)*clamp((u-R.stepEnd)/3.6);
  const top=high+(runLevel(foot)-high)*clamp(1-Math.abs(u-foot)/1.3)*clamp(1-(v-R.divide)/.62);
  return ground+(top-ground)*clamp(1-(v-R.side)/.80)*clamp((R.walkEnd-u)/1.27);
}
export function rampSurface(base){
  return (x,z,y)=>{
    const h=base(x,z,y);
    if(x<-132||x>-115||z<-123||z>-99)return h;
    const a=x+119.29,b=z+39.96;
    return rampLevel(a*c+b*s,b*c-a*s,h);
  };
}
export function prepareBrooksRamp(data){
  if(!data.region?.inset||!data.courtBank)return;
  const add=points=>data.blockers.push({ring:points.map(p=>northPoint(...p))});
  const rect=(a,b,v,w)=>add([[a,v],[b,v],[b,w],[a,w]]);
  const [a,b,end]=R.wall,[u,v,l,d]=R.bin;
  rect(R.face,end,a,b);
  rect(R.head-.03,R.profile.at(-1)[0]+.06,R.divide-.055,R.divide+.055);
  rect(R.head-.025,R.stepEnd+.05,R.side-.045,R.side+.045);
  rect(R.head-.045,R.head+.08,R.side,R.outer);
  rect(u-l/2,u+l/2,v-d/2,v+d/2);
  rect(R.walkEnd-.06,R.walkEnd+.06,b,R.railEnd);
  add(R.bed);
}
