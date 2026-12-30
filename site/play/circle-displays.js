import * as T from './vendor/three.module.min.js';
import {paint} from './architecture.js';
import {displays} from './circle-sites.js';

// Freestanding block letters on separate navy plinths outside Martin Hall.
// The shapes are drawn directly in metres, including both radii of the U.
function letters(add){
  const polygon=points=>new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const w=polygon([[-2.34,1.52],[-1.97,1.52],[-1.8,.52],[-1.57,1.52],[-1.23,1.52],[-1,.52],
    [-.83,1.52],[-.46,1.52],[-.79,0],[-1.19,0],[-1.4,.91],[-1.61,0],[-2.01,0]]);
  const v=polygon([[-.35,1.52],[.03,1.52],[.36,.443],[.69,1.52],[1.07,1.52],[.56,0],[.16,0]]);
  const u=new T.Shape();
  u.moveTo(1.19,1.52);u.lineTo(1.53,1.52);u.lineTo(1.53,.542);
  u.bezierCurveTo(1.53,.247,1.994,.247,1.994,.542);
  u.lineTo(1.994,1.52);u.lineTo(2.334,1.52);u.lineTo(2.334,.536);
  u.bezierCurveTo(2.334,-.188,1.19,-.188,1.19,.536);u.closePath();
  const gold=new T.MeshLambertMaterial({color:0xffc616});
  const blue=new T.MeshLambertMaterial({color:0x133565});
  const bevel={curveSegments:12,bevelThickness:.014,bevelSize:.011,bevelSegments:2,steps:1};
  add(new T.ExtrudeGeometry([w,v,u],{...bevel,depth:.39}),gold,0,.233,-.195);
  const bases=[[-2.38,-.43],[-.35,1.07],[1.15,2.38]].map(([a,b])=>
    polygon([[a,-.161],[b,-.161],[b,.174],[b-.055,.219],[a+.055,.219],[a,.174]]));
  add(new T.ExtrudeGeometry(bases,{...bevel,depth:.804}),blue,0,0,-.402);
}

function marker(add){
  const rock=paint(512,256,(c,w,h)=>{
    let seed=116;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    c.fillStyle='#968977';c.fillRect(0,0,w,h);
    for(let i=0;i<19000;i++){
      const r=i<1100?12:2.25;
      c.fillStyle=i%3?'#392f2344':'#f8eac48f';
      c.beginPath();c.arc(random()*w,random()*h,r*random(),0,Math.PI*2);c.fill();
    }
  });
  rock.wrapS=rock.wrapT=T.RepeatWrapping;
  const outline=new T.Shape([[-.97,-.14],[.97,-.14],[.973,.596],[.905,.731],[.63,.746],
    [.47,.729],[-.71,.767],[-.952,.712],[-.97,.627]].map(p=>new T.Vector2(...p)));
  add(new T.ExtrudeGeometry(outline,{depth:.54,bevelThickness:.035,bevelSize:.024,bevelSegments:2}),
    new T.MeshLambertMaterial({map:rock}),0,0,-.27);
  const plaque=paint(768,512,(c,w,h)=>{
    c.fillStyle='#bb986b';c.fillRect(0,0,w,h);
    const g=c.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'#362f2a');g.addColorStop(.45,'#594333');g.addColorStop(1,'#26292a');
    c.fillStyle=g;c.fillRect(12,12,w-24,h-24);
    c.textAlign='center';c.textBaseline='middle';
    c.shadowColor='#0a1318';c.shadowOffsetY=4;
    c.fillStyle='#ead1a2';
    for(const [size,y,line] of [[57,87,'WOODBURN  CIRCLE'],[37,157,'HAS BEEN PLACED ON THE'],
      [59,229,'NATIONAL REGISTER'],[59,302,'OF HISTORIC PLACES'],
      [38,373,'BY THE UNITED STATES'],[35,430,'DEPARTMENT OF THE INTERIOR']]){
      c.font='bold '+size+'px Georgia,serif';c.fillText(line,w/2,y,w-102);
    }
    for(const x of [39,w-39])for(const y of [39,h-39]){
      c.beginPath();c.arc(x,y,13,0,7);c.fill();
    }
  });
  add(new T.BoxGeometry(.822,.553,.045),new T.MeshLambertMaterial({color:'#b6966c'}),0,.406,.321);
  add(new T.PlaneGeometry(.818,.55),new T.MeshLambertMaterial({map:plaque}),0,.406,.346);
}

export function buildDisplays(scene,world){
  const group=new T.Group();
  group.name='Woodburn Circle / lawn';
  for(const site of displays){
    const object=new T.Group();
    object.name=site.id;
    object.position.set(site.x,world.heightAt(site.x,site.z),site.z);
    object.rotation.y=site.angle;
    group.add(object);
    const add=(geometry,material,x,y,z)=>{
      const mesh=new T.Mesh(geometry,material);
      mesh.position.set(x,y,z);
      mesh.castShadow=mesh.receiveShadow=true;
      object.add(mesh);
    };
    if(site.id==='letters')letters(add);
    else marker(add);
  }
  scene.add(group);
  return eye=>{group.visible=Math.hypot(eye.x-22,eye.z+61)<260;};
}
