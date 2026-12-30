// WVU Mountainlair. Metres in the campus survey frame. See docs/game/mountainlair.md.
// Explicitly guard every ordered corner. Indices refer to this exact OSM export.
export const footprint=[
  [97.45,25.91],[109.79,5.82],[85.21,-8.91],[96.93,-28.31],[136.52,-4.57],
  [128.76,8.27],[152.83,22.93],[154.93,26.18],[160.71,39.34],[146.67,62.51],
  [163.32,73.62],[164.25,74.24],[144.78,105.85],[142.96,104.49],[127.87,93.19],
  [124.9,96.86],[124.13,97.82],[118.79,94.21],[115.64,100.85],[69.16,70.31],
  [87.83,38.98],[83.36,35.64],[85.58,31.12],[91.12,22.07],
];
const [x0,z0]=footprint[0], [x1,z1]=footprint[1];
const length=Math.hypot(x1-x0,z1-z0);
const c=(z0-z1)/length,s=(x1-x0)/length;
export const toWorld=(u,v)=>[x0+c*u-s*v,z0+s*u+c*v];
export const toLocal=(x,z)=>[c*(x-x0)+s*(z-z0),-s*(x-x0)+c*(z-z0)];
export const mountainlairId='way_154926873';

// Absolute elevations. Slope coefficients fit dense roof returns, not the
// extents of the footprint. The edge closures beyond those returns are estimates.
const flat=(y,points)=>({y,points});
const slope=(u0,u1,v0,v1,intercept,gradient,points)=>({
  u0,u1,v0,v1,intercept,gradient,points,
  heightAt:u=>intercept+gradient*u,
});
export const roofs={
  north:flat(297.01,5795),central:flat(299.88,8633),hall:flat(303.98,17257),
  atrium:slope(-9,-.3,4.75,16.1,306.98976,.579656,1169),
  east:slope(52,81,9,40,327.0326,-.340561,9261),
};
// Clip the stepped roof surfaces against the complete local outline. These are
// empirical transition bands, separate from the footprint used for collision.
export const massing={
  northLimitV:-32, hallStartV:-2.5,
  eastBounds:{u:[52,82],v:[6.6,41.8]},
  edges:{north:[1,2,3,4],central:[0,5,6,7,8],east:[9,10,11,12,13],
    hall:[14,15,16,17,18,19],atrium:[20,21,22,23]},
};
// Stone column axes (v), obtained from the two separate clusters of returns.
export const entrance={
  frontU:-12.52,columnsV:[5,8.6,12.25,15.95],
  lintelY:292.495,copingY:301.70,plazaY:289.32,
  glazingU:-9.01,transomsY:[293.91,295.795,297.14,299.62],
  doorPairs:3,lightsPerBay:3,
  estimated:{thresholdY:289.55,doorU:-11.96,pairWidth:2.37,pairHeight:2.42,
    columnWidth:.49,columnDepth:.57,archRise:.244,archDepth:.667,
    canopyBackU:-9.1,canopyBackY:293.91},
};
export const wings={
  south:{edge:19,columnsV:[16,19.55,23.18,26.8,30.46,34.12,37.85,41.4,45.08],
    transomY:292.50,copingY:303.72,estimated:{columnWidth:.51,glassSetback:.66}},
  north:{edge:2,endWindows:2,estimated:{glazedFraction:.31,frameWidth:.36}},
};
export function mountainlairParams(building) {
  const ring=building?.sourceRing??building?.ring;
  if(building?.id!==mountainlairId||ring?.length!==footprint.length||
    !footprint.every(([x,z],i)=>Math.hypot(ring[i]?.[0]-x,ring[i]?.[1]-z)<.025))
    throw new RangeError('Mountainlair outline or vertex order changed. Re-register the survey frame.');
  const bays=entrance.columnsV.slice(1).map((v,i)=>{
    const start=entrance.columnsV[i],mid=(start+v)/2;
    return {start,end:v,pitch:v-start,center:toWorld(entrance.frontU,mid),
      door:toWorld(entrance.estimated.doorU,mid)};
  });
  return {outline:ring.map(p=>toLocal(...p)),roofs,massing,entrance,wings,bays,
    toWorld,toLocal,center:toWorld(entrance.frontU,(entrance.columnsV[0]+entrance.columnsV.at(-1))/2)};
}

// Always reconstruct from the surveyed source. The outer column line is an
// envelope for map and collision purposes, not a survey of the wall behind it.
export function calibratedMountainlairRing(building) {
  const {outline,entrance:e}=mountainlairParams(building);
  const ring=building.sourceRing??building.ring;
  const front=e.frontU-e.estimated.columnDepth/2;
  const low=e.columnsV[0]-e.estimated.columnWidth/2;
  const high=e.columnsV.at(-1)+e.estimated.columnWidth/2;
  const [u0,v0]=outline[22],[u1,v1]=outline[23];
  const join=u0+(u1-u0)*(low-v0)/(v1-v0);
  return [...ring.slice(0,21),toWorld(front,high),toWorld(front,low),toWorld(join,low),ring[23]]
    .map(([x,z])=>[x,z]);
}
