import {lineName as transitName} from './transit33.js';
import * as T from './vendor/three.module.min.js';
import {vistas,vista} from './params/vistas.js';
import {createMap} from './map.js';
import {campusPlaces} from './campus-guide.js';
import {createFacts} from './facts64.js';

const $=id=>document.getElementById(id);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const button=(title,action)=>{
  const b=document.createElement('button');b.textContent=title;b.onclick=action;return b;
};

export function createJourney({scene,data,world,nav,life,gallery,racks,rail,player,route,ui,close,announce,warp,trial}) {
  const {places,tours}=nav, {art}=gallery,{busStops}=life;
  const campus=campusPlaces(data);
  const facts=createFacts(data.buildings,campus);
  // An outdoor observation point can be closer to the next building.
  // Preserve the chosen subject for the arrival label and Read action.
  let focus=null;
  function viewing(){
    if(focus&&dist(player,focus)>3)focus=null;
    return focus;
  }
  const map=createMap(data,world,$('mini'),$('full'),{places:[...places,...campus],art,busStops:life.platforms,buses:life.buses,stands:racks.stands,prtStops:rail.stops});
  const city=places.filter(p=>p.city);
  const rows=[places.filter(p=>!p.city),tours,busStops,art,racks.stands,rail.stops];
  if(city.length)rows.push(city);
  if(campus.length)rows.push(campus);
  const all=[...places,...art,...busStops,...racks.stands,...rail.stops];
  const name=o=>ui.zh?(o.zh||places.find(p=>p.id===o.id)?.zh||o.name):o.name;
  const t=(en,zh)=>ui.zh?zh:en;
  const byId=id=>places.find(p=>p.id===id);
  const markers=new T.InstancedMesh(new T.SphereGeometry(.115,7,5),new T.MeshBasicMaterial({color:0xffc438}),160);
  markers.frustumCulled=false;markers.count=0;scene.add(markers);
  const marker=new T.Matrix4();
  let todo=[], index=0, trail=[], segment=null, tour=null, category=0, choice=null;
  const target=()=>route.target||todo[index]||null;
  const planned=item=>item.ids?item.ids.map(byId):[item];

  function paintPath() {
    let n=0;
    for(let i=1;i<trail.length&&n<160;i++){
      const a=trail[i-1], b=trail[i], length=dist(a,b);
      for(let j=1;j<length&&n<160;j+=2.25){
        const x=a.x+(b.x-a.x)*j/length, z=a.z+(b.z-a.z)*j/length;
        const y=Number.isFinite(a.y)&&Number.isFinite(b.y)?a.y+(b.y-a.y)*j/length:a.y??b.y;
        markers.setMatrixAt(n++,marker.makeTranslation(x,world.heightAt(x,z,y)+.19,z));
      }
    }
    markers.count=n;
    markers.instanceMatrix.needsUpdate=true;
  }
  function clear(){
    todo=[];index=0;trail=[];tour=null;segment=null;
    markers.count=0;route.restart();route.active=false;
  }
  function recalc(points){
    segment={x:player.x,z:player.z};
    trail=points??(target()?nav.path(player,target()):[]);
    paintPath();
  }
  function enable(o){
    if(Number.isInteger(o.line))life.service.visible=true;
    if(o.kind==='art')gallery.exhibits.visible=true;
  }
  function guide(o){
    enable(o);
    const points=nav.path(player,planned(o)[0]);
    if(!points.length) {
      $('info').textContent=t('No connected path. Try moving to open ground.','此处无法连通，请先移动到开阔处。');
      if(!$('panel').open)announce($('info').textContent);
      return;
    }
    clear();
    todo=planned(o);tour=o.ids?o:null;
    recalc(points);
    close();announce(name(o));
  }
  function update(){
    const goal=target();
    if(goal){
      if(!route.active&&life.mode==='free'&&dist(player,goal)<(goal.radius||3.4)){
        index++;
        announce((target()?t('Reached ','已到达 '):t('Walk complete · ','导览完成 · '))+name(goal));
        recalc();
      }else if(!segment||dist(player,segment)>3.8||(trail.length&&
               (trail.at(-1).x!==goal.x||trail.at(-1).z!==goal.z))){
        if(life.mode!=='bus')recalc();
      }
    }else if(trail.length){trail=[];paintPath();}
    markers.visible=life.mode!=='bus'&&!ui.photo;
    map.update(player,target(),route.index,trail,ui.zh);
  }
  function refresh(){
    $('stops').hidden=!route.active;
    map.expand(player,target(),route.index,trail,ui.zh);
    $('stops').replaceChildren(...world.stops.map((stop,i)=>{
      const el=document.createElement('span');
      el.textContent=(route.active&&i<route.index?'✓ ':'')+name(stop);
      el.classList.toggle('active',route.active&&i===route.index);
      return el;
    }));
    $('hideRoute').textContent=route.active||target()?t('End route','结束路线'):t('Free ride','自由探索');
    $('repeat').textContent=route.active?t('Restart loop','重新计时'):t('Time trial','三站计时赛');
  }
  function show(o) {
    choice=o;
    $('results').hidden=$('search').hidden=true;
    $('detail').hidden=false;
    $('title').textContent=name(o);
    const options=vistas[o.id];
    $('vistas').hidden=!options;
    $('vistas').replaceChildren(...(options||[]).map(([en,zh],index)=>{
      const item=button(t(en,zh),()=>show(vista(byId(o.id),index)));
      item.setAttribute('aria-pressed',String(index===(o.view??0)));
      return item;
    }));
    const isBus=Number.isInteger(o.line);
    $('info').textContent=o.ids?
      planned(o).map((p,i)=>(i+1)+'   '+name(p)).join('\n'):
      isBus?t(transitName(o.line),transitName(o.line,true))+t(' · Simulated timetable. Press E at the sign to board.',' · 游戏模拟班次。在站牌旁按 E 上车。'):
      (ui.zh?o.descriptionZh:o.description)||t('Outdoor meeting point.','室外集合点。');
    $('source').hidden=!o.url;
    if(o.url)$('source').href=o.url;
    $('go').hidden=!!o.ids;
    $('guideTo').textContent=o.ids?t('Start walk','开始导览'):t('Guide me','路线引导');
    const first=planned(o)[0];
    // A cross-city path is only needed on explicit guidance. Keep details
    // and fast travel available immediately, including disconnected areas.
    const defer=!o.ids&&(first.city||dist(player,first)>1800);
    const points=defer?[]:nav.path(player,first);
    if(o.ids) {
      const path=planned(o);
      for(let i=1;i<path.length;i++)points.push(...nav.path(path[i-1],path[i]).slice(1));
    }
    map.expand(player,first,0,points,ui.zh);
    $('detail').scrollTop=0;
  }
  function list(){
    const query=$('search').value.toLowerCase().trim();
    const source=category===0&&query?places:rows[category];
    const matches=o=>[o.zh,o.name,o.alias].join(' ').toLowerCase().includes(query);
    const filtered=source.filter(matches);
    if(category===0&&query&&!filtered.length)filtered.push(...campus.filter(matches));
    const exact=o=>query&&(o.name?.toLowerCase()===query||o.zh===query)?1:0;
    const primary=o=>category===0&&o.city?1:0;
    const featured=o=>o.level===4?1:0;
    if(category!==1&&category!==5)filtered.sort((a,b)=>exact(b)-exact(a)||primary(a)-primary(b)||featured(b)-featured(a)||dist(a,player)-dist(b,player));
    $('results').replaceChildren(...filtered.map(o=>{
      const b=button(name(o),()=>show(o));
      const small=document.createElement('small');
      small.textContent=o.ids?o.ids.length+t(' stops',' 站'):(Number.isInteger(o.line)?t(transitName(o.line),transitName(o.line,true))+' · ':'')+Math.round(dist(o,player))+' m';
      if(o.campus)small.textContent=[o.code,o.level===4?t('New','新增'):'',small.textContent].filter(Boolean).join(' · ');
      b.append(small);return b;
    }));
    if(!filtered.length)$('results').textContent=t('No matching places.','没有找到相符的地点。');
    $('results').scrollTop=0;
  }
  function open(which=0,selection=null){
    category=which;choice=null;
    const sections=ui.zh?['地点','导览','校车','艺术','单车','PRT']:['Places','Walks','Shuttle','Art','Bikes','PRT'];
    if(city.length)sections.push(t('City','城市'));
    if(campus.length)sections.push(t('Campus','校舍'));
    $('categories').replaceChildren(...sections.map((s,i)=>{
      const b=button(s,()=>open(i));b.setAttribute('aria-pressed',String(i===category));return b;
    }));
    $('search').value='';
    $('search').placeholder=t('Search','搜索')+' · '+rows[category].length;
    $('results').hidden=$('search').hidden=false;
    $('detail').hidden=true;
    map.setLayers({bus:category===2,art:category===3,rack:category===4,places:category<2,prt:category===5,city:rows[category]===city,campus:rows[category]===campus});
    refresh();list();
    if(selection)show(selection);
  }
  $('search').oninput=list;
  $('search').onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click();};
  $('back').onclick=()=>open(category);
  $('zoomIn').onclick=()=>map.zoom(1.5);
  $('zoomOut').onclick=()=>map.zoom(1/1.5);
  $('center').onclick=()=>map.recenter(player);
  $('go').onclick=()=>{if(choice&&world.canStand(choice.x,choice.z)){enable(choice);clear();warp(choice);close();announce(name(choice));}};
  $('guideTo').onclick=()=>guide(choice);
  $('repeat').onclick=trial;
  $('hideRoute').onclick=()=>{clear();close();announce(t('Free ride','自由探索'));};
  $('full').onclick=e=>{
    const pt=map.fromClick(e);
    const item=map.hit(e) || nav.pick(pt);
    if(item)show(item);
    else if(world.canStand(pt.x,pt.z)) show({...pt,name:'Map pin',zh:'地图选点',yaw:player.yaw});
    else $('mapHint').textContent=t('Choose open ground','请选择可站立的空地');
  };
  function nearby(){
    if(viewing())return focus;
    let best=null,range=7;
    for(const o of [...(gallery.exhibits.visible?art:[]),...places]){
      const d=dist(player,o);
      if(d<range){best=o;range=d;}
    }
    return best;
  }
  // The building in front of the visitor, with what the data say about it.
  const ahead=()=>facts(player);
  const labels=Array.from({length:7},()=>{const tag=document.createElement('span');$('labels').append(tag);return tag;});
  const pos=new T.Vector3();
  function names(camera){
    const boxes=[];
    labels.forEach(el=>el.hidden=true);
    let i=0;
    for(const o of all.slice().sort((a,b)=>dist(player,a)-dist(player,b))){
      if((o.kind==='art'&&!gallery.exhibits.visible)||(Number.isInteger(o.line)&&!life.service.visible))continue;
      if(i>=labels.length||dist(player,o)>140)break;
      pos.set(o.x,world.heightAt(o.x,o.z)+3.3,o.z).project(camera);
      if(pos.z>1||Math.abs(pos.x)>.84||Math.abs(pos.y)>.66)continue;
      const x=(pos.x+1)*innerWidth/2,y=(1-pos.y)*innerHeight/2;
      if(boxes.some(([u,v])=>Math.abs(x-u)<196&&Math.abs(y-v)<49))continue;
      const tag=labels[i++];tag.hidden=false;
      tag.textContent=name(o);tag.style.left=x+'px';tag.style.top=y+'px';boxes.push([x,y]);
    }
  }
  return {update,refresh,open,clear,target,guide,name,nearby,ahead,names,
    focusCampus:id=>{focus=campus.find(p=>p.id===id)??null;},viewing,
    hideMarkers:()=>{markers.visible=false;},
    resize:()=>choice?show(choice):refresh(),translate:()=>open(category,choice),
    get caption(){return tour?name(tour).split(' · ')[0]+' · '+(index+1)+'/'+todo.length:t('Directions','路线引导');}};
}
