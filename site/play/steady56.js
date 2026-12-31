import * as T from './vendor/three.module.min.js';

// What keeps the game running on a machine with little memory: smaller vertex data, and
// a way back when the graphics card or the browser gives up.
const LIGHT='wvu.light',OPEN='wvu.open',PLACE='wvu.place',FALLS='wvu.falls';
const store=()=>{try{return globalThis.sessionStorage??null;}catch{return null;}};

/**
 * One visit in one tab. A tab that starts while the mark of an earlier visit is still
 * there was killed by the browser, usually for want of memory. It then starts light.
 */
export function openVisit(memory=store(),now=Date.now()){
  const read=key=>{try{return JSON.parse(memory?.getItem(key)??'null');}catch{return null;}};
  const write=(key,value)=>{try{value===null?memory?.removeItem(key):memory?.setItem(key,JSON.stringify(value));}catch{/* storage is optional */}};
  const killed=read(OPEN)===true;
  if(killed)write(LIGHT,true);
  write(OPEN,true);
  const place=read(PLACE);write(PLACE,null);
  return {
    light:read(LIGHT)===true,place,killed,
    /** Leaves in good order. */
    leave(){write(OPEN,null);},
    /** The page is shown again from the browser's cache. */
    back(){write(OPEN,true);},
    /** Notes where the visitor stands; true if a fresh start in the light version may be tried. */
    fall(where,at=now){
      const falls=(read(FALLS)??[]).filter(t=>at-t<180000).concat(at);
      write(FALLS,falls);write(LIGHT,true);write(OPEN,null);
      if(falls.length>2)return false;
      write(PLACE,where);return true;
    }
  };
}

const packed=new WeakSet();
/**
 * Normals in 8 bits a component instead of 32, and the copy in the page's own memory
 * dropped once the card has it. For meshes that no longer change.
 */
export function slim(root){
  root.traverse(o=>{
    const g=o.geometry;
    // Points and lines (rain, snow) move every frame.
    if(!o.isMesh||!g?.isBufferGeometry||packed.has(g))return;
    packed.add(g);
    if(!g.boundingSphere)g.computeBoundingSphere();
    const {normal}=g.attributes;
    if(plain(normal)&&normal.itemSize===3){
      const to=new Int8Array(normal.count*4),from=normal.array;
      for(let i=0,j=0;j<to.length;i+=3,j+=4){
        const l=127/(Math.hypot(from[i],from[i+1],from[i+2])||1);
        to[j]=Math.round(from[i]*l);to[j+1]=Math.round(from[i+1]*l);to[j+2]=Math.round(from[i+2]*l);
      }
      g.setAttribute('normal',new T.BufferAttribute(to,4,true));
    }
    for(const a of [...Object.values(g.attributes),g.index])
      if(a?.isBufferAttribute&&!a.isInstancedBufferAttribute&&a.usage===T.StaticDrawUsage&&a.version===0&&a.array.byteLength>16000)
        a.onUpload(drop);
  });
}
const plain=a=>a?.isBufferAttribute&&!a.isInstancedBufferAttribute&&a.array instanceof Float32Array&&a.usage===T.StaticDrawUsage; // computeVertexNormals raises the version
function drop(){this.array=new this.array.constructor(0);}
