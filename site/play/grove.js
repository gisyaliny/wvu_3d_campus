import * as T from './vendor/three.module.min.js';
import {paint} from './architecture.js';
import {sight} from './params/lens.js';
import {foliageLight} from './scenery-assets.js';
import {treeBudget,treeForm,treeLevels,leafTints} from './params/scenery.js';

// The long-distance cards use the corresponding model's front and overhead bakes.
// Project just the trunk triangles for the winter silhouette, with the same root.
function distantModel(library,i,bare){
  const {height:h,radius:r,pictures,models}=library;
  const map=paint(256,bare?256:512,c=>{
    if(!bare){
      c.drawImage(pictures['crown'+i+'_0'],0,0);
      c.drawImage(pictures['crown'+i+'_75'],0,256);
      return;
    }
    const trunk=models['tree'+i][0].geometry,p=trunk.attributes.position;
    c.fillStyle='#655141';
    for(let j=0;j<trunk.index.count;j+=3){
      c.beginPath();
      for(let k=j;k<j+3;k++){
        const a=trunk.index.getX(k);
        c.lineTo(128+128*p.getX(a)/r,256-256*p.getY(a)/h);
      }
      c.fill();
    }
  });
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:bare?.15:.28});
  foliageLight(mat);
  const pos=[],uv=[],normals=[],index=[];
  function card(points,y0,y1){
    const b=pos.length/3;
    pos.push(...points);uv.push(.004,y0,.996,y0,.996,y1,.004,y1);
    for(let j=0;j<4;j++)normals.push(0,1,0);
    index.push(b,b+1,b+2,b,b+2,b+3);
  }
  const v=bare?.004:.504;
  card([-r,0,0,r,0,0,r,h,0,-r,h,0],v,.996);
  card([0,0,-r,0,0,r,0,h,r,0,h,-r],v,.996);
  if(!bare)card([-r,.61*h,r,r,.61*h,r,r,.61*h,-r,-r,.61*h,-r],.004,.496);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setIndex(index);
  return {geometry,material:mat};
}

const cell=128;
export function treeIndex(trees){
  const cells=new Map();
  for(const t of trees){
    const id=Math.floor(t[0]/cell)+Math.floor(t[1]/cell)*1024;
    if(!cells.has(id))cells.set(id,[]);
    cells.get(id).push(t);
  }
  let last=new Set();
  return (eye,budget)=>{
    const {x,y,z}=eye,{count,close,horizon}=budget,near=[],far=[];
    for(let i=Math.floor((x-horizon)/cell);i<=Math.floor((x+horizon)/cell);i++)
    for(let j=Math.floor((z-horizon)/cell);j<=Math.floor((z+horizon)/cell);j++){
      for(const t of cells.get(i+1024*j)||[]){
        const d=(t[0]-x)**2+(t[1]-z)**2;
        if(d>=horizon*horizon)continue;
        const distance=d+(Math.max(0,y-t[4]-t[2]))**2;
        const priority=distance*(last.has(t)?.74:1);
        if(priority<close*close)near.push({t,priority});
        else far.push(t);
      }
    }
    near.sort((a,b)=>a.priority-b.priority);
    for(let j=count;j<near.length;j++)far.push(near[j].t);
    last=new Set(near.slice(0,count).map(q=>q.t));
    return {near:last,far};
  };
}

// Every tree past the moving budget, as static cards in 512 m tiles. The vertex
// stage drops the ones inside it, so the two sets meet without a gap or overlap.
function horizonTrees(scene,inventory,lib){
  const eye={value:new T.Vector2()},radius={value:0},tiles=new Map();
  const kinds=[0,1,2].map(i=>[false,true].map(bare=>{
    const {geometry,material}=distantModel(lib,i,bare),lit=material.onBeforeCompile;
    material.onBeforeCompile=(s,r)=>{
      lit.call(material,s,r);
      Object.assign(s.uniforms,{treeEye:eye,treeRadius:radius});
      s.vertexShader='uniform vec2 treeEye;uniform float treeRadius;\n'+s.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\nif(distance(instanceMatrix[3].xz,treeEye)<treeRadius)gl_Position=vec4(0.,0.,-2.,1.);');
    };
    material.customProgramCacheKey=()=>'grove-horizon';
    return {geometry,material};
  }));
  for(const t of inventory){
    const i=Math.floor(t[0]/512),j=Math.floor(t[1]/512),id=i+j*1024;
    if(!tiles.has(id))tiles.set(id,{x:i*512+256,z:j*512+256,trees:[],season:-1,meshes:[]});
    tiles.get(id).trees.push(t);
  }
  const o=new T.Object3D(),color=new T.Color();
  function plant(tile,season){
    for(const m of tile.meshes){scene.remove(m);m.dispose();}
    const sets=new Map();
    for(const t of tile.trees){
      const form=treeForm(t[0],t[1],t[5]),bare=season===3&&form.hue!==4&&form.hue!==5;
      const kind=kinds[form.model][+bare];
      if(!sets.has(kind))sets.set(kind,[]);
      sets.get(kind).push([t,form,bare]);
    }
    tile.meshes=[...sets].map(([{geometry,material},rows])=>{
      const mesh=new T.InstancedMesh(geometry,material,rows.length);
      rows.forEach(([[x,z,h,r,y],{angle,hue},bare],i)=>{
        o.position.set(x,y-.06,z);o.rotation.y=angle;o.scale.set(r/lib.radius,h/lib.height,r/lib.radius);o.updateMatrix();
        mesh.setMatrixAt(i,o.matrix);
        mesh.setColorAt(i,bare?color.set('white'):color.fromArray(leafTints[season][hue%leafTints[season].length]));
      });
      mesh.name='Grove / horizon';mesh.computeBoundingSphere();scene.add(mesh);
      return mesh;
    });
    tile.season=season;
  }
  return (at,{horizon},season)=>{
    eye.value.set(at.x,at.z);radius.value=horizon;
    for(const tile of tiles.values()){
      const dx=Math.abs(at.x-tile.x),dz=Math.abs(at.z-tile.z);
      const show=Math.hypot(dx+256,dz+256)>horizon&&Math.hypot(dx,dz)<sight.landmark;
      if(show&&tile.season!==season)plant(tile,season);
      for(const m of tile.meshes)m.visible=show;
    }
  };
}

export function grove(scene,data,world,low,lib){
  // R45 photo checks 6403 and 2089, remove two LiDAR returns obscuring the facades.
  const inventory=data.trees.filter(([x,z])=>!(x===55.75&&z===-87.75||x===-1577&&z===-1091)).map(([x,z,h,r,colour])=>[x,z,h,r,world.heightAt(x,z),colour]);
  for(const [x,z,h,colour] of world.garden)inventory.push([x,z,h,h*.34,world.heightAt(x,z),colour]);
  const query=treeIndex(inventory);
  const groups=[];
  function batch({geometry,material},name,limit){
    const mesh=new T.InstancedMesh(geometry,material,limit);
    mesh.name='Grove / '+name;
    mesh.count=0;mesh.castShadow=mesh.receiveShadow=true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.setColorAt(0,new T.Color());
    groups.push(mesh);scene.add(mesh);return mesh;
  }
  const variants=[0,1,2].map(i=>{
    const [stem,foliage]=lib.models['tree'+i];
    return {stem:batch(stem,'branches '+i,treeLevels.high.count),
      leaves:batch(foliage,'leaves '+i,treeLevels.high.count),
      summer:batch(distantModel(lib,i,false),'crown '+i,4096),
      winter:batch(distantModel(lib,i,true),'bare '+i,4096)};
  });
  const o=new T.Object3D(),color=new T.Color(),white=new T.Color();
  const skyline=low?null:horizonTrees(scene,inventory,lib);
  function put(mesh,tint){
    if(mesh.count===mesh.instanceMatrix.count)throw Error('Tree budget exhausted');
    mesh.setMatrixAt(mesh.count,o.matrix);mesh.setColorAt(mesh.count++,tint);
  }
  let previous,level;
  const last=new T.Vector3();
  return (eye,season,quality)=>{
    const budget=treeBudget(quality,low);
    if(season===previous&&level===budget&&last.distanceToSquared(eye)<25)return;
    last.copy(eye);previous=season;level=budget;
    const {near,far}=query(eye,budget);
    for(const mesh of groups)mesh.count=0;
    const palette=leafTints[season];
    function plant([x,z,h,r,y,colour],close){
      const {model,angle,hue}=treeForm(x,z,colour);
      const row=variants[model],bare=season===3&&hue!==4&&hue!==5;
      o.position.set(x,y-.06,z);o.rotation.y=angle;
      o.scale.set(r/lib.radius,h/lib.height,r/lib.radius);o.updateMatrix();
      color.fromArray(palette[hue%palette.length]);
      if(close){
        put(row.stem,white);
        if(!bare)put(row.leaves,color);
      }else put(bare?row.winter:row.summer,bare?white:color);
    }
    for(const tree of near)plant(tree,true);
    for(const tree of far)plant(tree,false);
    skyline?.(eye,budget,season);
    for(const mesh of groups){
      mesh.visible=!!mesh.count;
      if(!mesh.count)continue;
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
      mesh.computeBoundingSphere();
    }
  };
}
