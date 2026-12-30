import {healthLocal,healthWorld,healthSites,matchesHealthFootprint} from './health-sciences.js';

const site=healthSites[1], front=site.south.front;
const [l,r,t,b,cap]=front.gate;
const gap=front.gateOpening/2,mid=front.centre;

// The piers frame a covered vehicle lane and an unobstructed pedestrian axis.
// [u,v,width,depth,cap] in the surveyed hospital frame.
export const rubyPiers=[
  ...front.piers,
  ...[l+1.1,r-1.1].map(x=>[x,112.35,.94,.94,344]),
  ...[[l,mid-gap],[mid+gap,r]].map(([a,c])=>[(a+c)/2,(t+b)/2,c-a,b-t,cap]),
  ...[14.1,62.95].map(x=>[x,112.35,.84,.84,344]),
  ...[14.1,24.5,52.6,62.95].map(x=>[x,119.75,.23,.23,336.3]),
];

function footprints(){
  return rubyPiers.map(([x,z,w,d])=>({ring:[[-1,-1],[1,-1],[1,1],[-1,1]]
    .map(([a,b])=>healthWorld(site,x+w*a/2,z+d*b/2))}));
}

// Ground medians along the kerb, walk and building line, columns every 10 m
// from u=-10. Interpolate across the occluded space under the main canopy.
const profiles=[
  [106,332.41,332.42,332.46,332.42,332.37,332.36,332.36,332.36,332.39,332.33,332.36],
  [110,332.24,332.20,332.18,332.30,332.29,332.29,332.30,332.29,332.34,332.22,332.31],
  [114,331.80,331.84,331.73,331.89,332.15,332.20,332.21,332.22,332.35,332.30,332.31],
  [118,331.40,331.30,331.53,331.70,331.95,331.98,332.02,332.04,332.31,332.47,332.42],
  [122,330.93,331.10,331.40,331.62,331.81,331.95,331.99,332.04,332.19,332.56,332.60],
  [126,330.69,330.91,331.37,331.75,331.73,331.85,332.09,332.23,332.28,332.66,332.81],
  [130,330.55,330.68,331.10,331.31,331.51,331.66,332.04,332.26,332.40,332.56,332.88],
  [134,330.5,330.59,330.82,331.05,331.29,331.67,331.87,332.12,332.39,332.65,332.84],
];
const clamp=x=>Math.min(1,Math.max(0,x));
function grade(u,v){
  const x=clamp((u+10)/100)*10,k=Math.min(9,Math.floor(x));
  const y=clamp((v-106)/28)*7,j=Math.min(6,Math.floor(y));
  const at=row=>row[k+1]*(1-x+k)+row[k+2]*(x-k);
  return at(profiles[j])*(1-y+j)+at(profiles[j+1])*(y-j);
}

export function rubyPlaza({terrain:{heights,cols,rows},width,depth,x0,z0},buildings){
  const b=buildings.find(b=>b.id===site.id);
  if(!b?.sourceRing||!matchesHealthFootprint(site,b))return {blocks:[],keep:()=>true,walk:r=>r};
  const dx=width/(cols-1),dz=depth/(rows-1);
  // The west sidewalk of the adjacent medical school has its own survey.
  // Its elevations must follow the same grid as the hospital forecourt.
  const hsc=healthSites[0],door=hsc.westDoor;
  if(door&&matchesHealthFootprint(hsc,buildings.find(v=>v.id===hsc.id))){
    const [low,mid,high]=door.walkY;
    for(let j=Math.max(0,Math.floor((-2174-z0)/dz));j<rows&&z0+j*dz< -2142;j++)
      for(let i=Math.max(0,Math.floor((-387-x0)/dx));i<cols&&x0+i*dx< -348;i++){
        const x=x0+i*dx,z=z0+j*dz;
        const dist=Math.hypot(Math.max(-372.09-x,x-door.x,0),z+2158.34);
        const k=j*cols+i,fall=clamp((15-dist)/11);
        const y=low+(mid-low)*clamp((x+372.09)/4.29)+(high-mid)*clamp((x+367.8)/4.86);
        heights[k]+=fall*(y-heights[k]);
      }
  }
  const [cx,cz]=healthWorld(site,40,120);
  const i0=Math.max(0,Math.floor((cx-x0-80)/dx)),j0=Math.max(0,Math.floor((cz-z0-80)/dz));
  for(let j=j0;j<rows&&z0+j*dz<=cz+80;j++)for(let i=i0;i<cols&&x0+i*dx<=cx+80;i++){
    const [u,v]=healthLocal(site,x0+i*dx,z0+j*dz);
    const blend=clamp(Math.min((u+24)/14,(104-u)/14,(v-91)/12,(150-v)/16));
    if(!blend)continue;
    const k=j*cols+i;
    heights[k]+=blend*(grade(u,v)-heights[k]);
  }
  // Avoid masking scanned trees outside the paved drop-off.
  const keep=([x,z])=>{
    if(Math.abs(x-cx)>42||Math.abs(z-cz)>42)return true;
    const [u,v]=healthLocal(site,x,z);
    return u<12||u>65||v<105||v>130;
  };
  const walk=road=>{
    if(road.kind!=='footway'||road.points.length!==2)return road;
    const [a,b]=road.points.map(p=>healthLocal(site,...p));
    if(Math.hypot(a[0]-39.39,a[1]-110.29)>.05||Math.hypot(b[0]-38.91,b[1]-130.28)>.05)return road;
    return {...road,points:[healthWorld(site,mid,front.wall+.94),healthWorld(site,mid,129.9),road.points[1]]};
  };
  return {blocks:footprints(),keep,walk};
}

// The aerial land-cover mask mistakes the entrance piers for two tree
// crowns. Restore just the apron under the measured canopies, behind roads.
export function paintRubyApron(ctx,buildings){
  if(!buildings.some(b=>b.id===site.id&&b.sourceRing))return;
  ctx.save();
  ctx.translate(...site.frame.origin);ctx.rotate(-site.frame.angle*Math.PI/180);
  ctx.fillStyle='#ccbda9';
  ctx.fillRect(12,104.7,53,22.7);
  ctx.fillStyle='#c7b69f';ctx.fillRect(l-1,127.4,r-l+2,3.3);
  ctx.fillStyle='#55423932';
  for(const [u,v,w,d] of rubyPiers){
    ctx.beginPath();ctx.ellipse(u,v,w*.76+.28,d*.75+.32,0,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
