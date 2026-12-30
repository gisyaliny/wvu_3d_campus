import {brooksFrame} from './brooks.js';

// Brooks service end, metres in brooksFrame. Sources #2455 + #3405,
// 2018 3DEP. A camera residual is not an independent dimension check.
export const service={
  west:.73,face:60.6,returnU:48.68,
  bays:[4.38,7.46,10.71,14.16],widths:[1.18,1.21,1.22,1.24],
  jamb:.071, inset:.16, lowerBar:.46,
  opening:[10.71,270.68,274.18,2.04],insetDoor:.25,
  stone:[2.92,274.67,1.81,277.87], lights:[8.57,12.86,273.19],
  // North screen returns south along the east edge of the loading bay.
  enclosure:[60.61,67.85,13.20,16.15,272.75,.30],
  // Entrance screen is a closed L-section. Distribute 20 full repeats.
  screenTiles:20,
  parking:[[60.6,270],[63,269.78],[68,269.57],[72,269.52],[75,269.56],
    [80,269.62],[83,269.72],[86,269.94],[89,270.21],[94,270.36],[99,270.46]],
  walkEdge:22.5,rampEdge:5.90,
  drains:[[77.61,12.83,.64,.43],[75.71,19.12,.39,.33]],
  // Only the visible short turn of paint beside the grass is constrained.
  // #3405's far bays land outside the loading pad in the calibrated frame.
  stripe:[[70.32,22.48],[74.52,22.09],[74.72,22.47]]
};
export function northCorner(r,p){
  r[21]=p(service.returnU,.92);
  r[22]=p(service.face,service.west);
}
export function serviceLevel(u,v){
  const rows=service.parking;
  let i=1;
  while(i<rows.length-1&&u>rows[i][0])i++;
  const [a,h]=rows[i-1],[b,t]=rows[i];
  return h+(t-h)*Math.max(0,Math.min(1,(u-a)/(b-a)))+
    Math.max(0,Math.min(1,(10-v)*.43))*(.018+.072*Math.max(0,Math.min(1,(74-u)/2)))+
    Math.max(0,v-16)*.013;
}

// Sub-grid pavement over the low DEM edge next to the retaining wall.
export function serviceSurface({courtBank:b},sample){
  if(!b)return sample;
  return (x,z)=>{
    const g=sample(x,z);
    if(x< -137||x> -105||z> -97||z< -152)return g;
    const u=(x-b.x)*b.c+(z-b.z)*b.s,v=(z-b.z)*b.c-(x-b.x)*b.s;
    const alpha=Math.min(1,(u-58.9)/1.65,(100-u)*.25,(v-5.3)*1.7,(22.5-v)*.5);
    return alpha<=0?g:g+alpha*Math.max(0,serviceLevel(u,v)-g);
  };
}
export function fitService(data,hall){
  const {terrain:{cols,heights},x0,z0,courtBank:{x,z,c,s}}=data;
  // Adjust only existing 4 m cells. Include the cells under the ramp, stop
  // before the grade falls away west of the brick retaining wall.
  for(let i=Math.floor((-136-x0)/4);i<=(-104-x0)/4;i++)
    for(let j=Math.floor((-151-z0)/4);j<=(-94-z0)/4;j++){
      const dx=x0+4*i-x,dz=z0+4*j-z,u=c*dx+s*dz,v=c*dz-s*dx;
      if(u<58.9||u>101||v<4.8||v>22.85)continue;
      const a=i+cols*j;
      heights[a]=serviceLevel(u,v);
    }
  const [a,b,l,r,,thick]=service.enclosure,p=brooksFrame(hall.ring);
  for(let i=0;i<=16;i++)data.streetObjects.push([...p(a+(b-a)*i/16,r),thick*.5]);
  for(let i=0;i<7;i++)data.streetObjects.push([...p(b,l+(r-l)*i/7),thick*.5]);
}
