// Ballpark in Granville, second pass: ticket office at Gate A, team offices, terrace and retaining walls, the hillside,
// the WVU Medicine building on top of it and the neighbours across the street.
// Plans: 2026 county orthophoto. Levels: 2018 laser survey. Looks: photographs listed in docs/game/campus71.md.
// Metres, x east, z south, y above sea level. Values marked "est." could not be read from any of these.
import {sheet} from './evansdale62.js';
const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
export const base71=377.8;
const med=(n,ring,top,floors)=>({id:'hospital_'+n,name:n===1?'WVU Medicine - University Town Centre':'',kind:'clinic',ring,height:+(top-base71).toFixed(2),floors,material:'brick',color:'#a95f45',base:base71});
export const hospital71=[
  med(1,box(-3722,-898.2,-3670.2,-866),391.3,3),           // north block
  med(2,box(-3672.4,-875.3,-3664.6,-871.2),394.3,3),       // tower at its south-east corner
  med(3,box(-3722,-866,-3707.6,-857),391.3,3),             // glazed link
  med(4,box(-3722,-857,-3706.2,-815.8),391.5,3),           // middle block
  med(5,box(-3722,-815.8,-3706.4,-794.8),382.8,1),         // single storey
  med(6,box(-3722,-792.8,-3711,-747.5),388.4,2),           // rehabilitation centre of 2024; height est. from two storeys
];
// Roof plant: west, north, east, south edge, roof and top.
export const plant71=[[-3714.5,-887.5,-3711,-876,391,394],[-3704.2,-887.5,-3700.8,-880,391,392.5],[-3688,-887.5,-3682.5,-872.5,391,394.5],[-3692,-879.5,-3688.8,-875,391,392.4],
  [-3721.5,-852,-3716,-848,391.2,394],[-3721.5,-844.5,-3711.5,-840.5,391.2,394.5],[-3722,-829,-3717,-825,391.2,392.6],[-3711.5,-859.5,-3708.8,-856.5,391.2,392.4]];
const B='#a4644c',hall=(n,ring,base,top,floors=1,name='')=>({id:'ballpark_'+n,name,kind:'yes',ring,height:+(top-base).toFixed(2),floors,material:'brick',color:B,base});
// Ticket office in two blocks, corner box of the offices, party-deck stand. They join the halls of ballpark69.js.
export const halls71=[
  hall(8,box(-3467,-922.3,-3450.3,-914),355.7,360.95,1,'Ballpark ticket office'),
  hall(9,box(-3450.3,-922.3,-3445.2,-914),355.7,363.3),
  hall(10,[[-3602,-902],[-3596.5,-902],[-3593.8,-893],[-3601.8,-890.6]],361,366.2),
  hall(11,[[-3577,-843.6],[-3570.6,-842.4],[-3571.2,-836.2],[-3576.9,-837.2]],356,365.95,2),
];
// Corrections to buildings that stay: height, or finish of the plain shops across the road (colours est. from the orthophoto and distant views).
const shop={material:'stucco',color:'#c9bda6'};
const fix={way_898543990:{height:14.6,floors:4},way_1292975267:{height:3.8,floors:1},way_898543992:{height:7.4},ballpark_7:{height:6.8},ballpark_4:{height:4},way_120256155:{material:'stucco',color:'#b5a791'},way_120256155_1:{material:'stucco',color:'#b5a791'},
  way_898543994:shop,way_898543995:shop,way_898543996:{material:'metal',color:'#c6cacc'},way_898543999:shop,way_1077548991:{material:'stucco',color:'#b79a55'},way_1077548992:{material:'stucco',color:'#a08770'},way_1077548993:shop,way_1077548996:shop,way_1077548997:{material:'stucco',color:'#c49a6a'}};
const drop=new Set(['way_898543991','way_1280483089']);
export const buildings71=list=>list.some(b=>b.id==='way_898543991')?list.filter(b=>!drop.has(b.id)).map(b=>fix[b.id]?{...b,...fix[b.id]}:b).concat(hospital71,halls71):list;

// Retaining walls: x, z, top. The high ground lies to the left-hand normal (-dz, dx) of the direction of travel.
// `deep` is the width of the high ground that belongs to the wall, `strip` the paving or soil right behind it.
export const walls71=[
  {name:'terrace',deep:5,color:0xc9907a,strip:'walk',rail:true,line:[[-3586.9,-893.5,362.2],[-3585.2,-889,361.1],[-3584.3,-886,361.1],[-3582.9,-881,361.1],[-3581.2,-876,361.1],[-3579.5,-872,361.1],[-3578.2,-866.6,361.1],[-3576.6,-864.5,361.1],[-3573,-863.6,361.1],[-3563.8,-861.9,361.1]]},
  {name:'balcony',deep:3.4,color:0xc9907a,strip:'walk',rail:true,line:[[-3563.8,-857.2,361.1],[-3561.5,-856.2,361.1],[-3552.4,-853.9,361.1]]},
  {name:'hill',deep:6,color:0xa39f95,strip:'soil',rail:false,line:[[-3607,-914,363.9],[-3607,-904.5,363.9],[-3609,-902,363.9],[-3610.8,-897,363.9],[-3611,-881,363.9],[-3609.2,-877,363.7],[-3607,-871,363.1],[-3606.8,-867,362.7],[-3604.9,-862,361.9],[-3602.9,-857,361],[-3601,-852,359.8],[-3600,-848.5,358.9]]},
  {name:'left field',deep:3.4,color:0xb9a184,strip:'walk',rail:true,line:[[-3468.1,-958,360.4],[-3468.3,-962.6,360.6],[-3470,-965.2,360.7],[-3473,-967.9,360.7],[-3477,-970.7,360.8],[-3480.5,-972.1,360.8],[-3484.5,-973.2,360.8],[-3488.2,-974.6,360.8],[-3490.4,-976.6,360.8],[-3491.8,-978.4,360.8],[-3497,-981.8,360.9],[-3500,-983.6,360.9],[-3507,-985.3,361],[-3514.6,-987.6,361.1]]},
  {name:'planter',deep:3,color:0xb9a184,strip:'soil',rail:false,line:[[-3467.9,-947.4,357.6],[-3468,-952,358.7],[-3468.1,-955.5,359.7],[-3468.1,-958,360.4]]},
  {name:'bullpen',deep:3,color:0xa39f95,strip:'soil',rail:true,line:[[-3460.4,-923,356.5],[-3460.4,-932,356.6],[-3460.4,-938,356.9],[-3460.4,-947,358.3],[-3467.4,-947,357.7]]},
];
const normal=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [-(q[1]-p[1])/l,(q[0]-p[0])/l];};
/** A wall's line shifted `d` metres onto the high ground. */
export const behind=(line,d)=>line.map((p,i)=>{const n=normal(line[Math.max(0,i-1)],line[Math.min(line.length-1,i+1)]);return [p[0]+n[0]*d,p[1]+n[1]*d,...p.slice(2)];});
// The one-metre ground drops somewhere within 2.3 m of a wall's face; paving is drawn there and walkers keep to its level.
export const LEDGE=2.3;
export function ledge71(x,z){
  if(x<-3612||x>-3457||z<-990||z>-853)return -Infinity;
  for(const {line,strip} of walls71)if(strip==='walk')for(let i=1;i<line.length;i++){
    const p=line[i-1],q=line[i],u=q[0]-p[0],v=q[1]-p[1],l=u*u+v*v,t=((x-p[0])*u+(z-p[1])*v)/l,o=((z-p[1])*u-(x-p[0])*v)/Math.sqrt(l);
    if(t>=-.03&&t<=1.03&&o>=0&&o<LEDGE)return p[2]+(q[2]-p[2])*Math.min(1,Math.max(0,t));
  }
  return -Infinity;
}
// Stairs from the terrace down to the bullpen: top, foot, half width; flights as shares of the run with their levels.
export const stairs71={from:[-3563.6,-859.5],to:[-3553.2,-857.2],half:2,flights:[[0,.37,361.1,358.35],[.56,1,358.35,355.85]]};

// Black fences: line and height.
export const fences71=[
  [[[-3439,-920.5],[-3441.3,-926],[-3445.2,-935],[-3450.2,-945],[-3456.6,-955],[-3464.6,-964.6],[-3474,-975.8],[-3486,-988.2],[-3497,-999],[-3507.5,-1008.4]],1.8],
  [[[-3448.6,-913.8],[-3449,-907.6],[-3454,-905],[-3456.3,-900],[-3456.8,-886],[-3460,-873],[-3467,-863.4]],2.4],
  [[[-3603.6,-906],[-3606.3,-912],[-3606.3,-929.8]],1.8],
  [[[-3590.4,-887.4],[-3581,-861.4]],1.1],
  [[[-3517,-833],[-3517,-856],[-3484.6,-853],[-3484.6,-832]],2],
];
// Ticket gate: roof between the office and the street.
export const gate71={ring:box(-3444.2,-920.8,-3439,-915.6),under:360.5,top:360.95,posts:[[-3439.4,-920.4],[-3439.4,-916]]};
// Lamps of the plaza and the concourse: dark post with a flat head. Lot lights on tall poles.
export const lamps71=[[-3447.2,-901.8],[-3437.6,-901.5],[-3586.6,-879.5],[-3582.6,-868.5],[-3569.5,-862.1],[-3603.8,-924],[-3603.8,-938],[-3603.8,-952],[-3514.5,-993.5],[-3498.6,-992.4],[-3485.5,-981.5],[-3450.2,-930]];
export const lights71=[[-3651.6,-884],[-3651.6,-865],[-3651.6,-822],[-3651.6,-797],[-3651.6,-762],[-3672,-791.6],[-3672,-756.5],[-3689.5,-826.5]];
export const flags71=[[-3458.2,-941,0],[-3458.2,-935.4,1],[-3458.2,-931,2]];
export const shrubs71=[[-3466.1,-955.6],[-3464.4,-954.9],[-3463.2,-953.9],[-3466.1,-952.8],[-3464.4,-952.6],[-3463.1,-952.1],[-3461.8,-952],[-3466.1,-950.5],[-3464.6,-950.5],[-3462.6,-950.7],[-3460.8,-950.5],[-3466.3,-948.8],[-3463,-948.8],[-3460.9,-948.7],
  ...Array.from({length:9},(_,i)=>[-3459.4,-945.6+i*2.3])];
// Picnic tables beside the left-field concourse.
export const tables71=[[-3496.8,-988.2],[-3492.6,-988.1],[-3493.9,-985.8],[-3491.2,-984.6]];
// Vehicles and site objects: x, z, length, width, height, yaw, colour. What stands there changes with every game day.
export const trucks71=[[-3466.8,-889.3,11.6,2.6,3.9,1.79,0xe9ecee],[-3474,-887.2,6.5,2.5,3.1,1.9,0x2a4f9c],[-3685,-814.4,18,2.6,3.9,0,0xf0f1f0],[-3679.5,-808.4,13,2.6,3.9,0,0xe4e7e8],[-3694,-805.6,2.5,7,2.6,0,0xc8962f],[-3610.2,-895.5,2.6,6,2.7,0,0x2f6fc0]];
const row=(x,z,dx,dz,n,yaw,skip=[])=>Array.from({length:n},(_,i)=>i).filter(i=>!skip.includes(i)).map(i=>[+(x+dx*i).toFixed(2),+(z+dz*i).toFixed(2),yaw]);
export const cars71=[...row(-3567.5,-793.5,2.75,0,10,.12,[4]),...row(-3584.4,-788.5,0,2.9,6,1.57,[3]),...row(-3654.6,-904.1,0,5.5,16,-1.57,[2,5,9,10]),...row(-3707.2,-788.6,0,5.5,6,1.57,[1,4])];

const S='71',strip=(x,z,u,v,w)=>{const l=Math.hypot(u-x,v-z),a=-(v-z)/l*w/2,b=(u-x)/l*w/2;return [[x+a,z+b],[u+a,v+b],[u-a,v-b],[x-a,z-b]];};
const bays=(x,z0,z1,w,step=2.75)=>Array.from({length:Math.round((z1-z0)/step)+1},(_,i)=>[S,'stripe',strip(x,z0+i*step,x+w,z0+i*step,.12)]);
const pen=[[-3467.1,-946.8],[-3460.6,-946.8],[-3460.6,-922.5],[-3467.1,-922.5]];
const slopes=[
  // Hillside in bands, from the lot down: mown edge, rough slope, mown bench with a gravel track, rough slope.
  [S,'rough',[[-3650,-985],[-3650,-745],[-3600,-745],[-3600,-845],[-3612,-880],[-3613.5,-915],[-3613.5,-985],[-3618,-1012],[-3640,-1020]]],
  [S,'mown',[[-3662,-1000],[-3652.5,-1000],[-3650,-905],[-3650,-745],[-3651.8,-745],[-3652,-905],[-3661,-906]]],
  [S,'mown',[[-3634,-1018],[-3627,-1012],[-3624.6,-985],[-3623.4,-920],[-3623.4,-745],[-3631,-745],[-3631.4,-920],[-3633,-985]]],
  [S,'gravel',[[-3640,-1020],[-3636.5,-1020],[-3630,-1000],[-3628,-978],[-3630.5,-978],[-3633,-1000]]],
];
export const patch71=[sheet(slopes),sheet([
  // Gate A: walkway along the street, plaza, lot behind the scoreboard, planting and the home bullpen.
  [S,'lot',[[-3467,-914],[-3448.6,-914],[-3449,-907.5],[-3454,-905],[-3456.4,-900],[-3457,-886],[-3460,-873],[-3467,-863],[-3498,-855],[-3498,-861],[-3474,-881],[-3472,-897]]],
  [S,'pave',[[-3469.5,-913],[-3462,-900],[-3466,-884],[-3471,-884]]],
  [S,'pave',[[-3480,-972.3],[-3471,-966.6],[-3466.5,-962.6],[-3459,-954.3],[-3453,-945.4],[-3449.6,-938],[-3448.4,-922],[-3445.2,-922],[-3445.2,-914],[-3448.6,-914],[-3449,-907.5],[-3454,-905],[-3456,-895],[-3436.4,-895],[-3434.2,-897],[-3434.2,-909],[-3438,-910],[-3439,-921],[-3441,-926],[-3444.8,-935],[-3449.8,-945],[-3456.2,-955],[-3464.2,-964.6],[-3473,-972.6],[-3480,-975.8]]],
  [S,'bed',[[-3467.7,-957],[-3465.5,-957.6],[-3460.4,-949],[-3460.4,-947.4],[-3467.7,-947.4]]],
  [S,'turf',pen],[S,'bed',[[-3467.1,-946.8],[-3460.6,-946.8],[-3460.6,-941.2],[-3467.1,-941.2]]],[S,'bed',[[-3467.1,-928.2],[-3460.6,-928.2],[-3460.6,-922.5],[-3467.1,-922.5]]],
  [S,'bed',[[-3439.2,-919],[-3437.4,-919.6],[-3435,-912],[-3434.6,-909.6],[-3437.6,-910.2],[-3439,-914]]],
  // Left-field concourse: picnic plaza and pads in the lawn.
  [S,'gravel',[[-3500,-988.3],[-3497.5,-989.8],[-3494,-990],[-3491.4,-987.6],[-3490,-984.6],[-3489.9,-982]]],
  [S,'pave',[[-3484,-977.4],[-3482.6,-979.4],[-3476.4,-976.6],[-3477.6,-973.6]]],[S,'pave',[[-3513,-991.6],[-3512,-993.4],[-3505.4,-991],[-3506,-989]]],
]),sheet([
  // Visitors' bullpen in right field, practice turf and the drive beside the training hall.
  [S,'turf',[[-3578.5,-872],[-3544,-864.2],[-3545,-858.4],[-3562,-861],[-3577,-866.2]]],[S,'bed',[[-3569.3,-869.8],[-3565,-868.9],[-3564.4,-864],[-3568.7,-864.6]]],[S,'bed',[[-3552.2,-866],[-3548,-865.2],[-3547.4,-860.8],[-3551.6,-861.4]]],
  [S,'turf',[[-3516.6,-855.6],[-3485,-852.6],[-3485,-832.4],[-3516.6,-833.4]]],[S,'bed',[[-3478,-851],[-3459,-848],[-3468,-829],[-3480,-830]]],
  [S,'gravel',[[-3545.2,-847],[-3543,-847.4],[-3546.8,-824],[-3549,-824]]],
]),sheet([
  // Asphalt round the offices, south of the practice turf and across the street.
  [S,'lot',[[-3600,-850],[-3610,-884],[-3610,-903],[-3603,-903],[-3603,-888],[-3592,-850],[-3585,-830],[-3578,-822],[-3552,-818],[-3549,-846],[-3545,-862],[-3536,-862],[-3545,-804],[-3530,-799],[-3519,-832],[-3484,-830],[-3474,-814],[-3488,-792],[-3503,-745],[-3584,-745],[-3584,-800],[-3592,-815]]],
  [S,'lot',[[-3457,-893.5],[-3436,-893.5],[-3434.5,-862],[-3446,-850],[-3457,-854],[-3462,-868],[-3457.6,-886]]],
  [S,'lot',[[-3434,-821],[-3345,-798],[-3362,-742],[-3482,-742],[-3457,-789]]],
  ...[0,1,2,3].flatMap(j=>Array.from({length:22},(_,i)=>[S,'stripe',strip(-3437+i*2.9-j*4,-806+j*15+i*.75,-3438.3+i*2.9-j*4,-801+j*15+i*.75,.12)])),
  ...Array.from({length:22},(_,i)=>[S,'stripe',strip(-3569+i*2.75,-796.2,-3569.6+i*2.75,-791,.12)]),
]),sheet([
  // Lot of the hospital along the edge of the slope.
  [S,'lot',[[-3722,-916],[-3652.2,-918],[-3652.2,-760],[-3657,-747],[-3668,-739],[-3690,-735],[-3722,-735],[-3722,-744],[-3711,-744],[-3711,-794],[-3706,-794],[-3706,-866],[-3670,-866],[-3670,-902],[-3722,-902]]],
  [S,'pave',[[-3722,-902],[-3668,-902],[-3668,-862],[-3672,-862],[-3672,-900],[-3722,-900]]],
  ...bays(-3657,-905.5,-804,5),...bays(-3657,-800,-760,5),...bays(-3709.6,-790,-757,5),
  ...Array.from({length:14},(_,i)=>[S,'stripe',strip(-3677,-785+i*2.75,-3665,-785+i*2.75,.12)]),
  [S,'bed',[[-3706,-861],[-3686.5,-863.5],[-3686.5,-858.5],[-3706,-858.5]]],
])];
// Crown vetch and grasses on the slope, shrubs along the track: a fixed scatter, densest on the upper slope. Positions est.
export function meadow71(low){
  const out=[];let s=71;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0,n=low?260:900;i<n;i++){
    const upper=i%3<2,x=upper?-3649+rnd()*17:-3622+rnd()*8,z=-1000+rnd()*240;
    if(x>-3612&&z>-985)continue;
    out.push([x,z,i%4]);
  }
  return out;
}
export const bushes71=Array.from({length:22},(_,i)=>[-3615.5-(i*37%5)*.5,-984+i*9.6+(i*53%7)*.5,i%3]);
const along=(line,d,step,r,out)=>{const s=behind(line,d);for(let i=1;i<s.length;i++){const [x,z]=s[i-1],[a,b]=s[i],n=Math.max(1,Math.round(Math.hypot(a-x,b-z)/step));for(let k=0;k<=n;k++)out.push([x+(a-x)*k/n,z+(b-z)*k/n,r]);}};
export function blocks71(){
  const out=[...lamps71.map(p=>[...p,.15]),...lights71.map(p=>[...p,.35]),...flags71.map(([x,z])=>[x,z,.12]),...gate71.posts.map(p=>[...p,.3]),...tables71.map(p=>[...p,.95])];
  for(const w of walls71)along(w.line,.2,.55,.25,out);
  for(const [line] of fences71)along(line,0,.55,.12,out);
  for(const [x,z,l,w,,yaw] of trucks71)for(let k=-1;k<=1;k++){const r=Math.min(l,w)/2+.1,d=(Math.max(l,w)/2-r)*k,a=l>w?yaw:yaw+Math.PI/2;out.push([x+Math.cos(a)*d,z-Math.sin(a)*d,r]);}
  for(const [x,z] of cars71)out.push([x,z,1.1]);
  return out;
}
