// Red Brick 03 from the project's existing UCA library. The tile spans five
// stretchers (ten half-bond offsets), fourteen courses. Estimate from #5784;
// repeat for other walls unless measured locally. World units are metres.
export const brickModule=[.205*5,.068*14];
export const trimRange={desktop:[60,180],compact:[32,90]};

// Carry distance around the perimeter across corners, clipped roof panels
// and openings. Close the last seam by distributing the part-tile mismatch.
export function wallGrid(edges,base){
  const starts=[];
  let length=0;
  for(const e of edges){starts.push(length);length+=e.width;}
  const repeat=Math.max(1,Math.round(length/brickModule[0]));
  const density=length>0?repeat/length:1/brickModule[0];
  return (edge,offset=0)=>{
    const origin=starts[edge]+edges[edge].width/2+offset;
    const vertex=(u,y)=>[(origin+u)*density,(y-base)/brickModule[1]];
    const rect=(l,r,y,h)=>(s,t)=>vertex(s?r:l,t?h:y);
    return {vertex,rect};
  };
}
