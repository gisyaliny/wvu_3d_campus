import {registeredHall} from './circle.js';
import {fitWesley,wesley,chemistry,fitChemistry} from './wesley.js';
import {fitNorthHigh} from './north-high.js';
import {calibratedWiseRing,wiseId,wiseParameters} from './wise-library.js';
import {realign48} from './lots48.js';
import {path49} from './reynolds49.js';
import {calibratedMountainlairRing,mountainlairId,mountainlairParams} from './mountainlair.js';

// Model branches within 17 m of the surveyed entrance clusters instead
// of stretching tall tree cards across the doors.
export function entranceTrees(buildings){
  const sites=[];
  for(const b of buildings){
    if(b.id===wiseId)for(const {door} of wiseParameters(b).entries)sites.push(door);
    if(b.id===mountainlairId)sites.push(mountainlairParams(b).center);
  }
  return (x,z)=>sites.some(([u,v])=>Math.hypot(u-x,v-z)<17);
}

// Apply before rendering, map selection, pathfinding and locomotion. Preserve
// original coordinates for the survey readers. Never change the OSM export.
export function registerBuilding(b){
  if(b.id===wesley.id)return fitWesley(b);
  if(b.id===chemistry.id)return fitChemistry(b);
  const correct=b.id===wiseId?calibratedWiseRing:b.id===mountainlairId?calibratedMountainlairRing:null;
  if(correct)return {...b,sourceRing:b.sourceRing??b.ring,ring:correct(b)};
  return registeredHall(fitNorthHigh(b));
}

export function registerPath(road){
  road=path49(realign48(road));
  // The mapped trail ran through the hut beside the pylon of the substation line.
  if(road.points.some(p=>p[0]===-1648.02&&p[1]===-1032.79))
    return {...road,points:road.points.map(p=>p[0]===-1648.02&&p[1]===-1032.79?[-1642.6,-1037]:p)};
  if(road.kind!=='footway')return road;
  const p=road.points.at(-1);
  if(p[0]===84.33&&p[1]===29.62)
    return {...road,points:[...road.points.slice(0,-1),[80.09,27.44]]};
  if(p[0]===36.88&&p[1]===-82.6&&road.points.at(-2)?.[0]===50.65)
    return {...road,points:[...road.points.slice(0,-1),[45,-94.8],[40.18,-81.38]]};
  return road;
}

// Two canopy estimates have trunk centres inside the corrected walls.
export const outsideHalls=([x,z])=>!(x===-47.25&&z===-87.75||x===-17.75&&z===-44.25);
