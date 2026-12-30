// Crossing's five storeys share the facade and skybridge datums. The shaft,
// flight layout and motion below are game estimates, not as-built drawings.
import {levels,bridge,toWorld} from './crossing.js';

export const floors=[levels.street,levels.estimatedSecond,levels.estimatedThird,levels.fourth,bridge.level];
export const rise=floors.at(-1)-floors[0];
export const frame=Math.atan2(28.3,37);
export const interiorLayer=17;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
function location([u,v],x,z){
  const [east,south]=toWorld(u+x,v+z);
  return {x:east,z:south};
}
function nearestFloor(y){
  let floor=1;
  while(floor<floors.length&&y>=(floors[floor-1]+floors[floor])/2)floor++;
  return floor;
}

export const lift={
  centre:[50.1,13.3],width:2.36,depth:2.32,height:2.59,opening:1.32,head:2.19,
  pause:.8,doorSeconds:1.17,ramp:1.55,velocity:2.18
};
const travel=rise/lift.velocity+lift.ramp,depart=lift.pause+lift.doorSeconds;
export const liftDuration=depart+travel+lift.doorSeconds;
export function liftSample(time,up=true){
  const elapsed=clamp(time,0,liftDuration);
  const t=clamp(elapsed-depart,0,travel),a=lift.velocity/lift.ramp;
  let height;
  if(t<lift.ramp)height=.5*a*t*t;
  else if(t>travel-lift.ramp)height=rise-.5*a*(travel-t)**2;
  else height=lift.velocity*(t-lift.ramp/2);
  const open=1-smooth((elapsed-lift.pause)/lift.doorSeconds)+smooth((elapsed-depart-travel)/lift.doorSeconds);
  const y=up?floors[0]+height:floors.at(-1)-height;
  const mode=elapsed<lift.pause?'waiting':elapsed<depart?'closing':elapsed<depart+travel?'moving':
    elapsed<liftDuration?'opening':'arrived';
  return {...location(lift.centre,0,.65),y,yaw:frame,pitch:.006,mode,open,up,
    floor:nearestFloor(y),progress:height/rise,done:elapsed>=liftDuration};
}

// Two flights per storey. Keep the outer walls inside the north stair tower.
// Tangent semicircles at the landings avoid snapping the camera by 180 degrees.
export const stair={centre:[-3.13,9.53],radius:.735,run:4.02,width:1.37,apron:1.55,
  lead:.72,risers:[15,13,14,13],walk:1.42,sprint:2.52};
const half=stair.run/2,arc=Math.PI*stair.radius;
export const flights=stair.risers.flatMap((n,i)=>[0,1].map(j=>{
  const index=i*2+j,dy=(floors[i+1]-floors[i])/2;
  return {index,sign:j?-1:1,base:floors[i]+j*dy,dy,n,height:dy/n,depth:stair.run/n,
    start:stair.lead+index*(stair.run+arc)};
}));
export const stairLength=flights.at(-1).start+stair.run+stair.lead;
export const steps=flights.reduce((n,f)=>n+f.n,0);
export function stairSample(distance,up=true){
  const d=clamp(distance,0,stairLength),s=up?d:stairLength-d;
  const index=clamp(Math.floor((s-stair.lead)/(stair.run+arc)),0,flights.length-1);
  const f=flights[index],along=s-f.start;
  const run=clamp(along,0,stair.run);
  const turn=index===flights.length-1?0:Math.max(0,along-stair.run);
  const theta=index*Math.PI+turn/stair.radius;
  const x=-stair.radius*Math.cos(theta);
  const z=turn?-f.sign*half-stair.radius*Math.sin(theta):f.sign*(half-along);
  const walked=flights.slice(0,index).reduce((sum,g)=>sum+g.n,0)+run/f.depth;
  const y=f.base+f.dy*run/stair.run;
  const onFlight=along>0&&along<stair.run;
  const incline=smooth(Math.min(run,stair.run-run)/.83);
  return {...location(stair.centre,x,z),y,yaw:theta+frame+(up?0:Math.PI),
    pitch:up?-.12+.18*incline:-.25-.32*incline,mode:onFlight?'flight':'landing',
    up,progress:d/stairLength,count:clamp(Math.round(up?walked:steps-walked),0,steps),
    stride:Math.sin(2*Math.PI*walked)*incline,floor:nearestFloor(y),done:d>=stairLength};
}
