import {cityLines,groupPlatforms,lineName,routes33 as ROUTE_SPECS} from './transit33.js';
import * as T from './vendor/three.module.min.js';
import {distance, facing, walkingPaths, shuttleLines} from './life-paths.js';
import {fixtures, shuttle} from './life-models.js';
import {createCrowd,present} from './people53.js';

const studentNames=['Ari','Maya','Theo','Sam','Lena','Jules','Leo','Avery','Kim','Jay','Rin','Noah','Finn','Tess','Hana','Bo'];
const clamp=T.MathUtils.clamp;
const display=(place,zh)=>zh && place.zh ? place.zh : place.name;
const flag=(line,s,zh)=>lineName(line,zh)+' · '+display(s,zh);
const stopsAt=(bus,stop)=>bus.wait>0 && bus.station===stop;

function makeCrowd(data,world,low) {
  let seed=417;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const crowd=[];
  function add(pos,path=null,d=0) {
    const index=crowd.length;
    const speed=1.18+random()*.55;
    crowd.push({...pos,index,name:studentNames[index%studentNames.length],path,d,speed,
      y:world.heightAt(pos.x,pos.z),scale:.925+random()*.145,phase:random()*6.28,
      yaw:path?facing(pos,path.sample(Math.min(path.length,d+.4))):1.57,
      paused:0,wave:0,visits:0});
  }
  add({x:27,z:-69});
  const paths=walkingPaths(data,world);
  for(const path of paths) {
    const near=distance(path.sample(path.length*.5),world.spawn)<53;
    const count=near?Math.ceil(path.length/17):(low?1:Math.ceil(path.length/85));
    if(!near && (path.length<24 || random()<(low?.55:.28))) continue;
    for(let i=0;i<count;i++){
      const d=path.length*(i+.25+.48*random())/count;
      const pos=path.sample(d);
      if(world.canStand(pos.x,pos.z)) add(pos,path,d);
    }
  }
  // Small conversation circles on grass. Leave the clock tower sight line,
  // the three timed legs, and the disc flight corridor open.
  const circles=[[14,-75,3],[4.5,-61.5,2],[-2.5,-68,2],[-2.5,-84.5,3],[24,-55.5,3],[44.5,-65,2]];
  circles.forEach(([x,z,count],id)=>{
    for(let seat=0;seat<count;seat++) {
      const angle=id*1.44+seat*2*Math.PI/count;
      const radius=.78+random()*.14;
      const pos={x:x+Math.cos(angle)*radius,z:z+Math.sin(angle)*radius};
      if(!world.canStand(pos.x,pos.z))continue;
      const heading=facing(pos,{x,z});
      add({...pos,circle:{id,heading,seat,count}});
      crowd.at(-1).yaw=heading;
    }
  });
  return crowd;
}

function animateStudent(a,p,world,dt,time) {
  a.wave=Math.max(0,a.wave-dt);
  a.paused=Math.max(0,a.paused-dt);
  let yaw;
  if(a.paused) yaw=facing(a,p);
  else if(a.circle) {
    const {id,heading,seat,count}=a.circle;
    const turn=(time*.26+id*.43)%count;
    // One speaker per group. Others glance between the speaker and notes.
    const active=Math.floor(turn);
    a.gesture=active===seat ? Math.sin(Math.PI*(turn-active)) : 0;
    yaw=heading+.075*Math.sin(a.phase+time*.61);
    if(count===3 && active!==seat) yaw+=(active+1)%3===seat?.17:-.17;
  }
  else if(!a.path) yaw=facing(a,p);
  else {
    let d=a.d+a.speed*dt;
    if(d<=0 || d>=a.path.length) {
      a.speed*=-1;
      d=clamp(d,0,a.path.length);
    }
    const q=a.path.sample(d);
    if(world.canStand(q.x,q.z)) {
      a.x=q.x;a.z=q.z;a.y=world.heightAt(q.x,q.z);
      a.phase+=Math.abs(a.speed)*dt*4.5;
      a.d=d;
    } else a.speed*=-1;
    const ahead=clamp(a.d+Math.sign(a.speed)*.67,0,a.path.length);
    yaw=facing(a,a.path.sample(ahead));
  }
  const delta=yaw-a.yaw;
  // Nobody spins round on the spot: 6 rad/s on the move, half of that standing (as in UCA).
  const most=dt*(a.path&&!a.paused?6:3.1);
  a.yaw+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-15*dt)),-most,most);
}

function updateSign(bus, stopRequested = false) {
  const nextName = bus.next ? bus.next.name : 'MOUNTAIN LINE';
  const dest = stopRequested ? 'STOP REQUESTED' : (bus.fixedDest || bus.station?.destination || nextName);
  const sub = stopRequested ? ('NEXT · ' + nextName) : (bus.station?.destination || bus.fixedDest ? ('NEXT · ' + nextName) : bus.routeLabel);
  bus.model.userData?.setDestination?.(bus.lineNumber, dest, sub);
}

function setBusPose(bus,world,dt=0,steer=0,braking=false) {
  const pos=bus.route.sample(bus.d);
  const dx=Math.sin(pos.yaw)*1.8, dz=-Math.cos(pos.yaw)*1.8;
  const front=world.heightAt(pos.x+dx,pos.z+dz);
  const rear=world.heightAt(pos.x-dx,pos.z-dz);
  Object.assign(bus,pos,{y:(front+rear)/2});
  bus.model.position.set(bus.x,bus.y,bus.z);
  bus.model.rotation.set(Math.atan2(front-rear,3.6),-pos.yaw,0,'YXZ');
  bus.model.userData?.updateMotion?.(bus.speed||0,steer,dt,braking);
}

function dock(bus,s,world,stopRequested=false) {
  bus.d=s.d;
  bus.speed=0;
  bus.wait=6;
  bus.station=s;
  const stops=bus.route.stops;
  bus.next=stops[(stops.indexOf(s)+1)%stops.length];
  setBusPose(bus,world,0,0,true);
  updateSign(bus,stopRequested);
}

function drive(bus,dt,world,peers=[],stopRequested=false) {
  if(bus.wait>0) {
    bus.wait=Math.max(0,bus.wait-dt);
    bus.model.userData?.updateMotion?.(0,0,dt,true);
    return;
  }
  const {length}=bus.route;
  const left=(bus.next.d-bus.d+length)%length;
  const ahead=bus.route.sample(bus.d+8);
  const turn=Math.sin(ahead.yaw-bus.yaw);
  const corner=Math.abs(turn);
  let limit=Math.min(10.6-6*corner,Math.sqrt(5.6*left));
  if (!bus.isPrimary) {
    for (const peer of peers) {
      if (peer === bus || peer.route !== bus.route) continue;
      const gap = (peer.d - bus.d + length) % length;
      if (gap > 0 && gap < 22) limit = 0;
    }
  }
  const braking = limit < bus.speed - 0.35 || limit === 0;
  bus.speed+=clamp(limit-bus.speed,-3.4*dt,2.6*dt);
  if(left<=bus.speed*dt+.06) dock(bus,bus.next,world,false);
  else {
    bus.d=(bus.d+bus.speed*dt)%length;
    setBusPose(bus,world,dt,turn,braking);

  }
}

export function createLife(scene,data,world,nav,low=false,library) {
  const crowd=makeCrowd(data,world,low);
  const partner=crowd[0];
  // Everybody in sight is drawn with the same bodies; only their level of
  // detail changes with the distance.
  partner.disc=true;
  const people=createCrowd(scene,low?40:96),seen=[];
  const benches=[[30,-59,-1.92],[35,-75,-1.23],[4,-68,-1.32],[-6,-73,1.38],
    [13,-86,2.82],[39,-65,-1.99],[48,-25,-1.54],[-14,2,-.26]]
    .map(([x,z,yaw])=>({x,z,yaw})).filter(s=>world.canStand(s.x,s.z));
  const service=new T.Group();
  service.visible=true;
  scene.add(service);
  const buses=(data.core?cityLines(world):shuttleLines(data,world)).map((route,line)=>{
    const spec=ROUTE_SPECS[line];
    const bus={line,isPrimary:true,...spec,route,model:shuttle(service,line,spec)};
    dock(bus,route.stops[data.core ? [0,2,4,1][line] : 0],world);
    return bus;
  });
  // The small offline core only contains two loops. The regional map has all four.
  const fleet=data.core ? buses : [...buses, ...buses.map((primary,i)=>{
    const spec=ROUTE_SPECS[i+2];
    const route=primary.route;
    const stopIdx=Math.floor(route.stops.length/2);
    const coach={line:i+2,isPrimary:false,fixedDest:i?'TOWERS / VALLEY VIEW':'BEECHURST / HSC',...spec,route,model:shuttle(service,i+2,spec)};
    dock(coach,route.stops[stopIdx],world);
    return coach;
  })];
  const busStops=buses.flatMap(bus=>bus.route.stops);
  fixtures(scene,world,benches,[],low);
  const platforms=groupPlatforms(busStops);
  const options=new Map(platforms.flatMap(p=>p.calls.map(s=>[s,p.calls])));
  fixtures(service,world,[],platforms);
  const disc=new T.Mesh(new T.CylinderGeometry(.174,.182,.039,24),new T.MeshBasicMaterial({color:0xff6532}));
  const trim=new T.Mesh(new T.TorusGeometry(.145,.014,6,24),new T.MeshBasicMaterial({color:0xffe66b}));
  trim.rotation.x=Math.PI/2;
  trim.position.y=.018;
  disc.add(trim);
  scene.add(disc);

  let mode='free',elapsed=0,bike=false,origin,ride=null,request=false;
  let rally=0,flight=0;
  function place(p,q) {
    p.x=q.x;p.z=q.z;p.y=world.heightAt(q.x,q.z);
    if(q.yaw!==undefined)p.yaw=q.yaw;
    p.speed=0;
  }
  function enter(p,state) {
    origin={x:p.x,z:p.z,yaw:p.yaw};
    mode=state;
    bike=p.bike;
    p.speed=0;
    p.bike=false;
    p.seated=mode==='bench';
  }
  function disembark(p) {
    if(ride.wait>0) return place(p,ride.station);
    for(const offset of [3.6,-3.6,2.5,-2.5,5,-5]) {
      const x=ride.x+offset*Math.cos(ride.yaw),z=ride.z+offset*Math.sin(ride.yaw);
      if(world.canStand(x,z))return place(p,{x,z});
    }
    place(p,ride.station);
  }
  function leave(p,zh=false) {
    if(mode==='free') return '';
    const message=mode==='bus'?(zh?'已下车':'Off the shuttle'):
      mode==='disc'?(zh?'接盘 '+rally+' 次':'Catches · '+rally):(zh?'已起身':'Back on your feet');
    if(mode==='bus') disembark(p);
    else place(p,origin);
    p.seated=false;
    p.bike=bike;
    ride=null;
    request=false;
    mode='free';
    return message;
  }

  function nearby(p) {
    let closest=null,range=Infinity;
    function consider(kind,item,radius) {
      const d=distance(item,p);
      if(d>radius || d>=range) return;
      // Short sight lines keep prompts from leaking through corners.
      for(let i=1;i<5;i++){
        if(!world.canStand(p.x+(item.x-p.x)*i/5,p.z+(item.z-p.z)*i/5))return;
      }
      closest={kind,item};
      range=d;
    }
    if(service.visible)for(const stop of busStops) consider('stop',stop,4);
    if(service.visible)for(const bus of buses) if(bus.wait>0) consider('stop',bus.station,5.8);
    for(const seat of benches) consider('seat',seat,2.5);
    for(const a of crowd) consider(a===partner?'disc':'person',a,3.35);
    return closest;
  }
  function prompt(p,zh=false) {
    if(mode==='bench')return zh?'站起来':'Stand up';
    if(mode==='bus') {
      if(ride.wait>0)return (zh?'下车 · ':'Get off · ')+display(ride.station,zh);
      return (request?(zh?'取消下车 · ':'Cancel stop · '):(zh?'下站下车 · ':'Get off at '))+display(ride.next,zh);
    }
    if(mode==='disc')return (flight>=.73?(zh?'接盘':'Catch now'):(zh?'等飞盘靠近':'Wait for the disc'))+' · '+rally+'/5';
    const a=nearby(p);
    if(!a)return '';
    if(a.kind==='seat')return zh?'坐下休息':'Sit on bench';
    if(a.kind==='disc')return zh?'和 Ari 玩飞盘':'Play catch with Ari';
    if(a.kind==='stop') {
      const s=a.item;
      const action=stopsAt(buses[s.line],s)?(zh?'上车':'Board'):(zh?'候车并上车':'Wait & board');
      const calls=options.get(s);
      const choices=calls.length>1?'  '+calls.map((c,i)=>'['+(i+1)+'] '+c.number).join('  '):'';
      return action+' · '+lineName(s.line,zh)+choices;
    }
    return zh?'向 '+a.item.name+' 问路':'Ask '+a.item.name+' for directions';
  }
  function wave(p,zh=false) {
    p.wave=1.5;
    let nearest;
    for(const a of crowd) {
      if(distance(a,p)>11)continue;
      a.paused=2;
      a.wave=1.65;
      if(!nearest || distance(a,p)<distance(nearest,p))nearest=a;
    }
    if(nearest)return nearest.name+(zh?' 也向你挥了挥手':' waves back');
    return zh?'挥手致意':'You wave';
  }
  function talk(a,p,zh) {
    a.paused=5;
    a.wave=1.5;
    const choices=nav.places.slice(0,12).filter(s=>distance(p,s)>22);
    if(!choices.length)return {message:zh?a.name+' 向你问好。':a.name+' says hello!'};
    const target=choices[(a.index*7+a.visits++)%choices.length];
    const compass=zh?['北','东北','东','东南','南','西南','西','西北']:
      ['north','northeast','east','southeast','south','southwest','west','northwest'];
    const direction=compass[(Math.round(facing(p,target)*4/Math.PI)+8)%8];
    const name=display(target,zh);
    const intro=a.index%3;
    const message=zh?
      [a.name+' · 我正打算去'+name+'，在'+direction+'边。我帮你标在地图上。',a.name+' · 想去'+name+'吗？往'+direction+'走，跟着地图上的路线就好。',a.name+' · 我喜欢在课间去'+name+'。在'+direction+'边，我给你指路。'][intro]:
      [a.name+' · I’m heading to '+name+'. It’s '+direction+' of here. I’ll mark the way.',a.name+' · Looking for '+name+'? Head '+direction+'. Follow the route on your map.',a.name+' · My favorite stop between classes is '+name+'. It’s '+direction+' of here. I’ll show you.'][intro];
    return {message,target};
  }
  function rideAlong(p) {
    p.x=ride.x;p.z=ride.z;p.y=ride.y;p.yaw=ride.yaw;p.speed=ride.speed;
  }
  function chooseService(p,slot,zh=false){
    if(mode!=='free')return;
    const a=nearby(p);
    if(a?.kind!=='stop')return;
    const calls=options.get(a.item);
    if(calls.length>1&&calls[slot])return board(p,calls[slot],zh);
  }
  function interact(p,zh=false) {
    if(mode==='bench'||(mode==='bus' && ride.wait>0))return {message:leave(p,zh)};
    if(mode==='bus') {
      request=!request;
      updateSign(ride,request);
      return {message:request?((zh?'将下车 · ':'Stopping at ')+display(ride.next,zh)):(zh?'取消下车':'Stop cancelled')};
    }
    if(mode==='disc') {
      if(flight<.73)return {message:zh?'太早啦，等飞盘靠近。':'Too soon! Wait for it to reach you.'};
      rally++;
      if(rally===5) {
        leave(p,zh);
        return {message:zh?'连续接盘 5 次！挑战成功':'Five catches in a row! You win.'};
      }
      flight=-1;
      p.wave=.47;
      return {message:zh?'接到了！':'Good catch!'};
    }
    const a=nearby(p);
    if(!a)return {message:''};
    if(a.kind==='person')return talk(a.item,p,zh);
    if(a.kind==='seat') {
      enter(p,'bench');
      place(p,a.item);
      return {message:zh?'坐一会儿，按 E 起身。':'Take a break. Press E to stand.'};
    }
    if(a.kind==='disc') {
      enter(p,'disc');
      place(p,{x:38,z:-69,yaw:-Math.PI/2});
      rally=0;flight=-1;
      return {message:zh?'飞盘靠近时按 E，连续接住 5 次。':'Press E as the disc reaches you. Catch five in a row.'};
    }
    return board(p,a.item,zh);
  }
  function board(p,stop,zh){
    enter(p,'bus');
    ride=buses[stop.line];
    // Skip the wait at a platform in this single-player simulation.
    // Let an earlier service depart before moving another coach into the bay.
    if(data.core){
      const bay=ride.route.sample(stop.d);
      const peers=fleet.filter(b=>b!==ride);
      // Advance the same clock for departing services so two successive
      // transfers don't leave both previous buses at the same point.
      for(let step=0;step<200 && peers.some(b=>Math.hypot(b.x-bay.x,b.z-bay.z)<12);step++){
        for(const peer of peers)drive(peer,.1,world,fleet);
      }
    }
    dock(ride,stop,world);
    ride.wait=2.2;
    rideAlong(p);
    return {message:flag(stop.line,stop,zh)+(zh?' · 下一站 ':' · Next stop ')+display(ride.next,zh)};
  }

  function animateDisc(p,dt,zh) {
    disc.visible=present(partner); // its holder may still be on the way
    if(mode!=='disc') {
      const c=Math.cos(partner.yaw),s=Math.sin(partner.yaw);
      disc.position.set(partner.x+(.288*s-.24*c)*partner.scale,partner.y+1.14*partner.scale,
        partner.z-(.24*s+.288*c)*partner.scale);
      disc.rotation.set(0,-partner.yaw,.073);
      return '';
    }
    flight+=dt*(.75+rally*.068);
    let message='';
    if(flight>1.2) {
      flight=-1;
      rally=0;
      message=zh?'差一点！再来一次。':'Just missed! Try again.';
    }
    const t=Math.min(1,Math.abs(flight));
    disc.position.set(partner.x+.35+t*(p.x-partner.x-.83),
      T.MathUtils.lerp(partner.y,p.y,t)+1.06+Math.sin(t*Math.PI)*1.31,
      p.z+Math.sin(t*Math.PI)*.61*Math.sign(flight));
    disc.rotation.set(.1,elapsed*13,.16);
    return message;
  }

  function update(p,dt,night,zh=false,viewer=p) {
    dt=clamp(dt,0,.2);
    elapsed+=dt;
    p.wave=Math.max(0,(p.wave||0)-dt);
    let message='';
    for(const bus of fleet) {
      bus.model.visible=distance(bus,viewer)<600;
      const previous=bus.station;
      drive(bus,dt,world,fleet,bus===ride&&request);
      if(bus!==ride)continue;
      rideAlong(p);
      if(previous!==bus.station){
        message=flag(bus.line,bus.station,zh);
        if(request) {
          leave(p,zh);
          message=(zh?'到站 · ':'Arrived · ')+message;
        }
      }
    }
    people.start();
    seen.length=0;
    for(const a of crowd) {
      animateStudent(a,p,world,dt,elapsed);
      const d=distance(a,viewer);
      if(d<(low?78:132)){a.cameraDistance=d;seen.push(a);}
    }
    seen.sort((a,b)=>a.cameraDistance-b.cameraDistance);
    for(const a of seen)people.draw(a,elapsed,low?a.cameraDistance*1.6:a.cameraDistance);
    people.finish();
    return animateDisc(p,dt,zh)||message;
  }

  return {update,prompt,interact,chooseService,platforms,leave,wave,benches,buses,fleet,busStops,crowd,service,
    get mode(){return mode;}};
}
