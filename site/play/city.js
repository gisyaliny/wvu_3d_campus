import {patches58} from './params/site58.js';
import {sight} from './params/lens.js';
import {campusPatches} from './params/ground42.js';
// Regional geometry is split into metre-aligned patches. Only the smaller
// Downtown study area and a short list of landmarks use detailed facade meshes.
import * as T from './vendor/three.module.min.js';
import {laneLayout} from './params/streets.js';
import {northSurface} from './north29.js';
import {shoulders,roadPaint,parkingLots,paved58,lawns58} from './road-paint.js';
import {paint} from './architecture.js';
import {finishPaving} from './street-surface.js';
import {patches} from './params/ground41.js';
import {campusPatches as detail43} from './params/ground43.js';
export const surveyPatches=[...patches,...campusPatches,...detail43,...lots48,site54,...patches58];
import {paintSurvey} from './ground-paint40.js';
import {leafAtlas} from './landscape.js';
import {surfaces65,uncovered65,replaced65,kerbs65} from './kerbs65.js';
import {cutTerrain} from './underpasses.js';
import {lots48} from './params/lots48.js';
import {site54} from './params/rec54.js';
import {fineSampler,terrainSampler} from './motion.js';
import {paintRubyApron} from './params/ruby-plaza.js';
import {buildEmoryDistricts} from './emory-city.js';

export function regionalSurface(data,low) {
  const r=data.region;
  const mask=document.createElement('canvas');
  mask.width=2100;mask.height=2200;
  const c=mask.getContext('2d'),pix=c.createImageData(2100,2200);
  const bytes=new Uint32Array(pix.data.buffer);
  for(let i=0;i<bytes.length;i++)
    bytes[i]=(r.greens[i>>3]&(128>>(i%8)))?0xff65ac91:0xff68a47a;
  c.putImageData(pix,0,0);
  const scale=(r.inset?(data.depth>8192?1/3:.5):1)*(low?.66:1);
  const texture=paint(Math.round(data.width*scale),Math.round(data.depth*scale),(ctx,w,h)=>{
    ctx.scale(w/data.width,h/data.depth);
    ctx.translate(-data.x0,-data.z0);
    const area=r.inset??data;
    ctx.fillStyle='#a1ae78';ctx.fillRect(data.x0,data.z0,data.width,data.depth);
    ctx.drawImage(mask,area.x0,area.z0,area.width,area.depth);
    const line=points=>{ctx.beginPath();for(const [x,z] of points)ctx.lineTo(x,z);};
    const shades={pitch:'#83b04a',park:'#829f58',wood:'#5e9443',track:'#5f7488',parking:'#6d6f74',grass:'#91b959',playground:'#bb9d78'};
    for(const {kind,ring} of r.land){
      ctx.fillStyle=shades[kind]||'#aeb282';line(ring);ctx.fill();
    }
    paved58(ctx,0,0,1e5);lawns58(ctx,0,0,1e5);
    paintRubyApron(ctx,data.outside);
    ctx.lineCap=ctx.lineJoin='round';
    for(const {points,width} of r.creeks??[]){
      line(points);ctx.strokeStyle='#786c57';ctx.lineWidth=width+2;ctx.stroke();
      ctx.strokeStyle='#367eac';ctx.lineWidth=width;ctx.stroke();
    }
    const foot=new Set(['footway','cycleway','pedestrian','steps','path']);
    for(let pass=0;pass<2;pass++){
      for(const {kind,width,points,bridge} of data.roads){
        if(bridge)continue;
        line(points);
        ctx.lineWidth=Math.max(.9,width)+(pass?0:1.1);
        ctx.strokeStyle=foot.has(kind)?(pass?'#c3bfb6':'#8f8b83'):(pass?'#717278':'#bdb9b0');
        ctx.stroke();
      }
    }
    if(r.inset)for(const {lines} of [site54,...patches58])paintSurvey(ctx,lines);
    // Keep lane markings in the street-level atlas where they can be resolved.
    for(const {ring} of data.outside){
      line(ring);ctx.closePath();ctx.strokeStyle='#20202a33';ctx.lineWidth=3.5;ctx.stroke();
    }
    for(const ring of data.water){line(ring);ctx.fillStyle='#45697a';ctx.fill();}
  });
  return texture;
}

// Candidate markings, not surveyed paint. Use only short pedestrian
// segments that genuinely cross a surface street, not parallel sidewalks.
export function markedCrossings(roads,regional=[]){
  const segments=[],walks=[],marks=[];
  // The older downtown extraction lost OSM bridge tags. Match either
  // direction of the same segment in the full regional dataset.
  const spans=new Set();
  for(const {points,bridge,span} of regional)if(bridge||span){
    for(let i=1;i<points.length;i++){
      spans.add(points[i-1]+'|'+points[i]);
      spans.add(points[i]+'|'+points[i-1]);
    }
  }
  for(const {points,kind,width,bridge,span} of roads){
    if(bridge||span)continue;
    const walk=['footway','pedestrian'].includes(kind);
    if(!walk&&(!['primary','secondary','tertiary','residential','unclassified'].includes(kind)||width<6))continue;
    for(let i=1;i<points.length;i++){
      if(spans.size&&spans.has(points[i-1]+'|'+points[i]))continue;
      const [x,z]=points[i-1],[u,v]=points[i];
      if(walk&&Math.hypot(u-x,v-z)>28)continue;
      (walk?walks:segments).push({x,z,dx:u-x,dz:v-z,width});
    }
  }
  for(const a of walks)for(const b of segments){
    if(Math.abs(a.x-b.x)>28+Math.abs(b.dx)||Math.abs(a.z-b.z)>28+Math.abs(b.dz))continue;
    const den=a.dx*b.dz-a.dz*b.dx;
    if(!den||den*den<.72*(a.dx*a.dx+a.dz*a.dz)*(b.dx*b.dx+b.dz*b.dz))continue;
    const rx=b.x-a.x,rz=b.z-a.z;
    const t=(rx*b.dz-rz*b.dx)/den,s=(rx*a.dz-rz*a.dx)/den;
    if(t<0||t>1||s<0||s>1)continue;
    const x=a.x+t*a.dx,z=a.z+t*a.dz;
    if(marks.some(m=>Math.hypot(m.x-x,m.z-z)<5))continue;
    marks.push({x,z,width:b.width,angle:Math.atan2(b.dz,b.dx)});
  }
  return marks;
}

// Right normal in the east/south frame. Bound the mitre at sharp turns.
// White lines stop where another street runs over them. `inside(x,z)` tells whether a point lies on another carriageway.
export function openEdges(line,inside,step=.4){
  const runs=[];let run,cut=false;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/step));
    for(let k=i>1?1:0;k<=n;k++){
      const p=[x+(a-x)*k/n,z+(b-z)*k/n];
      if(inside(...p)){run=null;cut=true;continue;}
      if(!run)runs.push(run=[]);
      // Keep the corners and the ends, not every sample.
      if(run.length>1&&run.at(-1).i===i)run.pop();
      run.push(Object.assign(p,{i}));
    }
  }
  // Scraps between two cuts are no edge.
  const long=r=>r.reduce((s,p,i)=>i?s+Math.hypot(p[0]-r[i-1][0],p[1]-r[i-1][1]):0,0)>5;
  return runs.filter(r=>r.length>1&&(!cut||long(r)));
}
export function carriageways(roads){
  const cells=new Map(),size=32;
  for(const r of roads)for(let i=1;i<r.points.length;i++){
    const [x,z]=r.points[i-1],[a,b]=r.points[i],w=r.width/2,l=(a-x)**2+(b-z)**2;if(!l)continue;
    const s={r,x,z,dx:a-x,dz:b-z,l,lim:(w-.3)**2};
    for(let j=Math.floor((Math.min(x,a)-w)/size);j<=Math.floor((Math.max(x,a)+w)/size);j++)for(let k=Math.floor((Math.min(z,b)-w)/size);k<=Math.floor((Math.max(z,b)+w)/size);k++){
      const id=j+4096*k;if(!cells.has(id))cells.set(id,[]);cells.get(id).push(s);
    }
  }
  return road=>(x,z)=>!!cells.get(Math.floor(x/size)+4096*Math.floor(z/size))?.some(s=>{
    if(s.r===road)return false;
    const u=(x-s.x)*s.dx+(z-s.z)*s.dz;if(u<=0||u>=s.l)return false;
    return ((x-s.x)*s.dz-(z-s.z)*s.dx)**2/s.l<s.lim;
  });
}

function stripe(points,offset,inside){
  const path=new Path2D(),line=[];
  const normals=points.slice(1).map(([x,z],i)=>{
    const [a,b]=points[i],d=Math.hypot(x-a,z-b)||1;
    return [(b-z)/d,(x-a)/d];
  });
  points.forEach(([x,z],i)=>{
    const a=normals[i-1]??normals[i],b=normals[i]??a;
    if(!a)return;
    const d=offset/Math.max(.6,1+a[0]*b[0]+a[1]*b[1]);
    line.push([x+(a[0]+b[0])*d,z+(a[1]+b[1])*d]);
  });
  for(const run of inside?openEdges(line,inside):[line])run.forEach((p,i)=>i?path.lineTo(...p):path.moveTo(...p));
  return path;
}

// Repaint only the nearest 160 m. Cache stripe paths for visited streets.
export function localStreets(data,low){
  const size=low?1024:2048,span=low?128:160,half=span/2+1;
  const texture=paint(size,size,()=>{}),ctx=texture.image.getContext('2d');
  const center=new T.Vector2(1e5,1e5);
  const foot=new Set(['footway','cycleway','pedestrian','steps','path']);
  const crossings=(data.streets?.crossings??[]).slice();
  for(const m of markedCrossings(data.central.roads,data.roads))
    if(!crossings.some(c=>Math.hypot(c.x-m.x,c.z-m.z)<5))crossings.push(m);
  const surfaces=surfaces65(surveyPatches);
  if(data.region?.parking)data.region.parking.polygons=data.region.parking.polygons.filter(p=>!replaced65(p,surfaces));
  const surveyed=road=>road.kind==='service'?uncovered65(road.points,surfaces).map(points=>points===road.points?road:{...road,points}):[road];
  const lines=data.roads.filter(r=>!r.bridge).flatMap(surveyed).map(road=>{
    const {points,kind,width}=road;
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
    const path=new Path2D();
    for(const [x,z] of points)path.lineTo(x,z);
    return {path,kind,width,road,walk:foot.has(kind),
      x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
  });
  const over=carriageways(lines.filter(l=>!l.walk&&l.kind!=='service').map(l=>l.road));
  function update(eye){
    if(Math.abs(eye.x-center.x)<30&&Math.abs(eye.z-center.y)<30)return;
    const x=Math.round(eye.x),z=Math.round(eye.z);
    center.set(x,z);
    const local=lines.filter(l=>x+90>l.x0&&x-90<l.x1&&z+90>l.z0&&z-90<l.z1);
    ctx.setTransform(size/span,0,0,size/span,0,0);
    ctx.clearRect(0,0,span,span);
    ctx.translate(span/2-x,span/2-z);
    ctx.lineJoin=ctx.lineCap='round';
    const stroke=(r,w,color)=>{
      ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke(r.path);
    };
    const corridors=data.streets?.corridors;
    paved58(ctx,x,z,half);
    if(corridors)shoulders(ctx,corridors,x,z);
    for(const walk of [true,false]){
      const subset=local.filter(l=>l.walk===walk);
      const kerbs=list=>{
        for(const r of list)if(!r.road.aisle)stroke(r,r.width+.62,walk?'#a5a198':'#aaa69f');
        for(const r of list)if(!r.road.aisle)stroke(r,r.width+.32,walk?'#87837b':'#c6c2b9');
      };
      if(walk)kerbs(subset);
      else{
        // A driveway has no kerb of its own inside the lot it serves.
        const service=subset.filter(r=>r.kind==='service');
        kerbs65(ctx,surfaces,x,z,half);
        kerbs(service);
        for(const r of service)stroke(r,r.width,'#666976');
        ctx.save();parkingLots(ctx,data.region?.parking,x,z,half);ctx.restore();
        kerbs(subset.filter(r=>r.kind!=='service'));
      }
      for(const r of subset)if(walk||r.kind!=='service')stroke(r,r.width,walk?r.road.footway==='sidewalk'?'#c4c0b7':'#c9c5bb':'#666976');
      ctx.lineCap='butt';
      if(walk){
        ctx.setLineDash([.072,1.76]);
        for(const r of subset)stroke(r,r.width,'#a19d94');
        ctx.setLineDash([.12,.24]);
        for(const r of subset)if(r.kind==='steps')stroke(r,r.width,'#85817a');
      }else{
        northSurface(ctx,corridors?.north,x,z);
        for(const r of subset){
          r.marks??=(laneLayout(r.road)?.marks??[]).map(mark=>({...mark,path:stripe(r.road.points,mark.offset,!mark.yellow&&over(r.road))}));
          for(const m of r.marks){
            ctx.setLineDash(m.dashed?[3,5.6]:[]);
            stroke(m,m.edge?.14:.175,m.yellow?'#ffca51':'#f8f4e3');
          }
        }
      }
      ctx.setLineDash([]);
      ctx.lineCap='round';
    }
    for(const j of data.streets?.signals??[]){
      if(Math.abs(j.x-x)>98||Math.abs(j.z-z)>98)continue;
      for(const p of j.arms){
        ctx.save();ctx.translate(j.x,j.z);ctx.rotate(Math.atan2(p.dz,p.dx));ctx.translate(0,p.shift||0);
        ctx.fillStyle='#666976';
        ctx.fillRect(-p.setback,-p.width/2,p.setback*2,p.width);
        ctx.fillStyle='#f8f4e3';
        ctx.fillRect(-p.stop-.5,p.width/2-.32-p.pitch*p.lanes,.5,p.pitch*p.lanes);
        ctx.restore();
      }
    }
    if(corridors)roadPaint(ctx,corridors,x,z);
    for(const m of crossings){
      if(Math.abs(m.x-x)>86||Math.abs(m.z-z)>86)continue;
      ctx.save();ctx.translate(m.x,m.z);ctx.rotate(m.angle);
      const brick=m.id&&m.x> -170&&m.x<115&&m.z>317&&m.z<737&&
        Math.abs(.838*(m.x+74.81)+.546*(m.z-603.9))<6;
      ctx.fillStyle=brick?'#ab7261':'#686a74';ctx.fillRect(-1.64,-m.width/2,3.28,m.width);
      if(brick){
        ctx.fillStyle='#f0ebd8';
        for(const k of [-1,1])ctx.fillRect(k*1.55-.09,-m.width/2,.18,m.width);
        ctx.restore();continue;
      }
      ctx.fillStyle='#f0ebd8';
      const n=Math.floor((m.width-.6)/.74);
      for(let i=0;i<n;i++)ctx.fillRect(-1.48,(i-(n-1)/2)*.74-.182,2.96,.364);
      ctx.restore();
    }
    if(data.streetObjects)finishPaving(ctx,data,x,z);
    // Draw calibrated pavement last. Existing bridges use independent meshes.
    for(const {bounds:[x0,z0,x1,z1],lines} of surveyPatches){
      if(x+half>x0&&x-half<x1&&z+half>z0&&z-half<z1)paintSurvey(ctx,lines);
    }
    texture.needsUpdate=true;
  }
  return {texture,center,update,span};
}

// One-metre ground where data.fine has it. The coarse patches leave out each
// 4 m cell that this mesh replaces.
function finePatch(scene,data,mat,fine){
  const {width,depth,x0,z0}=data,{cols,rows}=fine;
  const zero=fineSampler(fine,()=>0),ground=fineSampler(fine,terrainSampler(data));
  const nx=(cols-1)/4,nz=(rows-1)/4,active=new Uint8Array(nx*nz);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(zero(fine.x0+i,fine.z0+j))
    for(const a of [Math.floor(i/4),Math.ceil(i/4)-1])for(const b of [Math.floor(j/4),Math.ceil(j/4)-1])
      if(a>=0&&b>=0&&a<nx&&b<nz)active[b*nx+a]=1;
  const pos=[],norm=[],uv=[],ids=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=fine.x0+i,z=fine.z0+j;
    const dx=ground(x-1,z)-ground(x+1,z),dz=ground(x,z-1)-ground(x,z+1),inv=1/Math.hypot(dx,2,dz);
    pos.push(x,ground(x,z),z);norm.push(dx*inv,2*inv,dz*inv);uv.push((x-x0)/width,1-(z-z0)/depth);
    if(i<cols-1&&j<rows-1&&active[(j>>2)*nx+(i>>2)]){
      const a=j*cols+i,b=a+cols;
      ids.push(a,b,a+1,b,b+1,a+1);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [key,list,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2]])
    geo.setAttribute(key,new T.Float32BufferAttribute(list,size));
  geo.setIndex(ids);
  cutTerrain(T,geo,data.cuts);
  const mesh=new T.Mesh(geo,mat);
  mesh.name='Fine ground';mesh.receiveShadow=true;scene.add(mesh);
  const i0=(fine.x0-x0)/4,j0=(fine.z0-z0)/4;
  return {
    over:(i,j,w,h)=>i<i0+nx&&i+w>i0&&j<j0+nz&&j+h>j0,
    keep(geo){
      const p=geo.attributes.position,ids=geo.index.array,out=[];
      for(let k=0;k<ids.length;k+=3){
        const t=[ids[k],ids[k+1],ids[k+2]];
        const a=Math.round((Math.min(...t.map(n=>p.getX(n)))-fine.x0)/4),b=Math.round((Math.min(...t.map(n=>p.getZ(n)))-fine.z0)/4);
        if(!(a>=0&&b>=0&&a<nx&&b<nz&&active[b*nx+a]))out.push(...t);
      }
      return out;
    }
  };
}

// Larger patches cost fewer draw calls in the long desktop view.
export function terrainPatches(scene,data,mat,step=56){
  const {terrain:{cols,rows,heights},width,depth,x0,z0}=data;
  // Identical patches share the SW–NE index buffer. Tunnel cuts replace
  // only their local index, leaving the common grid untouched.
  const grids=new Map(),fines=(data.fine||[]).map(fine=>finePatch(scene,data,mat,fine));
  for(let j=0;j<rows-1;j+=step)for(let i=0;i<cols-1;i+=step){
    const core=data.region?.inset;
    const stride=core&&(i+step<core.left-8||j+step<core.top-8||
      i>core.right+8||j>core.bottom+8)?2:1;
    const nx=Math.min(step,cols-i-1)/stride,nz=Math.min(step,rows-j-1)/stride;
    const key=nx*1000+nz, count=(nx+1)*(nz+1);
    if(!grids.has(key)){
      const ids=new Uint16Array(nx*nz*6);
      for(let z=0,k=0;z<nz;z++)for(let x=0;x<nx;x++){
        const a=z*(nx+1)+x, b=a+nx+1;
        ids[k++]=a;ids[k++]=b;ids[k++]=a+1;
        ids[k++]=b;ids[k++]=b+1;ids[k++]=a+1;
      }
      grids.set(key,new T.BufferAttribute(ids,1));
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(grids.get(key));
    const position=new T.BufferAttribute(new Float32Array(count*3),3);
    const normal=new T.BufferAttribute(new Float32Array(count*3),3);
    const uv=new T.BufferAttribute(new Float32Array(count*2),2);
    geo.setAttribute('position',position);
    geo.setAttribute('normal',normal);
    geo.setAttribute('uv',uv);
    for(let z=0,k=0;z<=nz;z++)for(let x=0;x<=nx;x++,k++){
      const a=i+x*stride,b=j+z*stride,n=b*cols+a;
      position.setXYZ(k,x0+4*a,heights[n],z0+4*b);
      uv.setXY(k,4*a/width,1-4*b/depth);
      const dx=heights[n-1]-heights[n+1]||0,dz=heights[n-cols]-heights[n+cols]||0;
      const inv=1/Math.sqrt(dx*dx+64+dz*dz);
      normal.setXYZ(k,dx*inv,8*inv,dz*inv);
    }
    for(const fine of fines)if(fine.over(i,j,nx*stride,nz*stride))geo.setIndex(fine.keep(geo));
    cutTerrain(T,geo,data.cuts);
    const mesh=new T.Mesh(geo,mat);
    mesh.receiveShadow=true;
    scene.add(mesh);
  }
}

function facade(){
  const tex=paint(384,384,c=>{
    c.fillStyle='#f6ece3';c.fillRect(0,0,384,384);
    for(let y=0;y<128;y++){
      c.fillStyle='#aba399';c.fillRect(0,y*3,384,.45);
      for(let i=-1;i<48;i++){
        const x=i*8+(y%2)*4;
        c.fillStyle='#723c1d'+['0d','19','05','20','0a'][Math.abs(i*13+y*31)%5];
        c.fillRect(x,y*3,7.5,2.8);
        c.fillStyle='#ada6a0';c.fillRect(x,y*3,.45,2.8);
      }
    }
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const x=i*128,y=j*128;
      c.fillStyle='#38231647';c.fillRect(x+16,y+24,96,88);
      c.fillStyle='#fff7df';c.fillRect(x+19,y+16,90,91);
      c.fillStyle='#898787';c.fillRect(x+26,y+22,76,86);
      const sky=c.createLinearGradient(0,y+18,0,y+110);
      sky.addColorStop(0,'#9dc6e2');sky.addColorStop(.45+j*.09,'#537395');sky.addColorStop(1,'#273a53');
      c.fillStyle=sky;c.fillRect(x+30,y+24,68,79);
      if((j*3+i)%4===1){
        c.fillStyle='#cec4ad';c.fillRect(x+30,y+24,68,21+i*14);
        c.fillStyle='#aa9e87';
        for(let k=0;k<21+i*14;k+=4)c.fillRect(x+30,y+24+k,68,1);
      }
      c.fillStyle='#ede8dc';c.fillRect(x+62,y+24,3,80);c.fillRect(x+30,y+58,68,3);
      c.fillRect(x+21,y+104,86,6);
    }
  });
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  return tex;
}

export function facades(group,block,material){
  const vertex=[],uv=[],colors=[],faces=[];
  const v=(x,y,z,u,w,c)=>{
    vertex.push(x,y,z);uv.push(u,w);colors.push(c.r,c.g,c.b);
  };
  const roof=new T.Color('#676771');
  // The regional survey has no wall colour for most detached houses.
  // Keep their inferred siding colours separate from the data.
  const siding=['#ece2ce','#d4d5cc','#adbfcb','#c6b296','#a29479','#e3d6bb','#bec5ac'];
  for(const b of block){
    const {ring,base,height,gable}=b;
    const high=base+(gable?gable[1]:height),low=base-2;
    const seed=Number(b.id.split('_')[1])||0;
    const colour=b.kind==='house'?siding[seed%siding.length]:b.color;
    const c=new T.Color(colour||'#b8917c').lerp(new T.Color('#ffffff'),.12);
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[a,d]=ring[(i+1)%ring.length];
      const w=Math.max(1,Math.round(Math.hypot(x-a,z-d)/3.9))/3;
      const h=(high-low)/(b.kind==='house'?9.45:10.8);
      const k=vertex.length/3;
      v(x,low,z,0,-h,c);v(a,low,d,w,-h,c);v(a,high,d,w,0,c);v(x,high,z,0,0,c);
      faces.push(k,k+1,k+2,k,k+2,k+3);
    }
    if(gable){
      const [axis,,rise]=gable;
      const [a,b,c1,d]=Array.from({length:4},(_,i)=>ring[(axis+i)%4]);
      const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
      const e=mid(a,b),f=mid(c1,d);
      const panel=(corners,tint)=>{
        const k=vertex.length/3;
        for(const p of corners)v(p[0],high+(p===e||p===f?rise:0),p[1],.006,.04,tint);
        faces.push(k,k+1,k+2);
        if(corners.length===4)faces.push(k,k+2,k+3);
      };
      panel([a,b,e],c);
      panel([c1,d,f],c);
      panel([a,e,f,d],roof);
      panel([e,b,c1,f],roof);
      continue;
    }
    const k=vertex.length/3;
    for(const [x,z] of ring)v(x,high,z,.006,.04,roof);
    const tris=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]);
    for(const [a,b,c] of tris)faces.push(k+c,k+b,k+a);
  }
  const geo=new T.BufferGeometry().setIndex(faces);
  geo.setAttribute('position',new T.Float32BufferAttribute(vertex,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);
}

export function districts(scene,data,world,exclude,low,ownForest=true,library=null){
  const material=library?null:new T.MeshLambertMaterial({map:facade(),side:T.DoubleSide,vertexColors:true});
  const lamps={value:0};
  if(material)material.onBeforeCompile=s=>{
    s.uniforms.lamps=lamps;
    s.fragmentShader='uniform float lamps;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 paint=texture2D(map,vMapUv).rgb;
      float glass=smoothstep(.018,.05,paint.b-paint.r);
      diffuseColor.rgb=mix(diffuseColor.rgb*paint,paint,glass);
    `).replace('#include <emissivemap_fragment>',`
      vec2 room=floor(vMapUv*3.);
      float lit=step(.68,fract(dot(room,vec2(.382,.243))));
      totalEmissiveRadiance+=glass*mix(vec3(.11,.17,.21),lit*vec3(.93,.57,.23),lamps);
    `);
  };
  const leaves=ownForest?leafAtlas():null;
  const leaf=new T.MeshLambertMaterial({map:leaves,side:T.DoubleSide,alphaTest:.43});
  const bark=new T.MeshLambertMaterial({color:'#493d33'});
  const plane=new T.PlaneGeometry(1,1),trunk=new T.CylinderGeometry(.45,1,1,5,1,true);
  const groups=new Map(),span=low?256:512;
  const region=(x,z)=>{
    const i=Math.floor(x/span),j=Math.floor(z/span),id=100*i+j;
    if(!groups.has(id))groups.set(id,{x:span*(i+.5),z:span*(j+.5),trees:[],buildings:[],group:new T.Group()});
    return groups.get(id);
  };
  for(const b of data.outside)if(!b.open&&!exclude.has(b.id))region(...b.ring[0]).buildings.push(b);
  if(ownForest)for(const p of data.forest)region(...p).trees.push(p);
  const temp=new T.Object3D(),color=new T.Color();
  const updateEmory=library?buildEmoryDistricts(scene,groups,world,low,library):null;
  for(const {group,trees,buildings} of groups.values()){
    if(buildings.length&&!library)facades(group,buildings,material);
    if(trees.length){
      const trunks=new T.InstancedMesh(trunk,bark,trees.length);
      const crowns=new T.InstancedMesh(plane,leaf,trees.length*5);
      let i=0;
      for(const [x,z,h,r] of trees){
        const y=world.heightAt(x,z),rad=Math.min(.28,h*.016);
        temp.position.set(x,y+h*.33-.1,z);temp.rotation.set(0,0,0);temp.scale.set(rad,h*.72,rad);
        temp.updateMatrix();trunks.setMatrixAt(i,temp.matrix);
        for(let j=0;j<5;j++){
          const a=i*1.39+j*2.4;
          temp.position.set(x+Math.sin(a)*r*.36,y+h*(.55+j*.055),z+Math.cos(a)*r*.36);
          temp.rotation.set((j-2)*.31,a,Math.sin(i+j)*.3,'YXZ');
          temp.scale.set(r*(1.84-.075*j),h*.59,1);temp.updateMatrix();
          crowns.setMatrixAt(i*5+j,temp.matrix);
          crowns.setColorAt(i*5+j,color.setHSL((i%5)*.027+.045,.42+(i%3)*.093,.30+j*.044));
        }
        i++;
      }
      trunks.castShadow=crowns.castShadow=crowns.receiveShadow=true;
      group.add(trunks,crowns);
    }
    scene.add(group);
  }
  return (eye,season,night)=>{
    lamps.value=night;
    updateEmory?.(night);
    leaf.color.set(['#dcffda','#a0ed92','#ffee9e','#c9b79e'][season]);
    leaf.alphaTest=season===3?.85:.43;
    for(const {x,z,group} of groups.values())group.visible=(eye.x-x)**2+(eye.z-z)**2<(low?720:sight.landmark)**2;
  };
}
