// Horizontal survey frame shared with the platform group. Dimensions in metres.
// x = local right, z = back toward Walnut. Heights in roof fits are absolute.
const roof=(angle,x0,x1,z0,z1,y,count,rms)=>({angle,x0,x1,z0,z1,y,count,rms});
export const platforms=[
  {id:'prt-walnut',side:1,offset:.5,half:12.4,top:4.28,color:0x848784,
    roofs:[roof(.293,3.356,15.142,-14.621,10.248,274.85,3785,.049)]},
  {id:'prt-beechurst',side:1,offset:-3,half:16.5,top:4.09,color:0x35434d,
    roofs:[roof(-.308,-20.025,18.303,-7.662,6.984,274.48,7732,.042),
      roof(-.314,-13.257,11.604,-29.228,-17.547,274.48,3918,.044)]},
  {id:'prt-engineering',side:-1,offset:4.8,half:17,top:4.575,color:0x945445,
    roofs:[roof(.010,-19.866,20.431,-8.832,8.929,342.56,12092,.058),
      roof(-.004,-11.810,16.135,19.172,27.095,342.69,3677,.059)]},
  {id:'prt-towers',side:-1,offset:-3,half:14.5,top:4.407,color:0x36434c,
    roofs:[roof(-.019,-18.390,23.996,-23.368,-7.283,327.72,9077,.039),
      roof(-.012,-10.147,16.817,4.943,21.050,327.73,5029,.039),
      roof(-.026,-3.624,9.578,9.237,16.810,328.64,1657,.037)]},
  {id:'prt-health-sciences',side:1,offset:-2.3,half:16,top:3.963,color:0xd6d8d5,
    roofs:[roof(-.015,.920,16.963,-16.183,10.770,344.65,4546,.041),
      roof(-.005,5.098,12.686,-7.202,1.578,345.57,854,.045)]},
];

// Ground posts sit inside the fitted eaves, outside the passenger approach.
// These centres are estimated. They control both rendering and collision.
const supports=[
  [[11,-8],[16.6,-8.6],[10.9,10]],
  [[-17,-1],[-17,9],[14,-10],[-11,-2],[-17,-21],[-17,-15],[-9,-24],[-8,-18]],
  [[16.64,7.3],[16.64,-7.3],[-16.64,7.91],[-16.64,-7.3],[-10,25],[10,25],[8,19.7],[-8,19.7]],
  [[-15.9,-21.1],[15.9,-21.1],[15.9,-9.5],[-15.9,-9.5],[14.75,6],[14.75,18.3],[-8.11,6.54],[-8.11,18.3]],
  [[14.79,-14.5],[14.79,8.77]],
];

export function stationPoint(s,x,z) {
  const c=Math.cos(s.yaw),d=Math.sin(s.yaw);
  return [s.x+c*x-d*z,s.z+d*x+c*z];
}

// Estimated pedestrian connections in the station frame. Do not relabel
// these lines as surveyed OSM geometry. Keep simulated gate and exit fixed.
export const stationPaths={
  'prt-walnut':[
    // Offset 4.06 m toward the station from Chestnut St (way 160696695).
    {width:2.20,line:[[10.808,22.154],[27.51,-28.146]]},
    {width:2.52,line:[[13.28,.5],[19.31,.5]],apron:true},
  ],
  'prt-towers':[
    // Pass outside the canopy piers to entrance 3428067343, the last
    // vertex of the concrete footway 335698278.
    {width:2.38,line:[[-13.28,-3],[-19.25,-3],[-19.25,-20.55],
      [-18.2,-22.94],[-16,-23.83],[2.56415,-23.82627]]},
  ],
};
export function corners(r){
  const {angle,x0,x1,z0,z1}=r,c=Math.cos(angle),s=Math.sin(angle);
  return [[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([u,v])=>[c*u-s*v,s*u+c*v]);
}

// Separate approach, card reader and landing. The approach stays registered
// to rail.js and remains reachable even with the station solids enabled.
export function stationLayout(s,i,side=platforms[i].side,offset=platforms[i].offset){
  const p=platforms[i];
  const lift=[8.35,2.29,1.842,2.095],gate=[8.58,-.66,1.22,3.54];
  const walls=[[9.96,-3.164,5.16,.214],[9.96,3.437,5.16,.214]];
  const piers=[];
  for(const sign of [-1,1])for(let j=-3;j<=3;j+=2)piers.push([5.242*sign,j*(p.half-.48)/3,.786,.786]);
  const stair=[8.409,-6.558,2.162,8.211];
  const columns=supports[i].map(([x,z])=>[x,z,i===2?.67:.379,i===2?.67:.379]);
  const solids=[...piers,...columns,...[lift,gate,...walls,stair].map(([x,z,w,d])=>[side*x,z+offset,w,d])];
  const [x,z]=stationPoint(s,side*13.85,offset);
  return {...p,side,offset,x,z,yaw:s.yaw-side*Math.PI/2,lift,gate,walls,piers,columns,solids};
}
export function stationObstacles(stations){
  return stations.flatMap(s=>{
    const params=platforms.findIndex(p=>p.id===s.id);
    if(params<0)return [];
    return stationLayout(s,params).solids.map(([x,z,w,d])=>({
      ring:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>stationPoint(s,x+a*w/2,z+b*d/2)),
    }));
  });
}
