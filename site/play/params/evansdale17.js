// East/south survey frames. All roof heights are absolute metres.
// Block notation [west,east,north,south,top]. Apertures are photo estimates.
export const canady={
 id:'way_276916616',origin:[-1797,-1421],axis:[.9177,.3973],check:[31,-1826.1,-1397.2,-1832,-1393.5],
 drum:333.58,lobby:329.68,entry:322.91,upper:[1.15,3.2,21.3,340.77],
 stage:[-13.98,16.3,-28.45,-11.85,352.2],
 east:[21.8,57.75,-53,-11.12,337.35],
 back:[25.9,40.65,-65.1,-52.9,328.62],shop:[60.15,70.2,-65,-47.15,329.74],
 plant:[[39,57,-53,-45,339.54],[26,57.7,-45,-29,339.1]],
 ribbon:[[323,325.45],[328.31,329.96]],studio:[[321.6,322.63],[325.43,326.44]]
};
export const rec={
 id:'way_277481567',origin:[-1390,-1425],axis:[.887,-.46],check:[46,-1446,-1390.6,-1441,-1390.2],
 base:323.54,lobby:[-23.4,53,-12.4,23.5,329.16],
 east:[49,79.31,17.6,27.05,330.36],west:[-23.36,-10.6,22.5,53.25,328.89],
 // [start, end, peak station, crown, curvature, span start, span end]
 southCourt:[23.45,56.39,33.5,334.31,.00676,-10.72,64.44],
 northCourt:[-10.9,23.05,0,334.3,.00682,-46.6,18.5],
 pool:[-70,-14.6,-35,333.82,.007,-18,17.3],
 hoods:[[4.05,13.75,59.38],[39.95,49.66,59.67]],
 hoodRoof:[325.7,324.29],clerestory:[328.15,330.57,16],plinth:321.44,doors:[22,38]
};
export const museum={
 id:'way_586724413',origin:[-1702.5,-1526.2],axis:[.95,-.312],check:[8,-1656,-1541.5,-1663.5,-1563.9],
 hall:[0,43,-18.65,0,317.55],gallery:[.12,43,-21.4,-18.4,313.2],
 atrium:[17,36.5,-24.3,-17.9,317.14],ridge:[-18.6,-13,-7.65,321.08,.41],
 slots:[[17.9,18.5],[18.77,21.38],[22.4,23],[25.1,27.4],[30.1,35]],
 doors:[[13,16.8],[36.68,42.45]],parapet:[313.78,317.62]
};
export function survey17({origin:[x,z],axis:[a,b]}){
 const m=Math.hypot(a,b);
 return (u,v)=>[x+(a*u-b*v)/m,z+(b*u+a*v)/m];
}
