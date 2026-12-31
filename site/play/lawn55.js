import * as T from './vendor/three.module.min.js';

// A lawn of single blades. The ground is divided into square tiles; a fixed pool of
// meshes is laid round the viewer and refilled as they move on, so nothing is
// allocated or freed while walking. A blade needs 1/d² of the density to cover the same
// share of the picture, so blades drop out with distance and the rest grow wider.
const HALF=3.2; // metres at which half the blades are left

/** Share of the blades that stand at distance d from the eye. */
export function density(d,reach){
  const t=Math.min(1,Math.max(0,(d/reach-.6)/.4));
  return HALF*HALF/(HALF*HALF+d*d)*(1-t*t*(3-2*t));
}

function stream(seed){
  let s=(seed>>>0)%2147483646+1;
  return ()=>(s=s*16807%2147483647)/2147483647;
}

/** A clump of n blades. They are ordered by the distance at which they drop out. */
function clump(n,radius,top){
  const random=stream(5501+n),at=[],blade=[],form=[],index=[];
  for(let i=0;i<n;i++){
    const r=radius*Math.sqrt(random()),a=6.283*random(),turn=6.283*random();
    const tall=.6+.4*random(),lean=.15+.55*random()**2,base=at.length/3,rank=(i+.5)/n*top;
    for(const [t,side] of [[0,-1],[0,1],[.55,-.85],[.55,.85],[1,0]]){
      at.push(r*Math.cos(a),t,r*Math.sin(a));
      blade.push(Math.cos(turn),Math.sin(turn),side,rank);
      form.push(tall,lean);
    }
    index.push(base,base+1,base+2,base+2,base+1,base+3,base+2,base+3,base+4);
  }
  return {n,top,position:new T.Float32BufferAttribute(at,3),blade:new T.Float32BufferAttribute(blade,4),
    form:new T.Float32BufferAttribute(form,2),index:new T.Uint16BufferAttribute(index,1)};
}

function bladeMaterial(uniforms,reach,near){
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide});
  mat.customProgramCacheKey=()=>'lawn55'+near+reach;
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms);
    s.vertexShader=`uniform float seconds;
      uniform vec3 meadow;
      attribute vec4 root,look,blade;
      attribute vec2 form;
      varying vec3 bladeColour;
    `+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <begin_vertex>',`
      float t=position.y,range=max(.1,distance(root.xyz,cameraPosition));
      // Fine clumps give way to coarse ones between 6 and 8 m, each at its own distance.
      float swap=6.+2.*look.w;
      float left=${(HALF*HALF).toFixed(2)}/(${(HALF*HALF).toFixed(2)}+range*range)*(1.-smoothstep(${(reach*.6).toFixed(1)},${reach.toFixed(1)},range));
      left*=${near?'step(range,swap)':'step(swap,range)'};
      float up=clamp((left-blade.w)/(.16*left+.0004),0.,1.);
      mat2 turn=mat2(cos(look.x),sin(look.x),-sin(look.x),cos(look.x));
      vec2 way=turn*blade.xy,foot=root.xz+turn*position.xz;
      float own=fract(form.x*57.3+form.y*23.1+look.w*11.7);
      float high=root.w*form.x*(.8+.4*own)*up;
      float gust=.5+.5*sin(dot(root.xz,vec2(.13,.09))-seconds*.7);
      vec2 bend=way*form.y+vec2(.8,.6)*sin(dot(foot,vec2(.4,.27))-seconds*1.7)*(.03+.13*gust);
      // Never thinner than about half a line of a picture 1,000 lines high.
      float wide=max(.0021,range*.00092/projectionMatrix[1][1])*min(1.,up*4.)*(1.+.4*smoothstep(9.,24.,range));
      vec3 transformed=vec3(foot.x,root.y-.008+high*t*(1.-.25*t*form.y),foot.y);
      transformed.xz+=bend*high*t*t+vec2(-way.y,way.x)*blade.z*wide;
      vec3 hue=meadow*look.y*mix(vec3(.76,.88,1.),vec3(1.24,1.12,1.05),own);
      // Some dry blades, in drifts.
      hue=mix(hue,dot(hue,vec3(.33))*vec3(1.75,1.35,.72),.75*step(fract(own*7.3),look.z));
      // Dark at the foot, lit at the tip. From afar only the tips are seen.
      bladeColour=hue*mix(mix(.26,.8-.25*smoothstep(8.,15.,range),smoothstep(2.5,9.,range)),mix(2.05,2.4,smoothstep(2.5,7.,range)-1.6*smoothstep(8.,16.,range)),t*(.4+.6*t));
    `);
    s.fragmentShader='varying vec3 bladeColour;\n'+s.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=bladeColour;')
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));');
  };
  return mat;
}

/** A dandelion, 1 unit high. */
function dandelion(){
  const at=[-.012,0,0,.012,0,0,0,.97,0],colour=[.09,.18,.03,.09,.18,.03,.2,.33,.06],petals=8;
  for(let i=0;i<petals;i++){
    const p=k=>[.13*Math.cos(k*6.283/petals),.98,.13*Math.sin(k*6.283/petals)];
    at.push(0,1.03,0,...p(i+1),...p(i));colour.push(.95,.5,.01, 1,.68,.03, 1,.68,.03);
  }
  const g=new T.BufferGeometry(),normal=at.map((v,i)=>i%3===1?1:0);
  g.setAttribute('position',new T.Float32BufferAttribute(at,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colour,3));
  return g;
}

/**
 * grows(x,z): may a blade stand here; heightAt(x,z): ground height.
 * Returns update(eye,tint,season,shown,seconds).
 */
export function lawn(scene,{grows,heightAt,low}){
  const reach=low?16:30,full=low?1500:4600,uniforms={seconds:{value:0},meadow:{value:new T.Color()}};
  const group=new T.Group();group.name='Lawn';scene.add(group);
  const top=density(6,reach);
  const kinds=[{size:3,out:8,per:70,near:true,top:1},{size:6,out:reach,per:20,near:false,top}].map(k=>{
    const cap=Math.round(Math.sqrt(k.per)*k.size),shape=clump(Math.round(full*k.top/k.per),1.05/Math.sqrt(k.per),k.top);
    return {...k,cap,shape,mat:bladeMaterial(uniforms,reach,k.near),slots:[],byKey:new Map()};
  });
  const wanted=(k,x,z)=>{
    const list=[],m=Math.ceil(k.out/k.size),i=Math.floor(x/k.size),j=Math.floor(z/k.size);
    for(let a=i-m;a<=i+m;a++)for(let b=j-m;b<=j+m;b++){
      const d=gap(k,a,b,x,z);
      if(d<k.out)list.push({key:a+','+b,a,b,d});
    }
    return list.sort((p,q)=>p.d-q.d);
  };
  const gap=(k,a,b,x,z)=>Math.hypot(Math.max(a*k.size-x,0,x-(a+1)*k.size),Math.max(b*k.size-z,0,z-(b+1)*k.size));
  const FLOWERS=4,o=new T.Object3D(),none=new T.Matrix4().makeScale(0,0,0);
  for(const k of kinds){
    // As many tiles as can touch the circle, wherever in its tile the viewer stands.
    for(let u=0;u<1;u+=.125)for(let v=0;v<1;v+=.125)k.pool=Math.max(k.pool??0,wanted(k,u*k.size,v*k.size).length);
    k.pool+=4;
    for(let n=0;n<k.pool;n++){
      const g=new T.InstancedBufferGeometry(),s=k.shape;
      g.setIndex(s.index);g.setAttribute('position',s.position);g.setAttribute('blade',s.blade);g.setAttribute('form',s.form);
      for(const name of ['root','look'])g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(k.cap*k.cap*4),4).setUsage(T.DynamicDrawUsage));
      g.instanceCount=0;g.boundingSphere=new T.Sphere();
      const mesh=new T.Mesh(g,k.mat);
      mesh.receiveShadow=true;mesh.visible=false;mesh.matrixAutoUpdate=false;group.add(mesh);
      k.slots.push({mesh,key:null,n});
    }
  }
  const flowers=new T.InstancedMesh(dandelion(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),kinds[1].pool*FLOWERS);
  flowers.frustumCulled=false;flowers.receiveShadow=true;group.add(flowers);
  for(let i=0;i<flowers.count;i++)flowers.setMatrixAt(i,none);

  function fill(k,slot,{key,a,b}){
    if(slot.key!==null)k.byKey.delete(slot.key);
    slot.key=key;slot.a=a;slot.b=b;k.byKey.set(key,slot);
    const {root,look}=slot.mesh.geometry.attributes,random=stream(Math.imul(a,73856093)^Math.imul(b,19349663)^k.size);
    const {cap}=k,spots=[];
    for(let i=0;i<cap;i++)for(let j=0;j<cap;j++){
      const x=(a+(i+random())/cap)*k.size,z=(b+(j+random())/cap)*k.size;
      spots.push({x,z,r:[random(),random(),random()],green:grows(x,z)});
    }
    // The lawn gets lower towards its edge: the share of green ground within about 0.4 m.
    // ponytail: neighbours in the next tile are not looked at; an edge right on a tile border stays high.
    const m=Math.round(.4*cap/k.size);
    const cover=(i,j)=>{
      let sum=0,all=0;
      for(let u=Math.max(0,i-m);u<=Math.min(cap-1,i+m);u++)for(let v=Math.max(0,j-m);v<=Math.min(cap-1,j+m);v++){all++;sum+=spots[u*cap+v].green;}
      return sum/all;
    };
    let n=0,lo=Infinity,hi=-Infinity;
    for(let i=0;i<cap;i++)for(let j=0;j<cap;j++){
      const {x,z,r,green}=spots[i*cap+j];
      if(!green)continue;
      // Slow swells in height, tone and dryness keep a wide lawn from looking even.
      const wave=Math.sin(x*.61+1.3*Math.sin(z*.37))*Math.cos(z*.53-x*.19),fine=Math.sin(x*2.3-z*1.1)*Math.sin(z*2.7+x*.6);
      const y=heightAt(x,z);
      root.setXYZW(n,x,y,z,(.125+.035*r[1]+.02*wave+.02*fine)*Math.min(1,.1+cover(i,j)**2));
      look.setXYZW(n++,r[0]*6.283,.97+.2*(r[2]-.5)+.12*wave+.14*fine,Math.max(.02,.09+.09*wave-.05*fine),r[1]);
      lo=Math.min(lo,y);hi=Math.max(hi,y);
    }
    const g=slot.mesh.geometry;g.instanceCount=n;root.needsUpdate=look.needsUpdate=true;
    if(n)g.boundingSphere.set(new T.Vector3((a+.5)*k.size,(lo+hi)/2,(b+.5)*k.size),k.size*.72+(hi-lo)/2+.2);
    if(!k.near){
      const patch=random()<.45; // they grow in company
      for(let f=0;f<FLOWERS;f++){
        const x=(a+random())*k.size,z=(b+random())*k.size;
        if(patch&&grows(x,z)){
          o.position.set(x,heightAt(x,z),z);o.rotation.set(.3*(random()-.5),6*random(),.3*(random()-.5));
          o.scale.setScalar(.15+.05*random());o.updateMatrix();flowers.setMatrixAt(slot.n*FLOWERS+f,o.matrix);
        }else flowers.setMatrixAt(slot.n*FLOWERS+f,none);
      }
      flowers.instanceMatrix.needsUpdate=true;
    }
  }
  let started=false;
  return (eye,tint,season,shown,seconds)=>{
    group.visible=shown&&eye.y-heightAt(eye.x,eye.z)<reach*.7;
    if(!group.visible){started=false;return;}
    uniforms.seconds.value=seconds;uniforms.meadow.value.set(tint);
    flowers.visible=season<2;
    // Lay everything on arrival; afterwards spend at most two milliseconds a frame.
    const end=started?performance.now()+2:Infinity;started=true;
    for(const k of kinds){
      const list=wanted(k,eye.x,eye.z),keys=new Set(list.map(t=>t.key));
      const free=k.slots.filter(s=>!keys.has(s.key));
      for(const tile of list){
        if(k.byKey.has(tile.key))continue;
        if(performance.now()>end)break;
        fill(k,free.pop(),tile);
      }
      for(const s of k.slots){
        const g=s.mesh.geometry,d=s.key===null?Infinity:gap(k,s.a,s.b,eye.x,eye.z);
        s.mesh.visible=d<k.out&&g.instanceCount>0;
        if(s.mesh.visible)g.setDrawRange(0,9*Math.min(k.shape.n,Math.ceil(density(Math.max(d,k.near?0:6),reach)/k.top*k.shape.n)));
      }
    }
  };
}
