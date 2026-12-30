import {campusViews} from './params/campus-views.js';
import {envelope19} from './params/campus19.js';
import {doors47} from './params/halls47.js';

export function entrySources(id){
  const record=envelope19[id];
  if(!record)return null;
  const [profile,,mapped,spec]=record,entries=[...mapped,...doors47[id]??[]];
  return {mapped:entries.filter(e=>e[2]<2).length,estimated:entries.filter(e=>e[2]===2).length,
    photo:entries.filter(e=>e[2]===4).length,faces:Object.keys(spec.front).length,open:['shelter','service'].includes(profile[0])};
}

const areas={'市中心':'Downtown','埃文斯代尔':'Evansdale','健康科学':'Health Sciences','外围':'Outlying area'};
const stages=['Base model','Roof study','Estimated facade','Individual model','New individual model'];
const progress=['基础体块','局部屋面','立面估绘','专项建模','本轮专项建模'];
const wings={way_278023377:['South','南翼'],way_278023382:['North tower','北塔']};
export function campusPlaces(data){
  const ids=new Set(data.buildings.map(b=>b.id));
  const rows=Object.entries(campusViews).filter(([id])=>ids.has(id));
  const counts=new Map();
  for(const [,[,,,,label,,other]] of rows){
    const title=label||other;
    counts.set(title,(counts.get(title)??0)+1);
  }
  return rows.map(([id,[x,z,degrees,pitch,label,code,other,area,uncertain,level]])=>{
    const title=label||other,number=id.split('_')[1];
    const suffix=counts.get(title)>1?' · '+number:'';
    const [en,cn]=wings[id]??[];
    const name=title?title+(en?' · '+en:suffix):'Building '+number;
    const zh=title?title+(cn?' · '+cn:suffix):'未命名建筑 '+number;
    const detail=[code,other&&label?other:'',id].filter(Boolean).join(' · ');
    const info=entrySources(id);
    const msg=!info||info.open?['','']:info.photo?['Door located from photograph','按照片推定门位']:info.mapped+info.estimated?
      ['Entry candidates · '+info.mapped+' mapped, '+info.estimated+' inferred from paths',
       '候选门位 · 地图节点 '+info.mapped+' 处，步道推定 '+info.estimated+' 处']:
      ['Entrance unverified','入口位置待核实'];
    const source=(lang)=>info?'\n'+[msg[lang],lang?'墙面资料 '+info.faces+' 面':info.faces+' documented wall faces'].filter(Boolean).join(' · '):'';
    return {id:'hall-'+id,footprintId:id,kind:'building',city:true,campus:true,level,code,name,zh,
      x,z,yaw:degrees*Math.PI/180,pitch,radius:4,
      alias:[id,other,code,area,areas[area],stages[level],progress[level]].join(' '),
      description:areas[area]+' · '+stages[level]+' · Exterior view'+(uncertain?' · Affiliation to verify':'')+source(0)+'\n'+detail,
      descriptionZh:area+' · '+progress[level]+' · 室外观察点'+(uncertain?' · 归属待核':'')+source(1)+'\n'+detail,
      url:'https://www.openstreetmap.org/'+id.replace('_','/')};
  });
}
