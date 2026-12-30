import {northGrid} from './north-high.js';

// Metres along edge 1 from its first vertex, inward, then absolute elevation.
// Envelope measured on USGS returns. Window and arch sizes are estimates.
export const wesley={
  id:'way_117906332',
  // u0, u1, v0, v1, eave, roof rise. North annex to south tower.
  blocks:[[-3.5,30.75,.7,24.8,294.35,0],[30.75,69.3,.75,25.1,290.12,9.93],
    [35.9,42.65,-.37,4.3,290.15,2.9],[43.65,48.1,.09,5,293.53,0],
    [51.9,62.6,.48,25.6,292.73,5.01],[64,70.4,-.1,6.3,304.1,9.35],
    [22.38,30.36,-.13,1.45,293.63,2.26]],
  spine:[56.55,12.8,296.35,17.4,16.65,5.01,7.42,7.31],
  // Mapillary 1376257106328164, 379968577946681 and 884034280178356.
  // u along street, sill level, span, opening height, spring-to-crown.
  annex:[-.39,5.25,10.93,16.61,21.11],sills:[286.98,291.14],
  arches:[[39.28,283.7,2.54,5.68,1.28],[57.25,282.56,5.25,7.64,2.48]],
  doors:[[26.37,283.42,3.26,6.76,1.61],[45.875,282.89,2.22,4.04,1.14]],
  hedges:[[31.4,.01,2.02],[42.58,-.71,2.06],[49.08,-.38,2.09],[65.32,-.8,1.96]],
  // Planted strips, Area 20 and south court. Distances in the same
  // u,v system as the building, including negative offsets north of it.
  beds:[[30.56,35.95,-.97,.85],[35.95,43.6,-1.36,-.34],[48.14,64,-1.43,.77],[64,70.4,-1.26,.01]],
  board:[33.33,-.11],pipes:[35.41,43.21,50.98,63.65],
  stems:[32.57,35,35.62,38.21,39.45,40.83,62.88,66.77,67.99,68.77],
  guard:[-16.05,-5.62,.24],utility:[-23.21,2.45],
  court:[69.34,77.31,6.35,22.95],steps:[70.4,76.3,3.09,280.91],
};

// Willey Street corner, elevations from the local USGS point cloud.
// Depth starts at edge 2 (Willey) and increases towards the rear.
export const corner={id:'way_154927000',store:282.51,awning:283.86,
  eave:289.19,ridge:291.55,porch:286.11,upper:[-6.9,7.55,3.93,12.56],
  gable:[-1.88,5.94,1.15],front:[[-7.25,3.49],[-3.51,1.03],[-1.98,1.08],[1.15,3.03],[6.91,3.58]],
  placards:[[-3.51,2.99,.69,.29],[5.35,3.03,1.08,.41]],ladder:-1.58};

// Missing strip between 154927000 and 154927026. USGS roof edge,
// two street doors and a projecting double-faced sign in photo 320037941024176.
export const salon={axis:[120.81,-28.49,0],w:7.22,d:14.72,cornice:283.71,ridge:288.61,
  doors:[2.92,4.22],glass:[[1.28,1.52],[5.91,2.11]],
  next:[[122.18,-40.48],[122.97,-28.56]],awning:[283.32,285.65,2.94]};
export const salonBlock={ring:[[0,0],[0,salon.w],[salon.d,salon.w],[salon.d,0]].map(q=>northGrid(salon)(...q))};

// Chemistry Research Building east wing. OSM face 3, south wing on
// face 4. 2024 images 404069332189543 / 337640802519571.
export const chemistry={id:'way_118545855',wing:14.4,roof:302.38,plant:308.49,
  east:[[162.823,210.794],[148.719,233.702]],
  // The west connector adjoins Clark Hall. Clip both overlapping OSM
  // endpoints to the party wall plus a single collision-radius margin.
  west:[[97.669,180.055],[94.236,185.231]],linkRoof:301.46,
  cladding:300.73,base:289.82,head:299.86,piers:[9.12,16.03,22.94],
  glazing:[7.38,10.89,14.24,17.8,21.15,24.63],
  lights:[292.24,295.09,295.94,297.8,298.46,299.34],
  vents:[[292.9,2.71],[296.04,1.46],[298,1.01]]};

export function fitChemistry(b){
  const r=b.sourceRing??b.ring;
  if(r.length!==8||r[3][0]!==165.22||r[3][1]!==212.37||r[4][0]!==150.45||r[4][1]!==234.84)
    throw Error('Re-register Chemistry east face');
  const ring=r.slice();
  // The fitted face is 2.869 - .029644u m inside OSM edge 3 (118 returns).
  ring.splice(3,2,...chemistry.east.map(p=>p.slice()));
  [ring[0],ring[7]]=chemistry.west.map(p=>p.slice());
  return {...b,sourceRing:r,ring};
}

export function fitWesley(b){
  const r=b.sourceRing??b.ring,[[x,z],[a,c]]=r.slice(1,3);
  if(r.length!==4||x!==133.67||z!==255.92||a!==91.89||c!==320.68)throw Error('Re-register Wesley edge');
  const l=Math.hypot(a-x,c-z),u=(a-x)/l,v=(c-z)/l;
  const plan=[[-3.5,.7],[22.38,.7],[22.38,-.13],[30.36,-.13],[30.36,.7],
    [35.9,.7],[35.9,-.37],[42.65,-.37],[42.65,.09],[48.1,.09],[48.1,.48],[64,.48],
    [64,-.1],[70.4,-.1],[70.4,6.3],[69.3,6.3],[69.3,25.1],[-3.5,24.8]];
  return {...b,sourceRing:r,ring:plan.map(([s,t])=>[x+u*s-v*t,z+v*s+u*t])};
}
