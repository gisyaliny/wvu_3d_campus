// Campus survey geometry. Each record overrides only the measured components.
// Vertical coordinates are absolute. Facade family and pitch are estimates.
import {roofs58} from './params/roofs58.js';
import {halls17} from './params/campus17.js';
import {envelope19} from './params/campus19.js';
import {r31Inversions} from './params/r31-inversions.js';
import {decodeR32} from './params/r32-inversions.js';
import {wallGrid,trimRange} from './params/finish20.js';
import {lod22,throughMiddle,shared} from './params/lod22.js';
import {halls47,doors47} from './params/halls47.js';
import {roofs47} from './params/roofs47.js';
import {chimney,cladding,dormer,fittings,panelDoor,portico,rollDoor,towerStep,towerWall} from './halls47.js';
import {arnoldFront} from './arnold20.js';
import {clinicFront} from './clinic67.js';
import {arnoldStep} from './params/arnold20.js';
import * as T from './vendor/three.module.min.js';

const shadow=0x474441,stone=0xcfc5b5,iron=0x38424a,sheet=0x888b88;
const tint={clinic:0xe1d6c7,research:0xd5cbc0,garage:0xbcb6aa,office:0xc3b29d,
  gym:0xa5978b,glasshouse:0x868c85,utility:0xb6ada0,heritage:0xe4c7ba,residence:0xf5ddce};
const masonry=new Set(['heritage','academic','residence','house']);
const metal=new Set(['glasshouse','utility','gym']);
const masonryTone=0xf9e3d8;

// Window reveals are batched by neighbourhood. Distant elevations retain
// their openings and sills, without drawing the sub-decimetre joinery.
export function facadeTrim(scene,low,lots){
  const tiles=new Map();
  const frame=(b,near=false)=>{
    const [x,z]=b.ring[0],span=near?lod22.nearTile:lod22.midTile,key=[near,Math.floor(x/span),Math.floor(z/span)].join(':');
    if(!tiles.has(key))tiles.set(key,{p:[],c:[],index:[],near});
    const tile=tiles.get(key),{p,c,index:i}=tile,color=new T.Color();
    return (a,b,c1,d,tint)=>{
      color.set(tint);
      const n=p.length/3;
      lots?.push(tile,6,near?0:throughMiddle,near?'returns':'joinery');
      i.push(n,n+1,n+2,n,n+2,n+3);
      p.push(...a,...b,...c1,...d);
      for(let j=0;j<4;j++)c.push(color.r*255,color.g*255,color.b*255);
    };
  };
  const finish=()=>{
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const meshes=[];
    for(const tile of tiles.values()){
      const {p,c,index:i,near}=tile;
      if(!i.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true));
      g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere();
      const mesh=new T.Mesh(g,material);
      mesh.name=near?'Campus / sill returns':'Campus / joinery';mesh.receiveShadow=true;
      mesh.userData.range=trimRange[low?'compact':'desktop'][near?0:1];
      scene.add(mesh);
      if(lots)lots.attach(g,tile,mesh);
      else meshes.push(mesh);
      tile.p=tile.c=tile.index=null;
    }
    tiles.clear();
    return eye=>{
      if(!eye)return;
      for(const mesh of meshes){
        const sphere=mesh.geometry.boundingSphere;
        mesh.visible=eye.distanceToSquared(sphere.center)<(sphere.radius+mesh.userData.range)**2;
      }
    };
  };
  return {frame,finish};
}

function platforms(k,base,caps,band){
  for(const [top,,ring] of caps){
    if(top-base<.35)continue;
    k.roof(ring,top,0x868680);
    for(let j=0;j<ring.length;j++){
      const f=k.edge(ring,j),a=f.width/2,p=f.point;
      k.quad('plain',p(-a,base-.04),p(a,base-.04),p(a,top),p(-a,top),sheet);
      band(throughMiddle,'roof');
      k.quad('plain',p(-a,top-.16,.032),p(a,top-.16,.032),p(a,top,.032),p(-a,top,.032),shadow);
      band(shared,'roof');
    }
  }
}

function portal(f,u,y,w,main,metallic,band){
  const h=main?2.82:2.55,d=.115,p=f.point,box=f.box;
  // Glass doors below a transom, jambs, push bars and a stone threshold.
  box(u,y+h*.5,.02,w,h,.12,iron);
  for(const s of [-1,1]){
    box(u+s*w*.242,y+1.19,d,w*.43,1.96,.052,0x38515c);
    box(u+s*(w*.5+.058),y+h*.5,.11,.12,h,.27,metallic?iron:stone);
    band(0,'entry');
    box(u+s*w*.24,y+1.03,.178,w*.4,.057,.036,0xc3bfb3);
    box(u+s*.083,y+1.07,.21,.036,.43,.049,0xd2ccbd);
    band(shared,'entry');
  }
  box(u,y+2.18+(h-2.25)*.5,d,w-.14,h-2.25,.07,0x506875);
  box(u,y+.038,.115,w+.31,.078,.334,stone);
  box(u,y+h+.076,.18,w+.34,.151,.4,metallic?sheet:stone);
  if(main){
    box(u,y+h+.22,.68,w+.74,.19,1.52,0x45494a);
    band(throughMiddle,'entry');
    box(u,y+h+.25,1.45,w+.8,.118,.07,0x757679);
    for(const s of [-1,1])box(u+s*w*.38,y+h+.103,.93,.28,.044,.205,0xf5e8d3);
  }
}

// Each face retains its own slope. Clip at the footprint rather than bridging
// re-entrant corners. Only the shared, vertical sides of stepped wings are solid.
function roofCorners(face){
  const kept=face.filter(([x,y,z],i)=>{
    const [a,b,c]=face[(i+face.length-1)%face.length],[u,v,w]=face[(i+1)%face.length];
    const X=u-a,Y=v-b,Z=w-c,d=X*X+Y*Y+Z*Z;
    const t=((x-a)*X+(y-b)*Y+(z-c)*Z)/d;
    return !(t>0&&t<1)||Math.hypot(x-a-X*t,y-b-Y*t,z-c-Z*t)>lod22.inline;
  });
  return kept.length>=3?kept:face;
}
function cover19(k,ring,top,spec,garage,band,tower=()=>false,tile=0xbab9bc,flat=0x898b88){
  if(!spec?.faces.length){
    k.roof(ring,top,garage?0xa4a19c:0x767876);
    return;
  }
  const pitched=spec.style!=='tiers';
  function emit(face){
    const xy=face.map(([x,,z])=>new T.Vector2(x,z));
    const slope=pitched&&(spec.style!=='wings'||face.some(v=>Math.abs(v[1]-face[0][1])>.01));
    const corners=T.ShapeUtils.triangulateShape(xy,[]);
    for(const [a,b,c] of corners){
      const uv=i=>[face[i][0]/2,face[i][2]/2];
      k.tri(slope?'slate':'plain',face[c],face[b],face[a],slope?tile:flat,uv(c),uv(b),uv(a));
    }
  }
  for(const face of spec.faces){
    const outer=k.band&&spec.style==='tiers'?roofCorners(face):face;
    if(outer.length===face.length){emit(face);continue;}
    band(throughMiddle,'roof');emit(face);
    band(2,'roof');emit(outer);
    band(shared,'roof');
  }
  for(const [x,z,u,v,y,t] of spec.seams.filter(s=>!tower(s)))
    k.quad('plain',[x,y,z],[u,y,v],[u,t,v],[x,t,z],0x9e978b);
}
function* elevations(edges,spec,top){
  for(const [j,f] of edges.entries()){
    if(!spec?.cuts.length){yield [j,f,0,top,top];continue}
    let start=0;
    for(const [end,y,t,flat] of spec.cuts[j]){
      const offset=(start+end-1)*f.width/2;
      const width=(end-start)*f.width;
      const sub={...f.sub(offset,0,0),width};
      yield [j,sub,offset,y,t,flat];
      start=end;
    }
  }
}
function pavilion(b,world,k,roof,service){
  const ring=b.ring,base=world.groundAt||world.heightAt;
  k.roof(ring,roof,0x777976);
  for(let i=0;i<ring.length;i++){
    const f=k.edge(ring,i),a=f.width/2,p=f.point;
    const y=base(...ring[i]);
    f.box(0,roof-.12,0,f.width+.08,.24,.22,iron);
    if(service){
      const low=Math.min(y,base(...ring[(i+1)%ring.length]))-.4;
      k.quad('plain',p(-a,low),p(a,low),p(a,roof),p(-a,roof),0xb7b3a8);
      if(a>.78&&roof>y+2)for(let j=0;j<6;j++)f.box(0,y+1.35+j*.08,.033,1.16,.051,.11,iron);
    }else if(roof>y)f.post(-a,(y+roof)/2,0,.095,roof-y,iron);
  }
}
// Wall colours for the relief-only brick. Older records name them, R32 gives hex.
const bricks={red:0x96503f,brown:0x7b5746,tan:0xb89870,grey:0x8f8d88};
const brickTone=c=>bricks[c]??(typeof c==='string'&&c[0]==='#'?new T.Color(c).getHex():null);
const finishes={red:0xfae5db,brown:0xb99d90,tan:0xdec8a6,grey:0xb7b9b7,white:0xe7e5db};
function resolveTone(c,fallback){
  if(finishes[c])return finishes[c];
  if(typeof c==='string'&&c[0]==='#')return new T.Color(c).lerp(new T.Color('#ffffff'),.22).getHex();
  return fallback;
}
function isWhiteOrPale(c){
  if(c==='white')return true;
  if(typeof c!=='string'||c[0]!=='#')return false;
  const col=new T.Color(c),mx=Math.max(col.r,col.g,col.b),mn=Math.min(col.r,col.g,col.b);
  return mx>.66&&(mx-mn)<.11;
}
export function campusHall(b,world,k,trim){
  const record=envelope19[b.id]??halls17[b.id];
  if(!record)return false;
  const r32=decodeR32(b.id),r31=r31Inversions[b.id];
  const inv=r32?{
    floors:r32.floors||r31?.floors,
    skin:r32.material,
    color:r32.color,
    trim:r32.trim,
    roofStyle:r32.roof,
    roofColor:r32.roofColor,
    groundFloor:r32.ground,
    hasCanopy:r32.canopy,
    front:r32.front,
  }:r31;
  const [profile,fittedTop,mapped,extra]=record,look=halls47[b.id],pitched=roofs47[b.id],topLevel=pitched?.top??fittedTop;
  const doors=doors47[b.id]?[...mapped,...doors47[b.id]]:mapped;
  const spec=pitched?{...envelope19[b.id][3],...pitched,style:'wings',reuse:false}:envelope19[b.id]?.[3];
  const caps=spec?(spec.reuse?halls17[b.id][3]:[]):extra;
  const band=spec&&k.band?k.band:()=>{};
  if(spec&&profile)k.whole?.('envelope');
  band(shared,'roof');
  platforms(k,topLevel,caps,band);
  band(shared);
  if(!profile)return false;
  const [readFamily,baseLevels,basePitch,baseGlass]=profile,family=look?.family??readFamily,silver=metal.has(family);
  const pitch=look?.pitch??basePitch,glass=look?.glass??baseGlass;
  // R32 read a glazed ground floor or a stone plinth on some other halls.
  const shop=look?look.shop:r32?.ground==='storefront'&&[iron,0];
  const dress=look??(r32?.ground==='stone_plinth'?{base:[1,'stone',stone]}:null);
  const rawLevels=look?.levels??(inv?.floors&&b.id!==arnoldStep.id&&!['service','shelter','chapel','glasshouse'].includes(family)?inv.floors:baseLevels);
  // Some photo reads counted a single storey on halls far too tall for one.
  const lived=!look?.levels&&b.id!==arnoldStep.id&&['house','heritage','residence'].includes(family);
  // Photo reads counted a row of dormers as a storey. Measured eaves leave no room for it.
  const levels=Math.max(1,Math.min(lived?Math.max(rawLevels,Math.floor((topLevel-b.base)/4.2)):rawLevels,Math.floor((topLevel-b.base)/(pitched?2.6:2.15))));
  if(family==='service'||family==='shelter'){
    pavilion(b,world,k,topLevel,family==='service');return true;
  }
  const garage=family==='garage',research=['research','clinic','office'].includes(family);
  const old=family==='heritage'||family==='chapel',home=family==='residence'||family==='house';
  const ring=b.ring,spacing=(topLevel-b.base)/levels;
  const ground=world.groundAt||world.heightAt;
  const bottom=Math.min(b.base,...ring.map(pt=>ground(...pt)))-1.25;
  const detail=trim.frame(b),near=trim.frame(b,true);
  const edges=ring.map((_,i)=>k.edge(ring,i));
  const grid=wallGrid(edges,b.base);
  const vent=family==='utility'||family==='gym';
  band(shared,'roof');
  const tower=s=>!vent&&!garage&&family!=='chapel'&&towerStep(s);
  // Aerial colour first, then the street photograph unless it only caught the glare.
  const glimpse=pitched&&inv?.roofColor?.[0]==='#'?new T.Color(inv.roofColor).lerp(new T.Color('#ffffff'),.3):null;
  const tile=roofs58[b.id]??look?.roof??pitched?.tile??(glimpse&&Math.max(glimpse.r,glimpse.g,glimpse.b)<.7?glimpse.getHex():0xbab9bc);
  cover19(k,ring,topLevel,spec,garage,band,tower,tile,roofs58[b.id]);
  band(shared);
  // Finish of walls that no photograph describes one by one: towers, gables between roofs, dormers.
  const upper=()=>{
    const finish=look?.skin??spec.skin??inv?.skin;
    const brick=finish?finish==='brick':masonry.has(family);
    return {pane:look?.pane??0xd2dde0,
      skin:look?.skin??(brick?(brickTone(inv?.color)===null?'brick':'tonedBrick'):finish==='stone'||finish==='stucco'?finish:finish==='concrete'||finish==='archConcrete'?'archConcrete':finish?'siding':'plain'),
      tone:look?.tone??(brick?brickTone(inv?.color):null)??resolveTone(inv?.color??spec.color,brick?masonryTone:tint[family]??0xcbc9be)};
  };
  for(const seam of spec?.seams.filter(tower)??[])
    towerWall(seam,{k,faces:spec.faces,floor:spacing,pitch,glass,look,band,...upper()});
  if(pitched){
    const {skin,tone,pane}=upper();
    band(throughMiddle,'roof');
    for(const [a,b,c,d] of pitched.steps)k.quad(skin,a,b,c,d,tone,Math.hypot(b[0]-a[0],b[2]-a[2])/1.45,Math.max(d[1]-a[1],c[1]-b[1])/1.45);
    const siding=skin.endsWith('rick')||skin==='stone';
    for(const d of pitched.dormers)dormer(k,d,{skin:siding?'siding':skin,tone:siding?0xe9e5dc:tone,tile,pane,band});
    for(const c of pitched.stacks)chimney(k,c,skin.endsWith('rick')?tone:0x8d5b4a,band);
    band(shared);
  }
  if(inv?.roofStyle==='gable'&&!spec?.faces?.length&&ring.length===4&&!garage&&!vent){
    band(0,'roof');
    const longest=edges.reduce((best,e,i)=>e.width>edges[best].width?i:best,0);
    const [p0,p1,p2,p3]=Array.from({length:4},(_,i)=>[ring[(longest+i)%4][0],topLevel,ring[(longest+i)%4][1]]);
    const rise=Math.min(2.6,Math.max(1.2,edges[(longest+1)%4].width*.22));
    const q0=[(p0[0]+p3[0])*.5,topLevel+rise,(p0[2]+p3[2])*.5];
    const q1=[(p1[0]+p2[0])*.5,topLevel+rise,(p1[2]+p2[2])*.5];
    const sU=Math.hypot(p1[0]-p0[0],p1[2]-p0[2])/2.4;
    const sV=Math.hypot(q0[0]-p0[0],q0[2]-p0[2],rise)/2.4;
    const rTone=resolveTone(inv.roofColor,0x96999e);
    k.quad('slate',p0,p1,q1,q0,rTone,sU,sV);
    k.quad('slate',p3,p2,q1,q0,rTone,sU,sV);
    const gCol=resolveTone(inv.color||spec?.color,0xd9cfc2);
    k.tri('plain',p0,p3,q0,gCol);
    k.tri('plain',p2,p1,q1,gCol);
  }
  band(shared);
  const sided=e=>{const side=look?.sides?.[e[0]];return side?[...e,{...look,...side},{...dress,...side}]:[...e,look,dress];};
  for(const [j,f,offset,left,right,deck,look,dress] of elevations(edges,spec,topLevel).map(sided)){
    const roof=Math.min(left,right),stair=roof-bottom;
    const n=spec?.style==='tiers'||pitched?Math.max(1,Math.round((roof-b.base)/spacing)):levels;
    const floor=(roof-b.base)/n;
    const invFront=inv?.front?.[j];
    const [rawCols,rawFin,rawCol,rawTrim]=spec?.front[j]??[];
    const columns=look?.pitch?0:(rawCols>0)?rawCols:(invFront?.[0]??rawCols);
    const material=invFront?.[1]||rawFin||inv?.skin||spec?.skin;
    const color=invFront?.[2]||rawCol||inv?.color||spec?.color;
    const trimType=invFront?.[3]||rawTrim||inv?.trim;
    const paintedWhite=material==='brick'&&isWhiteOrPale(color);
    const brick=material?material==='brick'&&!paintedWhite:masonry.has(family)||old;
    const [faceSkin,faceTone]=look?.faces?.[j]??[];
    const skin=faceSkin??look?.skin??(paintedWhite?'stucco':brick?(brickTone(color)===null?'brick':'tonedBrick'):silver||material==='wood'||material==='siding'?'siding':material==='stone'?'stone':material==='stucco'?'stucco':material==='concrete'?'archConcrete':'plain');
    const tone=faceTone??look?.tone??(skin==='tonedBrick'?brickTone(color):null)??resolveTone(color,brick?masonryTone:tint[family]??0xcbc9be);
    const lintel=trimType==='white'?0xe9e5dc:trimType==='concrete'?0xa7a7a0:(typeof trimType==='string'&&trimType[0]==='#'?new T.Color(trimType).getHex():stone);
    const p=f.point,w=f.width,a=w/2,uv=grid(j,offset);
    if(w<.0001)continue;
    if(Math.abs(left-right)>.0001){
      const end=left>right?-a:a;
      const coords=skin.endsWith('rick')?[uv.vertex(-a,roof),uv.vertex(a,roof),uv.vertex(end,Math.max(left,right))]:
        [[0,0],[w/1.45,0],[(end+a)/1.45,Math.abs(left-right)/1.45]];
      k.tri(skin,p(-a,roof),p(a,roof),p(end,Math.max(left,right)),tone,...coords);
    }
    const grade=(u,d=.12)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
    if(b.id===arnoldStep.id&&j===arnoldStep.edge){
      const entry=doors.find(([edge,,rank])=>edge===j&&rank===4);
      if(!entry||Math.abs(w-edges[j].width)>.01)throw new Error('Arnold entrance registration changed');
      band(shared,'registered');
      arnoldFront({f,uv,bottom,roof,grade,k,entry});
      band(shared);
      continue;
    }
    let module=0;
    const flat=(l,r,y,t,key=skin,col=tone,d=0,plain=false)=>{
      if(t-y<.002||r-l<.002)return;
      if(dress&&!plain&&key===skin&&col===tone){
        for(const [L,R,Y,H,finish,color] of cladding(dress,[l,r,y,t],{a,bay:module,roof,floor,base:b.base,skin,tone}))
          flat(L,R,Y,H,finish,color,d,true);
        return;
      }
      k.quad(key,p(l,y,d),p(r,y,d),p(r,t,d),p(l,t,d),col,(r-l)/1.45,(t-y)/1.45,
        key.endsWith('rick')?uv.rect(l,r,y,t):null);
    };
    const entries=doors.filter(e=>e[0]===j).map(([idx,u,...meta])=>[idx,u-offset,...meta]);
    const pads=[];
    for(const [,u,rank,wide,shade] of entries){
      if(rank===4&&wide){
        const e=grade(u,.5)+.16;
        panelDoor(f,u,Math.max(grade(u)+.03,Math.min(e,grade(u)+.3)),wide,band);
        pads.push([u,.75,grade(u)+2.75]);
        continue;
      }
      if(rank===5){
        rollDoor(f,u,grade(u)+.02,wide,shade,band);
        pads.push([u,wide/2+.2,grade(u)+2.75]);
        continue;
      }
      const width=Math.min(2*(a-Math.abs(u))-.52,home?1.83:2.22);
      if(width<1.28)continue;
      // Project the full threshold, not just its centre, onto the hillside.
      // The candidate list contains mapped entries and inferred path ends only.
      const e=width/2+.15;
      const support=[grade(u-e),grade(u),grade(u+e),grade(u-e,.52),grade(u+e,.52)];
      const y=Math.max(...support)+.024,drop=y-Math.min(...support);
      if(y>roof-3.25)continue;
      band(shared,'entry');
      f.box(u,y-drop*.5-.06,.25,width+.31,drop+.12,.60,0xa39d93);
      portal(f,u,y,width,rank===0||rank===1&&w>7,silver||research,band);
      if(inv?.hasCanopy||inv?.groundFloor==='porch'){
        band(0,'entry');
        const hDoor=home?2.19:2.445;
        f.box(u,y+hDoor+.32,.48,width+.85,.10,.92,home?0xe5ddd3:iron);
      }
      band(shared);
      pads.push([u,width/2+.23,y+3.18]);
    }
    for(const [edge,u,...form] of look?.porticos??[])if(edge===j&&Math.abs(u-offset)<=a)
      portico(k,f,u-offset,Math.max(grade(u-offset),grade(u-offset,form[2])),roof,form,band);
    if(spec&&w>3){
      const low=Math.min(grade(-a),grade(a),grade(0));
      band(throughMiddle);
      flat(-a,a,low-.4,Math.min(roof-.3,low+.36),'plain',0x9e978f,.014);
      band(shared);
      if(home&&w>7&&left===right){
        const u=-a+.23,y=grade(u),h=roof-y-.28;
        if(h>.5){
          band(throughMiddle);
          f.post(u,y+h*.5,.093,.053,h,0x777371);
          band(0);
          for(let i=1;i<h;i+=2.6)f.box(u,y+i,.079,.142,.078,.13,iron);
          band(shared);
        }
      }
    }
    if(w<2.78||stair<3.24||floor<1.5){
      flat(-a,a,bottom,roof);
      continue;
    }
    const count=Math.max(1,Math.round(columns?columns*w/edges[j].width:w/pitch)),bay=w/count;
    module=bay;
    // Photographed houses have sashes near a metre wide, not picture windows.
    const body=Math.min(bay-.27,bay*glass,look?.glass?9:family==='house'||family==='heritage'?1.15:9)*.5;
    // Derive both cheaper mesh levels from the actual apertures of this
    // elevation. Neither a split wing nor a door can invent an extra window.
    const apertures=[];
    k.band?.(0);
    for(let i=0;i<count;i++){
      const u=-a+(i+.5)*bay;
      const g=Math.max(grade(u),grade(u-body),grade(u+body));
      let last=bottom;
      for(let m=n-1;m>=0;m--){
        const y=roof-(m+1)*floor;
        if(look?.blind||look?.only==='top'&&m)continue;
        const store=shop&&m===n-1,half=store?bay*.45:body,l=u-half,r=u+half;
        const sill=Math.max(y+floor*(store?.1:look?.tall?.[0]??(garage?.27:research?.188:.24)),g+.38);
        const reach=store?3.2:family==='house'||family==='heritage'?1.8:lived?2.3:99;
        const top=Math.min(sill+reach,y+floor*(store?.82:look?.tall?.[1]??(garage?.91:vent?.84:research?.86:family==='chapel'?.93:.795)));
        if(top-sill<.68||pads.some(([x,d,y])=>Math.abs(x-u)<half+d&&sill<y))continue;
        if(vent&&!look&&m>0&&i%3)continue;
        flat(u-bay/2,u+bay/2,last,sill);
        flat(u-bay/2,l,sill,top);flat(r,u+bay/2,sill,top);
        const depth=garage?-.42:old?-.184:-.115;
        const q=(s,y)=>p(s,y,depth);
        if(garage)flat(l,r,sill,top,'plain',0x30333a,depth);
        const paneUV=garage?null:k.windowUV(old?1:research?3:4);
        const paneTint=look?.pane??(research?0xc9d8e2:old?0xebd9c6:0xd2dde0);
        if(!garage)k.quad('pane',q(l,sill),q(r,sill),q(r,top),q(l,top),paneTint,1,1,paneUV);
        apertures.push([l,r,sill,top,paneUV,paneTint]);
        for(const t of [l,r])k.quad('plain',q(t,sill),p(t,sill),p(t,top),q(t,top),shadow);
        k.quad('plain',q(l,top),q(r,top),p(r,top),p(l,top),iron);
        k.quad('plain',q(l,sill),q(r,sill),p(r,sill),p(l,sill),stone);
        flat(l-.077,r+.077,sill-.084,sill,'plain',old||home?stone:sheet,.012);
        if(look?.shutters&&!store)for(const s of [l-.4,r+.08])flat(s,s+.32,sill,top,'plain',look.shutters,.02);
        if(look?.ptac&&!store&&bay>half*2+1.1)flat(r+.12,r+.82,sill,Math.min(top,sill+.95),'plain',0x4a4039,.02);
        if(old||trimType&&trimType!=='none')flat(l-.1,r+.1,top,top+.135,'plain',lintel,.018);
        const strip=(x,X,h,H,col)=>detail(p(x,h,-.042),p(X,h,-.042),p(X,H,-.042),p(x,H,-.042),col);
        if(garage){
          for(const band of [.22,.37,.52])strip(l,r,sill+band,sill+band+.044,sheet);
        }else{
          // A projecting stone drip edge, a darker underside and recessed
          // frame returns give the flat mid-distance sill a near silhouette.
          const L=l-.077,R=r+.077,finish=old||home?stone:sheet;
          near(p(L,sill,0),p(R,sill,0),p(R,sill-.012,.106),p(L,sill-.012,.106),finish);
          near(p(L,sill-.084,.106),p(R,sill-.084,.106),p(R,sill-.012,.106),p(L,sill-.012,.106),finish);
          near(p(L,sill-.084,.106),p(R,sill-.084,.106),p(R,sill-.084,0),p(L,sill-.084,0),shadow);
          for(const u of [L,R])near(p(u,sill-.084,0),p(u,sill-.084,.106),p(u,sill-.012,.106),p(u,sill,0),finish);
          near(q(l,top-.072),q(r,top-.072),p(r,top-.072,-.042),p(l,top-.072,-.042),0x202729);
          for(const s of [l,r-.042])strip(s,s+.042,sill,top,iron);
          strip(l,r,top-.072,top,iron);
          if(!old)strip(l,r,top-.53,top-.48,iron);
          if(!old&&half>.75)strip(u-.028,u+.028,sill,top,iron);
        }
        last=top;
      }
      flat(u-bay/2,u+bay/2,last,roof);
    }
    if(k.band){
      k.band(1);
      const wall=lod22.mediumWall,D=lod22.mediumPane;
      flat(-a,a,bottom,roof,skin,tone,wall);
      // Close the recessed mid-distance shell at corners and gable feet.
      for(const x of [-a,a])k.quad('plain',p(x,bottom),p(x,bottom,wall),p(x,roof,wall),p(x,roof),shadow);
      k.quad('plain',p(-a,roof),p(a,roof),p(a,roof,wall),p(-a,roof,wall),iron);
      for(const [l,r,y,t,uv,shade] of apertures){
        if(garage)flat(l,r,y,t,'plain',0x30333a,D);
        else k.quad('pane',p(l,y,D),p(r,y,D),p(r,t,D),p(l,t,D),shade,1,1,uv);
        const tint=old||home?stone:sheet,S=lod22.mediumSill;
        flat(l-.05,r+.05,y-.085,y,'plain',tint,S);
        k.quad('plain',p(l-.05,y,wall),p(r+.05,y,wall),p(r+.05,y,S),p(l-.05,y,S),tint);
      }
      k.band(2);
      flat(-a,a,bottom,roof);
      const rows=new Map();
      for(const [l,r,y,t] of apertures){
        const prev=rows.get(t);
        if(prev&&l-prev[1]<bay)prev[1]=r;
        else{
          if(prev)flat(...prev,'plain',garage?0x30333a:0x52626c,lod22.farWindow);
          rows.set(t,[l,r,y,t]);
        }
      }
      for(const row of rows.values())flat(...row,'plain',garage?0x30333a:0x52626c,lod22.farWindow);
      k.band(-1);
    }
    if(look){
      const step=spec&&k.band?k.band:()=>{};
      fittings(look,{f,k,flat,grade,band:step,w,a,n,bay,count,roof,floor,base:b.base});
    }else if(research||garage)for(let i=1;i<n;i++)flat(-a,a,roof-i*floor-.15,roof-i*floor+.06,'plain',garage?stone:sheet,.014);
    band(throughMiddle,'roof');
    if(pitched&&!deck){
      // The slope carries on past the wall. Extend it round the corners of the footprint only.
      const out=left===right?.45:.28,fall=left===right?.2:0,e=edges[j].width/2;
      const l=offset-a<.01-e?-a-out:-a,r=offset+a>e-.01?a+out:a;
      k.quad('slate',p(l,left+.02),p(r,right+.02),p(r,right-fall,out),p(l,left-fall,out),tile,(r-l)/2,.3);
      k.quad('plain',p(l,left-.16),p(r,right-.16),p(r,right-fall-.02,out),p(l,left-fall-.02,out),look?.fascia?.[1]??0xddd8cc);
    }
    if(left===right){
      flat(-a,a,roof-.32,roof-.12,'plain',brick?lintel:iron,.027);
      band(0,'roof');
      f.box(0,roof-.065,0,w+.03,.13,.24,brick?lintel:sheet);
      if(spec&&k.band){
        band(1,'roof');
        flat(-a,a,roof-.13,roof,'plain',brick?lintel:sheet,.12);
        k.quad('plain',p(-a,roof),p(a,roof),p(a,roof,.12),p(-a,roof,.12),brick?lintel:sheet);
      }
    }else k.quad('plain',p(-a,left-.14,.034),p(a,right-.14,.034),p(a,right,.034),p(-a,left,.034),lintel);
    band(shared);
  }
  if(b.id==='way_280940781')clinicFront(k,ring,ground,band);
  return true;
}
