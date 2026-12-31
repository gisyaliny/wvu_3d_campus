// EPSG:26917 metres relative to the game's origin. u southeast, v southwest.
// Horizontal coordinates in this file use u,v. Heights are absolute elevations.
export const ercId='way_277604001', bennettId='way_754861226';
export const anchor=[-1069.8,-1428];
export const bearing=Math.atan2(.6,.8);
export function ercLocal([x,z]) {
  const dx=x-anchor[0], dz=z-anchor[1];
  return [.8*dx+.6*dz,.8*dz-.6*dx];
}
export function ercWorld(u,v) {
  return [anchor[0]+.8*u-.6*v,anchor[1]+.6*u+.8*v];
}
const surveyRing=[
  [95.4,.2],[0,0],[-.4,-8.7],[.1,-32.2],[26.4,-32.3],[26.44,-57.08],
  [21.3,-57.1],[21.9,-114.8],[21.62,-120.34],[21.26,-136.32],[27.4,-136.3],
  [27.44,-167.08],[60.82,-167.24],[60.9,-134.3],[51.54,-134.28],[51.56,-106.92],
  [70.78,-106.96],[70.52,-50.64],[65.44,-50.58],[65.34,-34.88],[95.62,-34.84]
];
// A footprint change invalidates side indices. Keep generic scenery in that case.
function checkedRing(b,expected) {
  if(b?.ring?.length!==expected.length)return null;
  const ring=b.ring.map(ercLocal);
  return ring.every(([u,v],i)=>Math.hypot(u-expected[i][0],v-expected[i][1])<.12)?ring:null;
}
const porches=[
  {id:'way_335698113',top:326.23,ring:[[-.4,-8.7],[0,0],[-17.24,.68],[-17.58,-7.94]]},
  {id:'way_587080690',top:330.02,ring:[[21.48,-125.86],[21.9,-114.8],[.64,-113.98],[.28,-124.96]]}
];
export const dormWindows={
  rows:9, bays:7, firstSill:330.10, storey:3.048, pitch:3.73,
  width:60*.0254, height:60*.0254, recess:.135,
  nameWidth:2.14,nameHeight:.79,nameBase:336.03
};
export const entry={
  leaves:4,leafWidth:1.05,leafHeight:2.18,transom:.49,canopy:3.12,
  // Distance along the original wall; underPorch entries already have cover.
  doors:[{side:0,along:47.7},{side:1,along:4.35,underPorch:true},
    {side:6,along:29.1},{side:8,along:2.72,underPorch:true}]
};
// Plan split inside the outer low-rise footprint. Higher areas are clipped
// against this same outline. The north connector has its own roof level.
// Side numbers follow the outline. Lobed: ends that run on round a convex corner.
export const podium={
  baseRoof:327.78, canopy:327.68, pier:5.5, vaults:7,
  arched:{6:8,16:3},                      // glazed bays under vaults, depth over the roof
  stone:[0,1,2,3,10,11,12,19,20],         // fieldstone below the windows
  lobed:{0:[1,1],1:[1,0],2:[0,1],3:[1,0],10:[0,1],11:[1,1],12:[1,0],19:[0,1],20:[1,1]},
  terrace:{side:2,from:8.55,floor:324.55,deep:4.4},
  zones:[
    {bounds:[20,-107,72,-57],top:328.66,wall:0xc9c2b4},
    {bounds:[-1,-32.2,97,1],top:329.65},
    {bounds:[30,-107,60,-32.2],top:329.65},
    {bounds:[20,-168,62,-107],top:330.04}
  ]
};
// Measurements after rotating each cloud about its centre by +0.0145 rad.
// Boxes [u0,v0,u1,v1,top] below use offsets in the individual tower frame.
// The open half of each plant level is a louvred enclosure, not a solid cap.
const south={wallSpan:31.36,angle:-.0145,house:[-8.06,1.47,8.05,9.98,361.70],
  court:[-8.06,-10,8.05,1.47,361.64]};
const north={wallSpan:31.36,angle:-.0145,house:[-9.96,-8.03,-1.48,8.03,361.69],
  court:[-1.48,-8.03,9.95,8.03,361.63],plant:[2.15,-2.55,5.46,2.36,360.73]};
export const halls=[
  {...south,name:'Bennett',u:14.18,v:-14.64,width:31.72,depth:31.70,roof:356.75,racks:[]},
  {...south,name:'Lyon',u:77.84,v:-15.59,width:31.69,depth:31.65,roof:356.75,
    racks:[[-7.68,-7.63,-5.27,2.82,363.94],[5.65,-7.6,7.96,2.94,363.94]]},
  {...north,name:'Braxton',u:44.97,v:-87.61,width:31.75,depth:31.71,roof:356.73,
    annex:[-1.34,-12.08,6.04,-8.03,361.05],racks:[[-9.95,-8.02,-1.54,8.01,364.38]]},
  {...north,name:'Brooke',u:44.08,v:-148.70,width:31.76,depth:31.72,roof:356.74,
    house:[-9.96,-8.03,-1.48,8.03,361.68],annex:[1.97,8.03,9.52,11.91,360.95],
    racks:[[-9.94,-8,-5.22,-6.86,363.65],[-9.96,2.21,-9.02,7.21,363.65],[9.04,-7.68,9.94,-2.13,363.65]]}
];
export function towersParameters(buildings) {
  const find=id=>buildings.find(b=>b.id===id);
  const erc=find(ercId),outline=checkedRing(erc,surveyRing);
  if(!outline)return null;
  const covers=porches.map(p=>({...p,ring:checkedRing(find(p.id),p.ring)})).filter(p=>p.ring);
  const skip=new Set([ercId,...covers.map(c=>c.id)]);
  if(find(bennettId))skip.add(bennettId);
  return {erc,outline,covers,halls,podium,entry,dormWindows,skip};
}
