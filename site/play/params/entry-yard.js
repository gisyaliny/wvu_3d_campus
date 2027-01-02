// Metres. u follows each facade, v projects toward the street.
// See docs/game/entry-yard.md for cloud windows and photo registration.
import {crossingId,crossingParams,footprint} from './crossing.js';
const {edges,toWorld}=crossingParams({id:crossingId,ring:footprint});
function frame(x,z,a){
 const c=Math.cos(a),s=Math.sin(a);
 return {a,pt:(u,v)=>[x+c*u+s*v,z+s*u-c*v]};
}
function edge(name){
 const [[x,z],[a,b]]=edges[name].map(p=>toWorld(...p));
 return frame(x,z,Math.atan2(b-z,a-x));
}
export const frames={long:edge('long'),book:edge('short'),court:edge('lobby'),service:edge('end'),
 science:frame(-1570.09,-1165.42,Math.PI-.95055),station:frame(-1561.203,-1309.567,2.2380081)};
export const yard=[],entryBlocks=[];
// 2026-07, panorama 1170. Stone strip behind the coping. Follow the
// street face continuously. Access is from the ends of the walk.
export const kerb={runs:[[-6.1,46.58]],
  // Face at v = 7.0 in the 2018 laser survey along its whole length.
  back:5.5,edge:7.05,cap:321.05,joint:4.55,
  // 1170, R26. Rail mounted at outer coping, not the patio edge.
  railV:6.87,railHeight:.88,postPitch:1.55};
export const approachTrees=[[1.67,5.9,4.28,1.37],[8.32,5.95,5.32,2.05],
  [16.61,5.95,5.15,1.84],[25.32,5.95,5.44,2.1],[38.35,5.95,4.9,1.59]]
  .map(([u,v,h,r])=>[...frames.long.pt(u,v),h,r]);
// Keep the retaining wall out of the building mask. It blocks walkers
// at grade, leaving the rail, aerial connections and the ground map intact.
export const ledges=kerb.runs.flatMap(([l,r])=>{
 const n=Math.ceil((r-l)/.74);
 return Array.from({length:n},(_,i)=>[...frames.long.pt(l+(i+.5)*(r-l)/n,kerb.edge-.36),.47]);
});
// Green service screen on the south return, clear of the loading door.
export const fence=[[11.45,.12],[11.45,3.16],[20.21,3.16],[20.21,.12]];
for(let i=1;i<fence.length;i++){
 const [x,z]=fence[i-1],[a,b]=fence[i],n=Math.ceil(Math.hypot(a-x,b-z)/.67);
 for(let j=0;j<n;j++)ledges.push([...frames.service.pt(x+(a-x)*j/n,z+(b-z)*j/n),.15]);
}
function add(site,kind,u,v,r=0,k=0){
 const [x,z]=frames[site].pt(u,v);
 yard.push({site,kind,x,z,u,v,r,k});
 if(r)entryBlocks.push([x,z,r]);
}
function line(site,kind,a,b,v,width=.08){
 add(site,kind,a,v,0,b);
 const n=Math.ceil((b-a)/.55);
 for(let i=0;i<=n;i++)entryBlocks.push([...frames[site].pt(a+(b-a)*i/n,v),width]);
}
// Continuous outer rail above the rising road. Furniture centres are approximate.
for(const [a,b] of kerb.runs)line('long','rail',a,b,kerb.railV);
for(const [a,b] of [[.84,10.87],[16.62,26.97]])line('book','rail',a,b,7.43);
for(const u of [2.28,8.2,11.24,21.44,24.91,38.79,42.86])
 add('long','table',u,4.85,.84,false);
for(const u of [.9,4.8,9.26,18.33,21.66,25.62])
 add('book','table',u,6.24,.84,u===9.26||u===21.66);
for(const u of [4.6,23.97,41.98])add('long','bench',u,1.715,.32);
for(const u of [4.62,23.58])add('book','bench',u,1.93,.32);
for(const u of [14.82,39.95])add('long','twin',u,16.3,.21);
for(const u of [27.04,45.67])add('long','hook',u,6.15,.18);
add('book','hook',3.68,8.36,.18);
add('book','hook',21.4,8.5,.18);
add('long','ped',36.92,6.1,.1);
add('long','bin',19.09,5.1,.325);
add('book','bin',16.96,4.93,.325);
add('book','bin',3.06,5.74,.325);
add('court','meter',2.74,8.59,.26);
for(const u of [2.17,3.26])add('court','bollard',u,8.65,.116);
add('court','dir',10.28,5.73,.16,'PRT');
for(const u of [-5.75,.84,7.34])add('court','rock',u,21.3,.805);
add('court','garden',-.9,21.9,.6);

// North corner secondary door, siding and retaining wall.
export const north={muralEnd:-19.2,screenTop:328.01,cap:325.43,doorU:-2.19,portalTop:325.41,
 stepRanges:[[-14.6,-11.16,1.6,4.9],[-8.46,-5.92,-.8,4.9]],
 // Levels along u: foot, landing, patio. The one-metre ground is too coarse for the flights.
 levels:[[-14.7,318.97],[-11.16,320.03],[-8.46,320.2],[-5.92,321.02],[-5.5,321.05]]};
export function stairGround(sample){
 const {levels:l,stepRanges:[lower,upper]}=north,[x0,z0]=frames.long.pt(0,0),c=Math.cos(frames.long.a),s=Math.sin(frames.long.a);
 return (x,z)=>{
  const u=c*(x-x0)+s*(z-z0),v=s*(x-x0)-c*(z-z0);
  // Ease onto the surrounding ground over the last .6 m at either end.
  const w=Math.max(l[0][0]-u,u-l.at(-1)[0],0)/.6;
  if(w>=1||v<(u<lower[1]?lower[2]:upper[2])||v>upper[3]+.05)return sample(x,z);
  const i=l.findIndex(p=>u<=p[0]),y=i<0?l.at(-1)[1]:!i?l[0][1]:l[i-1][1]+(l[i][1]-l[i-1][1])*(u-l[i-1][0])/(l[i][0]-l[i-1][0]);
  return w?y+(sample(x,z)-y)*w:y;
 };
}
line('long','wall',north.muralEnd,-4.89,-4.04,.174);
for(const [u,v] of [[-4.37,-4.09],[-3.77,-4.09],
 [-5.04,-4.59],[-5.04,-5.16],[-5.04,-5.73],[-5.04,-6.11]])
 entryBlocks.push([...frames.long.pt(u,v),.11]);
for(const [a,b,c,d] of north.stepRanges)for(const v of [c+.15,3.25,d-.15])line('long','grip',a,b,v,.064);
for(const [u,v] of [[-15.3,6.3]])add('long','notice',u,v,.09);
add('long','twin',-36.9,2.48,.2);

for(const [u,v] of [[-10.3,6.37],[-7.5,6.69],[-4.92,6.6],[-2.25,7.61]])
 add('science','garden',u,v,.6);
add('science','bench',-10.6,1.18,.32);
add('science','bin',-7.95,1.2,.324);
add('science','dir',-7.88,5.04,.137,'ESB');
add('science','twin',-13.27,6.88,.182);
add('station','dir',-18,-1.01,.168,'PRT');
add('station','bin',-13.44,-8.74,.312);
add('station','bench',-15.04,-.12,.32);
add('station','dir',37.67,-21.52,.16,'PRT');
add('station','bin',36.58,-27.59,.317);
add('station','bench',41.65,-28.77,.32);
for(const [u,v] of [[-18.31,-9.88],[-19.67,-9.62],[-21.4,-.8],[36.92,-19.6],[41.69,-21.54],[38.1,-28.2],[36.39,-29.38]])
 add('station','garden',u,v,.61);
for(const {kind,site,u,v} of yard)if(kind==='bench'){
 for(const t of [-.65,.65])entryBlocks.push([...frames[site].pt(u+t,v),.305]);
}

// R45. Preserve the calibrated patio and narrow transition at the kerb.
// Oblique street grade on the outside of the planter (panorama 1170).
// The fitted plane is a smoothing target, not a new survey datum. In the full world ground68.js
// replaces it with laser levels: the street is flat across and .5 m lower at the north end.
export const road27={base:320.18,rise:.012,fall:0.32,edge:8.4,inner:6.55,outer:21};
export function settleCrossingRoad({x0,z0,terrain:{cols,rows,heights}}){
 const {base,rise,fall,edge,inner,outer}=road27;
 const {pt,a}=frames.long,[ox,oz]=pt(0,0),c=Math.cos(a),s=Math.sin(a);
 const I=Math.round((ox-x0)/4),J=Math.round((oz-z0)/4);
 for(let j=Math.max(0,J-14);j<=Math.min(rows-1,J+14);j++)
 for(let i=Math.max(0,I-14);i<=Math.min(cols-1,I+14);i++){
   const x=x0+4*i-ox,z=z0+4*j-oz,u=c*x+s*z,v=s*x-c*z;
   if(u<=-19||u>=50||v<=inner||v>=outer)continue;
   const fade=Math.min(1,(outer-v)/3,(50-u)/4,(u+19)/4);
   const weight=Math.min(1,(v-inner)/1.8)*fade;
   const k=j*cols+i;
   heights[k]+=(base+rise*u-fall*Math.min(v-edge,4.5)-.013*Math.max(v-edge-4.5,0)-heights[k])*weight;
 }
}
