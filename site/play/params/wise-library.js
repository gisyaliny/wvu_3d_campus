// Survey calibration only. Heights are absolute metres, not storeys.
// See docs/game/wise-library.md for sample windows and registration limits.
export const wiseId='way_118545858';
const footprint=[
  [11.78,218.25],[12.72,210.66],[14.58,206.23],[18.65,200.78],[23,195.7],
  [27.98,192.76],[30.32,194.88],[34.28,188.08],[36.12,189.13],[56.02,200.58],
  [55.97,200.67],[68.24,207.72],[103.32,227.9],[98.2,236.72],[93.19,233.83],
  [80.55,255.64],[83.99,257.62],[80.53,263.6],[78.84,266.5],[32.66,239.93],
  [31.99,241.08],[13,229.29],[15.35,226.43],[13.11,224.58],[15.34,220.59],
];

// Unregistered lidar coordinates in the OSM-based (u,v) frame. Each slab
// records [uMin,vMin,uMax,vMax], accepted altitude band, count and median.
export const wiseSurvey={
  origin:[589675,4387791],crs:'EPSG:26917',source:'data/lidar.npz',check:'output/survey/cloud9.npy',
  slabs:{
    west:{bounds:[1,-6,15,16],band:[301.5,303.8],n:3374,y:302.65},
    upper:{bounds:[16,-6,44,34],band:[308,308.7],n:8774,y:308.27},
    wise:{bounds:[52,-7,74,39],band:[301.75,302.55],n:4826,y:302.07},
    ends:{bounds:[74,-7,86,40],band:[297.2,297.8],n:2153,y:297.48},
    stacks:{bounds:[57,2,80,30],band:[313.5,313.92],n:2883,y:313.65},
    headhouse:{bounds:[59,3,78,29],band:[315.1,317.8],n:2910,y:316.25},
    eastStep:{bounds:[79,22,86,30],band:[316.1,317.7],n:437,y:317.11},
    crown:{bounds:[62,8,76,22],band:[319.98,320.6],n:653,y:320.04},
    northPlant:{bounds:[22,0,36,12],band:[309.2,309.8],n:788,y:309.51},
    southPlant:{bounds:[22,18,36,32],band:[309.2,309.8],n:796,y:309.50},
  },
  // Roof edge on the University Avenue side, 80 bins of 40 cm.
  bow:{center:[31.109,15.084],radius:34.609,radialSd:.141},
  // Cross-section medians at successive one-metre strips, 5 < v < 25.
  skylight:{firstU:39.5,spacing:1,profile:[305.06,305.02,305.50,305.80,306.23,306.43,306.54,306.55,306.44,306.26,305.84,305.52,305.26]},
  // Approximate horizontal fit of scan edges to the walkable map. This is
  // deliberately separate from the georeferencing of both original sources.
  registration:{du:-4.6,dv:7.55},
};

const axis=Math.atan2(footprint[12][1]-footprint[7][1],footprint[12][0]-footprint[7][0]);
const {du,dv}=wiseSurvey.registration;
const dx=-du*Math.cos(axis)+dv*Math.sin(axis);
const dz=-du*Math.sin(axis)-dv*Math.cos(axis);

function calibratedState(id,ring) {
  const matches=(x,z)=>ring?.length===footprint.length && footprint.every(([u,v],i)=>
    Math.hypot(ring[i]?.[0]-u-x,ring[i]?.[1]-v-z)<=.05);
  if(id===wiseId && matches(0,0))return false;
  if(id===wiseId && matches(dx,dz))return true;
  throw new Error('Wise Library footprint or vertex order changed. Re-register the survey.');
}

// Translate the collision shell as a unit. Preserve all original vertices
// and avoid accumulating offsets when a merged region is passed in again.
export function calibratedWiseRing(building) {
  const ring=building.sourceRing ?? building.ring;
  const moved=calibratedState(building.id,ring);
  return ring.map(([x,z])=>moved?[x,z]:[x+dx,z+dz]);
}

export function wiseParameters(building) {
  const ring=building.ring;
  const calibrated=calibratedState(building.id,ring);
  const [x0,z0]=ring[7];
  const theta=Math.atan2(ring[12][1]-z0,ring[12][0]-x0);
  const c=Math.cos(theta),s=Math.sin(theta);
  const local=([x,z])=>[(x-x0)*c+(z-z0)*s,(z-z0)*c-(x-x0)*s];
  const world=([u,v])=>[x0+u*c-v*s,z0+u*s+v*c];
  const plan=ring.map(local);
  const {slabs,skylight}=wiseSurvey;
  const register=([u,v])=>[u+du,v+dv];
  // Force the radius through the two mapped end points, instead of copying
  // the raw scan centre or subdividing each of the five unequal chords.
  const [a,b]=plan[0],[h,k]=plan[5];
  const chord=Math.hypot(h-a,k-b),radius=wiseSurvey.bow.radius;
  const rise=Math.sqrt(radius**2-(chord/2)**2);
  const cx=(a+h)/2+(b-k)*rise/chord,cz=(b+k)/2+(h-a)*rise/chord;
  const start=Math.atan2(b-cz,a-cx),span=2*Math.asin(chord/(2*radius));
  const arc=t=>[cx+radius*Math.cos(start+span*t),cz+radius*Math.sin(start+span*t)];
  // Widths from cloud envelopes, window rhythm and details estimated from
  // street photographs. Keep all exposed base walls on the collision ring.
  const bow={
    arc,center:[cx,cz],radius,span,segments:40,
    bays:10,pitch:span*radius/10,
    lower:{sill:284.04,head:289.98,widthFraction:.58,mullions:1},
    middle:{sill:291.52,head:295.39,widthFraction:.53,mullions:1},
    ribbon:{sill:297.21,head:301.23,groups:5,lightsPerGroup:6,reveal:.34},
    cornice:{bottom:301.53,top:303.27,projection:.71},
  };
  const block=(bounds,y)=>({bounds,y});
  const surveyed=(u1,v1,u2,v2,y)=>block([...register([u1,v1]),...register([u2,v2])],y);
  const parts={
    downtown:{y:slabs.west.y,floors:5,upper:surveyed(17.3,-3.55,43.33,33.66,slabs.upper.y),
      plant:[surveyed(24.35,2.37,34.23,9.4,slabs.northPlant.y),surveyed(23.98,20.69,33.86,27.91,slabs.southPlant.y)]},
    atrium:{frontY:slabs.ends.y,backY:slabs.ends.y,
      profile:skylight.profile.map((y,i)=>[skylight.firstU+i*skylight.spacing+du,y]),
      vRange:[5.11+dv,25.67+dv],ribs:13},
    wise:{y:slabs.wise.y,endsY:slabs.ends.y,endEdges:[12,16,17],
      stacks:surveyed(58.82,3.23,78.16,28.6,slabs.stacks.y),
      headhouse:surveyed(64,6,76,24,slabs.headhouse.y),
      eastStep:surveyed(79.06,23.42,85.69,29.52,slabs.eastStep.y),
      crown:surveyed(66.16,12.54,73.06,19.52,slabs.crown.y)},
  };
  // The upper volume wraps around the skylight. Its northwest edge also
  // retreats toward the corners, unlike the bounding rectangle.
  parts.downtown.upper.plan=[
    [22,-3.55],[43.33,-3.55],[43.33,4.8],[39.5,5.11],[39.5,25.67],
    [43.33,26.1],[43.33,33.66],[21.1,33.66],[18.6,26],[16.9,16],
    [17.3,8],[19.9,0],
  ].map(register);
  // The eastern upper extension falls outside the OSM notch. Bound its
  // overhang in the render envelope rather than enlarging ground collision.
  const east=parts.wise.eastStep.bounds;
  east[2]=Math.min(east[2],plan[16][0]);
  east[0]=parts.wise.stacks.bounds[2];
  const facades={
    bow,
    north:{material:'brick',piers:[0,8.3,17.5,26.7,35.9],pairedLights:3,
      sillY:[285.6,289.77,293.94,298.11],height:2.7},
    wise:{material:'brick',lintel:'limestone',pitch:3.35,windowWidth:2.02,
      readingRoom:[292.04,298.6],stackSills:[303.05,306.47,309.89]},
  };
  const entries=[
    {name:'Downtown Campus Library',u:4.34,view:[34,168],width:5.72,height:2.64,canopy:1.74,sign:[4.21,.41]},
    {name:'Wise Library',u:46.7,view:calibrated?[81.8,195.1]:[75,196],width:4.8,height:2.54,canopy:1.15,sign:[2.62,.37]},
  ].map(p=>{
    const door=world([p.u,0]);
    const yaw=Math.atan2(door[0]-p.view[0],p.view[1]-door[1]);
    return {...p,door,yaw,approach:world([p.u,-1.2]),evidence:'estimated'};
  });
  return {id:wiseId,frame:{theta,local,world,register,calibrated},plan,parts,facades,entries};
}
