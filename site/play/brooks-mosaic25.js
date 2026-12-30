import * as T from './vendor/three.module.min.js';
import {south} from './params/brooks-walk.js';
import {rose} from './params/brooks-plaza24.js';
import {compass25} from './params/brooks-compass25.js';

// Mortar, glazed tesserae, terracotta border and dark metal medallion.
// Synthesize from measured proportions. No photograph in the runtime.
let map;
function mosaic(){
  if(map)return map;
  const n=768,pixels=new Uint8Array(n*n*4),s=compass25.rose;
  const tau=2*Math.PI,span=tau/s.rays;
  const tile=[0x243f71,0x355389,0x6982a1,0x738dab,0x455e8b,0xe6dfd3,0xedebde,0xc2c1bc,0xe0d6bf];
  const frac=x=>x-Math.floor(x);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,r=Math.hypot(x,y),a=Math.atan2(y,x);
    const local=a-Math.round(a/span)*span,u=r*Math.cos(local),v=r*Math.sin(local);
    const seed=Math.imul(i+53,4271)^Math.imul(j+31,65537);
    const grit=.93+.13*frac(Math.sin(seed)*37141);
    const q=x*45+y*8,l=y*45-x*8;
    const rand=frac(Math.sin(Math.floor(q)*37.7+Math.floor(l)*79.2)*54321);
    let c=tile[Math.floor(rand*tile.length)];
    if(frac(l)<.068||frac(q)<.07)c=0x968e81;
    if(Math.abs(v)<(s.tip-u)*.194)c=v<0?0xb46b43:0xe2a261;
    if(Math.abs(v)<.003&&u<s.tip)c=0xe1c193;
    if(r>1-s.ring)c=frac(a/tau*96)<.035?0xe0c5a2:0xaa6547;
    if(r<s.hub)c=r>s.hub-.009||Math.abs(r-.207)<.004||Math.abs(r-.13)<.003||
      (r>.214&&frac(a/tau*88)<.32)||(r<.2&&Math.abs(v)<.004)?0xccac74:0x685d46;
    const p=(i+n*j)*4;
    for(let k=0;k<3;k++)pixels[p+k]=((c>>(16-8*k))&255)*grit;
    pixels[p+3]=255;
  }
  map=new T.DataTexture(pixels,n,n);
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.anisotropy=8;map.needsUpdate=true;
  return map;
}
export function compassPaving(){
  const R=rose.r+.075,pos=[],uv=[],idx=[];
  function vertex(u,v,h){
    const [x,z]=south.point(u,v);
    pos.push(x,270.7125+h+.02*Math.max(0,Math.min(1,(u+2.77)/.65)),z);
    uv.push(.5+(u-rose.u)/(2*R),.5+(v-rose.v)/(2*R));
    return pos.length/3-1;
  }
  // Cut parallel strips at both slab breaks and around the circular rim.
  const xs=Array.from({length:97},(_,j)=>rose.u-R*Math.cos(Math.PI*j/96));
  xs.push(-2.77,-2.12);xs.sort((a,b)=>a-b);
  let prev;
  for(const u of xs){
    const a=Math.sqrt(Math.max(0,R*R-(u-rose.u)**2));
    const A=vertex(u,rose.v-a,0),B=vertex(u,rose.v+a,0);
    const C=vertex(u,rose.v-a,-.16),D=vertex(u,rose.v+a,-.16);
    if(prev){
      const [p,q,r,t]=prev;
      idx.push(p,q,A,q,B,A,p,A,r,r,A,C,q,t,B,t,D,B);
    }
    prev=[A,B,C,D];
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:mosaic(),roughness:.71,side:T.DoubleSide}));
  mesh.name='Brooks / compass mosaic';mesh.receiveShadow=true;return mesh;
}
