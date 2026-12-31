import * as T from './vendor/three.module.min.js';
import {makeBenches} from './bench23.js';
import {buildGilligShuttle} from './shuttle-model.js';

const navy=0x15304d, brass=0xffbc2e, cream=0xfff5db, iron=0x2a3039;
const teal=0x0eaaac;

// Batch the stop signs by primitive: a box, and a tapered post.
function batch(parent,n) {
  const material=new T.MeshLambertMaterial({flatShading:true});
  const parts=[new T.BoxGeometry(),new T.CylinderGeometry(.83,1,1,8)].map(geo=>{
    const mesh=new T.InstancedMesh(geo,material,n);
    mesh.castShadow=true;
    mesh.count=0;
    parent.add(mesh);
    return mesh;
  });
  const base=new T.Object3D(), obj=new T.Object3D(), tint=new T.Color();
  const up=new T.Vector3(0,1,0), vector=new T.Vector3();
  function at(x,y,z,yaw){
    base.position.set(x,y,z);base.rotation.y=-yaw;base.updateMatrix();
  }
  function add(type,color,x,y,z,w,h,d) {
    const mesh=parts[type], i=mesh.count++;
    obj.position.set(x,y,z);
    obj.scale.set(w,h,d);
    obj.updateMatrix();
    obj.matrix.premultiply(base.matrix);
    mesh.setMatrixAt(i,obj.matrix);
    mesh.setColorAt(i,tint.set(color));
  }
  function box(color,x,y,z,w,h,d) {
    obj.rotation.set(0,0,0);
    add(0,color,x,y,z,w,h,d);
  }
  function rod(color,x,y,z,u,v,t,r) {
    vector.set(u-x,v-y,t-z);
    const len=vector.length();
    obj.quaternion.setFromUnitVectors(up,vector.normalize());
    add(1,color,(x+u)/2,(y+v)/2,(z+t)/2,r,len,r);
  }
  function finish(){
    for(const mesh of parts)if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
  }
  return {at,box,rod,finish};
}

export function fixtures(scene,world,benches,stops,low=false) {
  makeBenches(scene,benches.map(({x,z,yaw})=>[x,world.heightAt(x,z),z,Math.PI-yaw,2,.49,.54]),
    world.heightAt,low);
  if(!stops.length)return;
  // Eleven boxes per sign, plus the post in its own instance buffer.
  const {at,box,rod,finish}=batch(scene,stops.length*11);
  for(const s of stops) {
    at(s.x,world.heightAt(s.x,s.z),s.z,s.yaw);
    const accent=s.accent ?? (s.line?teal:brass);
    if(s.destination){
      const h=.27+.153*s.calls.length;
      rod(0x77838a,0,-.12,0,0,2.57,0,.031);
      rod(iron,0,0,0,0,.13,0,.069);
      box(cream,0,2.61-h/2,0,.562,h+.022,.043);
      box(iron,0,1.47,0,.253,.374,.066);
      box(cream,0,1.47,0,.228,.351,.069);
      for(let i=0;i<5;i++)box(i?iron:accent,0,1.59-i*.053,0,.19,i?.008:.04,.073);
      continue;
    }
    rod(iron,0,-.12,0,0,2.92,0,.055);
    box(navy,0,2.513,0,.787,.909,.093);
    box(accent,0,2.163,0,.787,.181,.116);
    box(cream,0,2.603,0,.51,.408,.115);
    box(navy,0,2.655,0,.43,.169,.121);
    for(const i of [-1,1]) box(cream,i*.147,2.397,0,.061,.147,.115);
    box(cream,0,1.47,0,.32,.52,.102);
    for(let i=0;i<4;i++) box(i?navy:accent,0,1.63-i*.083,0,.233,.026,.119);
  }
  finish();
  if(typeof document!=='undefined' && stops.some(s=>s.destination))platformLabels(scene,stops,world);
}

// One texture and one draw call for both faces of every regional route sign.
function platformLabels(scene,stops,world){
  const canvas=document.createElement('canvas');
  const columns=6;
  const across=512*columns,down=672*Math.ceil(stops.length/columns);
  canvas.width=across/2;canvas.height=down/2; // 2 mm a pixel on the sign
  const ctx=canvas.getContext('2d'),positions=[],uv=[];
  ctx.scale(.5,.5);
  stops.forEach((s,i)=>{
    const left=(i%columns)*512,top=Math.floor(i/columns)*672;
    const H=248+140*s.calls.length,height=.27+.153*s.calls.length;
    ctx.fillStyle='#0a4039';ctx.fillRect(left,top,512,H);
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 58px sans-serif';ctx.fillText('BUS STOP',left+256,top+60);
    ctx.font='bold 44px sans-serif';ctx.fillText(s.name,left+256,top+159,465);
    s.calls.forEach((call,j)=>{
      const row=top+230+j*140;
      ctx.fillStyle='#fff';ctx.fillRect(left+7,row,498,130);
      ctx.fillStyle=call.accent;ctx.fillRect(left+14,row+7,123,116);
      ctx.fillStyle='#11273b';ctx.font='bold 79px monospace';
      ctx.fillText(call.number,left+75,row+65);
      ctx.font='bold 42px sans-serif';ctx.fillText(call.destination.toUpperCase(),left+320,row+65,348);
    });
    const c=Math.cos(s.yaw),t=Math.sin(s.yaw),h=world.heightAt(s.x,s.z)+2.61-height/2;
    for(const side of [-1,1]){
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        const x=(u-.5)*.54*side,z=.025*side;
        positions.push(s.x+c*x-t*z,h+(v-.5)*height,s.z+t*x+c*z);
        uv.push((left+2+508*u)/across,1-(top+2+(H-4)*(1-v))/down);
      }
    }
  });
  const g=new T.BufferGeometry(),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  scene.add(new T.Mesh(g,new T.MeshBasicMaterial({map})));
}

export function shuttle(scene, line = 0, spec = null) {
  return buildGilligShuttle(scene, line, spec);
}
