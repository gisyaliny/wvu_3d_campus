import {creekPoint} from './creek-bridges.js';
import {coordinateSignals,corridorPlan,crossSection,sourceArms} from './corridors.js';
import {prepareSteps} from './steps.js';
import {shift65} from './kerbs65.js';
import {drawn69} from './north69.js';

// x east / z south. Positive offset means to the right of the OSM way.
// Do not multiply traffic streams by guessing from the pavement width.
export function laneLayout(road){
  if(road.profile&&!road.bridge)return crossSection(road);
  const {width,lanes,oneway,forward}=road;
  if(road.bridge||!lanes)return null;
  const count=lanes;
  const outbound=oneway?oneway>0?count:0:forward??Math.ceil(count/2);
  const divide=count-outbound, pitch=(width-.64)/count;
  const marks=[];
  if(count>=2||width>5.8)for(const side of [-1,1])marks.push({offset:side*(width/2-.32),edge:true});
  for(let k=1;k<count;k++){
    const offset=(k-count/2)*pitch;
    if(k===divide)for(const side of [-1,1])marks.push({offset:offset+side*.145,yellow:true});
    else marks.push({offset,dashed:true});
  }
  return {count,pitch,outbound,marks};
}

// Repeatable traffic animation. Each axis has 12 s green, 2 s amber,
// then 2 s for all approaches to clear. No controller data is available.
export function aspect(seconds,axis,phases=2){
  const cycle=phases*16,phase=(seconds+cycle-axis*16)%cycle;
  return phase<12?'green':phase<14?'amber':'red';
}

export function streetIndex(roads,walks=false){
  const cells=new Map(),key=(x,z)=>Math.floor(x/40)+1024*Math.floor(z/40);
  for(const r of roads){
    if(walks?!/^(footway|pedestrian|path|cycleway)$/.test(r.kind):
      !/^(motorway_link|trunk|primary|secondary|tertiary|residential|living_street|unclassified|service)/.test(r.kind))continue;
    const layout=laneLayout(r);
    for(let i=1;i<r.points.length;i++){
      const [x,z]=r.points[i-1],[a,b]=r.points[i],len=Math.hypot(a-x,b-z);
      if(len<.08)continue;
      const edge={r,x,z,len,dx:(a-x)/len,dz:(b-z)/len,layout};
      for(let u=Math.floor((Math.min(x,a)-14)/40);u<=Math.floor((Math.max(x,a)+14)/40);u++)
        for(let v=Math.floor((Math.min(z,b)-14)/40);v<=Math.floor((Math.max(z,b)+14)/40);v++){
          const k=u+1024*v;
          if(!cells.has(k))cells.set(k,[]);
          cells.get(k).push(edge);
        }
    }
  }
  return (x,z)=>{
    const options=[];
    for(const e of cells.get(key(x,z))??[]){
      const t=Math.max(0,Math.min(e.len,(x-e.x)*e.dx+(z-e.z)*e.dz));
      const a=e.x+t*e.dx,b=e.z+t*e.dz,d=Math.hypot(x-a,z-b);
      if(d<14)options.push({...e,a,b,t,d});
    }
    return options.sort((a,b)=>a.d-b.d||b.r.width-a.r.width);
  };
}

function approaches(edges){
  const result=[];
  for(const e of edges){
    if(e.d>edges[0].d+.6)break;
    for(const side of [1,-1]){
      if((side>0?e.t:e.len-e.t)<.1||e.r.oneway===-side)continue;
      const dx=e.dx*side,dz=e.dz*side;
      if(result.some(p=>p.dx*dx+p.dz*dz>.78))continue;
      const l=e.layout;
      const lanes=l?side>0?l.outbound:l.count-l.outbound:1;
      if(!lanes&&l?.count>1)continue;
      const axis=Number(result.length>0&&Math.abs(result[0].dx*dx+result[0].dz*dz)<.72);
      const width=e.r.width;
      result.push({dx,dz,width,axis,lanes:Math.max(1,lanes),pitch:l?.pitch??width*.46,name:e.r.name,way:e.r.way});
    }
  }
  for(const p of result){
    p.cross=result.find(q=>q.axis!==p.axis&&q.name)?.name??'';
    p.setback=Math.max(4,...result.filter(q=>q.axis!==p.axis).map(q=>q.width/2+1.25));
  }
  return result;
}

function flights(roads,ground){
  const out=[];
  for(const r of roads){
    if(r.kind!=='steps'||r.bridge||drawn69.has(r.way))continue;
    let total=0;
    const legs=r.points.slice(1).map(([a,b],i)=>{
      const [x,z]=r.points[i],len=Math.hypot(a-x,b-z);
      total+=len;
      return {x,z,len,dx:(a-x)/len,dz:(b-z)/len};
    });
    let assigned=0,along=0;
    for(const [j,e] of legs.entries()){
      const {x,z,len,dx,dz}=e;
      if(len<.04)continue;
      along+=len;
      const point=(u,v=0)=>[x+dx*u-dz*v,z+dz*u+dx*v];
      const h=r.levels;
      const height=h?u=>h[j]+(h[j+1]-h[j])*u/len:u=>ground(...point(u));
      const rise=height(len)-height(0);
      const count=h?Math.max(1,Math.round(Math.abs(rise)/.165)):
        r.steps?Math.max(1,Math.round(r.steps*along/total)-assigned):
        Math.max(1,Math.round(Math.max(len/.42,Math.min(len/.26,Math.abs(rise)/.165))));
      assigned+=count;
      const run=len/count,steps=[];
      for(let i=0;i<count;i++){
        const a=height(i*run),b=height((i+1)*run),s=run*(i+.5);
        const [cx,cz]=point(s);
        // A low cap follows the grade, also on flights too short to resolve
        // in the elevation raster. No invented storey-height change.
        steps.push({x:cx,z:cz,top:Math.max(a,b)+.078,depth:.26+Math.abs(a-b)});
      }
      out.push({...e,steps,width:r.width,run,rail:r.rail,way:r.way,landing:h&&rise===0});
    }
  }
  // At a sharp turn the end of a straight rail can cross the next flight.
  // Stop it before the shared walking space, including on the uphill side.
  for(const [i,f] of out.entries())if(f.rail){
    const inset=g=>g?.way===f.way&&g.dx*f.dx+g.dz*f.dz<.87?
      Math.min(Math.floor(f.steps.length/3),Math.ceil(.5*f.width/f.run-.5)):0;
    f.railStart=inset(out[i-1]);
    f.railEnd=f.steps.length-1-inset(out[i+1]);
  }
  return out;
}

// Roof-only OSM polygons include the park canopy above three public stairways.
// Keep cover overhead and use the same column coordinates for routing and drawing.
export function prepareShelters(data,ground){
  data.shelters=[];
  if(data.region.inset)prepareSteps(data,ground);
  const walks=data.roads.filter(r=>['footway','steps','cycleway','path'].includes(r.kind));
  for(const b of data.outside){
    if(b.kind!=='roof')continue;
    if(!data.region.inset&&b.id!=='way_1349411498')continue;
    const {ring}=b;
    const y=Math.max(b.base+b.height,...ring.map(([x,z])=>ground(x,z)+3.35));
    const posts=[];
    const cx=ring.reduce((s,p)=>s+p[0],0)/ring.length;
    const cz=ring.reduce((s,p)=>s+p[1],0)/ring.length;
    const clear=(x,z)=>!walks.some(r=>r.points.some(([a,d],i)=>{
      if(!i)return false;
      const [u,v]=r.points[i-1],dx=a-u,dz=d-v;
      const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
      return (x-u-t*dx)**2+(z-v-t*dz)**2<(r.width/2+.5)**2;
    }));
    for(const [a,d] of ring){
      const x=a+(cx-a)*.12,z=d+(cz-d)*.12;
      if(posts.some(p=>Math.hypot(p.x-x,p.z-z)<2.2)||!clear(x,z))continue;
      posts.push({x,z,base:ground(x,z)-.17});
    }
    if(posts.length<2&&b.id==='way_1349411498'){
      // Narrow covered stair. Attach the cap to the edges, outside the flight.
      posts.length=0;
      for(const i of [0,2,3,4]){
        const [x,z]=ring[i];
        posts.push({x,z,base:ground(x,z)-.17});
      }
    }
    if(posts.length<2)continue;
    b.open=true;
    for(const {x,z} of posts)data.blockers.push({ring:[[x-.14,z-.14],[x+.14,z-.14],[x+.14,z+.14],[x-.14,z+.14]]});
    data.shelters.push({id:b.id,ring,y,posts});
  }
}

// Only dress long commercial elevations that face a mapped street.
// Trim, glazing and awnings are illustrative. Footprints and heights stay fixed.
function shopfronts(data,world,near){
  const fronts=[];
  for(const b of data.outside){
    if(b.kind!=='commercial'&&b.kind!=='retail')continue;
    const seed=Number(b.id.split('_')[1]);
    const roof=b.base+b.height;
    for(let i=0;i<b.ring.length;i++){
      const [x,z]=b.ring[i],[a,c]=b.ring[(i+1)%b.ring.length],len=Math.hypot(a-x,c-z);
      if(len<5||len>85)continue;
      const dx=(a-x)/len,dz=(c-z)/len;
      const u=(x+a)/2,v=(z+c)/2;
      const road=near(u,v).find(e=>e.r.kind!=='service'&&Math.abs(e.dx*dx+e.dz*dz)>.78);
      if(!road)continue;
      const sign=(road.b-v)*dx-(road.a-u)*dz>0?1:-1;
      const nx=-dz*sign,nz=dx*sign;
      if(!world.canStand(u+nx*1.65,v+nz*1.65))continue;
      const bays=Math.max(1,Math.round(len/4.1)),width=len/bays;
      for(let k=0;k<bays;k++){
        const t=width*(k+.5),cx=x+t*dx,cz=z+t*dz;
        const base=world.groundAt(cx+nx*.35,cz+nz*.35);
        if(roof-base<4.25)continue;
        fronts.push({x:cx,z:cz,nx,nz,dx,dz,base,width,roof,style:seed%5,door:k===Math.floor(bays/2)});
      }
    }
  }
  return fronts;
}

const walks71=new Set(['footway','path','pedestrian','cycleway','steps']);
/** Nearest place for a post that leaves roadways and sidewalks free. The map's own lamp points are only good to a metre or two. */
export function besideWay(roads,x,z,stand=()=>true){
  const local=[];
  for(const r of roads){
    if(r.bridge||r.tunnel)continue;
    const reach=r.width/2+(walks71.has(r.kind)?.2:.45);
    for(let i=1;i<r.points.length;i++){
      const [a,b]=r.points[i-1],[c,d]=r.points[i],m=reach+6;
      if(Math.min(a,c)-m<x&&Math.max(a,c)+m>x&&Math.min(b,d)-m<z&&Math.max(b,d)+m>z)local.push([a,b,c-a,d-b,reach]);
    }
  }
  const depth=(x,z)=>{let most=0;for(const [a,b,u,v,reach] of local){const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));most=Math.max(most,reach-Math.hypot(x-a-t*u,z-b-t*v));}return most;};
  let best=[x,z],least=depth(x,z);
  for(let r=.25;least>0&&r<=5;r+=.25)for(let k=0;k<24;k++){
    const p=x+r*Math.cos(k*Math.PI/12),q=z+r*Math.sin(k*Math.PI/12),d=depth(p,q);
    if(d<least-1e-6&&stand(p,q)){best=[p,q];least=d;}
  }
  return {at:best,left:least};
}

export function streetPlan(data,world){
  const near=streetIndex(data.roads);
  const signals=[],stops=[],crossings=[],lamps=[];
  for(let [id,x,z,kind] of data.region.nodes??[]){
    const moved=shift65[x+','+z];if(moved){x+=moved[0];z+=moved[1];}      // signals and crossings stay on their street
    if(kind==='street_lamp'){lamps.push({id,x,z});continue;}
    const edges=near(x,z),e=edges[0];
    if(!e)continue;
    if(kind==='crossing'){
      if(e.d<3.5&&!crossings.some(m=>(m.x-x)**2+(m.z-z)**2<7))
        crossings.push({id,x:e.a,z:e.b,width:e.r.width,angle:Math.atan2(e.dz,e.dx)});
      continue;
    }
    const allowed=kind==='traffic_signals'&&data.region.incoming?.[id];
    const arms=allowed?sourceArms(edges,allowed,x,z):approaches(edges);
    if(!arms.length)continue;
    const node={id,x:e.a,z:e.b,arms};
    if(kind==='traffic_signals')signals.push(node);
    if(kind==='stop')stops.push({...node,arms:arms.slice(0,1)});
  }
  for(const l of lamps)[l.x,l.z]=besideWay(data.roads,l.x,l.z,(x,z)=>world.canStand(x,z)).at;
  coordinateSignals(signals,crossings);
  const stairs=flights(data.roads,world.groundAt);
  for(const f of stairs)for(const p of f.steps)p.blocked=!world.canStand(p.x,p.z,p.top);
  function stepLift(x,z,y){
    let rise=0;
    for(const f of stairs){
      const a=x-f.x,b=z-f.z;
      if(Math.abs(a)>f.len+f.width||Math.abs(b)>f.len+f.width)continue;
      const u=a*f.dx+b*f.dz;
      if(u<0||u>=f.len||Math.abs(a*f.dz-b*f.dx)>f.width*.5)continue;
      const d=f.steps[Math.min(f.steps.length-1,Math.floor(u/f.run))].top-y;
      if(d>rise&&d<.52)rise=d;
    }
    return rise;
  }
  const fronts=shopfronts(data,world,near);
  const corridors=corridorPlan(data,{...world,canStand:world.canPave??world.canStand},
    near,signals,crossings,streetIndex(data.roads,true));
  return {signals,lamps,stops,crossings,stairs,stepLift,fronts,corridors,nearRoad:near};
}

const crossingNames={
  15613984:'高街桥',97095471:'大学大道桥',106844502:'南核桃街桥',106844513:'普莱森特街桥',
  96993907:'卡珀顿步道桥',15611956:'罗杰斯大道桥',107387147:'格林巴格路桥',
  854387322:'怀特大道桥',107501728:'卡内基街桥',107501736:'德克斯溪步道桥',
};
export function creekPlaces(data){
  return (data.creekBridges??[]).filter(b=>crossingNames[b.way]).map(b=>{
    const road=data.roads.find(r=>r.way===b.way);
    const name=road.name.toLowerCase().replace(/\b[a-z]/g,m=>m.toUpperCase())+' Bridge';
    const p=creekPoint(b,-b.ramp),ahead=creekPoint(b,20);
    return {...p,id:'creek-'+b.way,name,zh:crossingNames[b.way],
      yaw:Math.atan2(ahead.x-p.x,p.z-ahead.z),pitch:.012,alias:'Deckers Creek 德克斯溪 桥梁',
      url:'https://www.openstreetmap.org/way/'+b.way,
      description:'Cross Deckers Creek here on foot or by bike. '+(b.heights.length>3?
        'The deck follows a LiDAR section.':'The bridge profile is approximate.'),
      descriptionZh:'在这里可以步行或骑行跨过德克斯溪。'+(b.heights.length>3?'桥面纵坡按激光点云拟合。':'桥面纵坡为估算。')};
  });
}

export function streetPlaces(plan){
  const places=[];
  const signal=plan.signals.find(j=>j.id===155648784);
  const arm=signal?.arms.find(p=>p.name==='HIGH STREET');
  if(arm){
    const {dx,dz}=arm;
    places.push({id:'signal-high',x:signal.x-dx*14-dz*2.8,z:signal.z-dz*14+dx*2.8,
      yaw:Math.atan2(dx,-dz)-.15,pitch:.05,
      name:'High St & Walnut St',zh:'高街与核桃街路口',alias:'High Street Walnut Street traffic lights signals 车道 红绿灯 信号灯 斑马线',
      url:'https://www.openstreetmap.org/node/'+signal.id,
      description:'Look along High Street at the one-way lanes. The signal timing is simulated.',
      descriptionZh:'沿高街可看到单向车道和路口信号灯。灯色切换使用模拟周期。'});
  }
  for(const [way,name,zh] of [[396807423,'Downtown hillside steps','市中心山坡台阶'],[103248295,'Evansdale steps','埃文斯代尔台阶'],
    [446045816,'Hazel Ruby McQuain Park steps','河滨露天剧场台阶']]){
    const f=plan.stairs.find(p=>p.way===way);
    if(!f||f.steps.some(s=>s.blocked))continue;
    const side=f.steps[0].top<f.steps.at(-1).top?1:-1;
    const d=side>0?.3:f.len-.3;
    places.push({id:'steps-'+way,name,zh,x:f.x+f.dx*d,z:f.z+f.dz*d,
      yaw:Math.atan2(side*f.dx,-side*f.dz),pitch:.09,alias:'outdoor stairs 楼梯 室外台阶',
      url:'https://www.openstreetmap.org/way/'+way,
      description:'Walk up the marked flight. Treads follow the local terrain profile.',
      descriptionZh:'向前步行上坡。按地图中的梯段和当地地形估算踏步。'});
  }
  return places;
}
