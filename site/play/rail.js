import * as T from './vendor/three.module.min.js';
import {createPrtModels} from './prt-models.js';

const $=id=>document.getElementById(id);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clock=s=>Math.floor(Math.ceil(Math.max(0,s))/60)+':'+String(Math.ceil(Math.max(0,s))%60).padStart(2,'0');

export function createRail({scene,route,world,player,low,library,ui,camera,warp,close,resize,announce,menu,clear}){
  const models=createPrtModels(scene,route,world,low,library);
  const {car,entries}=models;
  const t=(en,zh)=>ui.zh?zh:en;
  const area=[['Downtown Morgantown','摩根敦市区'],['Downtown campus','市中心校区'],['Evansdale','埃文斯代尔'],['Evansdale','埃文斯代尔'],['Health Sciences','健康科学校区']];
  const stops=route.stations.map((s,i)=>({...s,...entries[i],index:i,kind:'prt',radius:4.5,
    description:area[i][0]+' · Go to the entrance and press E to use the PRT.',
    descriptionZh:area[i][1]+' · 到达入口后按 E 选择目的站。',
    url:'https://prt.wvu.edu/stations'}));
  const name=i=>ui.zh?stops[i].zh:stops[i].name;
  let from=1,to=null,validated=false,trip=null,view=0,tilt=0,turn=0;
  const eye=new T.Vector3(),aim=new T.Vector3(),head=new T.Vector3();
  const rates=[1,4,12,30];
  let rate=0;
  const nearest=()=>stops.reduce((a,b)=>dist(a,player)<dist(b,player)?a:b);
  const near=()=>{const s=nearest();return dist(s,player)<7?s:null;};
  function position(obj,p){
    obj.position.set(p.x+1.65*Math.cos(p.yaw),p.y,p.z+1.65*Math.sin(p.yaw));
    obj.rotation.set(p.pitch,-p.yaw,0,'YXZ');
  }

  // In ordinary exploration a second car runs in the opposite direction.
  const other=car.clone();
  scene.add(other);
  let traffic=0;
  const end=route.line.at(-1).d;
  function update(dt,night){
    models.update(camera.position,night,trip?[from,to]:[]);
    if(!trip||!trip.paused)traffic+=dt*8.7*(trip?rates[rate]:1);
    const opposing=!trip||from<to;
    const phase=(traffic+1200)%end;
    for(const [obj,d,reverse] of [[car,(route.stations[1].d+traffic)%end,false],[other,opposing?end-phase:phase,opposing]]){
      if(obj===car&&trip)continue;
      const pose=route.sample(d);
      if(reverse){pose.yaw+=Math.PI;pose.pitch*=-1;}
      obj.visible=dist(pose,camera.position)<410;
      if(obj.visible)position(obj,route.towers.pose(pose,true));
    }
  }
  function refresh(){
    const here=near()?.index===from;
    $('railFrom').textContent=name(from);
    const header=$('railPhase');
    header.textContent=!here?t('Choose a departure station','选择出发站'):
      !validated?t('At the gate · Use your virtual student ID','已到闸机 · 使用虚拟学生证'):
      t('Choose your destination','选择目的站');
    $('network').replaceChildren(...stops.map((s,i)=>{
      const b=document.createElement('button');
      const label=document.createElement('strong'),hint=document.createElement('small');
      label.textContent=name(i);
      hint.textContent=t(...area[i])+' · '+Math.round(dist(s,player))+' m';
      b.append(label,hint);b.setAttribute('aria-pressed',String(i===from));
      b.onclick=()=>{from=i;to=null;validated=false;refresh();};
      return b;
    }));
    $('tapId').hidden=!here||validated;
    $('tapId').textContent=t('Tap student ID','刷虚拟学生证');
    $('destinations').replaceChildren();
    if(here&&validated){
      for(const s of stops){
        const i=s.index;
        if(i===from)continue;
        const b=document.createElement('button'),time=document.createElement('span');
        b.setAttribute('aria-pressed',String(i===to));
        b.textContent=name(i);
        time.textContent=clock(route.ride(from,i,0).duration);
        b.append(time);
        b.onclick=()=>{to=i;refresh();};
        $('destinations').append(b);
      }
    }
    $('railNote').textContent=here?t('Simulated non-stop service. No sign-in, payment or real card.','模拟直达模式。无需账号、付款或真实卡片。'):
      t('Travel to the station entrance, or use the PRT layer on the map for walking directions.','可直接到站口，或在地图的 PRT 图层选择步行引导。');
    $('board').hidden=here&&(!validated||to===null);
    $('board').textContent=here?t('Board for ','乘车前往 ')+(to===null?'':name(to)):t('Go to entrance','到达站口');
  }
  function open(index=nearest().index){
    from=index;to=null;validated=false;menu('rail');refresh();
  }
  function enter(i){
    clear();warp(stops[i]);player.bike=false;
    open(i);
  }
  function setView(){
    turn=tilt=0;
    camera.fov=view===1?70:view===2?80:65;
    camera.updateProjectionMatrix();
  }
  function buttons(){
    $('tripRoute').textContent=name(from)+' → '+name(to);
    $('tripView').textContent=t(['Follow','Front window','Cabin'][view],['跟车','前窗','车厢'][view])+'  ▸';
    $('tripRate').textContent=rates[rate]+'×';
    $('tripPause').textContent=trip.paused?t('Resume','继续'):t('Pause','暂停');
    $('tripArrive').textContent=t('Skip to arrival','跳至到站');
  }
  function itinerary(){
    const first=stops[from].d,span=stops[to].d-first;
    const pins=[];
    for(const s of stops){
      const f=(s.d-first)/span;
      if(f<=0||f>=1)continue;
      const dot=document.createElement('b');
      dot.title=name(s.index);dot.style.left=(100*f)+'%';
      pins.push(dot);
    }
    $('tripProgress').replaceChildren(document.createElement('i'),...pins);
  }
  function locality(p){
    const tunnel=route.tunnels.find(t=>p.d>t.start-12&&p.d<t.end+12);
    const station=stops.find(s=>Math.abs(s.d-p.d)<62);
    const bypass=from!==3&&to!==3&&Math.abs(p.d-stops[3].d)<83;
    const region=p.d<stops[1].d/2?0:p.d<2100?1:p.d<4270?2:4;
    const title=tunnel?t('Under '+tunnel.name,tunnel.name+' 下穿段'):
      bypass?t('Passing Towers · bypass','途经塔楼宿舍站 · 旁路'):
      station?(station.index===to?t('Approaching ','即将抵达 '):station.index===from?
        t('Leaving ','驶离 '):t('Passing ','途经 '))+name(station.index):t(...area[region]);
    if($('tripArea').textContent!==title)$('tripArea').textContent=title;
  }
  $('tapId').onclick=()=>{validated=true;refresh();};
  $('board').onclick=()=>{
    if(near()?.index!==from){enter(from);return;}
    if(to===null||!validated)return;
    clear();close();
    trip={sec:0,paused:false,staged:1.8};
    view=0;rate=0;setView();buttons();itinerary();
    car.visible=true;
    $('trip').hidden=false;$('hud').hidden=true;
  };
  function arrive(dest=to){
    trip=null;car.visible=false;camera.userData.covered=false;
    $('trip').hidden=true;$('hud').hidden=false;
    warp(stops[dest]);player.bike=false;
    // Step away from the gate before turning outward. Otherwise the sign
    // and turnstiles can sit directly between the player and their camera.
    const s=stops[dest],yaw=s.yaw+Math.PI;
    const exit={x:s.x+5.4*Math.sin(yaw),z:s.z-5.4*Math.cos(yaw),yaw};
    // Look along the plaza towards the Evansdale Residential Complex,
    // rather than across the underside of the westbound bypass.
    if(dest===3)exit.yaw=Math.atan2(-1048.61-exit.x,exit.z+1431.67);
    if(world.canStand(exit.x,exit.z))warp(exit);
    resize();announce(t('Arrived · ','已抵达 · ')+name(dest));
  }
  function draw(dt){
    if(!trip)return;
    if(!trip.paused){
      if(trip.staged>0)trip.staged=Math.max(0,trip.staged-dt);
      else trip.sec+=dt*rates[rate];
    }
    const common=route.towers.pose(route.ride(from,to,trip.sec),from!==3&&to!==3);
    const side=route.towers.stopping(route.beechurst?.pose(common,from,to)??common,from,to);
    const p=route.engineering?.stopping(side,from,to)??side;
    if(p.arrived){arrive();return;}
    position(car,p);
    locality(p);
    let eyeD=p.d;
    if(view===0){
      // A high three-quarter camera clears the station canopies at departure.
      const angle=p.yaw+turn+(camera.aspect<.82?.27:.49);
      const h=6.1+tilt*8;
      const reach=camera.aspect<.82?12:10.4;
      eye.set(-Math.sin(angle)*reach,h,Math.cos(angle)*reach).add(car.position);
      eye.y=Math.max(eye.y,world.heightAt(eye.x,eye.z)+1.7);
      aim.set(0,1.22,camera.aspect<.82?-1.8:-3.9).applyQuaternion(car.quaternion).add(car.position);
      // Retract behind the car along the rail curve before it enters a cut.
      // A fixed chase boom would otherwise push the eye through the road deck.
      const direction=Math.sign(to-from);
      eyeD=p.d-direction*8.1;
      const passing=route.beechurst&&from!==1&&to!==1?[route.beechurst.low]:[];
      if(route.engineering&&from!==2&&to!==2)passing.push(route.engineering.low);
      const cut=[...route.tunnels,...passing].find(t=>eyeD>t.from-26&&eyeD<t.to+26);
      if(cut){
        const mix=T.MathUtils.smoothstep(Math.min(eyeD-cut.from,cut.to-eyeD),-26,0);
        const a=route.sample(eyeD),b=route.sample(p.d+direction*4);
        eye.lerp(head.set(a.x,a.y+(cut.height??3.03),a.z),mix);
        aim.lerp(head.set(b.x,b.y+(cut.height?1.5:1.88),b.z),mix);
      }
      camera.position.copy(eye);
      camera.lookAt(aim);
    }else{
      if(view===1)eye.set(0,1.76,-1.23);else eye.set(.37,1.78,1.48);
      camera.position.copy(eye.applyQuaternion(car.quaternion).add(car.position));
      camera.rotation.set(tilt+p.pitch-.04,-p.yaw-turn,0,'YXZ');
    }
    camera.userData.covered=route.tunnels.some(t=>eyeD>=t.start&&eyeD<=t.end);
    camera.updateMatrixWorld();
    $('tripProgress').firstElementChild.style.width=p.progress*100+'%';
    const msg=trip.staged>0?t('Boarding…','正在上车…'):Math.round(p.speed*3.6)+' km/h  ·  '+clock(p.duration-trip.sec);
    if($('tripTime').textContent!==msg)$('tripTime').textContent=msg;
  }
  $('tripView').onclick=()=>{view=(view+1)%3;setView();buttons();};
  $('tripRate').onclick=()=>{rate=(rate+1)%rates.length;buttons();};
  $('tripPause').onclick=()=>{trip.paused=!trip.paused;buttons();};
  $('tripArrive').onclick=()=>arrive();
  return {stops,open,enter,near,draw,refresh,update,
    get active(){return !!trip;},
    key(code){
      if(code==='KeyV')$('tripView').click();
      if(code==='Escape'||code==='Space')$('tripPause').click();
      if(code==='KeyF')$('tripRate').click();
      if(code==='KeyG')arrive();
    },
    pause(){if(trip){trip.paused=true;buttons();}},
    drag(dx,dy){turn-=dx*.005;tilt=T.MathUtils.clamp(tilt+dy*.005,-.42,.72);}};
}
