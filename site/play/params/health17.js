// Absolute heights in the game survey datum. u follows each long front,
// v points right looking along u. Windows and trim are image-based estimates.
// Fit details, residuals and camera coverage: docs/game/health17.md.
const frame=(x,z,degrees)=>{
  const c=Math.cos(degrees*Math.PI/180),s=Math.sin(degrees*Math.PI/180);
  return {point:([u,v])=>[x+c*u-s*v,z+s*u+c*v],
    local:([X,Z])=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]};
};
const station=frame(-545.6,-2171.4,13.72);
export const poc={
  id:'way_275276049',...frame(-352.4,-1963.1,-3.98),n:56,at:8,
  // Set the wall behind the covered OSM walk 1349468357. Separate the
  // west clinic, link, office block, ventilated upper floor and canopies.
  west:[[-60.5,22.7],[-33,9.9],[-3,9.9],[-3,30.5],[-36.3,42],[-51.7,52.2],[-63,32.7]],
  link:[[-36.3,42],[-3,30.5],[-3,9.9],[5.35,1.12],[5.35,36.6],[-5,36.9],[-19.2,42.2],[-34.6,43.8]],
  office:[[5.35,1.12],[71.1,1.12],[80.25,18.8],[73.4,22],[76.2,30.2],
    [62.3,37.9],[57.6,43.1],[54.4,38.7],[49.5,36.6],[5.35,36.6]],
  upper:[[29.95,1.12],[71.1,1.12],[80.25,18.8],[73.4,21],[29.95,21]],
  canopy:[[-18.2,41.4],[-6,34.4],[47,34.4],[56.8,40.1],[61.4,46],[55,53.8],
    [48,50.7],[40,49.4],[2,49.5],[-7.9,51.8],[-14.2,54.4],[-18,46.1]],
  cut:[[-60.5,22.7],[-33,9.9],[-3,9.9],[5.35,1.12],[13.26,1.12],[13.26,-.01],
    [17.94,-.01],[17.94,1.12],[56.535,1.12],[56.535,-1.46],
    [62.405,-1.46],[62.405,1.12],[71.1,1.12],[80.25,18.8],[73.4,22],[76.2,30.2],
    [62.3,37.9],[57.6,43.1],[54.4,38.7],[49.5,36.6],[-5,36.9],[-19.2,42.2],
    [-34.6,43.8],[-36.3,42],[-51.7,52.2],[-63,32.7]],
  top:[343.65,334.63,349.19,353.66,358.28],
  posts:[12,20,28,36,44].map(u=>[u,49.5]),
  north:[338.92,343.17],south:[332.65,337.4,341.5,345.78],
  portal:[40.1,1.12,338.09],turrets:[15.6,59.47]
};
export const rni={
  id:'way_396804814',...frame(-481.8,-1988.3,14.26),n:11,at:3,
  // Compound north tangent and rounded south end. The steel atrium crown
  // runs at a separate angle with a rising top chord towards the south.
  body:[[-2.7,-76.4],[6.4,-69.4],[23.7,-59.4],[44.6,-51.3],
    [33.3,-5.9],[22.7,25.3],[17.8,24.1],[13.4,22.1],[9.6,19.9],[6.55,17.25],
    [4.1,14.1],[2.4,10.8],[.8,6.1],[0,0],[0,-54.8],[-5,-55.2]],
  upper:[[4.5,-66.7],[21.7,-56.7],[36.5,-50.5],[34.4,-37],[25,-38.4],[9,-40.1],[1.9,-41.1]],
  top:[350.16,354.16],bands:[339.51,344.04],truss:[4.22,23.26,-.133,359.50,.045],
  portal:[2,13.5],west:[13,35.2]
};
export const garage={
  id:'way_278023377',...station,n:6,at:3,
  // Two distinct planes. The east side is a continuous parking ramp.
  top:332.09,split:19.62,delta:3.06,lower:322.1,pitch:3.12,
  ramp:v=>335.15-3.06*Math.min(1,Math.max(0,(v-10)/67)),
  portal:[5,10.4]
};
export const depot={
  id:'way_278023382',...station,n:8,at:0,
  // The mapped polygon wraps the bus curb. Only the glazed frontage,
  // service spine and the low west wing meet the ground.
  cut:[[-2.7,-10.2],[.4,-10.4],[1.63,-20.99],[39,-16.08],[39.17,-.196],
    [0,0],[-.16,15.54],[-3.65,15.5]],
  top:[333.54,337.59,344.07,348.32],tower:[19.59,26.66,-10.5,-.28],
  portal:[1,7.77],canopy:325.92,
  posts:Array.from({length:5},(_,i)=>[-8.91,-6+i*5.05])
};
const [start,finish]=rni.body.slice(2,4);
const ax=finish[0]-start[0],az=finish[1]-start[1],length=Math.hypot(ax,az);
rni.posts=[-2.65,2.65].map(offset=>{
  const u=rni.portal[1]+offset;
  return [start[0]+(ax*u+az*3.62)/length,start[1]+(az*u-ax*3.62)/length];
});
export const health17Blocks=[poc,depot,rni].flatMap(h=>
  h.posts.map(p=>[...h.point(p),h===poc?.28:.11]));
export const sites=[poc,rni,garage,depot];
export function health17Site(b){
  const h=sites.find(s=>s.id===b.id);
  if(!h)return;
  const p=b.ring[h.at];
  if(b.ring.length!==h.n||!p||Math.hypot(...h.local(p))>.2)return;
  return h;
}
export function health17Ring(b){
  const h=health17Site(b);
  return h?.cut?.map(h.point);
}
