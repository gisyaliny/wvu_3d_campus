// Service yard of the Health Sciences Center, south concourse of the stadium and the lot west of Evansdale
// Library. Plans and tops are read from the 2018 laser returns and the county orthophoto, the look of the
// walls and their openings from street panoramas. Values marked "estimated" are not measured.
import {inside,sheet} from './evansdale62.js';

// Health Sciences yard in the local frame of params/health-sciences.js: u east, v south, heights above sea level.
export const yard66={
  // Level roofs behind the yard: [u0,v0,u1,v1,top]. The dock is a platform in front of a recessed wall.
  wings:[[135,80,140.6,92,362.6],[111,89.25,119.9,124,351.6],[123,132.2,135,157,347.9],[120,132.3,123,147,347.8],
    [119.9,89.25,123.2,124,344.1],[122.2,124,123.2,132.3,344.1],[142.9,89.35,152.2,91.8,347]],
  floor:343,dock:344.1,canopy:347.35,
  curtain:{from:119.5,to:147.83,upperFrom:114.3,rows:[350.73,352.65,353.96,356.27,357.43],strip:[349.04,350.14],pitch:2.946,narrow:1.27},
  singles:[360.45,356.85,353.25,349.5],
  // Canopies: [u0,v0,u1,v1,top].
  roofs:[[119.9,89.35,137,92.5,347.35],[137,89.35,155.5,94.9,347.35],[119.9,92.5,125.3,132.2,347.8]],
  posts:[94.3,100.2,106.1,112.05,117.9,123.8,129.7],
  // Machines and containers: [u0,v0,u1,v1,top].
  shed:[130,93.5,134.5,99.5,346.95],generator:[139,93.1,141.7,100.3,347.4],cabinet:[142.3,96.2,143.7,99.9,346.2],
  boxes:[[157,97.9,158.6,99.6,345.1,0x31493c],[159.1,95,160.5,99.7,345.4,0xa5aaa8]],
  skips:[[126,118.8,132,121.3,345.3,0x9a4f33],[126,123.1,132,125.5,345.4,0x7d4a36],[127.6,127.9,131.4,130.3,345,0x23477c]],
  trailer:[126.3,143.7,140,146.3,347.3],
  terrace:{v:147.9,from:123.4,to:151.4,top:347.9,door:[140.4,144]},
  // Glazed corridor along the east side: [u0,v0,u1,v1], floor, top.
  link:[153.4,40,159.2,85.6,347.6,356.2],
  // Wall behind the curtain wall: from and to u, its step in height, its plane v, the two parapets.
  front:{line:[103.9,150.6],step:141,v:90.3,tops:[363.85,360.1]},
  steps:[123.15,130.3,126.15,132.1],
  // Free-standing posts in front of the machines.
  guards:[[130.5,102.4],[132.6,102.6],[134.6,102.5],[136.6,102.5],[144.6,95.2],[146,93.2],[150.1,93.2],[157,101],[159.4,101]],
};
const c=Math.cos(14.22*Math.PI/180),s=Math.sin(14.22*Math.PI/180);
export const yardToWorld=([u,v])=>[-389.1+u*c+v*s,-2252+v*c-u*s];
/** The loading dock can be walked on. It lies inside the mapped footprint, so it needs the walker's height. */
export function dockLayer(heightAt,obstacleAt){
  const {dock,floor,steps:[s0,v0,s1,v1]}=yard66;
  const local=(x,z)=>{const a=x+389.1,b=z+2252,u=a*c-b*s,v=a*s+b*c;return u>119&&u<127.5&&v>101&&v<133?[u,v]:null;};
  // Where a walker of .35 m may stand: the platform past the goods, its narrow south end, and the steps.
  const free=[[120.3,115.7,122.9,123.6],[121.7,102.8,122.9,123.6],[122.5,123.6,122.9,v1-.35],[122.5,v0+.35,s1+.4,v1-.35]];
  const within=([a,b,e,f],u,v)=>u>=a&&u<=e&&v>=b&&v<=f;
  const turn=([u,v])=>[u*c+v*s,v*c-u*s];
  return {
    heightAt(x,z,y){
      const p=local(x,z);
      if(!p||y===undefined)return heightAt(x,z,y);
      const [u,v]=p;
      if(u>=s0&&u<=s1&&v>=v0&&v<=v1)return Math.max(heightAt(x,z,y),dock-(dock-floor)*(u-s0)/(s1-s0));
      return y>343.5&&u>119.9&&u<s0&&v<v1?dock:heightAt(x,z,y);
    },
    obstacleAt(x,z,y){
      const p=local(x,z);
      if(!p||y===undefined)return obstacleAt(x,z,y);
      const [u,v]=p;
      if(within(free[3],u,v)&&(u>s0||y>343.5))return null;
      if(u>s0&&u<s1&&(Math.abs(v-v0)<.35||Math.abs(v-v1)<.35))return turn([0,v<v0||v>v1-.35&&v<v1?-1:1]);
      if(y<=343.5||u>s0)return obstacleAt(x,z,y);
      if(free.some(q=>within(q,u,v)))return null;
      const near=free.map(([a,b,e,f])=>[Math.min(e,Math.max(a,u))-u,Math.min(f,Math.max(b,v))-v]).sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))[0];
      return turn(near);
    },
  };
}
const wall=[[-247.8,-2195.7],[-237.3,-2154],[-234.5,-2154.7],[-232.7,-2147.6],[-235.6,-2146.9],[-233.8,-2140]];
const medical=[
  ['66','lot',[[-228,-2198.3],[-228.6,-2200.5],...wall,yardToWorld([123.4,147.9]),yardToWorld([151.4,147.9]),[-210.5,-2152],[-212,-2160],[-212.2,-2170],[-210,-2175],[-204,-2178.5],[-200,-2182],[-203,-2194],[-208,-2194.5],[-217,-2197.4],[-219.2,-2200.5]]],
  ['66','grass',[[-212,-2171],[-210,-2174.5],[-206,-2177],[-201.5,-2178],[-200.8,-2173.5],[-203,-2172.5],[-209,-2172],[-209.5,-2169],[-208.5,-2163],[-206,-2155],[-205,-2151],[-206,-2150],[-208.5,-2149.5],[-210.5,-2159],[-211.8,-2167]]],
  ['66','hatchGold',[[-215.3,-2166.5],[-212,-2167.5],[-208.2,-2149.5],[-210,-2148.5]]],
];

// Lot west of Evansdale Library.
const kerbSouth=[[-1577,-1055],[-1545,-1041.6],[-1509,-1026.3],[-1476.7,-1012.2],[-1443.3,-997.8]];
const kerbEast=[[-1443.1,-998.4],[-1442,-1001.7],[-1440,-1004.2],[-1436.7,-1005.8],[-1433.3,-1008.3],[-1431.3,-1011.7],[-1430.4,-1014.6]];
const nose=[[-1446.1,-1020.2],[-1448.1,-1014.7],[-1446.7,-1013.1],[-1443.3,-1011.9],[-1440,-1012.2],[-1437.8,-1014.7],[-1436.9,-1018.3]];
const stalls=(a,b,n,[dx,dz])=>Array.from({length:n},(_,i)=>{const t=i/(n-1),p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];return ['66','gold',[p,[p[0]+dx,p[1]+dz]]];});
const library=[
  ['66','lot',[...kerbSouth.slice(2),...kerbEast,[-1430.2,-1016.7],[-1428.6,-1021.5],[-1436.6,-1025],[-1436.7,-1020.9],...nose.toReversed(),[-1502.2,-1042.8],[-1509,-1040]]],
  ['66','grass',[[-1502.2,-1042.8],...nose,[-1438.9,-1019.6],[-1447.8,-1024.4],[-1457.8,-1029.2],[-1482.2,-1039.2],[-1500,-1047.4],[-1505.4,-1046.5],[-1506,-1041.2]]],
  ['66','pave',[[-1438.9,-1019.6],[-1436.9,-1018.3],[-1436.7,-1020.9],[-1437.2,-1022.8],[-1439.3,-1024.2],[-1441.5,-1025.3],[-1442.6,-1022.1]]],
  ['66','pave',[[-1430.4,-1014.6],[-1430.2,-1016.7],[-1427.4,-1018],[-1415.5,-1013.2],[-1415,-1010.9],[-1427,-1015.2]]],
  ['66','pale',[[-1443.3,-1008],[-1440.6,-1007.4],[-1440.9,-1005],[-1443.1,-1004.7]]],
  ['66','double',[[-1432.6,-1018.6],[-1433,-1017],[-1433.6,-1015.4],[-1434.5,-1013.7],[-1435.7,-1012.1],[-1437.2,-1010.6],[-1439,-1009.3],[-1441,-1008.2]]],
  ...stalls([-1500.4,-1042],[-1448.4,-1021],21,[-1.3,3.4]),
  ...stalls([-1497.2,-1021.4],[-1446,-999.3],19,[1.35,-2.9]),
];
// Coated floor of the south concourse, from its edge in the orthophoto; its east end is estimated.
const concourse=[['66','coat',[[-25.3,-1553.5],[-26.1,-1534.3],[3.6,-1550.7],[4.8,-1548.8],[48.6,-1573],[47.7,-1575.1],[77.6,-1591.7],[71.3,-1613.2]]]];
export const patches66=[medical,library,concourse].map(sheet);

// Recesses in the straight wall of the south concourse, in field metres, from west to east.
const half66=[[6.4,5,339.9,1.5,'bay'],[11.2,1.2,339.4,1.1,'door'],[15.9,3,340.6,1.6,'passage'],[20.2,2.1,339.4,1.1,'door']];
export const openings66=[-1,1].flatMap(s=>half66.map(([c,w,head,deep,kind])=>({x0:s*c-w/2,x1:s*c+w/2,head,deep,kind})))
  .concat({x0:-1.4,x1:1.4,head:339.9,deep:1.2,kind:'passage'}).sort((a,b)=>a.x0-b.x0);

// Guardrails stand about .6 m behind the kerb; the corner is open.
const behind=(line,d)=>line.map((p,i)=>{
  const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  return [p[0]-(b[1]-a[1])/l*d,p[1]+(b[0]-a[0])/l*d];
});
const south=behind(kerbSouth,.6);
export const guardrails66=[[...south.slice(0,-1),[-1444.6,-997.7]],behind(kerbEast,.7).slice(1)];
export const lamp66=[-1443.8,-1018.6];
// Hedge and wood behind the rails. Single stems cannot be told apart in the orthophoto: positions are estimated.
const jitter=i=>{const q=Math.sin(i*127.1+11.7)*43758.5453;return q-Math.floor(q);};
const along=(line,step,d,seed)=>{
  const out=[],off=behind(line,1);
  for(let i=1;i<line.length;i++){
    const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/step));
    for(let k=0;k<n;k++){
      const t=(k+.5)/n,w=d+(jitter(seed+out.length)-.5)*1.2,at=j=>a[j]+(b[j]-a[j])*t+(off[i][j]-b[j])*w;
      out.push([at(0),at(1)]);
    }
  }
  return out;
};
export const hedge66=[...along(south,1.5,2.6,3),...along(south,1.7,4.1,90),...along(kerbEast.slice(1,-2),1.4,3.2,170),...along(kerbEast.slice(1,-2),1.5,4.8,200)]
  .filter(([x,z])=>!(x>-1441.6&&z<-1008.5));
const wood66=[...along(south,5.2,7,300),...along(south,6,13,400),...along(south,6.5,20,500)].map(([x,z],i)=>{const h=8+4.5*jitter(600+i);return [x,z,h,h*.3];});
const island66=[[-1456.5,-1027],[-1445.8,-1021.6],[-1478,-1036.4],[-1492,-1042.6]].map(([x,z],i)=>[x,z,6.5+i%2,2.2]);
const clear=(list,x,z,d)=>list.every(([a,b])=>Math.hypot(a-x,b-z)>d);
/** Trees of the game with those of the wood and the island; none of the old ones stays on the asphalt. */
export const trees66=list=>{
  const kept=list.filter(([x,z])=>!patches66.some(p=>p.lines.some(([,k,ring])=>k==='lot'&&inside(x,z,ring)))
    &&!(x>-1510&&x<-1436&&z>-1048&&z<-1010&&inside(x,z,library[1][2])));
  return [...kept,...[...island66,...wood66].filter(([x,z])=>clear(kept,x,z,3.2))];
};

export function blocks66(){
  const out=[],run=([x,z],[a,b],r)=>{const n=Math.ceil(Math.hypot(a-x,b-z)/.7);for(let k=0;k<=n;k++)out.push([x+(a-x)*k/n,z+(b-z)*k/n,r]);};
  for(const line of guardrails66)for(let i=1;i<line.length;i++)run(line[i-1],line[i],.25);
  out.push([...lamp66,.45]);
  for(const p of hedge66)out.push([...p,.6]);
  const y=yard66,rings=[y.shed,y.generator,y.cabinet,...y.boxes,...y.skips,y.trailer];
  for(const [a,b,e,f] of rings){
    const q=[[a,b],[e,b],[e,f],[a,f]].map(yardToWorld);
    q.forEach((p,i)=>run(p,q[(i+1)%4],.25));
  }
  run(yardToWorld([y.terrace.from,y.terrace.v]),yardToWorld([y.terrace.to,y.terrace.v]),.45);
  // Curtain wall a metre in front of the footprint, and the metal fin of the clinic (clinic67.js).
  run(yardToWorld([123.6,y.front.v-.25]),yardToWorld([y.front.line[1]-.25,y.front.v-.25]),.25);
  run([-184.8,-2225.4],[-184.1,-2222.9],.95);
  for(const p of y.guards)out.push([...yardToWorld(p),.14]);
  return out;
}
