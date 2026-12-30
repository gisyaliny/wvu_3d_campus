import {sight} from './params/lens.js';
import * as T from './vendor/three.module.min.js';
import {buildCreeks} from './creek-bridges.js';
import {westover as span,bridgePoint,bridgeElevation} from './params/bridges.js';

function destination(u,v,lookU,lookV,id,name,zh,description,descriptionZh){
  const p=bridgePoint(u,v),q=bridgePoint(lookU,lookV);
  return {...p,id,name,zh,yaw:Math.atan2(q.x-p.x,p.z-q.z),radius:4,kind:'outdoor',
    alias:'Westover Bridge Pleasant Street US 19 Monongahela River 韦斯托弗桥 莫农加希拉河',
    description,descriptionZh,url:'https://www.openstreetmap.org/way/164015080'};
}
export const bridgePlaces=[
  destination(-6,8.53,72,2,'westover-bridge','Westover Bridge','韦斯托弗大桥',
    'Pleasant Street carries US 19 across the Monongahela River to Westover. Follow the fenced sidewalk over the crest for a view back toward downtown.',
    '普莱森特街在这里沿美国 19 号公路跨过莫农加希拉河，通往韦斯托弗。沿护栏间的人行道走到桥顶，回望摩根敦市中心。'),
  destination(239,8.53,109,1,'westover-bank','Westover riverbank','韦斯托弗河岸',
    'The west end of the bridge meets US 19 near River Road. From here the sidewalk leads back across the river toward the Caperton Trail and downtown Morgantown.',
    '桥西端的美国 19 号公路靠近河滨路。从人行道向东过河，可回到卡珀顿步道和摩根敦市中心一侧。'),
];

function signs(root,point){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const g=canvas.getContext('2d');
  for(const [i,name] of ['Westover','Morgantown'].entries()){
    const t=i*256;
    g.fillStyle='#136447';g.fillRect(0,t,1024,256);
    g.strokeStyle='white';g.lineWidth=6;g.strokeRect(9,t+9,1006,238);
    g.fillStyle='#f4f4ee';g.font='600 108px Arial';g.textAlign='center';
    g.fillText(name,550,t+141,755);
    g.fillRect(52,t+52,105,90);g.fillStyle='#173138';g.font='700 64px Arial';
    g.fillText('19',104,t+120);g.font='600 54px Arial';g.fillStyle='white';
    g.fillText('↑',544,t+215);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const mat=new T.MeshBasicMaterial({map:texture});
  for(const dir of [1,-1]){
    const geo=new T.PlaneGeometry(7.6,1.92),uv=geo.attributes.uv;
    for(let i=0;i<4;i++)uv.setY(i,uv.getY(i)*.5+(dir===1?.5:0));
    const panel=new T.Mesh(geo,mat),p=point(span.sign-dir*.25,-2.1,270.53);
    const q=point(span.sign-dir,-2.1,270.53);
    panel.position.copy(p);panel.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);
    root.add(panel);
  }
}

export function buildBridges(scene,data,world){
  if(!data.bridges?.length)return {places:[],update(){}};
  const root=new T.Group();root.name='Westover Bridge · US 19';scene.add(root);
  const length=span.length,concrete=0xb5b1a5,steel=0x477a70,dark=0x425358;
  function point(u,v,y){
    const {x,z}=bridgePoint(u,v);
    return new T.Vector3(x,y,z);
  }
  function deck(u,v,offset=0){
    const p=point(u,v,0);
    p.y=bridgeElevation(u,v,world.groundAt(p.x,p.z))+offset;
    return p;
  }
  const frame=[],lights=[],xDir=new T.Vector3(),zDir=new T.Vector3(),up=new T.Vector3();
  function beam(a,b,h,w,color,group=frame){
    xDir.subVectors(b,a);
    const len=xDir.length();
    if(len<.001)return;
    xDir.normalize();
    zDir.set(-xDir.z,0,xDir.x);
    if(zDir.lengthSq()<1e-8)zDir.set(0,0,1);
    zDir.normalize();up.crossVectors(zDir,xDir);
    const m=new T.Matrix4().makeBasis(xDir,up,zDir);
    m.scale(new T.Vector3(len,h,w));
    m.setPosition(a.clone().lerp(b,.5));
    group.push([m,new T.Color(color)]);
  }
  const along=(a,b,v,y,h,w,color)=>beam(deck(a,v,y),deck(b,v,y),h,w,color);
  const cross=(u,v,t,y,h,w,color)=>beam(deck(u,v,y),deck(u,t,y),h,w,color);
  const post=(u,v,a,b,w,color)=>beam(deck(u,v,a),deck(u,v,b),w,w,color);
  const layer=()=>({positions:[],colors:[],indices:[]});
  const surface=layer(),lines=layer();
  function tile(group,a,b,l,r,h,color){
    const ix=group.positions.length/3,shade=new T.Color(color);
    for(const p of [deck(a,l,h),deck(a,r,h),deck(b,l,h),deck(b,r,h)]){
      group.positions.push(p.x,p.y,p.z);group.colors.push(...shade.toArray());
    }
    group.indices.push(ix,ix+1,ix+2,ix+2,ix+1,ix+3);
  }
  const stations=[span.approach[0]];
  for(let u=-13;u<length+1;u+=u<6||u>225?1:4)stations.push(u);
  stations.push(length,span.approach[1]);
  for(let i=1;i<12;i++)stations.push(length+i);
  for(const [u] of span.crown)stations.push(u);
  stations.sort((a,b)=>a-b);
  const across=[-7.94,-7.6,-4,0,4,7.6,7.94,8.53,9.5];
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i];
    if(b-a<.001)continue;
    for(let j=1;j<across.length;j++)tile(surface,a,b,across[j-1],across[j],.012,
      across[j]>7.6?0xc4bdae:0x858589);
    for(const v of [-.16,.16])tile(lines,a,b,v-.075,v+.075,.039,0xedb640);
    for(const v of [-4.55,4.55])tile(lines,a,b,v-.08,v+.08,.039,0xe8e4da);
  }
  const cuts=span.crown.map(k=>k[0]);
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i];
    // Fascia, five steel webs and their lower flanges below the concrete slab.
    along(a,b,.78,-.34,.31,17.42,concrete);
    for(const v of [-6.8,-3.3,.2,3.7,7.2]){
      along(a,b,v,-1.48,2.23,.23,steel);
      along(a,b,v,-2.64,.17,.64,steel);
    }
    for(const v of [-7.77,9.32])along(a,b,v,-.22,.47,.38,concrete);
    for(const v of [-7.6,7.6]){
      along(a,b,v,.15,.3,.56,concrete);
      along(a,b,v,.55,.57,.36,0xbdbdb6);
      along(a,b,v,.86,.11,.4,0xdee0da);
    }
    for(const h of [.16,.6,1.17])along(a,b,9.35,h,.088,.1,steel);
  }
  for(let i=0;i<=100;i++){
    const u=i*length/100;
    post(u,9.35,0,1.2,.094,steel);
    if(i%4===0)cross(u,-6.9,7.28,-1.68,.72,.21,steel);
    if(i%2===0)for(const v of [-7.6,7.6])along(u-.11,u+.11,v,.93,.08,.105,0xeab753);
  }
  for(const u of span.supports){
    const base=deck(u,0).y;
    const p=bridgePoint(u);
    const foot=Math.min(data.waterLevel-1,world.groundAt(p.x,p.z))-1;
    beam(point(u,-4.9,foot),point(u,-4.9,base-3),2.3,2.6,concrete);
    beam(point(u,4.9,foot),point(u,4.9,base-3),2.3,2.6,concrete);
    beam(point(u,-7.9,base-3.56),point(u,7.9,base-3.56),1.5,3.1,concrete);
    beam(point(u,-6.6,foot+2),point(u,6.6,foot+2),4,3.5,concrete);
    cross(u,-7.5,9.25,.025,.037,.13,dark);
  }
  for(const u of [1,length-1])cross(u,-7.9,9.45,-2.7,5.39,1.1,concrete);
  // Slender alternating lamp heads and the sign gantry near the river pier.
  for(const [u,side] of span.lamps){
    const n=side*7.62;
    post(u,n,0,9.38,.155,dark);
    beam(deck(u,n,9.38),deck(u,n-side*1.9,10.04),.13,.13,dark);
    cross(u,n-side*1.9,n-side*2.9,10.04,.19,.48,dark);
    beam(deck(u,n-side*1.94,9.93),deck(u,n-side*2.86,9.93),.073,.4,0xffe9b4,lights);
  }
  const sg=span.sign;
  for(const v of [-7.6,7.6])post(sg,v,.1,8.15,.26,dark);
  for(const y of [270.88,271.82])beam(point(sg,-7.7,y),point(sg,7.7,y),.13,.2,dark);
  for(let i=0;i<14;i++)beam(point(sg,-7.7+i*1.1,i%2?270.88:271.82),
    point(sg,-6.6+i*1.1,i%2?271.82:270.88),.081,.081,dark);
  beam(point(sg,-5.9,270.53),point(sg,1.7,270.53),1.94,.4,0x12563e);
  signs(root,point);
  function mesh(group,name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(group.positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(group.colors,3));
    g.setIndex(group.indices);g.computeVertexNormals();
    const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    m.name=name;m.receiveShadow=true;m.castShadow=group===surface;
    root.add(m);
  }
  mesh(surface,'US 19 deck');mesh(lines,'Lane markings');
  function batch(items,material,name,parent=root){
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,items.length);
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
    mesh.name=name;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  const girders=batch(frame,new T.MeshLambertMaterial(),'Piers, railings and girders');
  girders.castShadow=true;
  const glow=batch(lights,new T.MeshBasicMaterial(),'Westover lamps');
  const centre=bridgePoint(length/2);
  const updateCreeks=buildCreeks(scene,data,world,beam,batch);
  return {places:bridgePlaces,update(eye,night=0){
    updateCreeks(eye);
    root.visible=Math.hypot(eye.x-centre.x,eye.z-centre.z)<sight.landmark;
    glow.material.color.setScalar(.48+night*1.7);
  }};
}
