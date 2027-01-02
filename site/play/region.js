import {ground58} from './params/ground58.js';
import {blocks58} from './params/site58.js';
import {gradePonds} from './params/shore43.js';
import { campusPatches as paving43 } from './params/ground43.js';
// All datasets share Woodburn's local UTM frame. This packet can live beside
// the original 64 MiB research site or travel inside the standalone HTML.
import {registerBuilding,registerPath,outsideHalls} from './params/campus.js';
import {road65} from './params/kerbs65.js';
import {canopySupports,registerRuby} from './params/health-sciences.js';
import {rubyPlaza} from './params/ruby-plaza.js';
import {crossingId,crossingParams,calibratedCrossingRing,toLocal,bridge} from './params/crossing.js';
import {expandCity,bankFilter} from './city-data.js';
import {entranceObstacles,fitEntryGround} from './params/entrances.js';
import {prepareShelters} from './params/streets.js';
import {prepareBridges} from './params/bridges.js';
import {stationObstacles} from './params/prt-stations.js';
import {beechurstBlocks} from './beechurst-span.js';
import {createWorld,fineSampler} from './motion.js';
import {entryBlocks,approachTrees,ledges,settleCrossingRoad} from './params/entry-yard.js';
import {beamBlocks} from './params/beam-street.js';
import {concourse,walkwayRuns} from './params/reynolds-walk.js';
import {prepareBrooksWalk} from './params/brooks-walk.js';
import {prepareCourts20} from './params/courts20.js';
import {registerRoof20} from './params/roof20.js';
import {prepareArnold} from './arnold-walk20.js';
import {downtownRing,prepareDowntown17} from './params/downtown17.js';
import {health17Ring,health17Blocks} from './params/health17.js';
import {health18Blocks,health18Ring} from './params/health18.js';
import {fitHealth19Ground,health19Ring,health19Blocks} from './params/health19.js';
import {downtown19Ring} from './params/downtown19.js';
import {envelope19} from './params/campus19.js';
import {residenceBlocks,grantRails} from './params/residence18.js';
import {colsonRails} from './params/downtown18.js';
import {courtBlocks,courtOutline,fitCourt} from './params/brooks-court.js';
import {fitService} from './params/brooks-north22.js';
import {wallBlocks,carBlocks} from './params/lots48.js';
import {footprint,blocks49,clear49,bank49,trees49} from './params/reynolds49.js';
import {ground61} from './params/ground61.js';
import {blocks61,trees61} from './params/plaza61.js';
import {blocks62,trees62} from './params/evansdale62.js';
import {blocks64,trees64} from './params/evansdale64.js';
import {blocks65,artsOutline} from './params/evansdale65.js';
import {blocks66,trees66} from './params/yards66.js';
import {rings61} from './params/downtown61.js';
import {ground48} from './params/ground48.js';
import {ground54} from './params/ground54.js';
import {towersBlocks} from './params/towers-station.js';
import {blocks54,planted54} from './params/rec54.js';
import {rec,survey17} from './params/evansdale17.js';
import {prepareBrooksRamp} from './params/brooks-ramp22.js';
import {compass25} from './params/brooks-compass25.js';
import {brooksFrame} from './params/brooks.js';
import {benchBlocks} from './params/bench23.js';
import {reynolds} from './params/reynolds.js';
import {pharmacy,high485,shopBlocks} from './params/front-yard.js';
import {salonBlock} from './params/wesley.js';
import {streetBlocks,fitProspect} from './params/high-street.js';
import {downtownObjects} from './params/downtown-objects.js';
import {campusObjects} from './params/campus-objects.js';
import {createPrtRoute} from './prt-route.js';
import {receive} from './assets53.js';
import {arenaObstacles} from './arenas.js';
import {stadiumHoles} from './stadium59.js';
import {yardHoles} from './gates60.js';
import {prepareUnderpasses} from './underpasses.js';
import {fitCampusLink,link} from './params/engineering.js';
import {createTowersRoute} from './towers-route.js';
import {createBeechurstRoute} from './beechurst-route.js';
import {createEngineeringRoute,overbridgeCuts,engineeringBlocks,workshop,walks63} from './engineering-route.js';
import {ground63} from './params/ground63.js';
import {ground66} from './params/ground66.js';
import {ground68} from './params/ground68.js';
import {blocks69,trees69} from './params/north69.js';
import {blocksStatler,statlerOutline} from './params/statler69.js';
import {buildings69,blocksBall,suites69,trees70} from './params/ballpark69.js';
import {buildings71,blocks71} from './params/ballpark71.js';
import {blocksArts,treesArts} from './params/arts69.js';
import {blocks68,road68,trees68,ticketWalls} from './params/corner68.js';
import {supports51,cutBlocks51} from './beechurst-station.js';
import {blocks51} from './params/beechurst51.js';

export function readRegion(){
  return readPacket(window.rideRegion || '../../region/wvu.gz');
}

export async function readPacket(url){
  const res=await fetch(url);
  if(!res.ok) throw Error('Regional survey unavailable. Run tools/serve_ride.py');
  const bytes=await receive(res);
  if(bytes[0]!==31)return JSON.parse(new TextDecoder().decode(bytes));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).json();
}

// The laser has no returns from the water between z=225 and 360, and two surveys
// meet at 360. Interpolation left bars and a sill above the surface. Put the bed
// back. The east bank stands up to 20 m behind its mapped line.
function levelBed({x0,z0,terrain:{cols,heights}},water,level){
  const ring=water.find(r=>r.length>300);
  if(!ring)return;
  const crossings=z=>ring.flatMap(([a,b],i)=>{
    const [c,d]=ring[(i+1)%ring.length];
    return b>z===d>z?[]:[a+(c-a)*(z-b)/(d-b)];
  }).sort((a,b)=>a-b);
  for(let j=Math.round((225-z0)/4);z0+4*j<=390;j++){
    const x=crossings(z0+4*j);
    for(let k=0;k+1<x.length;k+=2)
      for(let i=Math.ceil((x[k]+4-x0)/4);x0+4*i<x[k+1]+20;i++){
        const n=j*cols+i;
        if(heights[n]<level+2.3)heights[n]=Math.min(heights[n],level-.1);
      }
  }
}

// The original four-metre terrain interpolates the hillside through the
// forecourt. Fit the two pavement strips to ground returns, including the
// recessed lobby. Both the terrain mesh and the walker sample these vertices.
function crossingGround({x0,z0,terrain:{cols,rows,heights}},building){
  const src=building.sourceRing;
  const [ax,az]=src[4],[bx,bz]=src[5],length=Math.hypot(bx-ax,bz-az);
  const c=(bx-ax)/length,s=(bz-az)/length;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const band=(x,lo,hi,blur)=>clamp(1+Math.min(0,x-lo,hi-x)/blur);
  const xs=src.map(p=>p[0]),zs=src.map(p=>p[1]);
  const left=Math.max(0,Math.floor((Math.min(...xs)-x0-20)/4));
  const right=Math.min(cols-1,Math.ceil((Math.max(...xs)-x0+20)/4));
  const top=Math.max(0,Math.floor((Math.min(...zs)-z0-20)/4));
  const bottom=Math.min(rows-1,Math.ceil((Math.max(...zs)-z0+20)/4));
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
    const x=x0+4*i,z=z0+4*j;
    const [u,v]=toLocal(x,z);
    const along=c*(x-ax)+s*(z-az),depth=c*(z-az)-s*(x-ax);
    const lobby=clamp((u-41)/8);
    const long=band(u,-7,54,7)*clamp((v+9.8)/3.95)*clamp((9.1+lobby*2.7-v)/5.8);
    const short=band(along,1,length+1.5,7)*band(depth,-5.6,3.5,4.4);
    if(!(long||short))continue;
    const yLong=321.17-.04*lobby+.022*Math.min(v,3.4+lobby*1.1);
    const yShort=321.19+.021*Math.min(depth,3.2);
    const target=(long*yLong+short*yShort)/(long+short),idx=j*cols+i;
    heights[idx]+=(target-heights[idx])*Math.max(long,short);
  }
}

// The laser finds the tops of trees but splits closed canopy into thin spires,
// 33 m tall and 1.4 m wide. Give a crown the usual width for its height, as far
// as walls and tracks leave room. Trunks stay where they were measured.
export function crowns(buildings,clear){
  const cells=new Map(),key=(x,z)=>Math.floor(x/16)+4096*Math.floor(z/16),reach=5.5;
  for(const {ring} of buildings)ring.forEach((a,i)=>{
    const b=ring[(i+1)%ring.length];
    for(let x=Math.floor((Math.min(a[0],b[0])-reach)/16);x<=Math.floor((Math.max(a[0],b[0])+reach)/16);x++)
      for(let z=Math.floor((Math.min(a[1],b[1])-reach)/16);z<=Math.floor((Math.max(a[1],b[1])+reach)/16);z++){
        const k=x+4096*z;if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push([a,b]);
      }
  });
  return tree=>{
    const [x,z,h,r,...rest]=tree;let R=Math.min(reach,.3*h);
    if(R<=r)return tree;
    for(const [[a,b],[c,d]] of cells.get(key(x,z))??[]){
      const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2||1)));
      R=Math.min(R,Math.hypot(a+(c-a)*t-x,b+(d-b)*t-z)-.4);
    }
    while(R>r&&!clear([x,z,h,R]))R-=.6;
    return R>r?[x,z,h,R,...rest]:tree;
  };
}

function registerCrossing(b){
  if(b.id!==crossingId)return b;
  return {...b,sourceRing:b.sourceRing??b.ring,ring:calibratedCrossingRing(b)};
}

function crossingWalks(roads,building){
  const {lobby}=crossingParams(building).doors;
  const matches=([x,z],[a,b],radius=.03)=>Math.hypot(x-a,z-b)<radius;
  // The elevated span has its own walk mode. A second path painted directly
  // below it would end inside the wall and attract ground-level navigation.
  const span=({kind,points:p})=>kind==='footway'&&p.length===2&&
    ((matches(p[0],bridge.start)&&matches(p[1],bridge.end))||
     (matches(p[1],bridge.start)&&matches(p[0],bridge.end)));
  return roads.filter(r=>!span(r)).map(road=>{
    if(road.kind!=='footway'||!matches(road.points.at(-1),building.sourceRing[4],.1))return road;
    const landing=[lobby.x-.95*Math.sin(lobby.yaw),lobby.z+.95*Math.cos(lobby.yaw)];
    return {...road,points:[...road.points,landing]};
  });
}

export function mergeRegion(core,region,cityWide=false){
  let {cols}=region;
  let heights=new Float32Array(cols*region.rows);
  for(let i=0,h=0;i<heights.length;i++){
    h=(i%cols?h:0)+region.dh[i];
    heights[i]=h*.1;
  }
  delete region.dh;
  const t=core.terrain;
  for(let j=0;j<t.rows;j++)for(let i=0;i<t.cols;i++)
    heights[(750+j)*cols+538+i]=t.heights[j*t.cols+i];
  if(cityWide){heights=expandCity(region,heights);region.buildings=buildings71(buildings69(region.buildings));}
  const {width,depth,x0,z0,rows}=region;
  cols=region.cols;
  const survey={width,depth,x0,z0,terrain:{cols,rows,heights}};
  if(core.waterLevel)levelBed(survey,region.water,core.waterLevel);
  const bare=createWorld({...survey,trees:[],buildings:[],water:[]});
  const prt=createPrtRoute(region,bare);
  prt.towers=createTowersRoute(region,prt,bare);
  prt.beechurst=createBeechurstRoute(prt);
  prt.engineering=createEngineeringRoute(prt);
  const cuts=prepareUnderpasses(prt,bare),over=overbridgeCuts(prt);
  const index=new Map();
  for(const p of prt.line){
    const key=Math.floor(p.x/16)+1024*Math.floor(p.z/16);
    if(!index.has(key))index.set(key,[]);
    index.get(key).push(p);
  }
  const clearTrack=([x,z,h,r])=>{
    const k=Math.floor(x/16)+1024*Math.floor(z/16);
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
      const pts=index.get(k+i+1024*j);
      if(pts&&pts.some(p=>(x-p.x)**2+(z-p.z)**2<(3.6+r)**2))return false;
    }
    return prt.towers.clear(x,z,r)&&prt.beechurst.clear(x,z,r)&&prt.engineering.clear(x,z,r)&&!prt.stations.some(p=>(x-p.x)**2+(z-p.z)**2<19*19);
  };
  const omit=new Set(region.buildings.filter(b=>b.kind==='transportation').map(b=>b.id));
  // The Engineering skybridge occupies the fifth floor. Keep the plaza beneath open.
  omit.add('way_1293330597');
  omit.add(link.id);
  omit.add('way_1293330598');omit.add('relation_8555343');
  const fitHall=b=>{
    const collisionRing=(region.inset&&rings61[b.id])||(downtown19Ring(b)??(region.inset&&downtownRing(b)));
    if(collisionRing)return {...b,collisionRing};
    if(region.inset&&b.id==='way_117906318')return {...b,collisionRing:courtOutline(b)};
    if(b.id!=='way_1204559522')return registerBuilding(b);
    return {...b,sourceRing:b.sourceRing??b.ring,ring:b.ring.map((p,i)=>i===6?reynolds.elbow:p),...region.inset&&{collisionRing:footprint}};
  };
  // The street capture shows an unobstructed pavement beside the wall.
  // Honors SW (#468): the canopy detection in front of the street sign
  // covers a bare verge. Exclude only this measured centre from the merger.
  const clearHonors=([x,z])=>(x+145.251)**2+(z+290.747)**2>.25;
  const clearBrooks=([x,z])=>!(x===-157.25&&z===-126.25||x===-158.75&&z===-131.75);
  core={...core,buildings:core.buildings.map(fitHall).map(registerRoof20),roads:core.roads.map(registerPath).map(road65),
    trees:core.trees.filter(tree=>outsideHalls(tree)&&clear49(tree)&&clearBrooks(tree)&&clearHonors(tree)).concat(region.inset?[...bank49,...trees49]:[])};
  const first=new Set(core.buildings.map(b=>b.id));
  const central={...core,trees:core.trees.filter(clearTrack),buildings:core.buildings.filter(b=>!omit.has(b.id))};
  const outside=region.buildings.filter(b=>!omit.has(b.id)&&!first.has(b.id)).map(registerCrossing).map(registerRuby).map(registerRoof20);
  for(const b of outside){
    if(region.inset&&envelope19[b.id]?.[0][0]==='shelter')b.postsOnly=true;
    const outline=downtown19Ring(b)??health19Ring(b)??(region.inset&&(b.id==='way_276916616'?artsOutline(b.ring):b.id==='way_106948875'?statlerOutline(b.ring):health18Ring(b)??health17Ring(b)));
    if(outline)b.collisionRing=outline;
  }
  const crossing=outside.find(b=>b.id===crossingId);
  const roads=region.roads.map(registerPath).map(fitProspect);
  if(crossing){
    crossingGround(survey,crossing);
    settleCrossingRoad(survey);
  }
  if(region.inset)fitEntryGround(survey);
  fitHealth19Ground(survey);
  const plaza=rubyPlaza(survey,outside);
  const dry=bankFilter(region.creeks);
  // Survey 3058: this generated trunk intersects the ERB entrance forecourt.
  const clearErb=([x,z])=>x!==-1531||z!==-1119;
  const forest=region.trees.filter(tree=>clearErb(tree)&&clearTrack(tree)&&plaza.keep(tree)&&dry(tree)&&clearHonors(tree));
  if(crossing&&region.inset)forest.push(...approachTrees);
  const ponds = paving43
    .flatMap(p => p.lines)
    .filter(([, m]) => m === 'pond')
    .map(([, , p]) => p);

  const hasObsoleteA = region.water.some(
    w => w[0] && w[0][0] === -1491 && w[0][1] === -1451.9
  );
  const hasObsoleteB = region.water.some(
    w => w[0] && w[0][0] === -1507.3 && w[0][1] === -1412.2
  );

  const waterForData = (hasObsoleteA && hasObsoleteB)
    ? [
        ...region.water.filter(w =>
          !(w[0] && (
            (w[0][0] === -1491 && w[0][1] === -1451.9) ||
            (w[0][0] === -1507.3 && w[0][1] === -1412.2)
          ))
        ),
        ...ponds
      ]
    : region.water;

  const data={...survey,water:waterForData,waterLevel:core.waterLevel,
    roads:(crossing?crossingWalks(roads,crossing):roads).map(plaza.walk).concat(walks63).map(road65).map(road68),
    buildings:[...central.buildings,...outside],trees:[...central.trees,...forest],
    origin:core.origin,central,core,outside,forest,region,prt};
  if (waterForData !== region.water) gradePonds(data,ponds);
  data.channels=(region.creeks??[]).flatMap(r=>r.banks??[]);
  data.underpass=walks63[1].points.map(([x,z])=>({x,z}));
  data.cuts=cuts.holes.concat(over.holes,stadiumHoles(),yardHoles());
  data.blockers=arenaObstacles().concat(cuts.barriers,over.barriers,canopySupports(outside),plaza.blocks,stationObstacles(prt.stations.filter((s,i)=>i!==1&&i!==3),bare));
  data.blockers.push(salonBlock,{ring:workshop});
  fitCampusLink(survey,data.blockers);
  data.blockers.push(...beechurstBlocks(prt),...cutBlocks51(prt,bare.groundAt));
  if(region.inset)data.blockers.push(...entranceObstacles(data));
  prepareBridges(data);
  prepareShelters(data,bare.groundAt);
  if(region.inset)prepareBrooksWalk(data);
  prepareCourts20(data);
  prepareArnold(data);
  if(!region.inset)data.streetObjects=[...health19Blocks];
  if(region.inset){
    prepareDowntown17(data);
    data.streetObjects=[...entryBlocks,...ledges,...beamBlocks,...wallBlocks,...blocks49,...streetBlocks,...health17Blocks,...health18Blocks,...residenceBlocks,...health19Blocks];
    data.streetObjects.push(...benchBlocks);
    for(const b of outside)if(b.postsOnly)for(const [x,z] of b.ring)data.streetObjects.push([x,z,.095]);
    data.stairRails=[...colsonRails,...grantRails];
    data.concourse=true;
    const hall=central.buildings.find(b=>b.id==='way_117906318');
    if(hall){
      const [u,v]=compass25.door,[dx,d,r]=compass25.bin;
      data.streetObjects.push([...brooksFrame(hall.ring)(u-d,v-dx),r]);
      fitCourt(data,hall);
      fitService(data,hall);
      prepareBrooksRamp(data);
      data.streetObjects.push(...courtBlocks(hall));
    }
    const [deck]=walkwayRuns(bare.groundAt);
    for(const [x,z] of concourse.piers.map(u=>deck.at(u)))data.streetObjects.push([x,z,.522]);
    for(const {p:[x,z],wide} of supports51(prt,bare.groundAt))data.streetObjects.push([x,z,wide?.72:.5]);
    data.streetObjects.push(...blocks51,...carBlocks,...blocks58(),...blocks61(),...blocks62(),...blocks64(),...blocks65(),...blocks66(),...blocks68(),...blocks69(),...blocksStatler(),...blocksArts(),...blocksBall(),...blocks71(),...blocks54(survey17(rec)));
    data.trees=treesArts(trees69(trees68(trees66(trees64(trees62(trees61(planted54(data.trees)))))))).concat(trees70);
    data.blockers.push({id:'tickets',ring:ticketWalls},{id:'suites',ring:suites69});
    central.trees=trees61(central.trees);
    const store=outside.find(b=>b.id===pharmacy.id);
    const west=central.buildings.find(b=>b.id===high485.id);
    if(west){
      const [lamp,meter,[x,z]]=shopBlocks(west,high485);
      data.streetObjects.push(lamp,meter);
      // The tree inventory drives both seasonal rendering and trunk collision.
      const tree=[x,z,...high485.crown];
      data.trees.push(tree);
      central.trees.push(tree);
    }
    if(store){
      const [x,z]=store.ring[3],dx=store.ring[2][0]-x,dz=store.ring[2][1]-z,length=Math.hypot(dx,dz);
      for(const [[u,v],radius] of [[pharmacy.lamp,.16],[pharmacy.tree,.18]])
        data.streetObjects.push([x+(u*dx-v*dz)/length,z+(u*dz+v*dx)/length,radius]);
    }
    for(const [k,x,z,a,,node] of [...downtownObjects,...campusObjects]){
      data.streetObjects.push([x,z,k==='w'?.27:k==='b'||k==='m'?.28:k==='f'?.19:.115,node]);
      if(k==='b')for(const d of [-.59,.59])
        data.streetObjects.push([x+d*Math.sin(a),z-d*Math.cos(a),.27,node]);
    }
  }
  if(region.inset){
    data.fine=[ground48,...ground54,ground58,ground61,ground63,...ground66,...ground68];
  }else data.fine=[ground63];
  const fineGround=data.fine.reduce((at,f)=>fineSampler(f,at),createWorld({...survey,trees:[],buildings:[],water:[]}).groundAt);
  if(region.inset)data.streetObjects.push(...towersBlocks(prt,fineGround));
  (data.streetObjects??=[]).push(...engineeringBlocks(prt,fineGround));
  data.trees=data.trees.map(crowns(data.buildings,clearTrack));
  const world=createWorld(data);
  return {data,world,prt};
}

export function addRegion(nav,places){
  nav.places.push(...places);
  nav.tours.push({name:'Evansdale · Engineering to the arts',zh:'埃文斯代尔 · 从工程到艺术',ids:['way_468562625','way_106948875','way_106922849','way_276916616','way_586724413']},
    {name:'Health Sciences & football',zh:'健康科学与橄榄球场',ids:['way_278023377','way_1431102988','way_275276055','milan-puskar']});
}

export function areaName({x,z},zh=false){
  if(z>370)return zh?'摩根敦市中心':'Morgantown';
  if(z<-1810&&x>-1210||z<-1630&&x>-321&&x<-200)return zh?'健康科学校区':'Health Sciences';
  if(z<-665 && (x<-580 || z<-1420))return zh?'埃文斯代尔校区':'Evansdale';
  return zh?'市中心校区':'Downtown';
}

const named=[
  [106922849,'埃文斯代尔图书馆'],[106948875,'工程科学楼'],[276916235,'工程研究楼'],
  [586709169,'先进工程研究楼'],[468562625,'埃文斯代尔跨线中心'],[277481567,'学生运动中心'],
  [276916616,'卡纳迪创意艺术中心'],[586724413,'西弗吉尼亚大学艺术博物馆'],
  [335698275,'林肯宿舍'],[754861226,'贝内特塔楼'],[610883809,'奥克兰西楼'],[610883813,'奥克兰东楼'],
  [254097489,'农业科学附楼'],[558044929,'农业科学楼'],[277604004,'艾伦与珀西瓦尔楼'],
  [120256246,'法学院'],[335698455,'埃里克森校友中心'],[275276055,'大学医院'],
  [1431102988,'罗伯特·伯德健康科学中心'],[278023377,'登山者交通站'],
  [434303439,'摩根敦市政厅'],[120858641,'摩根敦公共图书馆']
];

// Prefer a mapped public path along a long facade. The entrance itself can be
// elsewhere, so previews and directions are explicitly described as viewpoints.
export function regionalPlaces(data,world){
  const paths=data.roads.filter(r=>['footway','pedestrian','path','cycleway'].includes(r.kind));
  const places=[];
  for(const [way,zh] of named){
    const id='way_'+way;
    const b=data.outside.find(v=>v.id===id);
    if(!b||!b.name)continue;
    const cx=b.ring.reduce((s,p)=>s+p[0],0)/b.ring.length;
    const cz=b.ring.reduce((s,p)=>s+p[1],0)/b.ring.length;
    const nearby=paths.filter(r=>r.points.some(([x,z])=>Math.abs(x-cx)<200&&Math.abs(z-cz)<200));
    let best=Infinity,spot,face;
    b.ring.forEach(([x,z],i)=>{
      const [u,v]=b.ring[(i+1)%b.ring.length];
      const len=Math.hypot(u-x,v-z);
      if(len<2)return;
      const a=(x+u)/2,c=(z+v)/2;
      for(const side of [1,-1])for(const radius of [10,16,24]){
        const q=a+side*(v-z)/len*radius, r=c-side*(u-x)/len*radius;
        if(![0,.5,1,-1].every(o=>world.canStand(q+o,r)&&world.canStand(q,r+o)))continue;
        const h=world.heightAt(q,r);
        if(Math.abs(world.heightAt(q+1,r)-h)>.5||Math.abs(world.heightAt(q,r+1)-h)>.5)continue;
        let cost=22;
        for(const road of nearby)for(const [px,pz] of road.points)
          cost=Math.min(cost,Math.abs(px-q)+Math.abs(pz-r));
        cost+=radius*.3-Math.min(60,len)*.21+Math.hypot(q-cx,r-cz)*.045;
        if(cost<best){best=cost;face=[a,c];spot={x:q,z:r,yaw:Math.atan2(a-q,r-c)};}
      }
    });
    if(!spot)continue;
    // Keep the selected facade in view while moving the player onto the
    // nearest mapped pedestrian segment. Endpoints can be a block apart.
    const [fx,fz]=face;
    // The closest Spruce Street sidewalk sits 3 m from City Hall. Look from
    // across the street instead. Shift up the hospital walk past a tree.
    const hint=way===434303439 ? [83,534] : way===275276055 ? [-166,-2089] : [spot.x,spot.z];
    const [sx,sz]=hint;
    let shift=9, snapped=spot;
    for(const {points} of nearby)for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[u,v]=points[i],dx=u-a,dz=v-b;
      const t=Math.max(0,Math.min(1,((sx-a)*dx+(sz-b)*dz)/(dx*dx+dz*dz||1)));
      const x=a+t*dx,z=b+t*dz;
      const dist=Math.hypot(x-sx,z-sz);
      if(dist>=shift||Math.hypot(fx-x,fz-z)<7)continue;
      const yaw=Math.atan2(fx-x,z-fz);
      if(Math.cos(yaw-spot.yaw)<(way===434303439 ? .73 : .84))continue;
      const h=world.heightAt(x,z);
      if(![-1,0,1].every(dx=>[-1,0,1].every(dz=>
        world.canStand(x+dx,z+dz)&&Math.abs(world.heightAt(x+dx,z+dz)-h)<.65)))continue;
      if(![.2,.4,.6,.8].every(f=>world.canStand(x+(fx-x)*f,z+(fz-z)*f)))continue;
      snapped={x,z,yaw};
      shift=dist;
    }
    spot=snapped;
    // Look past the tree to the inset door on the west half of the canopy.
    if(way===275276055){
      // A change to the south podium must not turn the north station stop
      // into a view of the opposite elevation during auto-selection.
      if(b.sourceRing&&world.canStand(-165.91,-2088.987))spot={x:-165.91,z:-2088.987};
      const [x,z]=b.ring[6],[a,c]=b.ring[7];
      spot.yaw=Math.atan2(x+.29*(a-x)-spot.x,spot.z-z-.29*(c-z));
    }
    if(id===crossingId){
      // Keep the established skybridge arrival at the public footpath end.
      // Also expose the actual door separately from the outdoor camera.
      const door=crossingParams(b).doors.lobby;
      const x=-1485.38,z=-1352.76;
      if(world.canStand(x,z))spot={x,z};
      spot.yaw=Math.atan2(door.x-spot.x,spot.z-door.z);
      spot.pitch=.135;spot.bridgeDoor=door;
    }
    if(way===754861226)spot.pitch=.185;
    const nearest=data.prt.stations.reduce((a,b)=>Math.hypot(a.x-spot.x,a.z-spot.z)<Math.hypot(b.x-spot.x,b.z-spot.z)?a:b);
    const meters=Math.round(Math.hypot(nearest.x-spot.x,nearest.z-spot.z));
    places.push({...spot,id,kind:'building',name:b.name,zh,radius:5,footprintId:id,
      alias:way===754861226?'Evansdale Residential Complex Towers Lyon Braxton Brooke 宿舍群 双塔':way===275276055?'J.W. Ruby Memorial Hospital 鲁比纪念医院':way===1431102988?'HSC Health Sciences Center 健康科学中心':'',
      url:'https://www.openstreetmap.org/way/'+way,
      description:areaName(spot)+' · Exterior view. Nearest PRT station is '+nearest.name+' ('+meters+' m straight-line).',
      descriptionZh:areaName(spot,true)+' · 室外观察点。最近的 PRT 车站为 '+nearest.name+'，直线距离约 '+meters+' 米。'});
  }
  return places;
}
