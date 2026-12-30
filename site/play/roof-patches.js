import {campusRoofs} from './params/campus-roofs.js';

// Roof mass only. A return above the roof does not tell us what equipment,
// if any, it houses. Do not add invented machinery or ducts.
export function buildRoofPatches(data,{box},low,skip){
  for(const b of data.buildings){
    if(skip?.has(b.id))continue;
    const record=campusRoofs[b.id];
    if(!record||b.gable||Math.abs(record[0]-b.base-b.height)>.02)continue;
    const [level,patches]=record;
    for(const [x,z,w,d,yaw,top] of patches){
      const h=top-level;
      box(x,level+h/2-.03,z,w,h+.06,d,0x91877d,yaw);
      box(x,top-.059,z,w+.12,.118,d+.12,0x777776,yaw);
      if(!low){
        box(x,level+.09,z,w+.063,.212,d+.063,0x605c57,yaw);
        box(x,top-.28,z,w+.055,.058,d+.055,0x817a74,yaw);
      }
    }
  }
}
