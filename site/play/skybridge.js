import * as T from './vendor/three.module.min.js';
import {bridge} from './params/crossing.js';
import {campusWalk,campusDoor,campusSpan} from './params/engineering.js';
import {liftDuration,liftSample,stair,stairLength,stairSample,steps,interiorLayer} from './params/vertical-access.js';
import {createVerticalModel} from './vertical-access.js';
import {accessControls} from './skybridge-controls.js';

// Survey axis, leaving room for the portals and camera near plane.
const {a:[ax,az],b:[bx,bz]}=bridge;
const length=Math.hypot(bx-ax,bz-az),yaw=Math.atan2(bx-ax,az-bz);
export const span=length-2.4-3;
export function onSkybridge(s,reverse=false){
  const d=T.MathUtils.clamp(s,0,span);
  const f=(2.4+(reverse?span-d:d))/length;
  return {x:ax+f*(bx-ax),z:az+f*(bz-az),y:bridge.level,yaw:yaw+(reverse?Math.PI:0)};
}

export function createBridgeWalk({scene,camera,player,station,building,ui,release,warp,announce}){
  const $=id=>document.getElementById(id);
  const panel=$('crossWalk'),button=$('takeBridge');
  const text=(en,zh)=>ui.zh?zh:en;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active=false,reverse=false,d=0,auto=false,turn=0,tilt=0;
  let interior=null,ascended=false;
  const models={};
  const controls=scene?accessControls({panel,button,text,choose,skip}):null;
  const near=(p,r=8)=>p&&Math.hypot(player.x-p.x,player.z-p.z)<r;
  const atDoor=()=>near(building?.bridgeDoor,5);
  const hill=()=>near(campusDoor,4.6);
  let campus=false,run=span,ramp;
  if(button.cloneNode){
    ramp=button.cloneNode(true);ramp.id='campusBridge';ramp.hidden=true;
    ramp.querySelector('kbd')?.remove();ramp.onclick=()=>enter(true);
    button.after(ramp);
  }
  function prompt(available){
    const here=near(station),door=atDoor();
    button.hidden=!available||!(here||door||near(building)||hill());
    if(ramp){
      ramp.hidden=!available||!here;
      if(!ramp.hidden)write('campusBridge',text('Engineering ramp','工程楼方向连廊'));
    }
    controls?.street(available&&door);
    if(!button.hidden){
      const label=here?text('Skybridge to Floor 5','走天桥去五楼'):
        door?text('Lift to Floor 5 · Bridge to PRT','转场上五楼 · 走天桥去 PRT'):text('Skybridge to PRT','走天桥去 PRT');
      if(button.firstElementChild.textContent!==label)button.firstElementChild.textContent=label;
    }
  }
  function enter(link=false){
    if(button.hidden||active)return;
    campus=hill()||link===true&&near(station);
    run=campus?campusSpan:span;
    reverse=campus?hill():near(building)||atDoor();
    active=true;d=turn=0;tilt=-.035;auto=ascended=false;
    release();player.speed=0;player.bike=false;
    $('hud').hidden=true;panel.hidden=false;
    camera.userData.covered=true;
    bridgePanel();
    draw(0,{forward:0,turn:0});
  }
  function bridgePanel(){
    $('bridgeTo').textContent=reverse?text('Engineering PRT','工程学院站'):campus?
      text('Engineering walkway','工程楼方向连廊'):text('Evansdale Crossing · Floor 5','埃文斯代尔跨线中心 · 五楼');
    $('bridgeHint').textContent=text('W / S to walk · Drag to look','W / S 前进或后退 · 拖动环视');
    $('bridgeBack').textContent=text('Return','原路返回');
  }
  function exit(crossed){
    if(!active)return;
    clearInterior();
    active=false;panel.hidden=true;$('hud').hidden=false;
    camera.userData.covered=false;release();
    if(!crossed)return;
    const to=reverse?station:campus?campusDoor:building;
    warp(to);
    announce(reverse?text('Engineering · PRT entrance','工程学院站 · PRT 入口'):
      campus?text('Engineering · Upper approach','工程楼方向 · 上层入口'):
      text('Evansdale Crossing · Street level','埃文斯代尔跨线中心 · 地面层'));
  }
  // Optional vertical routes live on Crossing's side only. Preserve the
  // original one-action transfer and both existing bridge arrival points.
  function canChoose(){return !campus&&(reverse?d===0&&!ascended:d===span);}
  function choose(kind){
    if(!scene||interior||!['stairs','lift'].includes(kind))return;
    if(!active){
      if(!atDoor()||button.hidden)return;
      enter();
    }
    if(!active||!canChoose())return;
    const model=models[kind]??=createVerticalModel(scene,kind);
    interior={kind,model,mask:camera.layers.mask,value:0,hold:0};
    camera.layers.set(interiorLayer);
    model.root.visible=true;
    turn=tilt=0;auto=true;release();
    $('bridgeBack').textContent=text('Back','返回');
    drawInside(0,{});
  }
  function clearInterior(){
    if(!interior)return;
    camera.layers.mask=interior.mask;
    interior.model.root.visible=false;
    interior=null;turn=0;tilt=-.035;auto=false;
    release();
    controls?.routes(false,reverse);
  }
  function skip(){
    if(!interior)return;
    clearInterior();
    if(!reverse){exit(true);return;}
    ascended=true;
    bridgePanel();draw(0,{});
  }
  function back(){
    if(interior&&!reverse){
      clearInterior();bridgePanel();draw(0,{});
    }else exit(false);
  }
  function write(id,value){
    const node=$(id);
    if(node.textContent!==value)node.textContent=value;
  }
  function drawInside(dt,input){
    const r=interior,walking=r.kind==='stairs';
    const dir=input.forward||0;
    if(walking&&dir)auto=false;
    const speed=walking?(auto?1:dir)*(input.sprint?stair.sprint:stair.walk):Number(auto);
    r.value=T.MathUtils.clamp(r.value+dt*speed,0,walking?stairLength:liftDuration);
    const p=walking?stairSample(r.value,reverse):liftSample(r.value,reverse);
    r.model.update(p);
    turn+=dt*(input.turn||0)*1.75;
    const bob=walking&&!reduced?p.stride*.017:0;
    camera.position.set(p.x,p.y+1.61+bob,p.z);
    camera.rotation.set(T.MathUtils.clamp(p.pitch+tilt,-1.33,1.22),-p.yaw-turn,0,'YXZ');
    camera.updateMatrixWorld();
    controls?.inside(r.kind,p.floor);
    const route=reverse?'1 → 5':'5 → 1';
    write('bridgeTo',(walking?text('Stairs','步行楼梯'):text('Elevator','电梯'))+' · '+route);
    const level=text('L'+p.floor,p.floor+' 楼');
    const phase={waiting:text('Boarding','进梯'),closing:text('Closing','关门'),opening:text('Opening','开门'),
      moving:reverse?text('Rising','上行'):text('Descending','下行'),arrived:text('Arrived','已抵达')};
    write('bridgeMeters',level+' · '+(walking?p.count+' / '+steps:phase[p.mode]));
    write('bridgeHint',walking?text('W / S to step · Shift to hurry · Drag to look','W / S 前进或后退 · Shift 加速 · 拖动环视'):
      text('Evansdale Crossing · Drag to look around','埃文斯代尔跨线中心 · 拖动环视'));
    $('bridgeBar').style.width=(p.progress*100)+'%';
    write('bridgeGo',p.done?(reverse?text('To skybridge','前往天桥'):text('To street','前往地面')):
      auto?text('Pause','暂停'):text('Continue','继续'));
    r.hold=p.done?r.hold+dt:0;
    if(r.hold>(walking ? .75 : 1.15))skip();
  }
  function action(){
    if(interior){
      if(interior.hold>0)skip();
      else auto=!auto;
      return;
    }
    if(d>=run)exit(true);
    else auto=!auto;
  }
  function draw(dt,input){
    if(interior){drawInside(dt,input);return;}
    if(input.forward)auto=false;
    const dir=auto?1:input.forward||0;
    d=T.MathUtils.clamp(d+dt*dir*(input.sprint?3.9:1.85),0,run);
    if(d===run)auto=false;
    const p=campus?campusWalk(d,reverse):onSkybridge(d,reverse);
    turn+=dt*(input.turn||0)*1.75;
    camera.position.set(p.x,p.y+1.61+(reduced?0:Math.sin(d*8.55)*.021),p.z);
    camera.rotation.set(tilt,-p.yaw-turn,0,'YXZ');
    camera.updateMatrixWorld();
    controls?.routes(canChoose(),reverse);
    write('bridgeMeters',Math.ceil(run-d)+' m');
    $('bridgeBar').style.width=(d/run*100)+'%';
    const label=d===run?(reverse?text('Exit at PRT','到站口'):campus?text('Exit','出连廊'):text('Quick exit','直接到地面')):
      auto?text('Stop','停下'):text('Walk across','步行过桥');
    if($('bridgeGo').textContent!==label)$('bridgeGo').textContent=label;
  }
  button.onclick=enter;
  $('bridgeGo').onclick=action;
  $('bridgeBack').onclick=back;
  return {enter,prompt,draw,choose,skip,get active(){return active;},
    get mode(){return interior?.kind??(active?'bridge':'idle');},
    pause(){auto=false;},
    key(code){
      if(code==='KeyE'||code==='Space'||code==='Enter')action();
      if(code==='Digit1')choose('lift');
      if(code==='Digit2')choose('stairs');
      if(code==='KeyX')skip();
      if(code==='Escape'||code==='KeyG')back();
    },
    drag(dx,dy){turn-=dx*.005;tilt=T.MathUtils.clamp(tilt+dy*.004,-1.22,1.19);}
  };
}
