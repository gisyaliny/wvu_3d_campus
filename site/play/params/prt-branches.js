// WVU PRT local switches. Ordered in the direction of travel, never by ID.
// stop.backing is the OSM stop_position on the relation, not a station centre.
// Endpoints are the last shared node before divergence and first after rejoin.
export const branches=[
  {station:1,side:1,relation:12316476,ends:[2858362945,1228645593],
    through:[545331745,243119882,907143120],
    stopping:[106846310,907143123,907143117,907143118,106846299],
    stop:{backing:8423604936,x:-80.87,z:31.09}},
  {station:1,side:-1,relation:6504062,ends:[1228645610,1228645563],
    through:[907143121,243119880,907143125],
    stopping:[106846298,907143119,907143115,907143116,907143122],
    stop:{backing:8423604935,x:-121.33,z:39.98}},
  {station:2,side:1,relation:12316476,ends:[153314502,153314513],
    through:[106922911],
    stopping:[243119878,907143111,907143110,907143109,335699212,907143108,335699213],
    stop:{backing:8423604933,x:-1572.78,z:-1294.09}},
  {station:2,side:-1,relation:6504062,ends:[1229438949,1229439591],
    through:[106922875],
    stopping:[106922842,907143107,907143106,907143105,907143104,335699216,335699214],
    stop:{backing:8423604934,x:-1553.62,z:-1328.8}},
];

// Local fit of the paired through tracks beyond each fixed 36 m boarding face.
// Negative/positive d refer to the Walnut/Health Sciences side of the station.
// Values are cross-track shifts in metres, positive to the route's right.
export const shoulderFit={
  1:[-1.27,-.26],
};

export function correctApproach(line,k,station){
  const correction=shoulderFit[station];
  if(!correction)return;
  const center=line[k],first=line[k-1],next=line[k+1];
  const dx=next.x-first.x,dz=next.z-first.z,len=Math.hypot(dx,dz);
  for(const sign of [-1,1]){
    for(let j=k+sign;line[j];j+=sign){
      const reach=Math.abs(line[j].d-center.d);
      if(reach>=54)break;
      if(reach<=18)continue;
      const t=(reach-18)/36;
      // C2 at each boundary. Leave the hall, platform and outer line fixed.
      const lateral=correction[sign<0?0:1]*(4*t*(1-t))**3;
      line[j].x-=lateral*dz/len;
      line[j].z+=lateral*dx/len;
    }
  }
}
