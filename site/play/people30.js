import * as T from './vendor/three.module.min.js';
import {scans} from './rocket30-data.js';

// Microsoft Rocketbox, MIT. One indexed mesh, one texture and sixteen
// independent bind-space transforms. No FBX runtime or external requests.
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const V=T.Vector3,Q=T.Quaternion,M=T.Matrix4;
const models=new Map(),materials=new Map();
const looks=[0,2,3,1,4,5];
const dyes=[0xffbb24,0x388c91,0x963347,0xe9e2cd,0x21456b,0x8462ab,0x35645a,0xc17a37];
function model(id){
  if(models.has(id))return models.get(id);
  const {raw,idx,rest,tex}=scans[id],data=new DataView(bytes(raw).buffer);
  const n=data.byteLength/22,geo=new T.BufferGeometry();
  const xyz=new Float32Array(n*3),normal=new Float32Array(n*3),uv=new Float32Array(n*2);
  const bones=new Uint8Array(n*4),weights=new Uint8Array(n*4);
  for(let i=0;i<n;i++){
    const j=i*22;
    for(let k=0;k<3;k++){
      xyz[3*i+k]=data.getInt16(j+k*2,true)/10000;
      normal[3*i+k]=data.getInt8(j+6+k)/127;
    }
    const layer=data.getUint8(j+9);
    const u=data.getUint16(j+10,true)/65535,v=data.getUint16(j+12,true)/65535;
    uv[i*2]=layer?(1025+510*u)/1536:(1+1022*u)/1536;
    uv[i*2+1]=layer?(1+(2-layer)*512+510*v)/1024:(1+1022*v)/1024;
    for(let k=0;k<4;k++){
      bones[4*i+k]=data.getUint8(j+14+k);
      weights[4*i+k]=data.getUint8(j+18+k);
    }
  }
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(idx).buffer),1));
  for(const [key,array,size] of [['position',xyz,3],['normal',normal,3],['uv',uv,2],
    ['skinIndex',bones,4],['skinWeight',weights,4]])
    geo.setAttribute(key,new T.BufferAttribute(array,size,key==='skinWeight'));
  const map=new T.Texture();
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  let ready=Promise.resolve();
  if(typeof Image!=='undefined'){
    map.image=new Image();
    map.image.src='data:image/webp;base64,'+tex;
    ready=map.image.decode().then(()=>{map.needsUpdate=true});
  }
  const value={geo,map,ready,rest:rest.map(v=>new V(...v))};
  models.set(id,value);return value;
}
export function loadPeople(){return Promise.all(scans.map((_,i)=>model(i).ready))}
function cloth(id,dye,map){
  const key=id*10+dye;
  if(!materials.has(key)){
    const mat=new T.MeshStandardMaterial({map,roughness:.83,metalness:0,side:T.DoubleSide,alphaTest:.41});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.knit={value:new T.Color(dyes[dye])};
      shader.uniforms.cut={value:id};
      shader.vertexShader='varying vec3 restPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nrestPoint=position;');
      shader.fragmentShader='varying vec3 restPoint; uniform vec3 knit; uniform float cut;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec3 c=diffuseColor.rgb;
        // Body-tile masks follow the individual scan's UV seams. In
        // particular, red hues alone would also recolour exposed hands.
        vec2 st=vec2(vMapUv.x*1.5,1.-vMapUv.y);
        float x=abs(st.x-.5),y=st.y;
        float red=smoothstep(.018,.09,c.r-max(c.g,c.b));
        float textile=0.;
        if(cut<.5){
          if(x<.175||(y>.44&&y<(st.x<.5?.718:.842)))textile=red;
        }else if(cut<1.5){
          if(x<.157&&y<.76)textile=.8;
        }else if(cut<2.5){
          if((x<.18&&y>.41&&y<.80)||(x>.21&&y>.45&&y<.8))textile=.74;
        }else if(cut<3.5){
          if((x<.19&&y<.77)||(y>.312&&y<.526))textile=red;
        }else if(cut<4.5){
          if((x<.17&&y<.83)||(y>.424&&y<.56))textile=.9;
        }else if((x<.18&&y<.75)||(x<.27&&y>.28&&y<.52))textile=red;
        float l=dot(c,vec3(.3,.57,.13));
        float gain=cut<.5?4.2:cut>3.5&&cut<4.5?5.:1.42;
        vec3 garment=knit*(.023+gain*l);
        diffuseColor.rgb=mix(c,garment,step(st.x,1.)*textile*.97);
      `);
    };
    mat.customProgramCacheKey=()=> 'WVU-campus-knit-30';
    materials.set(key,mat);
  }
  return materials.get(key);
}

export function campusPerson(parent,style,student=false){
  const id=student?style%6:looks[style],{geo,map,rest}=model(id);
  const mesh=new T.SkinnedMesh(geo,cloth(id,style%8,map));
  mesh.name='WVU / '+scans[id].name;
  const joints=rest.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;mesh.add(b);return b});
  const inverse=rest.map(p=>new M().makeTranslation(-p.x,-p.y,-p.z));
  mesh.bind(new T.Skeleton(joints,inverse),new M());
  mesh.castShadow=true;
  mesh.boundingSphere=new T.Sphere(new V(0,1,0),1.55);
  parent.add(mesh);
  const axis=new V(),dir=new V(),start=new V(),rotation=new Q(),neck=new V();
  const head=new V(),headQ=new Q(),scale=new M();
  function place(i,point,q){
    const bone=joints[i];
    bone.matrix.makeRotationFromQuaternion(q).setPosition(point);
    bone.matrixWorldNeedsUpdate=true;
  }
  function segment(i,from,to){
    axis.subVectors(rest[i+1],rest[i]);
    dir.subVectors(to,from);
    const ratio=dir.length()/axis.length()-1;
    axis.normalize();dir.normalize();rotation.setFromUnitVectors(axis,dir);
    place(i,from,rotation);
    // Stretch only along the rest bone, keeping limb thickness independent.
    const {x,y,z}=axis,r=ratio;
    scale.set(1+r*x*x,r*x*y,r*x*z,0,r*y*x,1+r*y*y,r*y*z,0,r*z*x,r*z*y,1+r*z*z,0,0,0,0,1);
    joints[i].matrix.multiply(scale);
  }
  function body(p,q,look){
    place(0,p,q);
    start.subVectors(rest[1],rest[0]).applyQuaternion(q).add(p);
    place(1,start,q);
    neck.subVectors(rest[2],rest[0]).applyQuaternion(q).add(p);
    headQ.copy(q).multiply(look);
    place(2,neck,headQ);
    head.subVectors(rest[3],rest[2]).applyQuaternion(headQ).add(neck);
    place(3,head,headQ);
  }
  function limb(side,hip,knee,ankle,foot,shoulder,elbow,wrist){
    const i=side<0?4:10;
    segment(i,hip,knee);segment(i+1,knee,ankle);place(i+2,ankle,foot);
    segment(i+3,shoulder,elbow);segment(i+4,elbow,wrist);place(i+5,wrist,rotation);
  }
  return {mesh,body,limb,head,headQ};
}
