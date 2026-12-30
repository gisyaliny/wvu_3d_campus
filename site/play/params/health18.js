// Plan distances in metres. Each frame is tied to the source OSM corner,
// +u along the reference wall, +v into the building. See health18.md.
function datum(id,n,at,x,z,dx,dz){
  const L=Math.hypot(dx,dz),c=dx/L,s=dz/L;
  const point=([u,v])=>[x+c*u-s*v,z+s*u+c*v];
  const local=([a,b])=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s];
  return {id:'way_'+id,n,at,point,local};
}
export const family={
  ...datum(1135546099,9,3,-286.4,-1668.2,55,5.2),
  garden:339.09,walk:342.99,ridge:357.49,eave:350.72,
  // ridge drift against OSM, approx 1 in 45
  gable:[[12.14,.08],[11.32,37.08]],cross:[[11.86,12.52],[55.22,13.49]],
  blueBays:[24.2,31.35,38.55,45.75,52.95],front:11.87,
  westBays:[9.89,12.44,17.15,19.78,24.39,27.02,31.77,34.32],
  stair:[6.23,34.61,1.59,44],
  posts:[[9.17,-2.39],[14.57,-2.39]]
};
export const executive={
  ...datum(96945496,5,3,-1180.8,-2139.3,131.3,18.7),
  roof:326.81,
  // Porch centrelines from north corner, opposite sides use the same v.
  west:[3.03,26.94,49.49,68.94,88.39,110.92],
  east:[30.55,69.03,114.47],
  plant:[[14.1,24],[14.1,41],[14.1,55.3],[11.12,94.4],[11.12,109.65]],
  eastWall:v=>35.68+.0095*(v-15.7),
  posts:[]
};
for(const side of ['west','east'])for(const v of executive[side]){
  const west=side==='west',u=west?-2.6:executive.eastWall(v)+2.5;
  const width=west&&v===executive.west[3]?3.59:2.29;
  for(const dir of [-1,1])executive.posts.push([u,v+width*dir]);
}
// 2019 imagery and the EPT survey predate this tower. Use the 2022 design,
// nine floors and 2026 views for approximate elevations, not the old DEM roof.
export const kids={
  ...datum(1135527599,26,11,-10.7,-2112.8,24.4,-13.7),
  podium:349.36,top:377.38,entrance:7.84,canopy:338.69,
  // Footway 1229003730 runs inside the southern overhang.
  lobby:[-63.28,36.14],clearance:340.26,
  ward:[[-65.8,-43.1],[-61.3,-62],[-50.3,-59.2],[-49.9,-54.5],
    [-33.8,-51.7],[-33,-55.4],[-20.9,-53.3],[-20,-45.7],[-23.2,-28.6],
    [-27.4,1.2],[-32.1,36.74],[-61.25,35.48]],
  accents:[0xc43852,0xe49732,0xf5d047,0x9bb349,0x418baf,0x8a658c],
  posts:[[.78,5.68],[.78,9.98],[.78,11.65]]
};
export const health18Sites=[family,executive,kids];
export const health18Blocks=health18Sites.flatMap(h=>h.posts.map(p=>
  [...h.point(p),h===family?.34:h===kids?.102:.13]));
export function health18Site(b){
  const h=health18Sites.find(q=>q.id===b.id);
  if(h&&b.ring?.length===h.n&&Math.hypot(...h.local(b.ring[h.at]))<.16)return h;
}
export function health18Ring(b){
  if(health18Site(b)===kids)return [
    ...b.ring.slice(0,16),kids.point(kids.lobby),...b.ring.slice(21)
  ];
}
