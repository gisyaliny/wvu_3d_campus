// People: bodies from Microsoft Rocketbox (MIT) as prepared for Emory Virtual
// Campus, moved by that project's own animation code. Used with the permission
// of its author, Xiao Huang. tools/emory53.mjs makes the files in people/.
import * as T from './vendor/three.module.min.js';
import {AnimSet,Pose,Skeleton,Limbs,sample,blend,loosen,BONE_COUNT} from './people/motion.js';
import {fetchBytes,unzip,open,picture} from './assets53.js';

const BONES=BONE_COUNT*3,WIDTH=128; // three texels a bone, then seven dyes
const SLOTS={top:1,bottom:2,shoes:3,hair:4,accent:5,bag:6};
const packs=['#1b2f4d','#26292e','#1b2f4d','#5a3b28','#33463f','#c08a17'];
let anim=null,list=[],bag=null,bagMap=null,read=fetchBytes,looks=6;
const models=new Map(),bodies={},materials=new Map();
export const people=()=>list;
export const movement=()=>anim;

const file=async name=>open(await unzip(await read('./people/'+name)));
// Geometry of one file: each level of detail is a range of a shared index.
function geometries(pack){
  const levels={};
  for(const {levels:parts,vertices:n,indices,at} of pack.head.meshes){
    pack.seek(at);
    const packed=pack.take(Uint16Array,4*n),oct=pack.take(Int16Array,2*n),uv=pack.take(Uint16Array,2*n);
    const joints=pack.take(Uint8Array,4*n),weights=pack.take(Uint8Array,4*n),index=pack.take(Uint16Array,indices);
    const position=new Float32Array(3*n),normal=new Int8Array(4*n),meta=new Uint8Array(4*n);
    for(let i=0;i<n;i++){
      for(let k=0;k<3;k++)position[3*i+k]=packed[4*i+k]*2.2/65535-(k===1?.05:1.1);
      const w=packed[4*i+3];
      meta[4*i]=w&255;meta[4*i+1]=w>>8&15;meta[4*i+2]=w>>12;
      let x=oct[2*i]/32767,y=oct[2*i+1]/32767;
      const z=1-Math.abs(x)-Math.abs(y),t=Math.max(-z,0);
      x+=x>=0?-t:t;y+=y>=0?-t:t;
      const l=127/Math.hypot(x,y,z);
      normal[4*i]=x*l;normal[4*i+1]=y*l;normal[4*i+2]=z*l;
    }
    const shared={position:new T.BufferAttribute(position,3),normal:new T.BufferAttribute(normal,4,true),
      uv:new T.BufferAttribute(uv,2,true),aJoint:new T.BufferAttribute(joints,4),aWeight:new T.BufferAttribute(weights,4,true),
      aMeta:new T.BufferAttribute(meta,4)},order=new T.BufferAttribute(index,1);
    for(const {level,body,bag:pack} of parts)levels[level]={shared,order,body,bag:pack};
  }
  return levels;
}
async function load(i,fine=false){
  const key=i+(fine?'+':'');
  if(models.has(key))return models.get(key).ready;
  const id=list[i].id,entry={levels:null,map:null,normal:null};
  models.set(key,entry);
  entry.ready=(async()=>{
    const [pack,map,normal]=await Promise.all(fine?
      [file(id+'.near.gz'),picture('./people/'+id+'.near.webp'),picture('./people/'+id+'.normal.webp',false)]:
      [file(id+'.gz'),picture('./people/'+id+'.webp')]);
    Object.assign(entry,{map,normal:normal??null,levels:geometries(pack)});
    return entry;
  })();
  entry.ready.catch(()=>models.delete(key));
  return entry.ready;
}
const loaded=(i,fine)=>{const m=models.get(i+(fine?'+':''));return m?.levels?m:null;};

export const crowdLook=a=>wear[a.index%wear.length]%list.length;
export const present=a=>!!loaded(crowdLook(a));

// The six looks come before the start, everybody else while the visitor
// already looks round. Whoever is not there yet is not drawn: there is no
// second, simpler kind of figure that could show up in between.
export async function loadPeople(reader=fetchBytes){
  if(anim)return;
  read=reader;
  const [info,frames,map]=await Promise.all([read('./people/people.json'),read('./people/anim.gz').then(unzip),picture('./people/backpack.webp')]);
  const manifest=JSON.parse(new TextDecoder().decode(info));
  list=manifest.people;looks=manifest.looks;bag=manifest.bag;bagMap=map;
  const set=new AnimSet(frames);
  for(const g of ['m','f']){const skeleton=new Skeleton(set,g);bodies[g]={skeleton,limbs:new Limbs(set,g,skeleton)};}
  await Promise.all(Array.from({length:looks},(_,i)=>load(i)));
  anim=set;
}
export async function loadCrowd(){
  for(let i=looks;i<list.length;i++)await load(i).catch(()=>{});
}

const skinning=`
uniform highp sampler2D uPose;attribute float aRow;attribute vec4 aJoint;attribute vec4 aWeight;attribute vec4 aMeta;
varying vec3 vCloth;varying vec4 vDye;vec3 paPoint,paNormal;
void paSkin(){
  int row=int(aRow+.5);vec4 a=vec4(0.),b=a,c=a;
  for(int k=0;k<4;k++){int j=int(aJoint[k]+.5)*3;float w=aWeight[k];
    a+=w*texelFetch(uPose,ivec2(j,row),0);b+=w*texelFetch(uPose,ivec2(j+1,row),0);c+=w*texelFetch(uPose,ivec2(j+2,row),0);}
  vec4 p=vec4(position,1.);paPoint=vec3(dot(a,p),dot(b,p),dot(c,p));
  #ifndef PEOPLE_DEPTH
  paNormal=vec3(dot(a.xyz,normal),dot(b.xyz,normal),dot(c.xyz,normal));
  #endif
  vCloth=vec3(aMeta.x/255.,aMeta.z,0.);vDye=texelFetch(uPose,ivec2(${BONES}+int(aMeta.y+.5),row),0);
}
`;
const dyeing=`
varying vec3 vCloth;varying vec4 vDye;
`;
function materialsOf(key,map,normal,pose){
  const name=key+pose.uuid;
  if(materials.has(name))return materials.get(name);
  const patch=(shader,depth)=>{
    shader.uniforms.uPose={value:pose};
    shader.vertexShader=(depth?'#define PEOPLE_DEPTH\n':'')+skinning+shader.vertexShader
      .replace('#include <begin_vertex>',(depth?'paSkin();':'')+'vec3 transformed=paPoint;');
    if(depth)return;
    shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','paSkin();vec3 objectNormal=paNormal;');
    // The picture keeps light and dark, the dye gives the colour. Zips and
    // cords much lighter than the cloth stay as they are. Occlusion is baked.
    shader.fragmentShader=dyeing+shader.fragmentShader.replace('#include <map_fragment>',`
      vec4 cloth=texture2D(map,vMapUv);bool strand=vCloth.y>5.5&&vCloth.y<7.5;
      float takes=vCloth.y>6.5?0.:strand?1.:clamp((cloth.a-.549)/.451,0.,1.);
      float lum=dot(cloth.rgb,vec3(.2126,.7152,.0722)),k=lum*vDye.a;
      diffuseColor=vec4(vDye.a>0.?mix(cloth.rgb,mix(vDye.rgb*min(k,2.6),vec3(min(lum,.5)),smoothstep(2.6,4.4,k)),takes):cloth.rgb,cloth.a);
    `).replace('#include <aomap_fragment>',`
      float crease=clamp(vCloth.x,.02,1.);
      reflectedLight.indirectDiffuse*=crease;reflectedLight.directDiffuse*=.35+.65*smoothstep(.03,.45,crease);
      reflectedLight.directSpecular*=crease;
    `);
  };
  const material=new T.MeshStandardMaterial({map,normalMap:normal,roughness:.8,metalness:0,side:T.DoubleSide,alphaTest:.42});
  material.onBeforeCompile=s=>patch(s,false);material.customProgramCacheKey=()=>'people53';
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.42,side:T.DoubleSide});
  depth.onBeforeCompile=s=>patch(s,true);depth.customProgramCacheKey=()=>'people53-depth';
  const pair={material,depth};materials.set(name,pair);return pair;
}

// A cast draws up to `size` figures. One row of a texture holds the bones and
// dyes of each, so a figure costs no scene objects of its own.
export function createCast(parent,size){
  const data=new Float32Array(WIDTH*size*4);
  const pose=new T.DataTexture(data,WIDTH,size,T.RGBAFormat,T.FloatType);
  pose.needsUpdate=true;
  const meshes=new Map(),paint=new T.Color();
  let rows=0;
  function mesh(i,fine,level,part){
    const key=[i,level,part].join();
    if(meshes.has(key))return meshes.get(key);
    const model=loaded(i,fine),source=model.levels[level],range=source[part];
    if(!range){meshes.set(key,null);return null;}
    const geo=new T.InstancedBufferGeometry();
    for(const [name,attribute] of Object.entries(source.shared))geo.setAttribute(name,attribute);
    geo.setIndex(source.order);geo.setDrawRange(...range);
    const row=new T.InstancedBufferAttribute(new Float32Array(size),1);
    row.setUsage(T.DynamicDrawUsage);geo.setAttribute('aRow',row);geo.instanceCount=0;
    const {material,depth}=part==='bag'?materialsOf('bag',bagMap,null,pose):materialsOf(i+(fine?'+':''),model.map,model.normal,pose);
    const m=new T.Mesh(geo,material);
    m.name='People / '+list[i].id;m.customDepthMaterial=depth;
    m.frustumCulled=false;m.castShadow=level<3;m.receiveShadow=true;
    parent.add(m);meshes.set(key,m);return m;
  }
  // `outfit` is a number from the list of the figure, or the colours themselves.
  function dye(row,look,outfit){
    const {tints,outfits}=list[look],suit=typeof outfit==='object'?outfit:outfits[outfit%outfits.length];
    const o=(row*WIDTH+BONES)*4;
    for(const [name,slot] of Object.entries(SLOTS)){
      const at=o+slot*4,tint=name==='bag'?bag:tints[name];
      const want=name==='bag'?packs[outfit%packs.length]:suit[name];
      if(tint&&(want||tint.stored||name==='hair')){
        if(want)paint.set(want);else paint.setRGB(...tint.mean);
        data.set([paint.r,paint.g,paint.b,1/(tint.stored??tint.lum)],at);
      }else data.fill(0,at,at+4);
    }
  }
  function start(){
    rows=0;
    for(const m of meshes.values())if(m){m.geometry.instanceCount=0;m.visible=false;}
  }
  // Place a solved skeleton: its feet at x, y, z, facing `yaw` (0 = +Z, left positive).
  function draw(look,outfit,skeleton,{x=0,y=0,z=0,yaw=0,scale=1,level=1,pack=true}){
    const fine=level===0&&!!loaded(look,true);
    if(level===0&&!fine)level=1;
    if(rows>=size||!loaded(look,fine))return false;
    const row=rows++,{D,P,J}=skeleton,c=Math.cos(yaw)*scale,s=Math.sin(yaw)*scale;
    for(let b=0,o=row*WIDTH*4;b<BONE_COUNT;b++,o+=12){
      const i=b*4,q=D[i],r=D[i+1],t=D[i+2],w=D[i+3],j=b*3,jx=J[j],jy=J[j+1],jz=J[j+2];
      const a=1-2*(r*r+t*t),d=2*(q*r-t*w),e=2*(q*t+r*w),f=2*(q*r+t*w),g=1-2*(q*q+t*t),h=2*(r*t-q*w);
      const k=2*(q*t-r*w),l=2*(r*t+q*w),m=1-2*(q*q+r*r);
      const px=P[j]-a*jx-d*jy-e*jz,py=P[j+1]-f*jx-g*jy-h*jz,pz=P[j+2]-k*jx-l*jy-m*jz;
      data[o]=c*a+s*k;data[o+1]=c*d+s*l;data[o+2]=c*e+s*m;data[o+3]=c*px+s*pz+x;
      data[o+4]=scale*f;data[o+5]=scale*g;data[o+6]=scale*h;data[o+7]=scale*py+y;
      data[o+8]=c*k-s*a;data[o+9]=c*l-s*d;data[o+10]=c*m-s*e;data[o+11]=c*pz-s*px+z;
    }
    dye(row,look,outfit);
    for(const part of pack&&list[look].pack?['body','bag']:['body']){
      const m=mesh(look,fine,level,part);
      if(!m)continue;
      const row_=m.geometry.getAttribute('aRow');
      row_.array[m.geometry.instanceCount++]=row;row_.needsUpdate=true;m.visible=true;
    }
    return true;
  }
  function finish(){if(rows)pose.needsUpdate=true;}
  return {start,draw,finish,pose,meshes,get rows(){return rows;}};
}
export const refine=i=>load(i,true);

// ---- everybody else on campus ----
const arms=(l,r)=>Float32Array.from({length:BONE_COUNT},(_,b)=>b>9&&b<20?l*(b===10?.6:1):b>19&&b<30?r*(b===20?.6:1):0);
const RIGHT=arms(0,1),clips={m:null,f:null};
const swing=(t,d)=>Math.abs(((t/d+1)%2+2)%2-1); // there and back again
function clipsOf(g){
  if(clips[g])return clips[g];
  const get=n=>anim.clip(g,n);
  return clips[g]={idle:get('idle'),wave:get('wave'),talk:[get('talk'),get('talk2')],listen:[get('listen'),get('listen2')],
    gaits:['stroll','walk3','walk','walk2','brisk','quick'].map(get).sort((a,b)=>a.speed-b.speed)};
}
const wear=[13,1,2,3,4,6,7,8,9,10,11,12,0,14,15,16,17,18,20,5,19,21,22,23];
export function createCrowd(scene,size){
  const cast=createCast(scene,size),out=new Pose(),other=new Pose(),state=new WeakMap();
  const near=(clip,phase,to)=>sample(anim,clip,phase,to);
  function draw(a,t,distance){
    if(!anim)return;
    const look=crowdLook(a),{gender}=list[look],{skeleton,limbs}=bodies[gender],c=clipsOf(gender);
    let s=state.get(a);
    if(!s)state.set(a,s={t,walk:a.path?1:0,talk:0,wave:0});
    const dt=Math.min(.2,Math.max(0,t-s.t));s.t=t;
    const ease=(from,to,seconds)=>from+Math.max(-dt/seconds,Math.min(dt/seconds,to-from));
    const speed=Math.abs(a.speed)/a.scale;
    s.walk=ease(s.walk,!a.paused&&a.path?1:0,.3);
    s.talk=ease(s.talk,a.circle&&!a.paused&&a.gesture>.05?1:0,.6);
    s.wave=ease(s.wave,a.wave>0?1:0,.3);
    const at=t+a.index*3.7;
    near(c.idle,at/c.idle.duration,out);
    if(a.circle){
      const hear=c.listen[a.index%2],say=c.talk[a.index%2];
      near(hear,swing(at,hear.duration),out);
      if(s.talk>0)blend(out,near(say,swing(at,say.duration),other),s.talk);
    }
    if(s.walk>0){
      // The cycle advances with the ground covered, so no foot slides.
      const gait=c.gaits.reduce((u,v)=>Math.abs(v.speed-speed)<Math.abs(u.speed-speed)?v:u);
      // `loosen` sets the front foot down further ahead: a tenth more ground a stride.
      const phase=a.phase/(4.95*gait.speed*gait.duration*a.scale)+a.index*.37;
      blend(out,loosen(anim,gender,phase,false,near(gait,phase,other)),s.walk);
    }
    if(s.wave>0)blend(out,near(c.wave,.12+.7*(1-Math.min(1,a.wave/1.65)),other),s.wave,RIGHT);
    skeleton.solve(out);
    // Ari holds the disc flat in the left hand.
    if(a.disc&&!(a.wave>0)){limbs.place(out,'left',[.2,1.12,.24],[-.35,0,1],[0,1,0],1,[1,-1,-.3],.6);limbs.grip(out,'left',.5,.4,.5);skeleton.solve(out);}
    cast.draw(look,Math.floor(a.index/wear.length)+a.index%7,skeleton,{x:a.x,y:a.y,z:a.z,yaw:Math.PI-a.yaw,scale:a.scale,
      level:distance<13?1:distance<48?2:3,pack:a.index%5<3&&!a.disc});
  }
  return {start:cast.start,draw,finish:cast.finish,cast};
}
