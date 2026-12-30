import {detail21} from './look21.js';

// Display controls in metres. Only generated envelopes and ordinary
// district buildings opt in. Distances to the nearest footprint bounds
// are shared by all of a building's parts, including external instances.
export const lod22={
  cell:144,step:2,margin:detail21.margin,limit:detail21.hazeLimit,
  desktop:detail21.desktop,touch:detail21.touch,
  // Keep fitted roof corners and slopes. Only remove redundant inline
  // vertices when the deviation in all three dimensions is under 2 mm.
  inline:.002,mediumWall:-.112,mediumPane:-.074,mediumSill:.018,farWindow:.072,
  nearTile:54,midTile:112
};
export const throughMiddle=-2,shared=-1;
export function active(tier,part){
  return tier<3&&(part===shared||part===tier||part===throughMiddle&&tier<2);
}
export function nextBand(distance,current,low,levels=true,limit=lod22.limit){
  const [near,mid]=low?lod22.touch:lod22.desktop;
  const exit=(at,i)=>distance>at+(current>i?-lod22.margin:lod22.margin);
  if(exit(limit,2))return 3;
  if(!levels)return 0;
  return exit(mid,1)?2:exit(near,0)?1:0;
}
export const zone=(x,z)=>Math.floor(x/lod22.cell)+','+Math.floor(z/lod22.cell);
