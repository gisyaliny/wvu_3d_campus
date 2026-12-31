import {plaza49,lawns,beds49,slope49} from './reynolds49.js';

// Parking round Brooks Hall, metres (x east, z south). Outlines and bay lines
// read off the 0.6 m aerial. Where trees or the PRT hide the paint, the rows
// follow the street-view panoramas and the survey ground: see docs/game/lots48.md.
const run=(n,a,step,b)=>Array.from({length:n},(_,i)=>[a[0]+i*step[0],a[1]+i*step[1]]).map(p=>[p,[p[0]+b[0],p[1]+b[1]]]);
// Lines square to a kerb, `gap` apart. A positive depth lies right of the direction of travel.
const along=(kerb,gap,depth,from=0)=>{
  const out=[];let left=from;
  for(let i=1;i<kerb.length;i++){
    const [a,b]=kerb[i-1],[c,d]=kerb[i],l=Math.hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l;
    for(;left<=l;left+=gap)out.push([[a+u*left,b+v*left],[a+u*left-v*depth,b+v*left+u*depth]]);
    left-=l;
  }
  return out;
};
const between=(a,b,n)=>Array.from({length:n},(_,i)=>a.map((p,j)=>p.map((v,k)=>v+(b[j][k]-v)*(i+1)/(n+1))));
const lines=(tag,kind,list)=>list.map(p=>[tag,kind,p]);

// Hall Street lot below Beechurst.
const north=run(14,[-212.6,-189.2],[1.292,2.246],[3.9,-2.25]);
const middle=[[[-186,-143.2],[-182.3,-145.4]],[[-184.8,-140.8],[-180.6,-143.4]],[[-183.5,-138.5],[-179.4,-140.6]],
  [[-182.4,-136],[-177.9,-137.9]],[[-181.2,-133.8],[-177.1,-135.2]]];
const south=[[[-177,-117.9],[-173.1,-118.8]],[[-176.5,-115.5],[-172.8,-116.2]],[[-175.9,-112.9],[-172.2,-113.7]],
  [[-175.5,-110.4],[-171.6,-111.2]],[[-174.8,-107.9],[-171,-108.5]],[[-174.3,-105.4],[-170.6,-106.1]],[[-173.8,-102.8],[-170.1,-103.6]]];
const spine=[[-221.2,-175.2],[-211.9,-156.5],[-199.6,-129.6],[-196.8,-123.4],[-190.5,-108.7]];
// Asphalt edge under the guideway, from the survey ground.
const river=[[-241.5,-176],[-231.3,-150],[-222.4,-126.5],[-205.5,-104.5]];
const riverside=[
  ...lines('hall-east','gold',[...north,...between(north[13],middle[0],6),...middle,...between(middle[4],south[0],5),...south]),
  ['hall-east','hatchGold',[[-171.6,-102.8],[-169.1,-103.4],[-168.2,-97.6],[-171,-97.6]]],
  ...lines('hall-north','gold',[[[-239.1,-183.3],[-236.6,-178.7]],[[-236.8,-184.9],[-234.1,-180.4]],[[-234.7,-186.1],[-231.9,-181.3]],
    [[-232.2,-187.1],[-229.8,-182.6]],[[-230,-188.5],[-227.5,-183.8]],[[-227.7,-189.6],[-225.1,-185]],
    [[-225.5,-190.8],[-222.8,-186.2]],[[-223.2,-192.1],[-220.5,-187.5]],[[-221,-193.3],[-218.4,-188.7]]]),
  ['hall-north','hatchGold',[[-219.7,-191.3],[-215.5,-192.3],[-215.1,-190.8],[-218.2,-188.7]]],
  ['hall-middle','gold',spine],
  ...lines('hall-middle','gold',[...along(spine,2.57,3.75),...along(spine,2.57,-3.75)]),
  ['hall-middle','hatchGold',[[-205,-133.8],[-201.5,-135],[-200.4,-132.9],[-204.4,-130.8]]],
  ...lines('hall-river','gold',along(river,2.65,-4.7)),
];

// Campus Drive lot north of Brooks Hall.
const west=[[-134.2,-132],[-136.4,-137.3],[-139,-144.6],[-139.6,-150],[-141.4,-157],[-144.8,-163],[-150.5,-176],[-156.7,-190.5],[-161,-200]];
const island=[[-140.9,-185.4],[-140,-183.8],[-134,-185.6],[-136.3,-188.1]];
const campusDrive=[
  ...lines('brooks-east','gold',run(10,[-130.9,-169.7],[1.022,2.6],[2.2,-.85])),
  ...lines('brooks-east','gold',[[[-141.1,-194.7],[-139.3,-195.6]],[[-140.3,-191.9],[-138,-192.7]],[[-139.3,-189.6],[-136.5,-190.4]]]),
  ...lines('brooks-west','gold',along(west,2.72,2.3,1.2)),
  ['brooks-island','bed',island],['brooks-island','edge',[...island,island[0]]],
  ['brooks-kerb','edge',west],
  ['brooks-kerb','edge',[[-144.6,-203.3],[-145.9,-198.3],[-143.6,-196],[-140.1,-196.9],[-136.1,-188.3]]],
  ['brooks-kerb','edge',[[-128,-176.3],[-133,-173.9],[-135.2,-172.3],[-129.9,-172],[-125.1,-160],[-120.9,-150],[-118.8,-144.6],[-123.4,-142.9],[-122.2,-138.3]]],
];

// Reynolds Hall court. One accessible bay and its aisle are painted blue; the
// other two dividers stand between the sign posts and are estimates.
const reynolds=[
  ['reynolds','blue',[[-158.6,-30.1],[-153.6,-30.1]]],['reynolds','blue',[[-158.6,-27.5],[-153.4,-27.5]]],
  ['reynolds','hatchBlue',[[-158.6,-27.5],[-153.4,-27.5],[-153.2,-25.2],[-158.6,-25.2]]],
  ['reynolds','estimated',[[-158.6,-32.6],[-153.7,-32.6]]],['reynolds','estimated',[[-158.7,-35.1],[-153.8,-35.1]]],
];

// Lot south of Reynolds Hall, under the guideway. All paint is legible in the aerial.
const cap52=Array.from({length:13},(_,i)=>[-162.6+6.4*Math.cos(i*Math.PI/12),167.3+6.4*Math.sin(i*Math.PI/12)]);
const rows52=[run(13,[-160.7,128.9],[-.11,2.8],[4.9,0]),run(12,[-163.1,132.4],[-.05,2.77],[-5.1,0]),
  run(12,[-175.3,148.4],[-.08,2.78],[-4.9,0]),run(10,[-142.3,156.7],[0,2.83],[-5.4,0])];
const kerb52=run(5,[-147.4,131.2],[0,6.1],[2.6,0]);
const south52=[
  ...lines('south','gold',[...rows52.flat(),...kerb52]),
  ['south','hatchGold',[[-162.2,127.8],[-160.6,127.8],[-161.9,167.2],[-163.7,167.2]]],['south','hatchGold',cap52],
  ['south','hatchGold',[[-160,125.3],[-154.4,125.3],[-154.4,127.2],[-160,127.2]]],
  ['south','hatchGold',[[-147.4,129.7],[-141.7,129.7],[-141.7,131],[-147.4,131]]],
  ['south','bed',[[-144.4,131.1],[-141.9,130.6],[-141.7,156],[-144.7,156]]],
];
// Parked cars stand in marked bays. Which bays are taken is a guess: x, z, heading.
const parkIn=(rows,skip)=>rows.slice(1).flatMap(([p,q],i)=>{
  const [a,b]=rows[i];
  return skip(i)?[]:[[(a[0]+b[0]+p[0]+q[0])/4,(a[1]+b[1]+p[1]+q[1])/4,Math.atan2(b[0]-a[0],a[1]-b[1])+(i%3===1?Math.PI:0)]];
});
export const cars48=[
  ...rows52.flatMap((r,k)=>parkIn(r,i=>(i*3+k*2)%7===3)),
  ...[0,1,3].map(i=>[-146.2,134.2+i*6.1,Math.PI]),
  [-156.2,-31.35,Math.PI/2],[-156.2,-33.85,Math.PI/2]
];
export const carBlocks=cars48.flatMap(([x,z,a])=>[-1.4,0,1.4].map(t=>[x+Math.sin(a)*t,z-Math.cos(a)*t,.95]));

// Foot of the concrete wall that holds up Beechurst Avenue, from the survey ground.
export const wall48=[[-167.2,-97],[-167.6,-101.9],[-169.1,-107.2],[-170.5,-115],[-172.1,-123.1],[-174.2,-131.4],[-176.1,-138.6],[-179.3,-143.5],
  [-183.1,-150.2],[-188.1,-158.3],[-191.8,-164.7],[-194.7,-169.2],[-197.2,-174.4],[-200.8,-179.3],[-202.6,-185],[-205.4,-190.2],[-206.6,-192.4]];
// The 1 m ground takes up to 1.4 m to climb a step that starts .4 m behind the
// foot, so the drawn wall spans that much on both sides.
export const wallSpan=[-1.02,1.82];
// Stations along the wall, each moved to the given distances behind the foot.
export function wallStations(offsets=wallSpan,gap=1.5){
  const list=[];
  for(let i=1;i<wall48.length;i++){
    const [a,b]=wall48[i-1],[c,d]=wall48[i],l=Math.hypot(c-a,d-b),n=Math.ceil(l/gap);
    for(let k=0;k<n+(i===wall48.length-1);k++){
      const x=a+(c-a)*k/n,z=b+(d-b)*k/n;
      list.push(offsets.map(t=>[x-(d-b)/l*t,z+(c-a)/l*t]));
    }
  }
  return list;
}
export const wallBlocks=wallStations([-.57],.7).map(([[x,z]])=>[x,z,.45]);
// Walkers behind the fence stand on the pavement that covers the step.
export function wallSurface(sample){
  const [front,back]=wallSpan;
  return (x,z)=>{
    if(x<-209||x>-164||z<-194||z>-96)return sample(x,z);
    for(let i=1;i<wall48.length;i++){
      const [a,b]=wall48[i-1],[c,d]=wall48[i],l=Math.hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l;
      const s=(x-a)*u+(z-b)*v,t=(z-b)*u-(x-a)*v;
      if(s<0||s>l||t<front||t>back)continue;
      const e=back+.3-t;
      return sample(x-v*e,z+u*e)+.07;
    }
    return sample(x,z);
  };
}

export const asphalt48=[
  [[-241.8,-181.8],...river,[-190.5,-100.5],[-184,-97],...wall48,[-211.5,-193.6],[-221.2,-193.8]],
  [...west,[-161,-212.4],[-151,-210],[-143.3,-207.5],[-144.6,-203.3],[-145.9,-198.3],[-143.6,-196],[-140.1,-196.9],[-136.1,-188.3],
    [-133.8,-185.6],[-131.3,-185.6],[-128,-177],[-133,-173.9],[-135.2,-172.3],[-129.9,-172],[-125.1,-160],[-120.9,-150],[-118.8,-144.6],
    [-123.4,-142.9],[-122.2,-138.3]],
  [[-175.7,-69.1],[-176.9,-65],[-176.9,-58.7],[-175.9,-55.6],[-172.5,-51.2],[-170.6,-46.2],[-170.9,-40],[-172.5,-35.6],[-175,-31.6],
    [-180,-29],[-180,-22.5],[-152.4,-22.5],[-153.4,-37.5],[-159.1,-37.6],[-160,-45],[-161.9,-50],[-165.3,-55.6],[-167.5,-58.7],[-168.3,-69]],
  [[-158,119.4],[-152.2,120.4],[-141.4,122],[-141.6,189],[-151,188],[-160,186.5],[-177,185.5],[-181,183],[-182.2,160],[-181,148],[-178.6,137],[-176,128],[-170,121]],
];
// Lawn over the trace that the misplaced Campus Drive leaves in the base map.
export const bank48=[[-206,-240.3],[-198.4,-238.7],[-187.7,-235],[-173.4,-229.9],[-153.5,-223.4],[-140,-218.6],[-137,-218],
  [-150.5,-226],[-165,-235.5],[-180,-244.5],[-192.3,-249],[-203.5,-248.4],[-211.5,-245]];
const trail49=[[-207.2,-36.4],[-203.9,-36.4],[-191.9,33],[-190.3,86],[-190.3,98],[-193.1,98],[-193.1,86],[-194.8,33]];
export const lots48=[
  {bounds:[-210,-237,-133,-211],lines:[['campus','double',[[-209.5,-235.8],[-199.3,-234],[-189.3,-230.6],[-175,-225.4],[-155,-218.8],[-134,-211.6]]]]},
  {bounds:[-242,-194,-168,-97],lines:[['hall','lot',asphalt48[0]],...riverside]},
  {bounds:[-161,-213,-118,-132],lines:[['brooks','lot',asphalt48[1]],...campusDrive]},
  {bounds:[-180,-69,-152,-22],lines:[['reynolds','pave',asphalt48[2]],...reynolds]},
  // Bark on the bank below the guideway at the corner of the loop road.
  {bounds:[-134,-33,-108,-9],lines:[['loop-bank','bed',[[-112.4,-26.3],[-118.2,-18.5],[-126.6,-12.6],[-129.2,-20.2],[-130.8,-30.4],[-120,-31]]]]},
  {bounds:[-184,118,-140,190],lines:[['south','lot',asphalt48[3]],...south52]},
  {bounds:[-217,-46,-150,99],lines:[['bank49','grass',slope49],['bank49','walk',trail49],['terrace49','pave',plaza49],...lines('terrace49','grass',lawns),...lines('terrace49','bed',beds49)]},
];

// The map draws Campus Drive 8 m up the bank beside it, its pavement in the
// carriageway, and Hall Street across the bays under the guideway. Old vertex to
// new, so every road, crossing and drive that shares a vertex stays joined.
const moved=new Map([
  [[-215.85,-236.73],[-214.1,-235.3]],[[-210.61,-241.32],[-208,-235.6]],[[-202.77,-244.31],[-199.3,-234]],
  [[-192.35,-244.73],[-189.3,-230.6]],[[-179.95,-240.5],[-175,-225.4]],[[-150.76,-221.85],[-155,-218.8]],
  [[-152.98,-212.68],[-153.5,-211.6]],[[-159.94,-219.36],[-165,-215.6]],[[-186,-236.77],[-186,-223.2]],
  [[-194.55,-238.33],[-192.5,-225]],[[-200.51,-237.31],[-199.3,-226.6]],[[-206.59,-234.63],[-203.5,-227.6]],
  [[-207.52,-230.95],[-205.8,-226.6]],[[-206.61,-226.64],[-206.9,-225]],[[-218.25,-135.95],[-214.5,-136]],
].map(([p,q])=>[String(p),q]));
export function realign48(road){
  if(!road.points.some(p=>moved.has(String(p))))return road;
  return {...road,points:road.points.map(p=>moved.get(String(p))??p),...road.way===1349726308&&{width:8.4}};
}

// Mapped outlines that these replace, by their first corner.
const mapped=new Set(['-208.7,-122.2','-116,-139.9','-161,-21.5']);
export const redrawn=ring=>mapped.has(String(ring[0]));
