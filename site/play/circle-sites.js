// East-facing displays, in game metres. These are placements for the game,
// not data edits to the OSM survey. The same rectangles drive collision.
export const displays=[
  {id:'letters',x:6.15,z:-61.8,angle:1.352,width:4.8,depth:.86},
  {id:'historic-marker',x:40,z:-60,angle:1.204,width:1.96,depth:.63},
];
export function displayFootprint({x,z,angle,width,depth}){
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[
    x+(i*width*c+j*depth*s)/2,z+(-i*width*s+j*depth*c)/2,
  ]);
}
