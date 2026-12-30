// Metres relative to a fixed, ordered survey edge. u increases along the
// facade (left from outside), v goes into the building, y is absolute.
// Compare with tools/survey_circle.py. The archive itself stays unchanged.
export const woodburn={
  id:'way_154524440',edge:7,vertices:37,sourceKey:1756892081,
  // The eaves project about 0.55 m. Keep the recessed links between wings.
  plan:[
    [-9.45,5.89],[-9.45,7.08],[-6.55,7.08],[-6.55,5.89],[-5.73,5.89],
    [-5.73,4.89],[1.355,4.89],[1.355,1.75],[6.885,1.75],[6.885,4.89],
    [13.97,4.89],[13.97,5.89],[14.79,5.89],[14.79,7.08],[17.69,7.08],
    [17.69,5.89],[29.18,5.89],
    [29.18,14.945],[32.305,14.945],[32.305,20.595],[29.18,20.595],
    [29.18,29.81],[17.69,29.81],[17.69,28.69],
    [14.79,28.69],[14.79,29.81],[13.97,29.81],[13.97,30.72],[6.88,30.72],
    [6.88,33.82],[1.36,33.82],[1.36,30.72],[-5.73,30.72],[-5.73,29.81],
    [-6.55,29.81],[-6.55,28.69],[-9.45,28.69],[-9.45,29.81],[-20.94,29.81],
    [-20.94,20.595],[-24.185,20.595],[-24.185,14.945],[-20.94,14.945],[-20.94,5.89],
  ],
  // eaves and roof slopes between them, in local u / v
  // u0, u1, v0, v1, break, ridge, total width inset at break, top width.
  // The link roofs pass under both flanking hips. Their lower eaves
  // and their two-sided pitch are distinct from the main roof.
  roofBlocks:[[-20.94,-9.45,5.89,29.81,305.65,306.66,2.6,5.5],
    [-5.73,13.97,4.89,30.72,306.15,307.55,3.06,10.6],
    [17.69,29.18,5.89,29.81,305.65,306.66,2.6,5.5]],
  links:[[-11.65,-3.52,7.08,28.69,304.42,306.66,0,8.13],
    [11.76,19.89,7.08,28.69,304.42,306.66,0,8.13]],
  slopes:{breakInset:1.39,linkInset:1.46,crestLength:1.3,overhang:.22,lip:.165},
  stacks:{offsets:[10.53,14.07],depths:[9.53,21.44],top:307.58},
  eave:301.45,sillBase:289.98,wingRoof:306.66,centralRoof:307.55,
  // All centre offsets below are relative to the NEW entrance.
  clock:{u:0,depth:2.765,width:5.53,dialY:314.45,radius:1.08,crownY:319.7},
  sideTowers:[[-25.48,16.02],[25.36,16.02]],sideCapY:313.05,sideWidth:5.65,
  rear:{u:0,depth:29.22,capY:315.4,width:5.52},
  spire:[[312.30,3.10],[313.15,3.06],[314.5,2.93],[315.8,2.65],[317.1,2.18],[318.28,1.53]],
  facade:{mainLights:[-1.36,1.36],wingLights:[-3.68,-.7,.7,3.68],dormers:[-1.94,1.94],
    tallSill:1.02,tallHeight:3.75,upperSill:6.46,upperHeight:2.86,windowWidth:1.14},
  portal:{width:2.83,height:4.38,rise:.46,depth:.72,pediment:6.15,springY:4.83},
};

export const martin={
  id:'way_154927088',edge:0,vertices:10,sourceKey:2073950609,
  plan:[[-16.05,3.91],[15.21,3.91],[15.21,7.55],[17.1,8.52],[17.1,17.6],
    [15.21,17.6],[15.21,20.63],[-16.05,20.63],[-16.05,16.55],[-24.77,16.55],
    [-24.77,8.32],[-16.05,8.32]],
  eave:300.65,first:290.55,bays:[4.52,7.38,10.24,13.1],
  // The 90-return west ridge cross-section continues through the joint.
  // Let both wing hips terminate under the higher central roof.
  roofs:[[0,-8.36,31.66,17.18,304.84],[-17.81,-8.52,13.38,8.65,304.02],
    [14.42,-9.16,6.68,9.51,303.82]],
  cupola:{u:0,depth:8.38,podiumY:305.41,tipY:314.72},
};

export const chitwood={
  id:'way_154524516',edge:0,vertices:8,sourceKey:2654206864,
  // The front eave drifts ~1.3 m across 25 m in the source edge frame.
  plan:[[-15.78,.57],[9.06,1.91],[8.45,13.48],[4.92,13.29],
    [4.22,26.44],[-12.95,25.52],[-12.24,12.36],[-16.41,12.13]],
  eave:303.27,first:289.17,roof:{frontDepth:5.48,width:26,run:12.89,ridgeY:307.31,
    ridgeWidth:11.86,rearY:304.47},
  bays:[4.78,9.95],upperBays:[1.74,4.14,5.61,9.22,10.68],
  portal:{width:4.47,height:5.46,depth:2.21},balconyWidth:7.38,
};

export const circleBriefs=[woodburn,martin,chitwood];

export function surveyFrame(b,spec){
  const ring=b.sourceRing??b.ring;
  let key=2166136261;
  for(const p of ring)for(const n of p)key=Math.imul(key^Math.round(n*100),16777619);
  if(b.id!==spec.id||ring.length!==spec.vertices||(key>>>0)!==spec.sourceKey)
    throw Error('Re-register the source footprint for '+b.id);
  const [x,z]=ring[spec.edge],[a,c]=ring[spec.edge+1];
  const len=Math.hypot(a-x,c-z),dx=(a-x)/len,dz=(c-z)/len;
  return ([u,v])=>[(x+a)/2+u*dx-v*dz,(z+c)/2+u*dz+v*dx];
}

export function registeredHall(b){
  const spec=circleBriefs.find(s=>s.id===b.id);
  if(!spec)return b;
  const toWorld=surveyFrame(b,spec);
  return {...b,sourceRing:b.sourceRing??b.ring,ring:spec.plan.map(toWorld)};
}
