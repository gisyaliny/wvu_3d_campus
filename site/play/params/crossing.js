// Evansdale Crossing. Metres, absolute elevations. See docs/game/crossing-calibration.md.
// Checked against the original ordered ring in region/wvu.gz.
export const crossingId='way_468562625';
export const footprint=[
  [-1535.4,-1346.5],[-1567.8,-1372.6],[-1552.6,-1392.7],[-1515.6,-1364.4],
  [-1512.1,-1359.5],[-1500.7,-1323.4],[-1521.4,-1314.8],
];
const [ox,oz]=footprint[2], [bx,bz]=footprint[3];
const length=Math.hypot(bx-ox,bz-oz);
const c=(bx-ox)/length,s=(bz-oz)/length;
// u follows edge 2, v runs inward from the long facade.
export const toWorld=(u,v)=>[ox+c*u-s*v,oz+s*u+c*v];
export const toLocal=(x,z)=>[c*(x-ox)+s*(z-oz),-s*(x-ox)+c*(z-oz)];
const feet=.3048;
export const bridge={start:[-1552.52,-1328.37],end:[-1534.62,-1344.88],
  // Original footway above is used only for filtering. See pilot-crossing.json.
  a:[-1550.657,-1326.350],b:[-1533.036,-1341.286],
  level:339.48,top:342.31,width:3.35,landing:[.98,4.42],
  roof:d=>Math.max(341.951-.016*d,341.714+.0247*d),rim:d=>342.331+.02425*d};
// Elevation tags in the published construction details plus observed window
// clusters. Intermediate floor levels are estimates, not surveyed floor slabs.
export const levels={
  street:1054*feet,storefrontHead:1066*feet,
  estimatedSecond:326.17,estimatedThird:330.49,fourth:1100*feet,
  brickCoping:335.99,deck:339.74,frontCap:340.22,shortCap:340.10,
  upperWindows:[[327.49,329.87],[331.75,334.15]],fourthWindow:[336.10,338.79],
  entranceCanopy:326.13,skybridge:bridge.level,
};
const plane=(bounds,base,rise,samples,residual)=>({
  bounds,base,rise,samples,residual,heightAt:v=>base+rise*v,
});
// OLS fits against the survey v axis, not a uniform flat extrusion.
export const roofs={
  reference:344.30,
  lounge:plane([8.5,44.5,7.2,24.35],343.88154,.021526434,9725,.03174),
  eaves:plane([4.25,44.5,3.35,7.2],344.81265,-.02845872,2755,.03316),
  core:plane([44.5,59.15,4.65,26.35],345.56569,.0191359,2588,.06611),
  coreCoping:346.28,stair:343.40,stairScreen:344.63,
  plant:{top:347.72,samples:560,units:[[46.8,49.65,14.2,23.5],[49.75,56.5,14.15,16.25]]},
};
// The convention here is v = intercept + slope * u. At the north end
// the two axes exchange roles. South returns use the original edge 4 frame.
const line=(intercept,slope,samples,rms)=>({
  intercept,slope,samples,rms,at:t=>intercept+slope*t,
});
export const walls={
  long:line(1.41563557,.01072362,1263,.1645),
  north:line(-1.4884942,-.01042273,187,.1212),
  stair:line(-4.65152361,-.000707135,105,.0887),
  stairFront:line(5.92403292,.00355728,62,.0353),
  stairBack:line(13.36802945,.04822321,22,.0399),
  lobby:line(4.0302995,.01422948,231,.1427),
  short:line(2.38248507,-.07605528,401,.1726),
};
export const facades={
  long:{edge:2,count:5,entranceBay:1,firstAxis:-.67,pitch:30*feet,
    street:{lights:4,windowWidth:1.94,grille:[.79,.896,1.002],uprights:[.26,.73],
      coping:0xbab8ac,awningBays:[4]}},
  short:{edge:4,count:3,start:10.45,entranceBay:1},
  stair:{edge:1,sign:{width:3.13,height:1.39,centerY:341.51}},
  rear:{edge:0,count:5},return:{edge:6,count:4},end:{edge:5,count:2,service:{door:5.9,width:1.16,height:2.33,
    joints:[3.2,9.51,18.22],vent:[14.1,334.82],screen:[11.4,20.2,3.18]}},
  estimated:{windowWidth:1.77,pier:1.76,lights:3,storefrontLights:5,
    glassBands:[[321.31,324.94],[326.25,329.67],[330.66,334.02],[335.03,338.41],[339.64,343.47]]},
};
function meet(horizontal,vertical) {
  const u=(vertical.intercept+vertical.slope*horizontal.intercept)/(1-horizontal.slope*vertical.slope);
  return [u,horizontal.at(u)];
}
function doorway([a,b],t) {
  const [x,z]=toWorld(...a),[qx,qz]=toWorld(...b);
  return {x:x+(qx-x)*t,z:z+(qz-z)*t,yaw:Math.atan2(z-qz,x-qx)};
}
export function crossingParams(building) {
  const ring=building?.sourceRing??building?.ring;
  if(building?.id!==crossingId||ring?.length!==footprint.length||
    !footprint.every(([x,z],i)=>Math.hypot(ring[i]?.[0]-x,ring[i]?.[1]-z)<.025))
    throw new RangeError('Evansdale Crossing footprint or corner order changed. Re-register edge 2.');
  const outline=ring.map(p=>toLocal(...p));
  const w=walls;
  const stair=[meet(w.stairBack,w.north),meet(w.stairBack,w.stair),
    meet(w.stairFront,w.stair),meet(w.stairFront,w.north)];
  const [au,av]=outline[4],[bu,bv]=outline[5],length=Math.hypot(bu-au,bv-av);
  function shortPoint(t){
    const depth=w.short.at(t);
    return [au+((bu-au)*t-(bv-av)*depth)/length,av+((bv-av)*t+(bu-au)*depth)/length];
  }
  // Keep the bridge anchor (point 0) and both rear returns. Inside the
  // street corner, follow the recessed entrance rather than the canopy.
  const q=[outline[0],[w.north.at(24.74),24.74],meet(w.long,w.north),[46.08,w.long.at(46.08)],
    outline[4],shortPoint(length),outline[6]];
  const joint=shortPoint(facades.short.start);
  const [left,right,,back]=roofs.core.bounds;
  const lobby=[[46.08,w.lobby.at(46.08)],[55.63,w.lobby.at(55.63)],[55.83,8.72],[right,10.56]];
  const core=[[left,w.lobby.at(left)],...lobby.slice(1),[right,18.54],[56.14,24.35],
    [50.06,back],[44.64,24.35],[40.53,24.35],[40.53,20.45],[left,20.45]];
  const perimeter=[q[0],q[1],...stair,q[2],q[3],...lobby,joint,q[5],q[6]];
  const edges={long:[q[2],q[3]],short:[joint,q[5]],end:[q[5],q[6]],rear:[q[0],q[1]],
    return:[q[6],q[0]],lobby:lobby.slice(0,2)};
  const axes={},doors={};
  for(const [name,edge] of Object.entries(edges)){
    const width=Math.hypot(edge[1][0]-edge[0][0],edge[1][1]-edge[0][1]);
    if(name==='lobby'){doors.lobby=doorway(edge,.5);continue;}
    const {count,pitch,firstAxis,entranceBay:j}=facades[name];
    const grid=Array.from({length:count+1},(_,i)=>pitch?firstAxis-edge[0][0]+pitch*i:width*i/count);
    axes[name]=grid;
    if(j!==undefined)doors[name]=doorway(edge,(grid[j]+grid[j+1])/(2*width));
  }
  const canopy={u:[46.79,54.92],v:[.16,w.lobby.at(50.855)],center:[doors.lobby.x,doors.lobby.z]};
  return {outline,perimeter,q,edges,axes,stair,core,lobby,joint,canopy,doors,roofs,levels,facades,bridge,toWorld,toLocal};
}

export function calibratedCrossingRing(building) {
  return crossingParams(building).perimeter.map(p=>toWorld(...p));
}
