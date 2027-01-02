import {northBands,northKerbs,northWay} from './north29.js';
// All distances in metres in the existing east/south frame. Preserve raw
// source records (including bridge anchors) for comparison and diagnostics.
export function registerStreets(city){
  const q=city.corridors;
  if(!q)return;
  const ties=new Map(q.ties.map(([x,z,a,b])=>[x+','+z,[a,b]]));
  const tie=p=>ties.get(p[0]+','+p[1])??p;
  city.nodes=city.nodes.map(([id,x,z,k])=>[id,...(k==='street_lamp'?[x,z]:tie([x,z])),k]);
  city.roads=city.roads.concat(q.links).flatMap(r=>{
    const kind=q.walks?.[r.way];
    if(kind)r={...r,footway:kind};
    if(q.pavement?.[r.way])r={...r,sidewalk:q.pavement[r.way]};
    if(q.aisles?.[r.way])r={...r,aisle:true,width:5.6};
    // Fitted lines and lane stations belong to the part east of x -3050; tools/widen69.py added the continuations.
    const p=r.points.every(p=>p[0]<=-3050)?null:q.profiles[r.way]??q.additional?.[r.way];
    const points=r.span?r.points:p?.points??r.points.map(tie);
    if(!p)return {...r,points};
    if(r.span)return {...r,profile:p,lanes:p.count,forward:p.forward};
    return (p.sections??[p]).map(s=>({
      ...r,points:s.points&&(s!==p&&!p.points)?s.points.map(tie):s.points??points,profile:s,lanes:s.count,forward:s.forward,
      width:s.bare?r.width:s.pitch*(s.slots??s.count)+.64,
    }));
  });
}

export function crossSection(r){
  const {pitch,count,forward,backward,middle,hatch,slots=count,bare}=r.profile;
  // 3834: one continuous white divider into Willey, no edge stripes.
  if(r.way===northWay&&r.profile.edgePair)
    return {pitch,count,marks:count===2?[{offset:0,dashed:false}]:[],middle,outbound:forward,inbound:backward};
  const marks=[{edge:true,offset:-slots*pitch/2},{edge:true,offset:slots*pitch/2}];
  for(let i=1;i<slots;i++){
    const offset=(i-slots*.5)*pitch;
    if(i===backward||i===backward+middle){
      if(!forward||!backward)marks.push({offset,dashed:true});
      else for(const d of [-1,1]){
        const inner=middle&&(i===backward?d>0:d<0);
        marks.push({offset:offset+d*.136,yellow:true,dashed:!!inner&&!hatch});
      }
    }else marks.push({offset,dashed:true});
  }
  return {pitch,count,marks:bare?[]:marks,middle,outbound:forward,inbound:backward};
}

// Source topology is authoritative even at divided road nodes. A given way
// can be represented twice, once for each direction of travel into a node.
export function sourceArms(edges,incoming,x,z){
  const arms=[];
  for(const [way,side] of incoming){
    const legs=edges.filter(e=>e.r.way===way);
    const e=legs.find(e=>(side>0?e.t:e.len-e.t)>.08&&e.d<1.1)??legs[0];
    if(!e)continue;
    const {r}=e;
    const deck=r.profile?.sections?.at(side===1?-1:0)??r.profile;
    const l=e.layout??(deck?crossSection({profile:deck}):null);
    const lanes=l?(side===1?l.outbound:l.inbound??l.count-l.outbound):1;
    if(lanes<1&&l.count>1)continue;
    const shift=r.profile?.shift||0;
    arms.push({way,side,dx:side*e.dx,dz:side*e.dz,name:r.name,lanes:Math.max(1,lanes),shift:side*shift,
      pitch:l?.pitch??r.width*.46,width:r.width,d:shift?Math.hypot(e.a-x+e.dz*shift,e.b-z-e.dx*shift):e.d,
      parking:r.profile?.parking?.[side>0?1:0]??0});
  }
  return arms.sort((a,b)=>b.width-a.width||a.way-b.way);
}

// Treat divided intersections as one controller. Group by travel bearing,
// not ordering in the input file, and separate skew arms over 32 degrees.
export function coordinateSignals(nodes,crossings){
  const pending=new Set(nodes);
  for(const first of nodes){
    if(!pending.delete(first))continue;
    const group=[first],phases=[];
    for(const p of group)for(const q of pending)if(Math.hypot(p.x-q.x,p.z-q.z)<28){
      pending.delete(q);group.push(q);
    }
    const arms=group.flatMap(n=>n.arms);
    for(const a of arms){
      let index=phases.findIndex(list=>list.every(p=>Math.abs(p.dx*a.dx+p.dz*a.dz)>.848));
      if(index<0){index=phases.length;phases.push([]);}
      phases[index].push(a);a.axis=index;
    }
    for(const j of group)for(const a of j.arms){
      const cross=arms.filter(p=>p.axis!==a.axis);
      // The mast is on the right. At a street name change use the arm
      // on that corner, then fall back to the sole named cross street.
      const named=cross.filter(p=>p.name&&p.name!==a.name);
      a.cross=(named.find(p=>p.dx*a.dz-p.dz*a.dx>0)??named[0])?.name??'';
      a.setback=group.length>1?1.8:Math.max(4,...cross.map(p=>p.width/2+1));
      a.phases=Math.max(2,phases.length);
      a.controller=first.id;
      a.stop=a.setback+1.4;
      for(const p of crossings){
        const x=j.x-p.x,z=j.z-p.z,t=x*a.dx+z*a.dz;
        if(t>0&&t<17&&Math.abs(x*a.dz-z*a.dx)<2.8&&
            Math.abs(Math.cos(p.angle)*a.dx+Math.sin(p.angle)*a.dz)>.85)
          a.stop=Math.max(a.stop,t+2.3);
      }
    }
  }
}

export function streetEdge(r,side){
  const parking=r.profile?.parking?.[side===1?1:0]??0;
  return r.width/2+parking;
}

export function sampleRoad(r){
  const pts=[];
  let distance=0;
  for(let i=1;i<r.points.length;i++){
    const [x,z]=r.points[i-1],[u,v]=r.points[i];
    const d=Math.hypot(u-x,v-z);
    if(d<.01)continue;
    pts.push({x,z,dx:(u-x)/d,dz:(v-z)/d,start:distance,end:distance+d});
    distance+=d;
  }
  return {distance,at(t,offset=0){
    const a=pts.find(p=>p.end>=t)??pts.at(-1);
    const {x,z,dx,dz}=a;
    return {x:x+dx*(t-a.start)-dz*offset,z:z+dz*(t-a.start)+dx*offset,dx,dz};
  },edge(t,offset){
    // On a line beside the road whose corners are mitred, so that it neither opens nor overlaps at a bend.
    const i=Math.max(0,pts.findIndex(p=>p.end>=t)),a=pts[i],f=(t-a.start)/(a.end-a.start);
    const turn=b=>{
      if(!b)return 0;
      const cos=a.dx*b.dx+a.dz*b.dz,sin=b===pts[i+1]?a.dx*b.dz-a.dz*b.dx:b.dx*a.dz-b.dz*a.dx;
      return cos>.3?sin/(1+cos):0;
    };
    const u=t-a.start+offset*(turn(pts[i-1])*(1-f)-turn(pts[i+1])*f);
    return {x:a.x+a.dx*u-a.dz*offset,z:a.z+a.dz*u+a.dx*offset};
  }};
}

// Sampling the road before making meshes keeps paint, ramps and kerbs in
// the same frame. Leave openings at intersections and along crossing paths.
export function corridorPlan(data,world,near,signals,crossings,walks){
  const kerbs=[],sidewalks=[],parking=[],arrows=[],hatching=[],ramps=[];
  const north=northBands(data.roads);
  const centers=signals.concat(crossings);
  const exits=[];
  for(const r of data.roads)if(['footway','steps','pedestrian','cycleway'].includes(r.kind))
    exits.push(r.points[0],r.points.at(-1));
  for(const r of data.roads){
    const p=r.profile??(r.sidewalk?{sidewalk:r.sidewalk}:null);
    if(!p||r.bridge)continue;
    const {at,edge,distance}=sampleRoad(r);
    if(p.plain&&!p.m&&!p.f&&!p.b&&!p.parking&&!p.sidewalk)continue;
    const close=centers.filter(c=>r.points.some(([x,z],i)=>{
      const [a,b]=r.points[i+1]??[x,z];
      return c.x>Math.min(x,a)-22&&c.x<Math.max(x,a)+22&&c.z>Math.min(z,b)-22&&c.z<Math.max(z,b)+22;
    }));
    const nodes=exits.filter(([x,z])=>r.points.some(([u,v],i)=>{
      const [a,b]=r.points[i+1]??[u,v];
      return x>Math.min(u,a)-20&&x<Math.max(u,a)+20&&z>Math.min(v,b)-20&&z<Math.max(v,b)+20;
    }));
    function open(q){
      // Where a street merges at a small angle, only what stands well out on the other carriageway is left out.
      return !near(q.x,q.z).some(e=>e.r!==r&&e.d<e.r.width/2+(Math.abs(q.dx*e.dx+q.dz*e.dz)<.94?.6:e.r.way===r.way?-1e3:-.8));
    }
    const clear=(q,radius)=>!close.some(j=>(j.x-q.x)**2+(j.z-q.z)**2<(j.arms?Math.max(radius,10):radius)**2);
    const seen=new Set();
    for(const side of [-1,1]){
      if(p.plain&&!p.parking&&!p.sidewalk)continue;
      const offset=side*streetEdge(r,side);
      const stride=distance/Math.ceil(distance/2);
      const parked=p.parking?.[side>0?1:0];
      const w=p.sidewalk?.[side>0?1:0]??0;
      if(r.oneway&&side<0&&!parked&&!w&&r.name==='UNIVERSITY AVENUE')continue;
      for(let t=0;t<distance-.01;t+=stride){
        const a=edge(t,offset),b=edge(t+stride,offset),q=at(t+stride/2,offset);
        const {x,z,dx,dz}=q;
        if(!open(q)||!world.canStand(x,z))continue;
        const flank=at(t+stride/2,offset+side*(w||1.8)/2);
        const parallel=walks(flank.x,flank.z).find(e=>e.d<2.8&&Math.abs(e.dx*dx+e.dz*dz)>.84);
        const free=world.canStand(flank.x,flank.z);
        if(!parallel&&w&&free&&open(flank))
          sidewalks.push({...flank,w,l:stride+.1,way:r.way,side});
        const curbCut=close.find(j=>!j.arms&&Math.abs((j.x-x)*dx+(j.z-z)*dz)<2.1&&
          Math.hypot(j.x-x,j.z-z)<Math.abs(offset)+1.3);
        if(curbCut){
          const key=side*curbCut.id;
          if((w||parallel)&&free&&!seen.has(key)){ramps.push({...flank,side});seen.add(key);}
          continue;
        }
        if(nodes.some(([u,v])=>(x-u)**2+(z-v)**2<3.3))continue;
        const y=world.groundAt(a.x,a.z),h=world.groundAt(b.x,b.z);
        const len=Math.hypot(b.x-a.x,b.z-a.z);
        if(len<.1||Math.abs(y-h)>len*.32)continue;
        if(north&&r.way===northWay)continue;
        const paint=r.way===106844507&&(side>0||p.at>=52.1);
        // The chord follows the bend; on the inside of a sharp one nothing is left of the piece.
        if((b.x-a.x)*dx+(b.z-a.z)*dz<.05||!world.canPave((a.x+b.x)/2,(a.z+b.z)/2))continue;
        kerbs.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2,y:(y+h)/2,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,l:Math.hypot(len,y-h),slope:Math.atan2(h-y,len),paint});
      }
      if(parked&&p.bays)for(let i=1;i<p.bays.length;i++){
        const u=p.bays[i-1];
        parking.push({...at(u-p.at,offset-side*parked/2),side,width:parked,way:r.way,length:p.bays[i]-u,at:u});
      }
      else if(parked)for(let t=5;t+7<distance-4;t+=6.5){
        const q=at(t,offset-side*parked/2);
        if([0,3.25,6.5].every(u=>{
          const s=at(t+u,offset-side*parked/2);
          return clear(s,6)&&open(s)&&world.canStand(s.x,s.z)&&
            !walks(s.x,s.z).some(e=>e.d<1.35);
        }))parking.push({...q,side,width:parked,way:r.way});
      }
    }
    for(const side of [1,-1]){
      const turns=side>0?p.f:p.b;
      if(!turns)continue;
      const count=side>0?p.forward:p.backward;
      const lanes=turns.split('|');
      const shared=p.middle===1&&p.m==='left'&&lanes.length===count+1;
      lanes.forEach((kind,index)=>{
        const i=index-Number(shared);
        if(!kind||i>=count)return;
        const v=side*(((p.slots??p.count)/2-count+i+.5)*p.pitch);
        const measured=side>0&&p.arrowStations?.map(row=>distance+p.at-row[i]);
        for(const d of measured||(distance<25?[distance*.68]:[20,38])){
          if(distance<d+2.5||d<4)break;
          const q=at(side>0?distance-d:d,v);
          if(clear(q,5))arrows.push({...q,side,kind,way:r.way,at:p.at,lane:i});
        }
      });
    }
    if(p.middle){
      const v=(p.backward-p.forward)*p.pitch/2;
      if(p.m==='left'&&p.middle===1){
        for(let t=18;t<distance-12;t+=36)for(const side of [1,-1]){
          const u=t+side*3.35;
          if((p.f&&u>distance-45)||(p.b&&u<45))continue;
          const q=at(u,v);
          if(clear(q,6))arrows.push({...q,side,kind:'left',way:r.way,at:p.at,lane:-1});
        }
      }else for(let t=3;t<distance-3;t+=3.2){
        const q=at(t,v);
        if(clear(q,7))hatching.push({...q,w:p.middle*p.pitch});
      }
    }
  }
  if(north)kerbs.push(...northKerbs(north,world));
  return {kerbs,sidewalks,parking,arrows,hatching,ramps,north};
}

// Street level reviews share the same lane edges and walkable ground as play.
export function corridorPlaces(plan,world){
  const out=[];
  for(const [id,name,zh,alias] of [
    [153273500,'Beechurst Ave & Campus Dr','比彻斯特大道与校园路','Beechurst Avenue Campus Drive'],
    [155626698,'Patteson Dr & Morrill Way','帕特森路与莫里尔路','Patteson Drive'],
    [155648782,'Walnut St & Spruce St','核桃街与云杉街','Walnut Street Spruce Street'],
    [155648788,'University Ave & Walnut St','大学大道与核桃街','University Avenue Walnut Street']
  ]){
    const j=plan.signals.find(n=>n.id===id);
    if(!j)continue;
    const a=j.arms.find(p=>p.name?.startsWith(alias.split(' ')[0].toUpperCase()));
    if(!a)continue;
    const {dx,dz}=a,v=a.width/2+a.parking+1;
    for(const u of [19,16,23,13]){
      const x=j.x-dx*u-dz*v,z=j.z-dz*u+dx*v;
      if(!world.canStand(x,z))continue;
      out.push({x,z,id:'junction-'+id,name,zh,yaw:Math.atan2(j.x-x,z-j.z),pitch:.075,
        url:'https://www.openstreetmap.org/node/'+id,alias:alias+' signals 车道 信号灯',
        description:'Follow the lane markings to the junction. Signal timing is simulated.',
        descriptionZh:'沿车道标线望向路口。信号灯周期为模拟值。'});
      break;
    }
  }
  for(const [way,name,zh] of [
    [1349411501,'Engineering lower stairs','工程科学楼下行梯'],
    [1349457851,'Health Sciences PRT stairs','健康科学站折返梯'],
    [1583422958,'Brooks Hall stairs','布鲁克斯楼南梯'],
    [611598045,'Jones Avenue stairs','琼斯大道楼梯']
  ]){
    const f=plan.stairs.find(a=>a.way===way);
    if(!f)continue;
    const x=f.x+f.dx*.18,z=f.z+f.dz*.18;
    if(world.canStand(x,z))out.push({x,z,id:'flight-'+way,name,zh,
      yaw:Math.atan2(f.dx,-f.dz),pitch:way===1349411501?-.25:-.06,
      url:'https://www.openstreetmap.org/way/'+way,alias:'steps outdoor stairs 楼梯 室外台阶',
      description:'Walk along the steps. The alignment and landings are approximate.',
      descriptionZh:'沿台阶前进。部分转角、平台和高差按游戏通行需要估绘。'});
  }
  return out;
}
