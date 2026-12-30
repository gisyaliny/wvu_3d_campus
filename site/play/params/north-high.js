// High St from Prospect towards Willey. s follows the original OSM tangent,
// t points across to the east (driver left), y is absolute USGS elevation.
// Local building axes have an additional small rotation for the facade fit.
export const northHigh={
  way_154926978:{
    anchor:[4,159.47,241.66,152.13,252.63],axis:[3.35,8.6,0],
    plan:[[0,0],[0,4.6],[.7,4.6],[.7,16.2],[14.35,16.2],[14.35,4.6],[14,4.6],[14,0]],
    // 6108, Aug 2026. Blue ribbed infill above the low shop, east
    // alley condenser and the fascia return; individual pitches inferred.
    return29:{rib:.194,sill:290.84,cap:293.93,blue:'#506794',
      unit:[5.41,290.91,.86,.66],raceway:289.64,post:4.15},
    shop:290.78,eave:294.05,ridge:299.06,dormer:297.9,
    panes:[[2.23,1.61],[6.3,2.28],[11.32,3.81]],door:3.74,
    notices:[[.83,288.13,.75,1.04,5],[3.74,287.84,.63,.44,6],[10.4,288.25,1.71,1.21,3],[12.27,288.04,1.71,.68,4]],
  },
  way_154926998:{
    anchor:[4,148.72,255,141.91,265.87],axis:[20.75,9.43,-.017],
    plan:[[0,0],[0,21.7],[10.96,21.7],[10.96,21.2],[15.53,21.2],[15.53,0]],
    roof:293.52,ridge:297.35,wing:290.74,door:2.47,
    // Sill level, clear height, clear width and centres along the street.
    windowRows:[[288.27,1.46,7.49,[10.87]],[291.08,1.47,1.93,[2.47,8,13.32]]],
    inset:.13,frame:.064,
    banner:{u:7.72,y:291.17,drop:2.31,width:.48,reach:.73},
    cornice:[[.16,.13,.29],[.044,.055,.52],[-.059,.057,.42]],
    // Summer view 6108, centre entrance with narrow sidelights.
    portal:{width:2.38,head:289.44,transom:287.72,cuts:[.293,.729]},
    // #6108, 1920x1080. Ray-plane intersections on the white street wall.
    // Depth, fastening clips and material finishes are inferred.
    fixtures:{number:[5.36,288.74,.39,.19],lights:[[.70,288.38],[4.45,288.42]],
      conduit:[.26,4.4,290.14],collars:[.66,1.83,3.06,4.12]},
    entry29:{sill:.056,step:1.28,frame:.036},
    shades:[.53,.74,.4,.78,.65,.51,.72],bins:[1.93,3.24],
  },
  way_1072475263:{
    anchor:[8,121.33,304.64,118.65,303.61],axis:[78.75,7.25,-.018],
    plan:[[0,0],[0,.86],[-4.98,.86],[-4.98,9.67],[-3.95,9.67],[-3.95,12.55],[24.6,12.55],[24.6,11.13],[27.4,11.13],[27.4,8.75],[28.86,8.75],[28.86,1.25],[27.4,1.25],[27.4,0]],
    roof:289.14,cap:289.8,pylon:290.3,split:285.05,
    portal:12.51,sideDoor:3.85,lights:[1.47,5.59,10.05],panel:{width:1.31,fastener:.068,joint:.018},posts:[-1.08,2.45],
    // From the full-height head to the glass and sill, in metres.
    reveals:{depth:.157,clear:2.26,sill:.069,entry:1.07,post:.052},
    frontBands:[[13.98,27.35,285.98,7],[19.54,27.35,282.03,4]],
    returnBands:[[.05,2.33,1],[5.36,10.79,3]],
    units:[[1.6,290.55],[5.5,290.75],[9.61,290.55],[13.52,290.55]],
  },
  way_492459004:{
    anchor:[4,136.14,301.42,117.31,330.32],axis:[71.91,20.81,-.013],
    plan:[[0,0],[0,3.1],[-3.45,3.1],[-3.45,9.74],[0,9.74],[0,12.55],[35.4,12.55],[35.4,0]],
    roof:[295.03,296.6],cap:296.85,service:289.14,columns:[1.15,3.82,8.73,11.4],
  },
};

// WVGISTC orthophoto endpoints in project metres. Same 11 separators
// and central spine as the R40 Blender survey, before local rotation.
export const lot={
  pad:[36.45,67.34,7.71,43.94],aisles:[43.18,59.55],
  row:[45.61,55.39,9.46,3.02,11],wall:[62.02,67.34,7.71,19.68],
  measured:[
    [[136.995,275.719],[136.755,286.594]],
    [[139.554,277.344],[139.267,288.281]],
    [[141.986,279.031],[141.853,289.969]],
    [[144.516,280.656],[144.401,291.594]],
    [[147.222,282.406],[147.087,293.344]],
    [[149.87,284.156],[149.654,295.031]],
    [[152.27,285.844],[152.296,296.594]],
    [[154.804,287.531],[154.834,298.219]],
    [[157.46,289.219],[157.243,299.719]],
    [[160.218,290.906],[159.662,301.281]],
    [[162.78,292.594],[162.34,301.594]],
    [[137.031,281.345],[162.281,297.962]],
  ],
};
export function parkingLocal([x,z]){
  const a=-.532253,b=.846585,q=a*a+b*b;
  x-=154.0873;z-=232.1418;
  return [(a*x+b*z)/q,(b*x-a*z)/q];
}
export const villa={id:'way_492459471',axis:[0,0,0],porch:[101.74,105.62,37.18,44.27,285.54],
  drum:[101.2,43.93,3.36,291.39],ridge:293.72,base:281.4};

export function northGrid({axis:[s,t,k]}){
  const a=-.532253,b=.846585;
  return (x,z)=>[154.0873+a*(s+x-k*z)+b*(t+z+k*x),232.1418+b*(s+x-k*z)-a*(t+z+k*x)];
}

export function fitNorthHigh(b){
  const p=northHigh[b.id];
  if(!p)return b;
  const r=b.sourceRing??b.ring,[n,x,z,a,c]=p.anchor;
  if(r.length!==n||x!==r[0][0]||z!==r[0][1]||a!==r[n-1][0]||c!==r[n-1][1])
    throw Error('Re-register North High '+b.id);
  const point=northGrid(p);
  return {...b,sourceRing:r,ring:p.plan.map(q=>point(...q))};
}
