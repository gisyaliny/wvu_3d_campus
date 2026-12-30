import * as T from './vendor/three.module.min.js';
import {timber,slope} from './params/bench23.js';

// One continuous section per slat. The same longitudinal coordinates wrap around
// a measured arc, including arm brackets, bolts and their contact patches.
const palette=new Map(),prototypes=new Map(),V=T.Vector3;
let enamel;
function finish(){
  if(enamel)return enamel;
  const w=512,h=128,grain=new Uint8Array(w*h*4);
  let seed=23;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i*.01227,v=j+1.8*Math.sin(2*u+j*.13)+.36*Math.cos(7*u+j*.6);
    const line=Math.sin(1.83*v+2*Math.sin(.27*v))+.52*Math.sin(4.93*v);
    const l=j>109?255:Math.min(255,232+14*line+18*(rand()-.5));
    grain.set([l,l,l,255],(j*w+i)*4);
  }
  const map=new T.DataTexture(grain,w,h);
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true;
  enamel=new T.MeshStandardMaterial({map,vertexColors:true,metalness:.12,roughness:.68});
  return enamel;
}

// Indexed strips for the boards and a small utility for merging fittings.
export function benchParts(){
  const p=[],c=[],uv=[],ix=[];
  const vertex=(v,t,u=0,h=.96)=>{
    if(!palette.has(t))palette.set(t,new T.Color(t).toArray());
    p.push(...v);c.push(...palette.get(t));uv.push(u,h);return p.length/3-1;
  };
  const quad=(a,b,d,e,t)=>{
    const i=vertex(a,t);vertex(b,t);vertex(d,t);vertex(e,t);
    ix.push(i,i+1,i+2,i,i+2,i+3);
  };
  const add=(g,t)=>{
    const off=p.length/3,a=g.attributes.position;
    for(let i=0;i<a.count;i++)vertex([a.getX(i),a.getY(i),a.getZ(i)],t);
    for(const i of g.index.array)ix.push(off+i);
  };
  const tube=(pts,r,t=timber.iron,n=pts.length+2,sides=7)=>{
    const curve=new T.CatmullRomCurve3(pts.map(a=>new V(...a)));
    add(new T.TubeGeometry(curve,n,r,sides,false),t);
  };
  const rod=(a,b,r,t=timber.iron,top=r,n=8)=>{
    const A=new V(...a),B=new V(...b),q=new T.Quaternion();
    q.setFromUnitVectors(new V(0,1,0),B.clone().sub(A).normalize());
    add(new T.CylinderGeometry(top,r,A.distanceTo(B),n).applyQuaternion(q)
      .translate(...A.lerp(B,.5).toArray()),t);
  };
  function geometry(radius=0){
    if(radius)for(let i=0;i<p.length;i+=3){
      const a=p[i]/radius,r=radius-p[i+2];p[i]=r*Math.sin(a);p[i+2]=radius-r*Math.cos(a);
    }
    const g=new T.BufferGeometry();
    for(const [k,a,len] of [['position',p,3],['color',c,3],['uv',uv,2]])
      g.setAttribute(k,new T.Float32BufferAttribute(a,len));
    g.setIndex(ix);g.computeVertexNormals();return g;
  }
  return {vertex,ix,quad,add,tube,rod,geometry};
}

function prototype(low,style){
  const key=style+Number(low);
  if(prototypes.has(key))return prototypes.get(key);
  const {vertex,ix,tube,rod,geometry}=benchParts();
  const {sections,iron,rim,bolts}=timber,arc=style==='ash',metal=style==='metal';
  const W=arc?slope.r*(slope.b-slope.a)/2:1,N=arc?(low?10:20):1;
  function board(y,z,a,width,thick,tint,row){
    const co=Math.cos(a),si=Math.sin(a),b=width/2,t=thick/2,f=.005;
    const section=low?[[t,b],[t,-b],[-t,-b],[-t,b]]:
      [[t,b-f],[t,-b+f],[t-f,-b],[-t+f,-b],[-t,-b+f],[-t,b-f],[-t+f,b],[t-f,b]];
    const len=section.length;
    const at=(j,i)=>{
      const [h,d]=section[j%len];
      return [-W+2*W*i/N,y+h*co-d*si,z+d*co+h*si];
    };
    for(let j=0;j<len;j++)for(let i=0;i<=N;i++){
      const h=row<0?.96:(row*.137% .76)+.012;
      const l=vertex(at(j,i),tint,i/N,h),m=vertex(at(j+1,i),tint,i/N,row<0?h:h+.061);
      if(i)ix.push(l-2,l,m,l-2,m,m-2);
    }
    for(const end of [0,N]){
      const k=vertex(at(0,end),tint);
      for(let j=1;j<len;j++){
        const i=vertex(at(j,end),tint);
        if(j>1)ix.push(k,...(end?[i,i-1]:[i-1,i]));
      }
    }
  }
  sections.forEach(([y,z,a,w],j)=>board(y,z,a,w,.036,
    metal?(j%3?0x45484a:0x3a3d3e):timber[style][j%5],metal?-1:j));
  if(arc)board(.45,.252,Math.PI/2,.099,.033,0xcdc9c0,-1);
  const sides=low?5:8;
  const braces=arc?[-.93,-.31,.31,.93]:[-.79,.79];
  for(const fraction of braces){
    const x=fraction*W,profile=(p,r,n)=>tube(p.map(([y,z])=>[x,y,z]),r,iron,low?p.length:n,sides);
    profile(timber.runner,.034,13);
    if(Math.abs(fraction)>.6)profile(timber.arm,.026,16);
    for(const leg of timber.legs){
      if(arc&&leg===timber.legs[0])continue;
      profile(leg,.032,7);
      const z=leg[4][1];
      rod([x,-.033,z],[x,.035,z],.072,rim,.059,sides);
      if(!low)for(const d of [-.047,.047])
        rod([x+d,.031,z],[x+d,.045,z],.009,bolts,.008,6);
    }
    if(!low){
      for(const j of [1,5,10,14,16]){
        const [y,z,a]=sections[j],at=r=>[x,y+r*Math.cos(a),z+r*Math.sin(a)];
        rod(at(.017),at(.021),.008,bolts,.006,6);
      }
      for(const [y,z] of [timber.runner[1],timber.runner[4]])
        rod([x-.039,y,z],[x+.039,y,z],.011,bolts,.011,6);
    }
  }
  if(!arc)rod([-.79,.305,-.118],[.79,.305,-.118],.025,rim);
  const g=geometry(arc?slope.r:0);prototypes.set(key,g);return g;
}

// Radial alpha fades, projected separately at every sample rather than a flat
// plane. The wide fade sits under the seat, the smaller ones at each flange.
function contacts(scene,rows,ground,arc){
  const p=[],c=[],ix=[];
  for(const [x,y,z,yaw,w,h,d] of rows){
    const A=Math.cos(yaw),B=Math.sin(yaw);
    function fade(u,v,a,b,opacity){
      const n=arc&&a>1?40:12,base=p.length/3;
      function sample(i,j,k){
        if(arc){
          const a=i/slope.r,r=slope.r-j;
          i=r*Math.sin(a);j=slope.r-r*Math.cos(a);
        }else{i*=w/2;j*=d/.54;}
        const X=x+i*A+j*B,Z=z-i*B+j*A;
        p.push(X,ground(X,Z)+.017,Z);c.push(.01,.007,.005,k);
      }
      sample(u,v,opacity);
      for(const r of [.59,1])for(let i=0;i<n;i++){
        const t=i*2*Math.PI/n,j=base+1+i,k=base+1+(i+1)%n;
        sample(u+a*r*Math.sin(t),v+b*r*Math.cos(t),r===1?0:opacity*.68);
        if(r===1)ix.push(j,j+n,k+n,j,k+n,k);else ix.push(base,j,k);
      }
    }
    if(arc){
      for(const i of [-.93,-.31,.31,.93]){
        fade(i*w*.5,-.187,.146,.121,.56);fade(i*w*.35,-.08,.68,.393,.159);
      }
    }else{
      fade(0,-.024,1.21,.442,.26);
      for(const a of [-.79,.79])for(const b of [-.187,.169])fade(a,b,.15,.129,.58);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(ix);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  mesh.name='Street / bench contacts';scene.add(mesh);
}

// Rows are [centre x,y,z, rotation about world Y, full width, seat height, depth].
export function makeBenches(scene,rows,ground,low=false,style='wood'){
  if(!rows.length)return;
  const arc=style==='ash',shape=prototype(low,style),g=arc?shape.clone():shape;
  const mesh=new T.InstancedMesh(g,finish(),rows.length);
  mesh.name=arc?'Street / slope bench':'Street / bench';
  mesh.castShadow=mesh.receiveShadow=true;
  rows.forEach(([x,y,z,a,w,h,d],i)=>{
    const c=Math.cos(a),s=Math.sin(a),dx=arc?1:w/2,dz=arc?1:d/.54;
    const m=new T.Matrix4().makeRotationY(a).scale(new V(dx,h/.49,dz));
    if(arc){
      // #350 has a horizontal seat and four individual feet on a sloped pad.
      const p=g.attributes.position;
      for(let j=0;j<p.count;j++){
        const H=p.getY(j);
        if(H>.37)continue;
        const u=p.getX(j),v=p.getZ(j),delta=ground(x+u*c+v*s,z-u*s+v*c)-y;
        p.setY(j,H+delta*(1-T.MathUtils.smoothstep(H,.051,.37)));
      }
      g.computeVertexNormals();
    }else{
      const g=(u,v)=>ground(x+u*c+v*s,z-u*s+v*c);
      m.elements[1]=T.MathUtils.clamp((g(.79*dx,0)-g(-.79*dx,0))/1.58,-.22,.22);
      m.elements[9]=T.MathUtils.clamp((g(0,.18*dz)-g(0,-.18*dz))/.36,-.22,.22);
    }
    m.setPosition(x,y,z);mesh.setMatrixAt(i,m);
  });
  scene.add(mesh);contacts(scene,rows,ground,arc);return mesh;
}
export function frameBench(scene,f,u,h,d,w,forward,ground){
  const [x,,z]=f.point(u,h,d),[a,,b]=f.point(u,h,d+forward);
  makeBenches(scene,[[x,h,z,Math.atan2(a-x,b-z),w,.485,.51]],ground,false,'metal');
}
