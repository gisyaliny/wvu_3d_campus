// Files of the Emory people and vehicles: a JSON head, then plain arrays.
import * as T from './vendor/three.module.min.js';

export async function unzip(bytes){
  if(bytes[0]!==31||bytes[1]!==139)return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}
export async function fetchBytes(path){
  const res=await fetch(new URL(path,import.meta.url));
  if(!res.ok)throw Error(path+' failed '+res.status);
  return receive(res);
}
/** The body of a response, reporting to the loading screen on the way. */
export async function receive(res){
  const size=Number(res.headers.get('content-length')),report=globalThis.rideLoad?.part;
  if(!report||!size||!res.body||res.headers.get('content-encoding'))return new Uint8Array(await res.arrayBuffer());
  const reader=res.body.getReader(),parts=[];
  let n=0;
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    parts.push(value);n+=value.length;report(res.url,n/size);
  }
  const all=new Uint8Array(n);
  let at=0;
  for(const p of parts){all.set(p,at);at+=p.length;}
  return all;
}
export function open(buffer){
  const n=new Uint32Array(buffer,0,1)[0];
  const head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n)));
  let at=0;
  return {head,seek(p){at=4+n+p;},take(Type,length){
    const a=new Type(buffer,at,length);at+=Math.ceil(a.byteLength/4)*4;return a;
  }};
}
// Rows stay in file order, as the models' texture coordinates expect.
export async function picture(path,srgb=true){
  const map=new T.Texture();
  map.flipY=false;map.anisotropy=4;map.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
  if(typeof Image!=='undefined'){
    const image=new Image();image.src=new URL(path,import.meta.url).href;
    await image.decode();
    map.image=image;map.needsUpdate=true;
  }
  return map;
}
