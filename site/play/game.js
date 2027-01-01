import {addDetails45} from './details45.js';
import {addDetails44} from './details44.js';
import {loadPeople,loadCrowd} from './people53.js';
import {createStands} from './crowd64.js';
import {loadVehicles} from './vehicles53.js';
import * as T from './vendor/three.module.min.js';
import {arrivalView,explorationLens,followLift,sight} from './params/lens.js';
import {createRacks} from './racks.js';
import {createCoach} from './coach.js';
import {mergeRegion,readRegion,areaName,addRegion} from './region.js';
import {createRail} from './rail.js';
import {stationWalks} from './station-walks.js';
import {createBridgeWalk} from './skybridge.js';
import {createPlayer,step} from './motion.js';
import {createScene} from './scenery.js';
import {readScenery} from './scenery-assets.js';
import {createRider} from './rider.js';
import {createJourney} from './journey.js';
import {campusViews} from './params/campus-views.js';
import {createNavigation} from './navigation.js';
import {createLife} from './life.js';
import {createDrive} from './drive.js';
import {createGallery} from './gallery.js';
import {preferences, settings, ambience} from './settings.js';
import {createRoute} from './route.js';
import {stairCamera} from './params/steps.js';
import {createMeter} from './benchmark.js';
import {openVisit,slim} from './steady56.js';

const $=id=>document.getElementById(id);
const clamp=T.MathUtils.clamp;
const setText=(el,text)=>{ if(el.textContent!==text) el.textContent=text; };
const image=new Image();
image.src='./world/ground.png';
const textures={};
async function loadSurface(key){
  const pic=new Image();
  pic.src=window.rideTextures?.[key] || (key==='wall_brick'?'../../region/':'./world/')+key+'.jpg';
  textures[key]=pic;
  await pic.decode();
}
const texturesReady=Promise.all([
  loadPeople(),loadVehicles(),
  ...['ground_green','ground_roadway','ground_sidewalk','ground_bank'].map(loadSurface),
  readScenery().then(library=>{
    textures.library=library;
    if(library)textures.wall_brick=library.pictures.brick;
    else return loadSurface('wall_brick');
  })
]);
const dataRequest=fetch('./world/campus.json').then(res=>{
  if(!res.ok) throw new Error('Map request failed '+res.status);
  return res.json();
});

// Tells the loading screen what comes next and lets it be drawn. A hidden page draws nothing.
async function stage(share,en,zh){
  globalThis.rideLoad?.stage(share,en,zh);
  await new Promise(go=>{const late=setTimeout(go,90);requestAnimationFrame(()=>setTimeout(()=>{clearTimeout(late);go();},0));});
}

export async function start() {
  const visit56=openVisit();
  const [core,region]=await Promise.all([dataRequest,readRegion(),image.decode(),texturesReady]);
  const canvas=$('game');
  const low=matchMedia('(pointer: coarse)').matches||visit56.light;
  const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  const camera=new T.PerspectiveCamera(72,1,.075,low?sight.touch:sight.far);
  let whereabouts=()=>null,lost=false;
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();lost=true;
    // The card's memory is gone, and with it the page's only copy of most meshes. Start again
    // in the light version at the same place. Twice at most, then leave it to the visitor.
    if(visit56.fall(whereabouts())){
      globalThis.rideLoad?.cover('Graphics were interrupted. Taking you back…','图形渲染中断，正在带你回到原处…');
      setTimeout(()=>location.reload(),1200);
    }else globalThis.rideLoad?.cover('The graphics card ran out of memory. Close other 3D pages, then reload.','显卡内存不足。请关闭其他 3D 网页，再重新加载。',true);
  });
  addEventListener('pagehide',()=>visit56.leave());
  document.addEventListener('visibilitychange',()=>document.hidden?visit56.leave():visit56.back());
  await stage(0,'Joining terrain, roads and buildings','拼合地形、道路和建筑');
  const {data,world,prt}=mergeRegion(core,region,true);
  await stage(.08,'Preparing the people','准备人物');
  const player=createPlayer(world);
  player.bike=true;
  const route=createRoute(world.stops,()=>localStorage);
  const riders=new Map();
  // Generate portraits from the same rigs the player controls.
  const portraits=[];
  const studio=new T.Scene();
  const lens=new T.OrthographicCamera(-.237,.237,.29,-.29,.05,3);
  lens.position.set(.28,1.565,-1.68);
  lens.lookAt(0,1.532,0);
  const keyLight=new T.DirectionalLight('#fff2dc',2.32);
  keyLight.position.set(2,4,-4);
  const fill=new T.DirectionalLight('#fee4c7',1.91);
  fill.position.set(-2,1.9,2);
  studio.add(keyLight,fill,new T.HemisphereLight('#f9fbff','#ffe2d4',1.62));
  renderer.setSize(160,196,false);
  for(let i=0;i<6;i++){
    const avatar=createRider(i);
    riders.set(i,avatar);
    studio.background=new T.Color(['#dfddcf','#b0ccca','#dcc3b8','#b7c7cd','#bec2b2','#cbc1d7'][i]);
    avatar.update({bike:false,speed:0},0);
    studio.add(avatar.root);
    renderer.render(studio,lens);
    portraits.push(canvas.toDataURL('image/png'));
    studio.remove(avatar.root);
  }
  const {scene,light,places,present}=await createScene(renderer,data,world,image,low,textures,
    share=>stage(.12+.36*share,share<.5?'Laying out streets and lawns':share<.7?'Planting trees':'Building the halls',share<.5?'铺设街道和草地':share<.7?'种植树木':'建造校舍'));
  addDetails44(scene);
  addDetails45(scene);
  await stage(.48,'Finding paths','规划路线');
  const nav=createNavigation(data,world);
  addRegion(nav,places);
  const ui=preferences();
  const coach=createCoach(ui);
  const t=(en,zh)=>ui.zh?zh:en;
  const audio=ambience();
  const stands=createStands(scene,world,low);
  // Browsers hold sound back until the first click or key.
  for(const type of ['pointerdown','keydown'])addEventListener(type,()=>{if(ui.sound)audio.enable(true);},{once:true});
  document.addEventListener('visibilitychange',()=>audio.enable(ui.sound&&!document.hidden,true));
  const racks=createRacks(scene,world,nav,data.streets?.nearRoad);
  await stage(.54,'Bringing people and shuttles','安排行人和校车');
  const life=createLife(scene,data,world,nav,low,textures.library);
  const drive=createDrive(scene,data,world,low);
  const exhibits=new T.Group();scene.add(exhibits);
  exhibits.visible=false;
  const gallery=createGallery(exhibits,world,nav);
  gallery.exhibits=exhibits;
  let rider;
  function dress(){
    if(rider)scene.remove(rider.root);

    rider=riders.get(ui.style);
    scene.add(rider.root);
    rider.wear();
  }
  dress();
  const panel=$('panel'),pointer=$('pointer'),keys=new Set();
  const stick=$('stick'),knob=stick.firstElementChild;
  // A brisk walk. From 2.35 m/s on the figure runs (Gait in people/motion.js).
  const input={forward:0,turn:0,sprint:false,pace:1.8};
  let drag=null,joy=null,boost=null,first=false,pitch=0,last=0,ready=false,section='',messageTimer;
  let rise=0,poseTime=0,photoPitch=0,photoYaw=0,vertical=0,night=0;
  let strolling=false,cruise=false,lastTap=-Infinity;
  let autoRatio=1.35,rolling=0,frames=0,elapsed=0;
  const announce=text=>{
    if(!text)return;
    $('message').textContent=text;
    clearTimeout(messageTimer);
    messageTimer=setTimeout(()=>$('message').textContent='',text.length>22?5700:2300);
  };
  function release(){
    keys.clear();joy=drag=boost=null;vertical=0;knob.style.transform='';
    cruise=false;lastTap=-Infinity;
  }
  function close(){
    if(panel.open)panel.close();
    section='';last=0;release();
    document.activeElement?.blur();
  }
  function heading(){
    $('heading').textContent=section==='map'?t('Morgantown','摩根敦'):section==='rail'?t('Personal Rapid Transit','个人快速交通系统'):
      section==='weather'?t('Light & weather','光照和天气'):t('Controls & settings','操作与设置');
  }
  function menu(page,item){
    if(ui.photo)endPhoto();
    if(page!=='help')coach.onAction(page);
    release();section=page;
    panel.className=page==='map'?'large':page==='rail'?'rail':page==='weather'?'weather':'';
    for(const id of ['map','help','weather','rail'])$(id+'Page').hidden=id!==page;
    heading();
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
    if(page==='map')journey.open(item?.kind==='art'?3:0,item);
  }
  let lensSpec;
  function resize(){
    camera.aspect=innerWidth/innerHeight;
    lensSpec=explorationLens(camera.aspect);
    if(!rail.active&&!ui.photo)camera.fov=lensSpec.degrees;
    camera.updateProjectionMatrix();
    const ratio={auto:autoRatio,low:.78,medium:1.14,high:1.8}[ui.quality];
    const budget=ui.quality==='high'?4000000:low?1350000:2700000;
    renderer.setPixelRatio(Math.min(devicePixelRatio,ratio,Math.sqrt(budget/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight,false);
    renderer.shadowMap.enabled=ui.quality!=='low';
    if(section==='map')journey.resize();
  }
  function resetPose(){
    drive.exit(player);
    player.lawn=false;player.seated=false;player.pose='';player.wave=0;player.jump=0;rise=0;
  }
  function warp(o){
    journey.focusCampus(o.id);
    life.leave(player,ui.zh);resetPose();
    Object.assign(player,{x:o.x,z:o.z,y:world.heightAt(o.x,o.z),yaw:o.yaw??player.yaw,speed:0});
    moved=Infinity;
    // Portrait uses more upward tilt. Keep the player's feet in the
    // desktop frame, where the follow lens already has a vertical shift.
    pitch=o.view&&camera.aspect>=1?Math.min(o.pitch,.072):o.pitch??0;
    release();
  }
  function home(){
    if(!ready)enter(true);
    const active=route.active;
    journey.clear();warp(world.spawn);
    if(active)route.restart();
    close();announce(t('Woodburn Circle','伍德伯恩环形草坪'));
  }
  function enter(bike,tips=true){
    if(tips)coach.start();
    close();ready=true;player.bike=bike;
    $('arrival').hidden=true;$('hud').hidden=false;
    $('message').textContent='';
  }
  function trial(){
    if(!ready)enter(true,false);
    coach.dismiss();
    journey.clear();warp(world.spawn);route.restart();close();
    announce(t('Follow the three gold markers','跟随三个金色标记'));
  }
  await stage(.6,'Setting up the PRT','布置 PRT');
  const rail=createRail({scene,route:prt,world,player,low,library:textures.library,ui,camera,warp,close,resize,announce,menu,
    clear:()=>{life.leave(player,ui.zh);resetPose();journey.clear();coach.dismiss();}});
  const journey=createJourney({scene,data,world,nav,life,gallery,racks,rail,player,route,ui,close,announce,warp,trial});
  const bridge=createBridgeWalk({scene,camera,player,station:rail.stops[2],
    building:nav.places.find(p=>p.id==='way_468562625'),ui,release,warp,announce});
  const stationGuide=$('walkFromStation');
  function guideFromStation(){
    const stop=rail.near();
    if(!stop||stationGuide.hidden)return;
    const walk=stationWalks[stop.index];
    const first=nav.places.find(v=>v.id===walk.ids[0]);
    const next=nav.path(player,first)[1];
    if(next)player.yaw=Math.atan2(next.x-player.x,player.z-next.z);
    journey.guide(walk);
  }
  stationGuide.onclick=guideFromStation;
  journey.clear();
  function changeMode(){
    if(life.mode!=='free')return;
    resetPose();
    coach.onAction('bike');
    player.bike=!player.bike;player.speed=0;
    announce(player.bike?t('Cycling','骑行'):t('On foot','步行'));
  }
  function view(){
    first=!first;pitch=0;
    $('viewBtn').setAttribute('aria-pressed',String(first));
    announce(first?t('First person','第一人称'):t('Follow camera','跟随视角'));
  }
  function gesture(i){
    if(!ready)enter(false);
    close();
    if(life.mode==='bus')return;
    if(!i){announce(life.wave(player,ui.zh));return;}
    if(life.mode!=='free')return;
    player.bike=false;player.speed=0;
    if(i===4){player.lawn=!player.lawn;player.pose='';return;}
    player.pose=['','clap','cheer','point'][i];poseTime=2;
  }
  const updateClock=settings(ui,{
    resize,close,gesture,dress,portraits,audio:()=>audio.enable(ui.sound),
    translate:()=>{heading();if(section==='map')journey.translate();if(section==='rail')rail.refresh();}
  });
  // The timed loop stays a bicycle challenge.
  const carNear=()=>life.mode==='free'&&!player.lawn&&!player.jump&&!route.active&&drive.near(player);
  function useCar(){
    if(drive.on){
      if(Math.abs(drive.car.speed)>3){announce(t('Slow down to get out','减速后才能下车'));return true;}
      cruise=false;drive.exit(player);announce(t('Parked','已停车'));return true;
    }
    if(!carNear())return false;
    strolling=cruise=false;pitch=0;
    drive.enter(player);
    announce(t('Driving · Shift to speed up · Space handbrake','驾驶中 · Shift 加速 · 空格手刹'));
    return true;
  }
  function interact(){
    coach.onAction('interact');
    if(useCar())return;
    if(player.lawn){player.lawn=false;return;}
    if(life.mode==='free'&&rail.near()){rail.open(rail.near().index);return;}
    if(life.mode==='free'&&racks.near(player)){
      changeMode();racks.near(player).parked.visible=!player.bike;return;
    }
    const action=life.interact(player,ui.zh);
    if(life.mode==='bus'&&route.active)journey.clear();
    if(action.target)journey.guide(action.target);
    if(action.message){announce(action.message);return;}
    const place=journey.nearby()??(drive.on?null:journey.ahead());
    if(place)menu('map',place);
  }
  function leave(){
    if(drive.on)useCar();
    else if(life.mode!=='free')announce(life.leave(player,ui.zh));
    else if(player.lawn)resetPose();
    else if(journey.target()){journey.clear();announce(t('Free ride','自由探索'));}
    else if(player.bike)changeMode();
  }
  function jump(){
    coach.onAction('jump');
    if(!drive.on&&!player.jump&&!rise&&life.mode==='free'&&!player.lawn)rise=player.bike?2.2:4.4;
  }
  function startPhoto(){
    if(!ready)enter(true);
    close();
    coach.onAction('photo');
    ui.photo=true;
    $('selfie').hidden=life.mode==='bus';
    journey.hideMarkers();
    photoYaw=player.yaw;photoPitch=pitch;
    $('hud').hidden=true;$('photo').hidden=false;
  }
  function endPhoto(){
    ui.photo=false;release();last=0;
    $('hud').hidden=false;$('photo').hidden=true;resize();
  }
  function snapshot(){
    present(scene,camera,ui.quality);
    canvas.toBlob(blob=>{
      if(!blob)return;
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);link.download='WVU-'+Date.now()+'.png';link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),15000);
    });
  }
  // The far view needs a deeper near plane once nothing is within arm's reach.
  function nearPlane(near){
    if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix();}
  }
  // Start above High Street, looking over Downtown to Evansdale and the hospital hill.
  function flyover(){
    if(!ready)enter(false,false);
    startPhoto();
    camera.position.set(300,world.heightAt(300,430)+165,430);
    photoYaw=-.78;photoPitch=-.2;
  }
  function fly(dt){
    const above=camera.position.y-world.heightAt(camera.position.x,camera.position.z);
    nearPlane(above>25?1:.075);
    const speed=dt*(input.sprint?19:7)*Math.max(1,above/18);
    const pos=camera.position, sin=Math.sin(photoYaw),cos=Math.cos(photoYaw);
    pos.x=clamp(pos.x+(sin*input.forward+cos*input.turn)*speed,data.x0,data.x0+data.width);
    pos.z=clamp(pos.z+(-cos*input.forward+sin*input.turn)*speed,data.z0,data.z0+data.depth);
    pos.y=clamp(pos.y+speed*(vertical+Number(keys.has('KeyQ'))-Number(keys.has('KeyE'))),world.heightAt(pos.x,pos.z)+.28,1100);
    camera.rotation.set(photoPitch,-photoYaw,0,'YXZ');
  }
  $('startRide').onclick=()=>enter(true);
  $('startRail').onclick=()=>{enter(false,false);rail.enter(1);};
  $('railBtn').onclick=()=>rail.open();
  const shuttles=()=>{menu('map');journey.open(2);};
  $('busBtn').onclick=shuttles;
  $('startWalk').onclick=()=>enter(false);
  $('startFly').onclick=flyover;
  $('trial').onclick=trial;
  $('enterHelp').onclick=$('pauseBtn').onclick=()=>menu('help');
  for(const id of ['mapBtn','radar','route'])$(id).onclick=()=>menu('map');
  $('rideBtn').onclick=$('dial').onclick=changeMode;
  $('viewBtn').onclick=view;
  $('resume').onclick=$('close').onclick=close;
  $('reset').onclick=home;
  $('interact').onclick=interact;
  $('leave').onclick=leave;
  $('jump').onclick=jump;
  $('skyBtn').onclick=$('clock').onclick=$('helpSky').onclick=()=>menu('weather');
  $('photoBtn').onclick=$('helpPhoto').onclick=startPhoto;
  $('exitPhoto').onclick=endPhoto;
  $('snap').onclick=snapshot;
  $('selfie').onclick=()=>{
    const {x,y,z,yaw,bike}=player;
    const a=yaw+.28;
    let d=1.61;
    while(d>.6&&!world.canStand(x+Math.sin(a)*d,z-Math.cos(a)*d,world.covered(x,z,y)?y:undefined))d-=.1;
    camera.position.set(x+Math.sin(a)*d,y+(player.lawn?.99:player.seated?1.36:1.76),z-Math.cos(a)*d);
    camera.fov=bike?56:44;camera.updateProjectionMatrix();
    photoYaw=a+Math.PI;photoPitch=-.17;
    rider.root.visible=true;
    fly(0);
  };
  for(const id of ['up','down']){
    $(id).onpointerdown=e=>{$(id).setPointerCapture(e.pointerId);vertical=id==='up'?1:-1;};
    $(id).onlostpointercapture=()=>vertical=0;
  }
  panel.oncancel=e=>{e.preventDefault();close();};
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  });
  const shortcuts={KeyL:()=>rail.open(),KeyU:shuttles,KeyJ:guideFromStation,KeyF:useCar,KeyK:()=>{if(!drive.on)bridge.enter();},KeyB:changeMode,KeyV:view,KeyR:home,KeyM:()=>menu('map'),Escape:()=>menu('help'),
    KeyH:()=>menu('help'),KeyP:startPhoto,KeyT:()=>menu('weather'),KeyE:interact,KeyQ:()=>gesture(0),KeyG:leave,Space:jump};
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.code;
    if(rail.active){if(!e.repeat)rail.key(key);e.preventDefault();return;}
    if(bridge.active){
      if(/^(Arrow|Shift|Key[WASD])/.test(key))keys.add(key);
      else if(!e.repeat)bridge.key(key);
      e.preventDefault();return;
    }
    if(panel.open){
      if(!e.repeat && e.target.tagName!=='INPUT'&&e.target.tagName!=='SELECT'){
        if(key==='KeyM')section==='map'?close():menu('map');
        if(key==='KeyT')section==='weather'?close():menu('weather');
        if(key==='KeyH')section==='help'?close():menu('help');
      }
      return;
    }
    if(!ready){
      if(key==='Enter'&&e.target.tagName!=='BUTTON'){enter(true);return;}
      if(!/^(Arrow|Shift|Key[WASDMBPTHL])/.test(key))return;
      enter(true);
    }
    if(ui.photo){
      if(key==='Escape'||key==='KeyP')endPhoto();
      else if(key==='Enter')snapshot();
      else keys.add(key);
      e.preventDefault();return;
    }
    if(!e.repeat&&/^Digit[1-4]$/.test(key)){
      const choice=life.chooseService(player,Number(key.at(-1))-1,ui.zh);
      if(choice){if(route.active)journey.clear();announce(choice.message);e.preventDefault();return;}
    }
    if(!e.repeat&&key==='KeyC'&&life.mode==='free'){
      strolling=!strolling;cruise=false;player.bike=false;
      announce(strolling?t('Strolling','慢走'):t('Normal pace','正常步速'));return;
    }
    if(!e.repeat&&key==='KeyW'&&life.mode==='free'){
      const now=performance.now();
      if(cruise){cruise=false;lastTap=-Infinity;}
      else if(now-lastTap<320){
        cruise=true;strolling=false;
        announce(t('Auto-run · W or S to stop','自动前进 · 按 W 或 S 停止'));
      }else lastTap=now;
    }
    if(['KeyS','ArrowDown','KeyB','KeyG','KeyE'].includes(key))cruise=false;
    if(drive.on&&key==='Space')keys.add(key);
    if(shortcuts[key]){
      e.preventDefault();if(!e.repeat)shortcuts[key]();
    }else if(/^(Arrow|Shift|Key[WASDN])/.test(key)){e.preventDefault();keys.add(key);}
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  const pause=()=>{release();if(bridge.active){bridge.pause();return;}if(rail.active){rail.pause();return;}if(ready&&!panel.open&&!ui.photo)menu('help');};
  addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  canvas.onwheel=e=>{if(ui.photo){camera.fov=clamp(camera.fov+e.deltaY*.036,25,94);camera.updateProjectionMatrix();}};
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    if(rail.active)rail.drag(e.clientX-drag.x,e.clientY-drag.y);
    else if(bridge.active)bridge.drag(e.clientX-drag.x,e.clientY-drag.y);
    else if(ui.photo){photoYaw-=(e.clientX-drag.x)*.005;photoPitch=clamp(photoPitch+(e.clientY-drag.y)*.004,-1.54,1.54);}else{
    coach.onAction('look');
    player.yaw-=(e.clientX-drag.x)*.005;
    pitch=clamp(pitch+(e.clientY-drag.y)*.004,-.38,.78);
    }
    drag.x=e.clientX; drag.y=e.clientY;

  };
  canvas.onlostpointercapture=()=>drag=null;
  stick.onpointerdown=e=>{
    stick.setPointerCapture(e.pointerId);
    const r=stick.getBoundingClientRect();
    joy={id:e.pointerId,cx:r.x+r.width/2,cy:r.y+r.height/2,r:r.width*.34};
    stick.onpointermove(e);
  };
  stick.onpointermove=e=>{
    if(e.pointerId!==joy?.id)return;
    const x=(e.clientX-joy.cx)/joy.r, y=(e.clientY-joy.cy)/joy.r;
    const k=Math.max(1,Math.hypot(x,y));
    joy.turn=Math.abs(x)<.1?0:x/k;
    joy.forward=Math.abs(y)<.1?0:-y/k;
    knob.style.transform='translate('+x*joy.r/k+'px,'+y*joy.r/k+'px)';
  };
  stick.onlostpointercapture=()=>{joy=null;knob.style.transform='';};
  $('boost').onpointerdown=e=>{
    $('boost').setPointerCapture(e.pointerId);
    boost=e.pointerId;
  };
  $('boost').onlostpointercapture=()=>boost=null;
  function controls(){
    const key=(a,b)=>Number(keys.has(a)||keys.has(b));
    input.forward=joy?.forward??(cruise?1:key('KeyW','ArrowUp')-key('KeyS','ArrowDown'));
    input.turn=joy?.turn??(key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'));
    input.sprint=boost!==null || key('ShiftLeft','ShiftRight')===1;
    input.brake=keys.has('Space');
    if(strolling&&!player.bike&&!ui.photo&&!input.sprint)input.forward*=.75;
  }

  let boom=4.41;
  // Before setting off, the chosen look stands in front of Woodburn Hall and
  // faces the player. The loading stills (tools/arrive56.py) use this view too.
  const model={...player,bike:false,speed:0,pose:'',still:true};
  function standForPortrait(dt){
    const {x,y,z,yaw}=player,fx=Math.sin(yaw),fz=-Math.cos(yaw);
    const v=arrivalView(camera.aspect,lensSpec);
    rider.root.visible=true;
    rider.root.position.set(x,y+data.streets.stepLift(x,z,y)+.012,z);
    rider.root.rotation.set(0,Math.PI-yaw+v.turn,0,'YXZ');
    rider.update(model,dt,0,{...rider.root.position,yaw:yaw-Math.PI-v.turn});
    boom=v.distance;nearPlane(.25);
    camera.position.set(x-fx*v.distance+fz*v.aside,y+v.height,z-fz*v.distance-fx*v.aside);
    camera.rotation.set(0,-yaw,0,'YXZ');
    camera.projectionMatrix.elements[9]=v.shift;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
  }
  const ground=(x,z,y)=>world.heightAt(x,z,y)+data.streets.stepLift(x,z,y)+.012;
  function follow(dt) {
    if(!ready){standForPortrait(dt);return;}
    const {x,y,z,yaw,bike}=player, bus=life.mode==='bus', car=drive.on;
    const fx=Math.sin(yaw),fz=-Math.cos(yaw);
    const wheel=d=>world.heightAt(x+fx*d,z+fz*d,player.y);
    const slope=Math.atan2(wheel(.54)-wheel(-.54),1.08);
    const well=data.stepSites?.well;
    const narrow=bus?0:stairCamera(well,x,y,z);
    const tread=bus?0:data.streets.stepLift(x,z,y);
    rider.root.position.set(x,y+tread+.012+(player.jump||0),z);
    rider.root.rotation.set(bike?slope:0,-yaw,0,'YXZ');
    rider.update(player,dt,input.turn,{x,y:y+tread+.012,z,yaw,ground});
    let max=0;
    if(!first) {
      const limit=bus?9.31:car?7.6:lensSpec.boom*(1-narrow);
      for(let i=1;i<=Math.ceil(limit/.245);i++){
        const d=Math.min(i*.245,limit);
        // Under the stadium seats the camera needs the walker's level.
        if(!world.canStand(x-fx*d,z-fz*d,world.covered(x,z,y)?y:undefined))break;
        max=d;
      }
    }
    boom=dt?Math.min(max,boom+dt*10):max;
    const back=boom;
    nearPlane(back>3?.25:.075);
    rider.root.visible=back>1.35&&!bus&&!car;
    const lift=bus?(first?2.25:4.55):car?(first?1.28:1.5+back*.17):followLift(back)-(player.seated?.35:player.lawn?.72:0);
    const camY=Math.max(wheel(-back)+.65,y+lift-Math.sin(slope)*back*.7)+(player.jump||0)*(first?.84:.27);
    camera.position.set(x-fx*back,camY,z-fz*back);
    // An off-axis lens frames the upper floors without tipping verticals.
    // Free look still tilts intentionally. Rail, bridge and photo modes own
    // their projection, so clear the shift when leaving the follow camera.
    const down=narrow?Math.max(0,fx*well.dx+fz*well.dz)*narrow:0;
    camera.rotation.set(pitch+(bus&&!first?-.23:first?-.034:car?-.09:0)+slope*.24-.31*down,-yaw,0,'YXZ');
    const shift=first||bus||car?0:lensSpec.rise*(1-narrow);
    if(camera.projectionMatrix.elements[9]!==shift){
      camera.projectionMatrix.elements[9]=shift;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    camera.updateMatrixWorld();
  }

  const ndc=new T.Vector3(), marks=[];
  for(let i=0;i<16;i++){
    const mark=document.createElement('b');
    marks.push(mark);$('compass').append(mark);
  }
  function hud(){
    const goal=journey.target();
    const stop=life.mode==='free'&&!player.lawn&&!goal&&!route.active&&!drive.on&&rail.near();
    bridge.prompt(life.mode==='free'&&!player.lawn&&!route.active&&!player.jump&&!drive.on);
    stationGuide.hidden=!stop;
    if(stop){
      const walk=stationWalks[stop.index];
      const first=nav.places.find(v=>v.id===walk.ids[0]);
      setText(stationGuide.querySelector('span'),t('Walk to ','步行导览 · ')+journey.name(first));
    }
    $('keys').hidden=life.mode!=='free';
    $('dial').disabled=life.mode!=='free';
    const mode=life.mode==='bus'?'#bus':drive.on?'#car':player.bike?'#bike':'#walk';
    if($('vehicle').firstElementChild.getAttribute('href')!==mode)$('vehicle').firstElementChild.setAttribute('href',mode);
    setText($('mode'),player.bike?t('Walk','步行'):t('Ride','骑车'));
    const named=ui.names||keys.has('KeyN');
    $('labels').hidden=!named;
    if(named)journey.names(camera);
    for(let i=0;i<16;i++){
      const angle=i*Math.PI/8-player.yaw;
      const left=.5+Math.atan2(Math.sin(angle),Math.cos(angle))*.49;
      const mark=marks[i];
      mark.hidden=left<0||left>1;
      if(mark.hidden)continue;
      mark.style.left=left*100+'%';
      setText(mark,i%2?'·':['N','NE','E','SE','S','SW','W','NW'][i/2]);
    }
    const obj=journey.nearby(),wall=obj||drive.on?null:journey.ahead();
    const action=drive.on?t('Get out','下车'):carNear()?t('Drive','驾驶'):player.lawn?t('Stand up','起身'):((life.mode==='free'&&rail.near()?t('Ride PRT','搭乘 PRT'):'')||(life.mode==='free'&&racks.prompt(player,ui.zh))||life.prompt(player,ui.zh))||(obj?t('Read · ','查看 · ')+journey.name(obj):wall?t('About · ','建筑资料 · ')+journey.name(wall):'');
    $('interact').hidden=!action;
    setText($('interact'),'E   '+action);
    $('leave').hidden=life.mode==='free'&&!player.lawn;
    setText($('leave'),'G · '+t('Leave','离开'));
    coach.update(player,life);
    const speed=Math.abs(player.speed)*3.6;
    setText($('speed'),String(Math.round(speed)));
    $('speedArc').style.strokeDasharray=(Math.min(1,speed/46.8)*75)+' 100';
    pointer.hidden=!goal||life.mode!=='free';
    $('legs').hidden=!route.active||!goal;
    [...$('legs').children].forEach((el,i)=>el.classList.toggle('done',i<route.index));
    if(!goal){
      setText($('counter'),route.active?t('Best · ','最佳 · ')+route.best.toFixed(1)+' s':t('M · City map','M · 城市地图'));
      setText($('next'),route.active?t('Loop complete','挑战完成'):t('Free roam','自由探索'));
      return;
    }
    const {x,z}=goal;
    const distance=Math.hypot(x-player.x,z-player.z);
    setText($('counter'),route.active?(route.running?t('Loop ','进度 ')+route.index+'/3 · '+route.elapsed.toFixed(1)+' s':t('Woodburn loop · ','三站计时赛 · ')+route.index+'/3'):journey.caption);
    setText($('next'),journey.name(goal));
    ndc.set(x,world.heightAt(x,z)+2,z).project(camera);
    const angle=Math.atan2(x-player.x,player.z-z)-player.yaw;
    const edge=Math.cos(angle)<0||Math.abs(ndc.x)>.88;
    const left=edge?(Math.sin(angle)<0?0:innerWidth):(.5+ndc.x/2)*innerWidth;
    const top=edge?innerHeight*.5:(.5-ndc.y/2)*innerHeight;
    pointer.style.left=clamp(left,48,innerWidth-48)+'px';
    pointer.style.top=clamp(top,105,innerHeight-125)+'px';
    const meters=Math.round(distance)+' m';
    setText(pointer.lastElementChild,edge?(Math.sin(angle)<0?'← '+meters:meters+' →'):meters);
  }

  function place(){
    const subject=journey.viewing();
    if(subject)return t('Viewing · ','观景 · ')+journey.name(subject);
    const station=rail.near();
    if(station)return 'PRT · '+(ui.zh?station.zh:station.name);
    if(data.brooksWalk){
      const near=(x,z,r)=>Math.hypot(player.x-x,player.z-z)<r;
      if(near(-108,-91,10))return t('Brooks Hall · North court','布鲁克斯楼北院');
      if(near(-61,-61,12))return player.y>285.3?t('Brooks Hall · East bridge','布鲁克斯楼东桥'):t('Brooks Hall · Lower door','布鲁克斯楼下层入口');
      if(near(-91,-34,7))return t('Brooks Hall · East entrance · Compass plaza','布鲁克斯楼东门 · 罗盘广场');
      if(near(-130,24,20)&&player.y>=265.95)return t('Reynolds footbridge','雷诺兹人行桥');
      if(near(-130,24,17)&&player.y<265.95)return t('Beechurst Avenue','比彻斯特大道');
    }
    if(Math.hypot(player.x-9,player.z+72)<52)return t('Woodburn Circle','伍德伯恩环形草坪');
    let nearest=areaName(player,ui.zh),d=48;
    if(player.x< -2050||player.x>600||player.z>930||player.z< -2600||
      (player.x< -610&&player.z> -500)){
      let distance=Infinity;
      nearest=t('Greater Morgantown','摩根敦周边');
      for(const b of nav.places)if(b.cityArea){
        const r=Math.hypot(player.x-b.x,player.z-b.z);
        if(r<distance&&r<1350){distance=r;nearest=journey.name(b);}
      }
    }
    for(const b of nav.places){
      const l=Math.hypot(b.x-player.x,b.z-player.z);
      if(l<d){nearest=journey.name(b);d=l;}
    }
    return nearest;
  }
  let moved=Infinity;
  const meter=createMeter(canvas,ui);
  function frame(time) {
    if(lost)return;
    requestAnimationFrame(frame);
    const delta=last?Math.max(0,(time-last)/1000):0;
    const dt=Math.min(.16,delta);
    last=time;elapsed+=dt;
    const paused=panel.open||ui.photo;
    if(ui.sound)audio.update(player,ui.weather,paused,stands.near);
    if(panel.open&&section!=='weather'&&section!=='rail'){meter?.(time,false);return;}
    controls();
    updateClock(dt);
    if(!paused&&ready&&!rail.active&&!bridge.active) {
      if(!drag&&input.forward)pitch*=Math.exp(-dt*4);
      if(life.mode==='free'){
        if(input.forward)player.lawn=false;
        if(!player.lawn&&!drive.on)step(world,player,input,dt);
      }
      if(rise||player.jump){
        rise-=9.81*dt;player.jump=Math.max(0,(player.jump||0)+rise*dt);
        if(!player.jump&&rise<0)rise=0;
      }
      if((poseTime-=dt)<0)player.pose='';
      const event=route.tick(player,delta);
      if(event)announce(ui.zh?(route.target?'已到达 '+journey.name(world.stops[route.index-1]):'挑战完成 · '+route.elapsed.toFixed(1)+' 秒'):event);
      moved+=Math.abs(player.speed)*dt;
    }
    if(!paused){
      const event=life.update(player,dt,night,ui.zh,rail.active||bridge.active?camera.position:player);
      if(event)announce(event);
    }
    const away=rail.active||bridge.active;
    drive.update(player,dt,ready&&!away?input:{},{eye:away||ui.photo?camera.position:player,
      people:life.crowd,buses:life.fleet,paused,hide:first&&!ui.photo,night});
    if((rail.active||bridge.active||ui.photo)&&camera.projectionMatrix.elements[9]!==0)camera.updateProjectionMatrix();
    if(rail.active){rider.root.visible=false;rail.draw(dt);}
    else if(bridge.active){rider.root.visible=false;bridge.draw(dt,input);}
    else if(ui.photo)fly(dt);else follow(paused?0:dt);
    night=light(camera,player,dt,ui);
    racks.update(player);
    stands.update(renderer,rail.active||ui.photo?camera.position:player,paused?0:dt,ui.hour,ui.weather);
    gallery.update(paused?0:dt,night);
    rail.update(paused?0:dt,night);
    if(ready&&!paused&&!rail.active&&!bridge.active){
      if(moved>4||dt===0){setText($('place'),place());moved=0;}
      journey.update();hud();
    }
    present(scene,camera,ui.quality);
    if(!$('load').hidden){$('load').hidden=true;$('arrival').hidden=ready;}
    meter?.(time,ready&&!paused);
    if(ui.quality==='auto' && dt>0 && !paused){
      rolling+=dt;frames++;
      if(rolling>2.5){
        const fps=frames/rolling;
        const next=fps<29?Math.max(.65,autoRatio-.2):fps>49?Math.min(1.35,autoRatio+.1):autoRatio;
        if(next!==autoRatio){autoRatio=next;resize();}
        rolling=frames=0;
      }
    }
  }
  addEventListener('resize',resize);
  resize();
  whereabouts=()=>ready&&world.canStand(player.x,player.z)?{x:player.x,z:player.z,yaw:player.yaw,bike:player.bike}:null;
  // Review links use fixed, walkable arrivals. Free-form coordinates are
  // deliberately avoided so bookmarked starts stay valid across revisions.
  const visit=new Map([
    ['#north',[117.54,292.2,256,.27]],['#prospect',[151,240,130,.17]],
    ['#willey',[85,323,208,.23]],['#chemistry',[162.22,222.12,302,.44]],
    ['#south-span',[-125.42,69.22,197,.22]],['#north-span',[-132.67,-11.12,335,.22]],
    ['#brooks',[-87.4,-31.1,14,.17]],['#reynolds-bridge',[-110.8,22.84,265,.05]],
    ['#truss',[-125.07,38.84,333,.19]],
    ['#brooks-east',[-53.25,-65.5,248,.065]],['#brooks-court',[-108.06,-91.05,161,.18]],
    ['#brooks-compass',[-87.7,-30.45,308,-.063]],
    ['#brooks-plaza',[-89.7,-29.86,352,-.17]],['#brooks-junction',[-51,-56.6,283,-.14]],
    ['#brooks-north',[-122.52,-139.28,177,.05]],
    ['#brooks-seat',[-45.4,-143.8,124,-.19]],['#brooks-bank',[-50.8,-141.45,76.35,-.02]],
    ['#brooks-stairs',[-88,-33.85,79,.27]],['#brooks-door',[-62.1,-60.7,258.5,.07]],
    ['#woodburn-flag',[-13,-62.45,90,.41]],
    ['#campus-door',[-1604.22,-1294.95,38,.08]],['#below',[-1590,-1314,193,.34]],
    ['#engineering',[-1566.91,-1163.25,304,.1]],['#crossing',[-1513,-1360.7,218,.26]]
  ]).get(location.hash)??(location.hash.startsWith('#hall-')?campusViews[location.hash.slice(6)]:null);
  const shuttleVisit=life.buses.find(b=>location.hash==='#bus-'+b.lineNumber);
  const back=visit56.place;
  if(back&&world.canStand(back.x,back.z)){
    const {bike,...at}=back;
    enter(!!bike,false);warp({id:'resumed',...at});player.bike=!!bike;
  }else if(shuttleVisit){
    const {x,z,id}=shuttleVisit.station;
    enter(false,false);
    warp({x,z,id,yaw:Math.atan2(shuttleVisit.x-x,z-shuttleVisit.z),pitch:0});
    shuttleVisit.wait=18;
  }else if(Array.isArray(visit)&&world.canStand(visit[0],visit[1])){
    const [x,z,degrees,pitch]=visit;
    enter(false,false);view();warp({x,z,yaw:degrees*Math.PI/180,pitch,id:location.hash.slice(1)});
  }
  slim(scene);
  follow(0);
  night=light(camera,player,0,ui);
  // The card builds its programs on other threads. Waiting inside the first frame would
  // freeze the page for ten seconds.
  present.prepare(scene,camera,ui.quality);
  for(const begun=performance.now();performance.now()-begun<60000;){
    const all=renderer.info.programs,done=all.filter(p=>p.isReady()).length;
    await stage(.66+.32*done/all.length,`Preparing light and materials ${done} / ${all.length}`,`准备光照和材质 ${done} / ${all.length}`);
    if(done===all.length)break;
    await new Promise(go=>setTimeout(go,60));
  }
  await stage(.99,'Opening the doors','马上就好');
  frame(performance.now());
  if(back)announce(t('Back again, with lighter graphics','已回到原处，画面已改为轻量模式'));
  loadCrowd();
}
