// X east, Z south in the campus UTM frame. Local +u follows the first
// designated segment, +v points in. Metres, with absolute elevations.
function site(id,n,i,x,z,dx,dz){
  const len=Math.hypot(dx,dz),c=dx/len,s=dz/len;
  return {id:'way_'+id,n,i,
    point:([u,v])=>[x+c*u-s*v,z+s*u+c*v],
    local:([a,b])=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s]};
}
export const ridge={
  ...site(120256338,4,1,-122.4,-2201.3,38.4,-24.3),
  deck:355.09,canopy:350.25,door:34.11,
  air:[[3.96,34.1,3.25,7.1,357.36],[22.56,17.9,2.81,6.61,357.74],
    [17.3,35.2,5.37,4.9,357.82],[23.54,36,2.97,6.96,357.55],
    [31.78,41.46,6.43,3.06,357.8],[22.24,52.31,3.06,2.68,357.61]],
  posts:[[-5.94,31.37,.24],[-5.94,36.83,.24]]
};
export const urgent={
  ...site(586760796,6,3,999.7,-2155,27.8,12.9),
  wall:[[2,6.11],[26.48,6.11],[26.48,10.36],[36.58,10.36],[36.58,28.85],[2,28.85]],
  lip:[[1.28,5.41],[27.16,5.41],[27.16,9.64],[37.26,9.64],[37.26,29.55],[1.28,29.55]],
  crest:[[5.01,9.38],[23.36,9.38],[23.36,13.56],[33.5,13.56],[33.5,25.69],[5.01,25.69]],
  roof:344.16,eave:343.96,rim:346.68,
  posts:[[38.91,17.31,.26],[38.91,22.53,.26]]
};
export const willow={
  ...site(1241830064,7,2,142.8,-1899.3,52.1,-6.7),
  // The cloud covers a partly built deck only, with temporary plant.
  deck:347.3,pitch:3.59,shaft:[65,79.9],head:350.7,
  bridge:[[152.04,-1825.26],[125.32,-1823.23]],level:337.02,
  // Head of the west switchback, OSM 1294890118. Only the upper run is modelled.
  ramp:[[-28.6,73.12],[-28,85.06]],
  posts:[[-3.21,73.18,.31],[-3.21,75.57,.31],[-22.42,72.17,.31],[-22.42,74.57,.31],
    [-29.51,72.45,.18],[-27.77,72.39,.18],[-28.93,84.87,.18],[-27.13,84.82,.18]]
};
export const north={
  ...site(1241830023,4,3,-484.5,-2310.8,33.8,12.9),
  // Upper decks absent in the old surface model. Relative story heights
  // from west elevation. Do not use the original 336.1 m hillside as roof.
  deck:340.88,pitch:3.43,head:343.53
};
export const plaza={
  ...site(586713756,4,3,-872.4,-2106.6,25,-.2),
  wall:[[-2.12,7.58],[5.1,7.58],[5.1,9.41],[12.02,9.41],[12.02,7.58],
    [21.86,7.58],[21.86,39.17],[-2.12,39.17]],
  deck:323.72,front:324.05,portico:318.53
};
export const stacks={
  ...site(587350079,6,3,871.1,-2868.5,22,5.2),
  wall:[[3.78,10.14],[20.77,10.14],[20.77,28.86],[39,28.86],[39,72.55],
    [.18,72.55],[.18,28.86],[3.78,28.86]],
  // Parallel hipped stacks and smaller, lower end-gabled office.
  hips:[[-.41,16.86,362.59,365.51],[19.15,39.57,362.63,366.03]],
  office:356.37,top:359.28,ridge:10.59,posts:[[22.57,15.44,.204],[22.57,19.35,.204]]
};
export const health19Sites=[ridge,urgent,willow,north,plaza,stacks];
export const health19Blocks=health19Sites.flatMap(h=>
  (h.posts||[]).map(([u,v,r])=>[...h.point([u,v]),r]));
export function health19Site(b){
  const h=health19Sites.find(s=>s.id===b.id);
  if(h&&h.n===b.ring?.length&&Math.hypot(...h.local(b.ring[h.i]))<.16)return h;
}
export function health19Ring(b){
  const h=health19Site(b);
  return h?.wall?.map(h.point);
}

// The legacy DEM continues the ravine across the clinic. Parking returns
// around the walls are 339.5..339.8 m. Blend back before adjacent buildings.
export function fitHealth19Ground({x0,z0,terrain:{cols,rows,heights}}){
  for(let j=Math.max(0,Math.floor((-2232-z0)/4));j<rows&&z0+4*j<-2040;j++){
    for(let i=Math.max(0,Math.floor((907-x0)/4));i<cols&&x0+4*i<1090;i++){
      const [u,v]=urgent.local([x0+4*i,z0+4*j]);
      const d=Math.hypot(Math.max(0,-u-2)*.022+Math.max(0,u-43)*.062,
        Math.max(0,-v-4)*.027+Math.max(0,v-36)*.027);
      if(d>=1)continue;
      const k=i+j*cols;
      heights[k]+=(339.66-heights[k])*(1-d*d*(3-2*d));
    }
  }
}
