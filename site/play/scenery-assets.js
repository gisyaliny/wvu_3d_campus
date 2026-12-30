import * as T from './vendor/three.module.min.js';
import {readPacket} from './region.js';
import {makeBenches} from './bench23.js';

export async function readScenery(){
  try{
    const packet=await readPacket(window.rideScenery||'../../region/scenery.gz');
    if(packet.version!==1)throw Error('Unknown scenery version');
    const pictures={};
    await Promise.all(Object.entries(packet.images).map(async ([key,url])=>{
      const img=new Image();img.src=url;await img.decode();pictures[key]=img;
    }));
    return sceneryLibrary(packet,pictures);
  }catch(error){
    // Older static hosts can still serve the playable survey.
    console.warn('Using basic scenery',error);
    return null;
  }
}

function buffer(text,ArrayType){
  const bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0));
  return new ArrayType(bytes.buffer);
}
export function sceneryLibrary(packet,pictures){
  const maps=new Map(),materials=new Map(),models={};
  function texture(name,srgb=false,flip=false){
    if(maps.has(name))return maps.get(name);
    const t=new T.Texture(pictures[name]);
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.flipY=flip;t.anisotropy=4;
    if(srgb)t.colorSpace=T.SRGBColorSpace;
    t.needsUpdate=true;maps.set(name,t);return t;
  }
  for(const [key,parts] of Object.entries(packet.models)){
    models[key]=parts.map(part=>{
      const geometry=new T.BufferGeometry();
      for(const name of ['position','normal','uv','color'])if(part[name]){
        geometry.setAttribute(name,new T.BufferAttribute(buffer(part[name],Float32Array),name==='uv'?2:3));
      }
      geometry.setIndex(new T.BufferAttribute(buffer(part.index,Uint16Array),1));
      const id=part.material;
      if(!materials.has(id)){
        const surface=packet.surface[id],options={color:new T.Color(...surface.color)};
        for(const n of ['map','normalMap','roughnessMap'])if(surface[n])options[n]=texture(surface[n],n==='map');
        const leaf=!!part.color;
        const mat=key.startsWith('tree')?new T.MeshLambertMaterial({...options,
          vertexColors:leaf,side:T.DoubleSide,alphaTest:leaf?.29:0}):
          new T.MeshStandardMaterial({...options,roughness:.82,side:T.DoubleSide});
        if(leaf)foliageLight(mat);
        materials.set(id,mat);
      }
      return {geometry,material:materials.get(id)};
    });
  }
  const concrete=new T.MeshLambertMaterial({map:texture('concrete',true,true),
    normalMap:texture('cementNormal',false,true),normalScale:new T.Vector2(.7,.7),
    side:T.DoubleSide,vertexColors:true});
  // Keep the surveyed palette; take only the scan's local luminance variations.
  concrete.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec3 sampleColor=texture2D(map,vMapUv).rgb;
      float luma=dot(sampleColor,vec3(.2126,.7152,.0722));
      diffuseColor.rgb*=clamp(.61+2.55*luma,.73,1.34);
    `);
  };
  return {pictures,texture,models,concrete,finish:packet.finish,height:packet.height,radius:packet.radius};
}

// Preserve the hemisphere normals baked into the leaf clusters on both faces.
// A portion of sky illumination passes through the backlit canopy.
export function foliageLight(mat){
  mat.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal *= faceDirection;')
      .replace('#include <opaque_fragment>',
        'outgoingLight += diffuseColor.rgb*.16*ambientLightColor;\n#include <opaque_fragment>');
  };
}

// Continuous planar coordinates in metres for unwrapped concrete returns and stairs.
export function projectConcrete(g){
  const p=g.attributes.position,n=g.attributes.normal,uv=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
    if(Math.abs(ny)>.7)uv.push(x/2.5,-z/2.5);
    else uv.push((x*nz-z*nx)/2.5,y/2.5);
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
}

// A kit is per neighbourhood, so instancing never forces distant props into view.
export function streetKit(scene,library,ground,low=false){
  const benches=[],placements={bin:[]},o=new T.Object3D();
  return {
    bins:!!library,
    add(key,x,y,z,yaw,width,height,depth){
      if(key==='bench'){benches.push([x,y,z,yaw,width,height,depth]);return;}
      o.position.set(x,y,z);o.rotation.y=yaw;
      o.scale.set(width/.407,height/1.043,depth/.407);
      o.updateMatrix();placements[key].push(o.matrix.clone());
    },
    finish(){
      makeBenches(scene,benches,ground,low);
      for(const [key,rows] of Object.entries(placements)){
        if(!rows.length)continue;
        for(const {geometry,material} of library.models[key]){
          const mesh=new T.InstancedMesh(geometry,material,rows.length);
          mesh.name='Street / '+key;
          rows.forEach((m,i)=>mesh.setMatrixAt(i,m));
          mesh.castShadow=mesh.receiveShadow=true;
          scene.add(mesh);
        }
      }
    }
  };
}
