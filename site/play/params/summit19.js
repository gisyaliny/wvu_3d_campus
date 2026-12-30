// Surveyed local frame. The long street front faces negative v.
// U points NNW along University Avenue. V points WSW.
export const summit19={
  id:'way_106844512',origin:[-124.4,-377.2],sin:.298208,cos:.954501,
  podium:290.22,roof:317.03,
  // R20, 2018 USGS 1 m transects. At u=20 and u=26 the surface beyond
  // v=40.1 is a parking forecourt, not a podium extending as far as v=51.
  base:[[-1.22,-.57],[-1.22,32.36],[15.62,32.36],[15.62,40.13],
    [30.18,40.13],[30.18,35.40],[43.72,35.40],[43.72,-.57]],
  // West face #7223 and #7286. Nine open landings above a glazed lower bay,
  // recessed entrance and two brick piers. Opening depths estimated.
  well:{center:22.53,width:1.56,recess:1.26,glazed:293.17,landings:9},
  vestibule:{center:22.53,width:4.62,depth:1.72,sill:286.37},
  // Facing stone wall: class 1 crest at v=52.27, 52.94, 53.78 for u=6,20,32.
  // Ends continued across short occlusions but kept clear of side aisles.
  wall:[[5.8,52.22],[41,54.40]],crest:286.73,wallWidth:.52,
  // #519, north landing. LiDAR at u=45 climbs from y=288.3 at v=0
  // to 290.3 from v=4 through v=7. Extend to the local DEM at the toe.
  north:{u:43.72,width:1.99,foot:-.77,top:3.76,end:7.38,level:290.27,n:16},
  // Panorama 519, July 2026. Approximate extents on the street side.
  bed28:{extent:[34.5,42.87,-3.98,-.83],shrubs:[
    [35.4,-1.67,.61],[36.27,-1.94,.57],[37.3,-1.62,.72],[38.36,-1.53,.55],
    [39.75,-1.89,.67],[40.84,-1.84,.73],[41.82,-1.7,.55],[42.18,-2.62,.44]]},
  sign:[39.07,-3.21],bench:[37.22,-4.79],lamp:[40.91,-5.25],
  guard:[18.25,44],meter:[22,1.75],
  parking:[286.31,286.1],
  tower:[[-1.22,-.57],[-1.22,13.95],[15.62,13.95],[15.62,40.13],
    [30.18,40.13],[30.18,13.95],[43.72,13.95],[43.72,-.57]],
  levels:9,pairs:[0,2,4,0,4,2,0,6],
  plant:[[15.86,33.48,2.24,9.88,320.78],[20.51,26.84,9.88,17.78,322.04],
    [20.67,24,17.78,21.94,320.85],[11.84,15.86,4.36,7.98,319.84]],
  services:[[4.25,7.37,18,23,292.5],[8.8,10.72,21.18,26.36,293.49]]
};
export const summitPoint=(u,v)=>{
  const {origin:[x,z],sin:s,cos:c}=summit19;
  return [x-u*s-v*c,z-u*c+v*s];
};
