import * as T from './vendor/three.module.min.js';
import {sight} from './params/lens.js';
import {lod22,active,shared,throughMiddle,nextBand,zone} from './params/lod22.js';

// Each stream tracks the visibility rules used in its own parcel ranges.
// Shared roofs, for example, need no uploads for a near-to-middle change.
const bit=band=>1<<(band-throughMiddle);
const masks=[0,1,2,3].map(t=>[throughMiddle,shared,0,1,2]
  .reduce((mask,band)=>active(t,band)?mask|bit(band):mask,0));

// One visibility decision for a whole parcel. The grid accelerates distance
// tests without cutting a large footprint at a cell border. No camera-facing
// test here: shadows and local reflection probes need off-axis surfaces too.
export function parcels(low){
  // Desktop keeps the simplest envelope of every hall on the skyline.
  const limit=low?lod22.limit:sight.landmark;
  const sites=new Map(),cells=new Map(),dirty=new Set();
  const traffic={runs:0,tests:0,skipped:0,uploads:0};
  let owner=null,tier=shared,part='wall';
  function select(building){
    tier=shared;part='wall';
    if(!building){owner=null;return;}
    let record=sites.get(building.id);
    if(!record){
      const box=new T.Box2();
      for(const [x,z] of building.ring)box.expandByPoint(new T.Vector2(x,z));
      const p=box.getCenter(new T.Vector2()),key=zone(p.x,p.y);
      const cell=cells.get(key)??{bounds:new T.Box2(),sites:[],away:false};
      record={id:building.id,box,tier:0,triangles:[0,0,0],constant:0,
        cell:key,parts:{},whole:false,streams:new Map()};
      cell.bounds.union(box);cell.sites.push(record);cells.set(key,cell);
      sites.set(building.id,record);
    }
    owner=record;
  }
  function charge(n,band,key){
    if(!owner)return;
    const stats=owner.parts[key]??=[0,0,0];
    if(band===shared)owner.constant+=n;
    for(let i=0;i<3;i++)if(active(i,band)){
      stats[i]+=n;
      if(band!==shared)owner.triangles[i]+=n;
    }
  }
  function push(batch,count,band=tier,key=part){
    const spans=batch.spans??=[],last=spans.at(-1);
    if(last&&last.owner===owner&&last.tier===band)last.count+=count;
    else spans.push({owner,tier:band,first:batch.index.length,count});
    charge(count/3,band,key);
  }
  function register(spans,compose){
    for(const {owner,tier} of spans)if(owner)
      owner.streams.set(compose,(owner.streams.get(compose)??0)|bit(tier));
    compose();
  }
  function upload(attr,first,count){
    attr.clearUpdateRanges();
    if(!count)return;
    attr.addUpdateRange(first,count);attr.needsUpdate=true;
  }
  function attach(geometry,batch,mesh){
    const {spans}=batch;
    if(!spans?.some(r=>r.owner))return;
    const source=geometry.index.array;
    const index=new T.BufferAttribute(new source.constructor(source.length),1);
    index.setUsage(T.DynamicDrawUsage);geometry.setIndex(index);
    // Normals, UVs and positions are immutable. Refresh the visible index
    // prefix only for streams referenced by buildings that changed band.
    register(spans,()=>{
      let n=0;
      for(const {owner,tier,first,count} of spans){
        if(owner&&!active(owner.tier,tier))continue;
        index.array.set(source.subarray(first,first+count),n);n+=count;
      }
      geometry.setDrawRange(0,n);
      if(mesh)mesh.visible=n>0;
      upload(index,0,n);
    });
  }
  function instance(triangles){
    if(!owner?.whole)return;
    charge(triangles,tier,part==='wall'?'fixture':part);
    return {owner,tier,attachInstances};
  }
  function attachInstances(mesh,first,items){
    // Keep the original static instances at the front. Any bounds fitted
    // to the first visible subset would incorrectly cull later returns.
    for(let i=0;i<items.length;i++){
      mesh.setMatrixAt(first+i,items[i][0]);mesh.setColorAt(first+i,items[i][1]);
    }
    mesh.computeBoundingSphere();
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    register(items.map(s=>s[2]),()=>{
      let n=first;
      for(const [matrix,tint,{owner,tier}] of items){
        if(!active(owner.tier,tier))continue;
        mesh.setMatrixAt(n,matrix);mesh.setColorAt(n++,tint);
      }
      mesh.count=n;
      upload(mesh.instanceMatrix,16*first,16*(n-first));
      upload(mesh.instanceColor,3*first,3*(n-first));
    });
  }
  const here=new T.Vector2(),prev=new T.Vector2(1e8,1e8);
  function update(eye){
    if(!eye)return;
    here.set(eye.x,eye.z);
    if(prev.distanceToSquared(here)<lod22.step**2)return;
    prev.copy(here);traffic.runs++;traffic.tests=traffic.skipped=traffic.uploads=0;
    for(const cell of cells.values()){
      const far=cell.bounds.distanceToPoint(here)>limit+lod22.margin;
      if(far&&cell.away){traffic.skipped+=cell.sites.length;continue;}
      cell.away=far;
      for(const r of cell.sites){
        if(!far)traffic.tests++;
        const next=far?3:nextBand(r.box.distanceToPoint(here),r.tier,low,!!r.triangles[0],limit);
        if(next===r.tier)continue;
        const changes=masks[next]^masks[r.tier];
        r.tier=next;
        for(const [compose,mask] of r.streams)if(mask&changes)dirty.add(compose);
      }
    }
    for(const compose of dirty)compose();
    traffic.uploads=dirty.size;
    dirty.clear();
  }
  return {select,push,attach,instance,update,sites,cells,traffic,
    whole(kind){owner.whole=kind},
    band(value,role='wall'){tier=value;part=role}
  };
}
