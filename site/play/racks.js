import * as T from './vendor/three.module.min.js';
import {bicycle} from './rider.js';

const stations=['circle','way_154926873','way_118545858','way_1204559522',
  'way_117906318','way_118536396','way_154926887','way_154927057'];
// Level ground on the campus side of the road, away from travel lanes.
const pads={way_1204559522:[-149.52,-10.02,-.3],way_154926887:[209.54,-15.95,-.344],
  way_117906318:[-85.7,-25,1.24]};

// Game-only cycle stands. Keep their approach clear of the tour viewpoints.
export function createRacks(scene,world,nav,nearRoad) {
  const stands=[], material=new T.MeshLambertMaterial({vertexColors:true});
  const steel=new T.MeshLambertMaterial({color:'#284461'});
  const arch=new T.TorusGeometry(.36,.034,6,16,Math.PI);
  const foot=new T.CylinderGeometry(.034,.034,.8,7);
  const model=bicycle(new T.Group(),material).bike;
  const t=(zh,en,cn)=>zh?cn:en;
  for(const id of stations){
    const p=nav.places.find(v=>v.id===id);
    if(!p)continue;
    for(let i=pads[id]?-1:0;i<24;i++){
      const pad=i<0?pads[id]:null;
      const yaw=pad?pad[2]:i*2.39996+(id==='circle'?Math.PI*.24:Math.PI*.48), sin=Math.sin(yaw),cos=Math.cos(yaw);
      const [x,z]=pad??[p.x+sin*7,p.z-cos*7];
      // Walking is allowed in the road. A parked bicycle and all three
      // hoops must still clear every carriageway, including its edges.
      if(nearRoad?.(x,z).some(e=>e.d<e.r.width/2+1.85))continue;
      const y=world.heightAt(x,z);
      const [w,l]=pad?[1.25,1]:[1.5,1.1];
      const clear=[-w,0,w].every(d=>[-l,0,l].every(q=>{
        const u=x+d*cos+q*sin,v=z+d*sin-q*cos;
        return world.canStand(u,v)&&Math.abs(world.heightAt(u,v)-y)<.2;
      }));
      const approach={x:x-2.2*sin,z:z+2.2*cos};
      if(nearRoad?.(approach.x,approach.z).some(e=>e.d<e.r.width/2+.55))continue;
      if(!clear || !world.canStand(approach.x,approach.z) || !nav.path(p,approach).length)continue;
      const site=new T.Group();
      site.position.set(x,y,z);
      site.rotation.y=-yaw;
      for(const off of [-1.06,0,1.06]){
        const top=new T.Mesh(arch,steel);
        top.position.set(off,.49,0);top.rotation.y=Math.PI/2;site.add(top);
        for(const dir of [-1,1]){
          const post=new T.Mesh(foot,steel);
          post.position.set(off,.09,dir*.36);site.add(post);
        }
      }
      const parked=model.clone();
      parked.position.x=.16;
      parked.rotation.z=.12;
      site.add(parked);
      scene.add(site);
      stands.push({...approach,kind:'rack',id:'rack-'+id,parked,site,yaw,
        name:p.name+' · Bikes',zh:p.zh+' · 单车',
        description:'Game bike rack. Walk up and press E to ride or park. You can also switch modes anywhere with B.',
        descriptionZh:'游戏中的单车架。靠近后按 E 取车或还车，也可随时用 B 键切换。'});
      break;
    }
  }
  function near(player) {
    return stands.find(s=>Math.hypot(player.x-s.x,player.z-s.z)<3.1);
  }
  return {stands,near,update(player){
    for(const s of stands){
      const d=Math.hypot(player.x-s.x,player.z-s.z);
      s.site.visible=d<100;
      if(d>15||!player.bike)s.parked.visible=true;
    }
  },prompt(player,zh){
    if(!near(player))return '';
    return player.bike?t(zh,'Park bike','停放单车'):t(zh,'Take a bike','取一辆单车');
  }};
}
