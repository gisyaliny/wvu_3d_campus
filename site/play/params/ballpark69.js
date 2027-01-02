// Kendrick Family Ballpark (Monongalia County Ballpark), Granville. Outlines from the 2026 county orthophoto, levels from the
// 2018 laser survey, looks from two visitors' photographs. Metres, x east, z south, y above sea level. See docs/game/campus69.md.
import {sheet} from './evansdale62.js';
import {ledge71} from './ballpark71.js';
export const field=355.85,home=[-3567.5,-971.1];
// Point of the field: a along the left-field line (east), b along the right-field line (south).
export const F69=(a,b)=>[home[0]+.9957*a-.092*b,home[1]+.092*a+.9957*b];
// Outer edge of the warning track, clockwise from the seats; then the edge of the turf.
export const seatFront=[[-3584.5,-946.7],[-3583,-974.5],[-3579.6,-982],[-3574.6,-985.9],[-3567.5,-987.4],[-3557.8,-986.9],[-3539.7,-983.4]];
export const fence=[[-3537.5,-981.2],[-3515,-976.2],[-3483.75,-971.25],[-3473.7,-968.7],[-3468.75,-962.5],[-3467.5,-947.5],[-3467.3,-922.7],[-3467.1,-913],[-3471.4,-903.2],[-3473.6,-898.2],[-3479.8,-885.5],[-3489.1,-877.7],[-3499.4,-869.3],
  [-3506.4,-867.1],[-3523.6,-862],[-3543.6,-864.7],[-3570.9,-870.9],[-3579.1,-872.7],[-3579.1,-882.7],[-3575.9,-911.8],[-3580,-924.5],[-3581.2,-935],[-3582.5,-946.5]];
// Height of the wall above the field on each side of `fence`; 0 leaves the service gate open.
export const fenceHigh=[1.3,1.3,1.3,1.3,2.35,2.35,5,2.35,2.35,2.35,2.35,2.35,0,2.35,2.35,2.35,2.35,1.3,1.3,1.3,1.3,1.3];
export const track=[...fence,...seatFront];
export const turf=[[-3577.8,-970],[-3577.5,-975],[-3572.5,-979.7],[-3567.5,-981.7],[-3558.7,-980.7],[-3515,-971.9],[-3480,-963.7],[-3475.6,-960.8],[-3473.7,-953],[-3471.6,-930],[-3471.4,-915],[-3483.6,-887.3],[-3500.9,-873.2],[-3524.5,-867.1],[-3545.5,-869],[-3576.4,-875.7],[-3576.4,-884.5],[-3573.6,-913.6],[-3577.7,-925.5],[-3577.7,-935]];
// Dark silhouette in centre field, with the gold WV at its middle.
export const silhouette=[[1205,1108],[1215,1103],[1235,1108],[1245,1115],[1243,1135],[1247,1150],[1243,1172],[1252,1195],[1254,1203],[1247,1200],[1237,1183],[1215,1207],[1207,1198],[1200,1195],[1192,1215],[1180,1221],[1171,1215],[1183,1208],[1184,1188],[1196,1183],[1186,1165],[1196,1150],[1188,1135],[1192,1118]].map(([u,v])=>[-3830+u/4,-1210+v/4]);
export const logo69=[-3525.6,-920.2];
// Seating bowl: back of the last row behind each point of seatFront. First and last tread, number of rows.
export const seatBack=[[-3599,-946.7],[-3598.5,-976.6],[-3591.1,-992.4],[-3581.3,-999.9],[-3567.5,-1002.9],[-3555.7,-1001.9],[-3537.1,-998.2]];
export const bowl={low:356.45,high:361.95,rows:17};
// Cantilevered roof over the curve: front edge, back edge, levels.
export const canopy69={front:[[-3594.7,-975.3],[-3589.8,-987.2],[-3580.4,-994.8],[-3568.4,-997.7],[-3554.2,-995.3]],back:[[-3611.9,-977.5],[-3603.4,-998.1],[-3587.8,-1010.9],[-3568.4,-1015.8],[-3551.5,-1012.6]],high:372.4,low:371.05};
export const dugouts=[{ring:[[-3584.6,-964.9],[-3582.5,-964.9],[-3582.3,-946.7],[-3584.6,-946.7]],roof:0xe6e5df},{ring:[[-3558,-986.9],[-3540.3,-983.5],[-3540.6,-981.3],[-3558.2,-984.6]],roof:0x24407c}];
export const scoreboard={from:[-3469.9,-904.5],to:[-3474.3,-895],low:361.1,high:367.7},batterEye={from:[-3497.7,-861.8],to:[-3474.1,-881.4],high:364.1};
export const marks=[['325',[-3468.1,-955],0],['375',[-3467.2,-917.5],0],['400',[-3484.5,-881.6],0],['375',[-3533.6,-863.3],0],['325',[-3572,-871.1],0]];
// Floodlight masts: foot and level of the lamps.
export const masts=[[-3614.4,-951,392.8],[-3608.3,-913,392.8],[-3544.5,-1012.5,393.8],[-3503.5,-990,393.2],[-3468.9,-908.5,386.3],[-3523.6,-859.6,386.5]];
// Buildings round the field. They replace the single block of the map data.
const brick='#8f5744',hall=(n,name,ring,base,top,color=brick,floors=1)=>({id:'ballpark_'+n,name,kind:'yes',ring,height:+(top-base).toFixed(1),floors,material:'brick',color,base});
const halls=[hall(1,'Kendrick Family Ballpark',[[-3611.2,-963.5],[-3611.2,-930],[-3605.2,-930],[-3605.2,-963.5]],362.2,365.6),
  hall(2,'',[[-3612.2,-972.2],[-3612.2,-966.7],[-3606,-966.7],[-3606,-972.2]],362.2,374.9,brick,3),
  hall(3,'',[[-3548.4,-1011.9],[-3549.2,-1005.1],[-3535.2,-1003.1],[-3534,-1009.7]],362,366.3),
  hall(4,'',[[-3603,-884],[-3592,-887],[-3583.5,-857.4],[-3585.7,-846.2],[-3591.5,-846]],357.6,361.2),
  hall(5,'',[[-3583.4,-857.2],[-3550.6,-850],[-3552.3,-838.5],[-3585.6,-846.2]],356,364.9,brick,2),
  hall(6,'',[[-3579,-844.8],[-3577.6,-826.5],[-3555.5,-821.5],[-3550,-841.5]],356,361.2),
  hall(7,'',[[-3533.7,-860.5],[-3545.5,-803.7],[-3531.2,-800],[-3516.2,-857.5]],355.8,361.4,'#8c979c')];
export const buildings69=list=>list.some(b=>b.id==='way_1480978718')?list.filter(b=>b.id!=='way_1480978718').concat(halls):list;
// Trees the map data lacks: street and slope trees from the 2018 laser returns, the wooded bank in the west from the 2026
// orthophoto (spacing and heights there are estimates). [x, z, height, crown radius].
export const trees70=[...[[-3450,-948],[-3444,-940],[-3438,-922],[-3436,-910],[-3466,-970],[-3484,-988],[-3492,-996],[-3498,-998],[-3534,-1006]].map(p=>[...p,5,1.9]),
  ...[[-3548,-1004],[-3610,-1062],[-3616,-1072],[-3614,-1064],[-3620,-1082],[-3624,-1092],[-3630,-1108],[-3634,-1122]].map(p=>[...p,6,2.2]),
  ...[[-3622,-1012],[-3618,-998],[-3621,-984],[-3617,-970]].map(p=>[...p,4.5,1.8]),
  ...[[-3606,-860],[-3612,-846],[-3602,-839],[-3609,-830],[-3615,-822],[-3606,-814],[-3602,-807],[-3612,-798],[-3605,-790],[-3609,-782],[-3602,-775],[-3606,-766],[-3612,-758]].map((p,i)=>[...p,8+i%3*1.5,2.9+i%2*.5])];
const between=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
// Boxes behind the concourse, from their glass front to the back wall.
export const suites69=[...canopy69.front.map((p,i)=>between(p,canopy69.back[i],.5)),...canopy69.front.map((p,i)=>between(p,canopy69.back[i],.93)).reverse()];
// Aisles through the seats: at every bend, and at these shares of the long sides.
export const aisles=i=>i===1||i===6?[.34,.72]:i===5?[.5]:[];
// Place in the bowl: side, metres to the middle of the nearest aisle, rows from the front as a decimal number.
export function seatAt(x,z){
  if(x<-3600||x>-3536||z<-1004||z>-946)return;
  for(let i=1;i<seatFront.length;i++){
    const P=t=>between(seatFront[i-1],seatBack[i-1],t),Q=t=>between(seatFront[i],seatBack[i],t);
    const side=t=>{const p=P(t),q=Q(t);return (q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0]);};
    let a=0,b=1;const sa=side(a);
    if(sa*side(b)>0)continue;
    for(let k=0;k<18;k++){const m=(a+b)/2;if(side(m)*sa>0)a=m;else b=m;}
    const p=P(a),q=Q(a),l=Math.hypot(q[0]-p[0],q[1]-p[1]),s=((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/l;
    if(s<0||s>l)continue;
    const mid=[...aisles(i).map(w=>w*l),...i>1?[0]:[],...i<seatFront.length-1?[l]:[]];
    return {i,aisle:Math.min(...mid.map(m=>Math.abs(s-m))),row:a*bowl.rows,dir:[(q[0]-p[0])/l,(q[1]-p[1])/l]};
  }
}
// Walkers climb the aisles on an even slope and can step sideways into the gap in front of each row of seats.
export const bowlSteps=ground=>(x,z,y)=>{
  const s=seatAt(x,z);if(!s)return Math.max(ground(x,z,y),ledge71(x,z));
  const h=bowl.low+(bowl.high-bowl.low)/(bowl.rows-1)*(s.row-.35),t=Math.max(0,s.row-bowl.rows+1.5)/1.5;
  return h+(ground(x,z,y)-h)*t;
};
export const seatRows=base=>(x,z,y)=>{
  const hit=base(x,z,y);if(hit)return hit;
  const s=seatAt(x,z);if(!s||s.aisle<.5)return hit;
  const f=s.row%1;return f>.02&&f<.42?hit:f<.7?[-s.dir[1],s.dir[0]]:[s.dir[1],-s.dir[0]];
};
// Net behind home plate, from dugout to dugout. Its height is an estimate.
export const net69={line:seatFront,top:364.8};
const S='69';
export const patchBall=sheet([[S,'lot',track],
  [S,'pave',[[-3599,-946.7],[-3598.5,-976.6],[-3591.1,-992.4],[-3581.3,-999.9],[-3567.5,-1002.9],[-3555.7,-1001.9],[-3537.1,-998.2],[-3530,-1000],[-3521,-991],[-3503,-986],[-3492,-975.5],[-3489,-978],[-3501,-989],[-3517,-997.5],[-3526,-1006],[-3520,-1015],[-3532,-1018],[-3568,-1019.5],[-3590,-1014],[-3606,-1000],[-3613,-980],[-3613,-930],[-3607,-905],[-3602,-887.5],[-3592,-887.5],[-3580,-860],[-3568,-856],[-3546,-851],[-3545,-858],[-3577,-866],[-3585,-880],[-3593,-905],[-3599.5,-920]]]]);
const along=(line,step,r,out)=>{for(let i=1;i<line.length;i++){const [x,z]=line[i-1],[a,b]=line[i],n=Math.max(1,Math.round(Math.hypot(a-x,b-z)/step));for(let k=0;k<=n;k++)out.push([x+(a-x)*k/n,z+(b-z)*k/n,r]);}};
export function blocksBall(){
  const out=masts.map(([x,z])=>[x,z,.45]);
  fenceHigh.forEach((h,i)=>{if(h)along([fence[i],fence[i+1]],.6,.28,out);});
  along(seatFront,.6,.28,out);along([seatFront.at(-1),fence[0]],.6,.28,out);along([fence.at(-1),seatFront[0]],.6,.28,out);
  for(const i of [0,6])along([seatFront[i],seatBack[i]],.6,.2,out);
  along([batterEye.from,batterEye.to],.6,.25,out);
  return out;
}
