// Local x,z from Mapillary bearings, adjusted to the playable road edge.
// Heights and colours are approximations. See docs/game/beam-street.md.
// West wing roof, parapet, split on edges 9/22, light centres along
// OSM edges. Negative offsets denote paired lights. See beam15.md.
export const brooks={
  top:282.53,rim:283.34,cut:[12.1,9.99],ys:[268.14,272.25,276.36,280.47],
  bays:{10:[2.9],12:[2.32],13:[1.81],14:[2.14],
    16:[-2.25,-8.1],17:[3.15,6.16,9.17,12.18,-17.96,-23.5],
    19:[2.12,4.75,7.39,10.02],21:[1.18,4.16,7.15]},
  vents:[16,17,21],hydrant:[-136.74,-39.16],
  steps:[[-149.9,-98.2],[-142.37,-99.75],[-136.7,-100.95]],
  path:[[-149.3,-96],[-151.9,-108.12],[-159.24,-138.09],[-164.94,-150.08]],
  planters:[[-142.7,-98.45],[-137,-99.61]]
};
export const beamStreet={
  // west pole centres, crossarm height, attachment of the lower bundle
  poles:[
    [-171.3,-120,15,7.3],[-165.55,-91.1,15.7,7.2],[-164.2,-84.9,15.3,6.9],
    [-158.26,-61.8,16.1,5.34],[-151.82,-33.7,17.5,5.21],[-144.3,-.3,15.8,6.3],
    [-139.85,20.8,16.3,6.2],[-138.43,56.6,17.4,6.6],[-138.53,80.2,17.3,5.8],
    [-140.17,115,15.8,6.1],[-139.74,132,15.1,6.7]
  ],
  // streetside lamps and the two concrete return walls
  lights:[[-150.1,-24.4],[-149,-15.2],[-147.48,-11.3],[-144.5,5.7],[-141.7,18.3],
    [-139.5,35.2],[-140,45.6],[-139.6,63.8],[-139.95,75.6],
    [-117.7,68.7],[-115.34,77.7],[-110.3,81.4],[-110.5,90.2],[-110.8,100.6],
    [-110.3,112],[-114.6,124],[-143.1,117.2],[-142,108.3],[-161.5,-55.8]],
  walls:[
    [[-124.5,-15,267],[-128.66,-14.4,267],[-122.7,14.2,265.1],[-121.74,21.3,264.5]],
    [[-121,26.4,264],[-120.7,32,263.6],[-120.4,43.6,263.1],[-118.3,44,263.1]],
    [[-120.8,57.6,265.5],[-118,61.5,265.5],[-115.4,63.45,265.52]]
  ],
  wallLights:[[-125.1,-14.88],[-126.71,-4.02],[-124.9,4.7],[-123.25,12.6],
    [-121,31],[-119.8,58.35]],
  yellow:[[-146.05,-8.9],[-146.45,-10.6],[-146.86,-12.34],[-147.15,-13.5],[-147.47,-14.84]],
  blue:[-148.71,-16.62],
  plants:[[-155.1,-18.12,2.4,.71],[-158.71,-18.74,2.83,.9],[-161.52,-19.15,1.48,.76],
    [-151.87,-13.66,2.62,.84],[-151.48,-10.8,1.73,.88],[-150.62,-5.48,2.3,.74],[-149.81,-1.1,2.1,.93]],
  tree:[-129.89,-35.87],
  marks:[[-139.13,79.89],[-159.4,-63.6],[-140.85,-85.05],[-142.27,-92.3]],
  // OpenClaw 3817. Continuous rounded aggregate island, permanent
  // evergreen strip and grouped ribbon windows on the west elevation.
  hodges:{edge:2,rows:[268.95,273.04,277.13,281.22],
    groups:[[3.65,1.33],[6.04,1.33],[10.39,4.56],[14.77,1.33],[17.22,1.33],
      [21.66,4.62],[26.05,1.33],[28.51,1.33],[32.85,4.6],[37.25,1.33],[39.64,1.33],
      [44.06,4.58],[48.53,1.33],[51.02,1.33],[55.08,3.87]],
    entry:2.52,pines:[81.7,85.1,89.65,93.04,97.12,101.65,105.43,109.81,113.72,117.22]},
  island:[[-123.61,85.2],[-124.22,111.21],2.76],
  drains:[[-130.61,-2.95,.228],[-128.62,6.25,.212],[-138.27,20.1,.131],[-125.56,24.4,.118]],
  lid:[-143.44,14.74],
  railFoot:[[-149.47,-19.5],[-151,-25.4],[-152.71,-33.47]],
  steps:[[-122.05,58.93],[-118.31,56.56]],
  verges:[
    [[-149.3,-96],[-131.05,-14.4],[-120.28,-16.42],[-133.1,-99],0x637b46,0x425a34],
    [[-151.25,-96],[-133.05,-14.4],[-131.05,-14.4],[-149.3,-96],0xb7ab98,0xb6ad9c],
    [[-130.2,-15],[-122.3,21],[-121.5,20],[-128.7,-15],0x926f4b,0x92754d],
    [[-124.99,75.8],[-125.89,113.8],[-115,113.8],[-114.3,75.8],0x827b72,0x706967]
  ],
  planter:[[-113.34,79.78],[-114.13,108.8]],
  // end points from OSM building rings, normals point toward the pavement
  faces:[
    [[-141.49,80.68],[-145.79,27.53],266.92,16],
    [[-145.79,27.53],[-148.6,4.33],267.05,0],
    [[-108.25,135.49],[-105.73,76.77],267.32,17]
  ]
};
const {poles,lights,blue,yellow,tree,marks,walls}=beamStreet;
export const beamBlocks=[
  ...poles.map(([x,z])=>[x,z,.165]),...lights.map(([x,z])=>[x,z,.126]),
  [...blue,.21],[...tree,.33],[...brooks.hydrant,.17],
  ...yellow.map(p=>[...p,.089]),...marks.map((p,i)=>[...p,i===2?.75:.1])
];
for(const run of walls)for(let j=1;j<run.length;j++){
  const [x,z]=run[j-1],[a,b]=run[j],n=Math.ceil(Math.hypot(a-x,b-z)/.75);
  for(let i=0;i<n;i++)beamBlocks.push([x+(i+.5)*(a-x)/n,z+(i+.5)*(b-z)/n,.27]);
}

// Southern and northern ends have a vertical step back to the high wing.
export function brooksFace(k,f,i,low,end){
  if(i<9||i>22)return false;
  const p=f.point,w=f.width,b=f.box,h=brooks.rim,c=0xcfc0a8,dark=0x383433;
  let L=-w/2,R=w/2;
  const quad=(l,r,y,t,name='brick',z=0,color=0xf8dfcf)=>
    k.quad(name,p(l,y,z),p(r,y,z),p(r,t,z),p(l,t,z),color,(r-l)/1.4,(t-y)/1.4);
  if(i===9){
    quad(L,L+brooks.cut[0],low,end);L+=brooks.cut[0];
  }else if(i===22){
    quad(L+brooks.cut[1],R,low,end);R=L+brooks.cut[1];
  }
  const width=R-L,x=(L+R)/2,feature=i===19||i>=12&&i<=14;
  const band=(y,t,d,a)=>b(x,y,d/2,width+.03,t,d,a);
  quad(L,R,low,266.7,'brooksStone',0,c);
  band(266.67,.16,.18,c);
  if(brooks.vents.includes(i))b(L+1.31,266,.027,1.17,.39,.078,dark);
  let base=266.7;
  for(const [j,y] of brooks.ys.entries()){
    const H=j===3?2.08:2.47,top=y+H/2,floor=y-H/2;
    const material=feature&&j<3?'brooksStone':'brick';
    quad(L,R,base,floor,material,0,material==='brick'?0xf8dfcf:c);
    let left=L;
    for(const offset of brooks.bays[i]??[]){
      const u=L+Math.abs(offset),pair=offset<0||!j&&i===21&&offset>6;
      const W=pair?2.54:feature?1.57:1.37,l=u-W/2,r=u+W/2;
      quad(left,l,floor,top,material,0,material==='brick'?0xf8dfcf:c);
      k.quad('pane',p(l,floor,-.125),p(r,floor,-.125),p(r,top,-.125),p(l,top,-.125),
        0xbec7c2,1,1,k.windowUV(4));
      for(const a of [l,r])b(a,y,-.052,.065,H,.181,dark);
      if(pair)b(u,y,-.088,.075,H,.097,dark);
      b(u,top,-.056,W,.06,.178,dark);
      b(u,floor,-.038,W+.14,.092,.247,c);
      if(feature&&j<3){
        b(u,floor-.73,.011,W,1.38,.064,0x575654);
        b(l-.51,y,.073,.88,4.12,.18,c);
      }
      left=r;
    }
    quad(left,R,floor,top,material,0,material==='brick'?0xf8dfcf:c);
    base=top;
  }
  quad(L,R,base,h);
  band(270.18,.258,.135,c);
  band(279.01,.21,.38,dark);
  band(h,.16,.187,0x875846);
  return true;
}
