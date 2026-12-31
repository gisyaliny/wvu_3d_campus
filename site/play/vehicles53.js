// Cars and bicycle of Emory Virtual Campus, used with the permission of its
// author, Xiao Huang. tools/emory53-props.mjs makes the files in vehicles/.
// The cars are typical shapes without a maker. -Z is ahead, metres.
import * as T from './vendor/three.module.min.js';
import {fetchBytes,unzip,open,picture} from './assets53.js';

let pack=null,maps=[];
const shapes=new Map();
export const night53={value:0};
export async function loadVehicles(read=fetchBytes){
  if(pack)return;
  const [bytes,...pictures]=await Promise.all([read('./vehicles/models.gz').then(unzip),
    picture('./vehicles/cars0.webp',false),picture('./vehicles/cars1.webp',false)]);
  for(const m of pictures)m.anisotropy=8;
  maps=pictures;pack=open(bytes);
}
export const info53=name=>pack?.head[name+'0'];
export function shape(name,level=0){
  const key=name+level;
  if(shapes.has(key))return shapes.get(key);
  const t=pack?.head[key];
  if(!t)return null;
  pack.seek(t.at);
  const n=t.vertices,mm=pack.take(Int16Array,4*n),normal=pack.take(Int8Array,4*n),uv=pack.take(Uint16Array,2*n);
  const base=pack.take(Uint8Array,4*n),look=pack.take(Uint8Array,4*n),extra=pack.take(Uint8Array,4*n);
  const position=new Float32Array(3*n);
  for(let i=0;i<n;i++)for(let k=0;k<3;k++)position[3*i+k]=mm[4*i+k]/1000;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(position,3));
  g.setAttribute('normal',new T.BufferAttribute(normal,4,true));
  g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
  g.setAttribute('aBase',new T.BufferAttribute(base,4,true));
  g.setAttribute('aLook',new T.BufferAttribute(look,4,true));
  g.setAttribute('aShade',new T.BufferAttribute(extra,4,true));
  g.setIndex(new T.BufferAttribute(pack.take(Uint16Array,t.indices),1));
  shapes.set(key,g);return g;
}

// Panes, lamps, black trim, panel gaps and bright metal come from distance
// fields, so their edges stay sharp at every distance. After FRAG_SKIN and
// propMirror in the Emory source, without its environment light.
export function vehiclePaint(colour='#ffffff'){
  const m=new T.MeshStandardMaterial({roughness:.4,metalness:0});
  const paint={value:new T.Color(colour)};
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uSkin0:{value:maps[0]},uSkin1:{value:maps[1]},uPaint:paint,uNight:night53});
    s.vertexShader=`attribute vec4 aBase;attribute vec4 aLook;attribute vec4 aShade;uniform vec3 uPaint;
      varying vec4 vBase;varying vec4 vLook;varying vec4 vShade;varying vec3 vOwn;varying vec2 vSkin;varying vec3 vPaint;
      `+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vBase=vec4(aBase.rgb*aBase.rgb,aBase.a);vLook=aLook;vShade=aShade;vOwn=position;vSkin=uv;
        #ifdef USE_INSTANCING_COLOR
          vPaint=instanceColor;
        #else
          vPaint=uPaint;
        #endif
      `);
    s.fragmentShader=`uniform sampler2D uSkin0;uniform sampler2D uSkin1;uniform float uNight;
      varying vec4 vBase;varying vec4 vLook;varying vec4 vShade;varying vec3 vOwn;varying vec2 vSkin;varying vec3 vPaint;
      vec3 carKind=vec3(0.),carGlow=vec3(0.);
      `+s.fragmentShader.replace('#include <color_fragment>',`
      {
        vec3 c=vBase.rgb*mix(vec3(1.),vPaint,vBase.a);carKind=vec3(vLook.g,vLook.b,0.);
        vec2 dx=dFdx(vSkin),dy=dFdy(vSkin);float w=clamp(length(fwidth(vOwn))*.62,2e-4,.035),lamp=floor(vLook.a*255.+.5);
        if(vLook.r>.5){
          vec4 a=textureGrad(uSkin0,vSkin,dx,dy),b=textureGrad(uSkin1,vSkin,dx,dy);
          vec4 k=clamp(.5-(a-.50196)*.0502/w,0.,1.);
          float t=b.a*smoothstep(.008,.016,(a.r-.50196)*.0502),rear=step(0.,vOwn.z);
          vec2 g=abs(b.rg-.50196)*.0502;float gd=min(g.x,g.y);
          float gap=clamp((.0028+.5*w-gd)/w,0.,1.)*min(1.,.0075/w)*step(gd,.022);
          float shine=1.-smoothstep(.025,.06,t),amber=clamp(.5-(b.b-.50196)*.0502/w,0.,1.);
          c=mix(c,vec3(.005),gap*.93);carKind=vec3(vLook.g,0.,1.-gap);
          c=mix(c,vec3(.005+.31*t*t),k.z);carKind=mix(carKind,vec3(mix(.55,.2,shine),0.,shine),k.z);
          c=mix(c,vec3(.62),k.w);carKind=mix(carKind,vec3(.2,.8,0.),k.w);
          vec3 lens=mix(mix(vec3(.015,.016,.018),vec3(.62,.64,.67),t),vec3(.3,.005,.007)*(.1+1.15*t),rear);
          lens=mix(lens,vec3(.55,.17,.012),amber);
          c=mix(c,lens,k.y);carKind=mix(carKind,vec3(.1,0.,1.),k.y);
          carGlow=k.y*uNight*t*t*(1.-amber)*mix(vec3(3.,2.7,2.3),vec3(1.1,.03,.01),rear);
          c=mix(c,vec3(.01,.012,.012),k.x);carKind=mix(carKind,vec3(.06,0.,1.),k.x);
        }else if(lamp>.5)carGlow=uNight*(lamp>1.5?vec3(1.1,.03,.01):vec3(3.,2.7,2.3));
        diffuseColor.rgb=c;
      }`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(max(carKind.x,.08),.3,carKind.z*step(.2,carKind.x));')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=carKind.y*.6;')
      .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=carGlow;
      // The lacquer mirrors the ground, a dark skyline and the sky. That line
      // along the doors is what makes a car look like one.
      { vec3 view=normalize(vViewPosition),r=(vec4(reflect(-view,normal),0.)*viewMatrix).xyz;
        float line=.1+.05*sin(r.x*7.+1.7*sin(r.z*4.)),day=1.-.93*uNight;
        vec3 sky=mix(vec3(.62,.72,.84),vec3(.22,.4,.72),smoothstep(.1,.9,r.y));
        vec3 seen=mix(mix(vec3(.12,.12,.11),vec3(.045,.055,.04),smoothstep(-.05,.03,r.y)),sky,smoothstep(line-.03,line+.03,r.y));
        float f=.04+.96*pow(1.-clamp(dot(view,normal),0.,1.),5.);
        totalEmissiveRadiance+=seen*day*(f*carKind.z+carKind.y*.45)*vShade.r; }`)
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vShade.r;reflectedLight.directDiffuse*=mix(.55,1.,vShade.r);');
  };
  m.customProgramCacheKey=()=>'vehicles53';
  return m;
}

// Numbers of the bicycle's parts, from src/world/props/rides.ts. +Z is ahead
// in its own frame; the group turns it round for this game.
const RADIUS=.345,HALF=.53,HEAD=70.5*Math.PI/180,V=(x,y,z)=>new T.Vector3(x,y,z);
const BB=V(0,.285,-.084),STAND=V(.04,.2655,-.15),HINGE=V(.9755,.1569,-.1546).normalize(),SWING=104.1*Math.PI/180;
const PIVOT=V(0,RADIUS,HALF).addScaledVector(V(0,Math.cos(HEAD),Math.sin(HEAD)),-.05).addScaledVector(V(0,Math.sin(HEAD),-Math.cos(HEAD)),.4);
export function bicycle53(parent,colour='#1c3f78',level=0){
  const bike=new T.Group(),frame=new T.Group(),material=vehiclePaint(colour);
  frame.rotation.y=Math.PI;bike.add(frame);parent.add(bike);
  const part=(name,to,x=0,y=0,z=0)=>{
    const g=shape(name,level),n=g?new T.Mesh(g,material):new T.Group();
    n.castShadow=n.receiveShadow=true;n.position.set(x,y,z);to.add(n);return n;
  };
  part('cyc_frame',frame);
  const back=part('cyc_wheelr',frame,0,RADIUS,-HALF),crank=part('cyc_cranks',frame,...BB);
  const pedals=[part('cyc_pedal',crank,.135,0,-.17),part('cyc_pedal',crank,-.135,0,.17)];
  const stand=part('cyc_stand',frame,...STAND),head=new T.Group();
  head.position.copy(PIVOT);head.rotation.x=HEAD-Math.PI/2;frame.add(head);
  const steering=part('cyc_bars',head);
  const into=new T.Matrix4().compose(PIVOT,head.quaternion,V(1,1,1)).invert();
  const front=part('cyc_wheel',steering,...V(0,RADIUS,HALF).applyMatrix4(into));
  const rest=[V(.309,1.033,.172),V(-.309,1.033,.172)],grips=rest.map(p=>p.clone().applyMatrix4(into));
  // Where hands, hips and feet go, in the frame's own axes.
  const ride={seat:V(0,.962,-.3),bars:rest.map(p=>p.clone()),rest,crank:BB.clone(),crankLength:.17,stance:.135};
  const setStand=down=>stand.quaternion.setFromAxisAngle(HINGE,SWING*(1-down));
  setStand(0);
  function turn(angle){
    steering.rotation.y=angle;head.updateMatrix();steering.updateMatrix();
    grips.forEach((g,i)=>ride.bars[i].copy(g).applyMatrix4(steering.matrix).applyMatrix4(head.matrix));
  }
  return {bike,back,front,crank,pedals,ride,turn,setStand,radius:RADIUS};
}
