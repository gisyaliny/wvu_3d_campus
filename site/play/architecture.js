import * as T from './vendor/three.module.min.js';
import { buildCircle, historic } from './halls.js';
import {corner,wesley,chemistry} from './params/wesley.js';
import {applyBake} from './finish.js';
import {reflectWeather,reflectDaylight} from './atmosphere.js';
import {beamStreet} from './params/beam-street.js';
import {buildBrooks} from './brooks.js';
import {frameBench} from './bench23.js';
import {downtown17} from './downtown17.js';
import {health17} from './health17.js';
import {evansdale17} from './evansdale17.js';
import {campusHall,facadeTrim} from './campus17.js';
import {wallGrid} from './params/finish20.js';
import {parcels} from './lot21.js';
import {throughMiddle,shared} from './params/lod22.js';
import {surfaceWeather} from './skin21.js';
import {roofField} from './shelter22.js';
import {finish21,detail21} from './params/look21.js';
import {halls17} from './params/campus17.js';
import {downtown18} from './downtown18.js';
import {evansdale18} from './evansdale18.js';
import {residence18} from './residence18.js';
import {health18} from './health18.js';
import {downtown19} from './downtown19.js';
import {health19} from './health19.js';
import {evansdale19} from './evansdale19.js';
import {summitHall} from './summit19.js';
import {campusRoofs} from './params/campus-roofs.js';
import {buildNorthHigh} from './north-high.js';
import {reynoldsWing} from './reynolds.js';
import {high485} from './params/front-yard.js';
import {highStreetFront} from './high485.js';

export function paint(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function tiles(size, draw) {
  const t=paint(size,size,draw);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}

function masonry(source,rand) {
  return tiles(source?.width||768,(c,w,h)=>{
    if (source) {
      c.filter='brightness(130%) saturate(93%)';
      c.drawImage(source,0,0,w,h);
      c.filter='none';
      c.fillStyle='#bb65552b';
      c.fillRect(0,0,w,h);
      return;
    }
    c.fillStyle='#cfaa95'; c.fillRect(0,0,w,h);
    for(let j=0;j<16;j++) for(let i=-1;i<6;i++) {
      c.fillStyle='hsl(12 41% '+(39+rand()*13)+'%)';
      c.fillRect(i*w/6+j%2*w/12,j*h/16,w/6-5,h/16-5);
    }
  });
}

// Share the calibrated tint and surface response across brick batches and the Crossing.
const brickMaps=new WeakMap();
export function brickSurface(library){
  if(!brickMaps.has(library))brickMaps.set(library,{
    map:masonry(library.pictures.brick),
    normalMap:library.texture('relief',false,true),normalScale:new T.Vector2(finish21.relief,finish21.relief),
    roughnessMap:library.texture('rough',false,true),roughness:finish21.dryRoughness
  });
  return brickMaps.get(library);
}

// Each atlas cell has a matched night mask. Blinds, frames and closed rooms stay dark.
const sashColumns=8, sashRows=6;
function windows(rand) {
  const cols=sashColumns, rows=sashRows, w=132, h=202;
  let lights;
  const glass=paint(cols*w,rows*h,c=>{
    lights=paint(cols*w,rows*h,n=>{
      n.fillStyle='black'; n.fillRect(0,0,w*cols,h*rows);
      for(let i=0;i<cols*rows;i++) {
        const kind=Math.floor(i/cols), x=w*(i%cols), y=h*kind;
        const modern=kind>=3;
        const shade=rand(), blind=rand()<.38 ? 17+rand()*83 : 0;
        c.save(); n.save();
        for(const ctx of [c,n]){ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();}
        const line=(u,v,a,b,color)=>{
          c.fillStyle=color; c.fillRect(x+u,y+v,a,b);
          n.fillStyle='black'; n.fillRect(x+u,y+v,a,b);
        };
        const gradient=c.createLinearGradient(0,y,30,y+h);
        gradient.addColorStop(0,modern?'#344b5f':'#243241');
        gradient.addColorStop(.13,shade>.5?'#83a6bf':'#607588');
        gradient.addColorStop(.56,shade>.33?'#567380':'#303947');
        gradient.addColorStop(1,modern?'#17324a':'#18262c');
        c.fillStyle=gradient; c.fillRect(x,y,w,h);
        if(i%3!==0) {
          const g=n.createLinearGradient(0,y,0,y+h);
          g.addColorStop(0,modern?'#fbefd2':shade>.55?'#ffdc99':'#ffb568');
          g.addColorStop(.68,shade>.55?'#eb9956':'#b77644');
          g.addColorStop(1,'#5b3726'); n.fillStyle=g; n.fillRect(x,y,w,h);
          if(modern) {
            n.fillStyle='#fff7dc'; n.fillRect(x+w*.18,y+42,w*.66,4);
          }
          n.fillStyle='#36241f5c';
          for(let j=0;j<6;j++)n.fillRect(x+rand()*w,y+h*(.69+rand()*.19),rand()*36+6,h*.32);
        }
        // Low-contrast, irregular silhouettes keep adjacent rooms distinct at eye level.
        const sky=y+h*(.15+shade*.39), slope=h*(shade*.24-.055), span=h*(.16+.45*shade);
        const wash=c.createLinearGradient(0,sky-slope,0,sky+span);
        wash.addColorStop(0,'#cfeafb00');wash.addColorStop(.22,'#cfeafb1d');wash.addColorStop(1,'#cfeafb00');
        c.fillStyle=wash;
        c.beginPath(); c.moveTo(x,sky); c.lineTo(x+w,sky-slope);
        c.lineTo(x+w,sky-slope+span); c.lineTo(x,sky+span); c.fill();
        const horizon=h*(.48+rand()*.28);
        c.fillStyle='#0d1e2c59';
        for(let j=0;j<4;j++)c.fillRect(x+j*w*.25,y+horizon+rand()*29,w*.28,h*.52);
        if(!modern||rand()<.5) {
          for(let j=0;j<38;j++) {
            c.fillStyle=j%2?'#25331f50':'#17241963';
            c.beginPath();c.arc(x+rand()*w,y+horizon+rand()*75,3+rand()*10,0,7);c.fill();
          }
        }
        if(blind) {
          line(0,0,w,blind,modern?'#8e9493':'#9b9585');
          for(let j=8;j<blind;j+=5)line(0,j,w,1,'#ccc7bb');
        }
        const frame=modern?'#242b33':kind===1?'#fbf0d9':'#dfd7bd';
        for(const j of [0,1]) {
          line(j*(w-7),0,7,h,frame);
          line(0,j*(h-7),w,7,frame);
        }
        const panes=[2,3,2,3,1,1][kind], tiers=[4,5,2,2,1,3][kind];
        for(let j=1;j<panes;j++)line(w*j/panes-1,0,kind===3?4:2,h,frame);
        for(let j=1;j<tiers;j++)line(0,h*j/tiers-2,w,j===Math.ceil(tiers/2)?5:2,frame);
        const edge=c.createLinearGradient(0,y,0,y+28);
        edge.addColorStop(0,'#060d18bb');edge.addColorStop(1,'#0d151d00');
        c.fillStyle=edge; c.fillRect(x,y,w,28);
        c.fillStyle='#17202f4a'; c.fillRect(x+4,y,7,h);
        c.fillStyle='#f7ede844'; c.fillRect(x+w-7,y,2,h);
        c.restore(); n.restore();
      }
    });
  });
  return {glass,lights};
}

function fabric(scene,shapes,source,library,lots) {
  let seed=123012;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const {glass,lights}=windows(rand);
  const brick=library?brickSurface(library):{map:masonry(source,rand)};
  const slate=tiles(512,(c,w,h)=>{
    c.fillStyle='#141c29'; c.fillRect(0,0,w,h);
    for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
      const x=i*64+(j%2)*32, y=j*32;
      c.fillStyle='hsl(209 18% '+(38+rand()*10)+'%)'; c.fillRect(x,y,62,30);
      c.fillStyle='#6d8095'; c.fillRect(x,y+29,62,1.5);
    }
  });
  const siding=tiles(256,(c,w,h)=>{
    c.fillStyle='#fff9ee'; c.fillRect(0,0,w,h);
    for(let j=0;j<16;j++){
      const y=j*16;
      c.fillStyle='#c1bcae'; c.fillRect(0,y,w,1);
      c.fillStyle='#dfddd3'; c.fillRect(0,y+1,w,2);
    }
  });
  const cc0=(mapKey,normKey,roughKey,scale=.48,roughness=.86)=>library?.pictures?.[mapKey]?{
    map:library.texture(mapKey,true,true),
    normalMap:library.texture(normKey,false,true),normalScale:new T.Vector2(scale,scale),
    roughnessMap:library.texture(roughKey,false,true),roughness,
  }:null;
  const styles={
    brick,
    // Same courses, but the vertex colour sets the brick's own colour, so buff
    // and orange walls no longer inherit the red of the source photograph.
    tonedBrick:{...brick},
    slate:cc0('roofTiles','roofTilesNormal','roofTilesRough',.58,.86)||{map:slate},
    plain:{},
    siding:cc0('woodSiding','woodNormal','woodRough',.44,.84)||{map:siding},
    stucco:cc0('stucco','stuccoNormal','stuccoRough',.22,.90)||{},
    stone:cc0('ashlar','ashlarNormal','ashlarRough',.46,.85)||{},
    archConcrete:cc0('archConcrete','archConcreteNormal','archConcreteRough',.34,.88)||{},
    pane:{map:glass,emissive:0xffffff,emissiveMap:lights,emissiveIntensity:0},
  };
  const batches={}, lit=[];
  let courtTubes;
  // The reflected horizon follows the eye. Keep the original window atlas
  // (including blinds and lights) and avoid an extra full scene render.
  const daylight={value:1};
  function reflectSky(shader){
    shader.uniforms.skyStrength=daylight;
    shader.fragmentShader='uniform float skyStrength;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        vec3 look=normalize(vViewPosition);
        vec3 skyRay=inverseTransformDirection(reflect(-look,normal),viewMatrix);
        float r=smoothstep(.03,.5,skyRay.y);
        float glancing=pow(1.-clamp(dot(look,normal),0.,1.),3.);
        vec3 glassSky=mix(vec3(.14,.18,.21),vec3(.25,.46,.69),r);
        float strength=(.046+.23*r+.31*glancing)*skyStrength;
        outgoingLight=mix(outgoingLight,glassSky,strength);
        #include <opaque_fragment>`);
  }
  const colors=new Map();
  function layer(key,settings) { styles[key]=settings; }
  function batch(key,tint) {
    const t=batches[key] ||= {p:[],uv:[],c:[],index:[]};
    if(!colors.has(tint))colors.set(tint,new T.Color(tint).toArray().map(c=>Math.round(c*255)));
    return t;
  }
  function tri(key,a,b,c,tint,ua=[0,0],ub=ua,uc=ua) {
    const t=batch(key,tint), color=colors.get(tint), i=t.p.length/3;
    lots.push(t,3);
    t.index.push(i,i+1,i+2);
    t.p.push(...a,...b,...c);
    if(key!=='plain')t.uv.push(...ua,...ub,...uc);
    t.c.push(...color,...color,...color);
  }
  // Share vertices across each flat face, never across its hard edges.
  function quad(key,a,b,c,d,tint,u=1,v=1,uv=null) {
    const t=batch(key,tint), color=colors.get(tint), i=t.p.length/3;
    lots.push(t,6);
    t.index.push(i,i+1,i+2,i,i+2,i+3);
    t.p.push(...a,...b,...c,...d);
    if(uv)t.uv.push(...uv(0,0),...uv(1,0),...uv(1,1),...uv(0,1));
    else if(key!=='plain')t.uv.push(0,0,u,0,u,v,0,v);
    t.c.push(...color,...color,...color,...color);
  }
  // Local u follows the footprint order (left from the street), depth faces outwards.
  function frame(x,z,angle) {
    const cs=Math.cos(angle), sn=Math.sin(angle);
    const point=(u,y,d=0)=>[x+u*cs+d*sn,y,z+u*sn-d*cs];
    function box(u,y,d,w,h,l,color,tilt=0){
      const tag=lots.instance(12);
      if(tag)shapes.trackInstance?.(tag);
      return shapes.box(...point(u,y,d),w,h,l,color,-angle,tilt);
    }
    function post(u,y,d,r,h,color){
      const tag=lots.instance(28);
      if(tag)shapes.trackInstance?.(tag);
      return shapes.post(...point(u,y,d),r,h,color);
    }
    function sub(u,d,a=0) {
      const [i,,j]=point(u,0,d);
      return frame(i,j,angle+a);
    }
    return {point,box,post,sub};
  }
  function edge(ring,i) {
    const [x,z]=ring[i], [a,b]=ring[(i+1)%ring.length];
    return {...frame((x+a)/2,(z+b)/2,Math.atan2(b-z,a-x)),width:Math.hypot(b-z,a-x)};
  }
  function roof(ring,y,tint) {
    const pts=ring.map(([x,z])=>new T.Vector2(x,z));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(pts,[])) {
      const p=i=>[ring[i][0],y,ring[i][1]];
      tri('plain',p(c),p(b),p(a),tint);
    }
  }
  function windowUV(style) {
    const i=Math.floor(rand()*sashColumns);
    return (x,y)=>[(i+.011+.978*x)/sashColumns,1-(style+.009+.982*(1-y))/sashRows];
  }
  function finish() {
    for(const [key,b] of Object.entries(batches)) {
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
      geo.setIndex(b.index);
      if(b.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
      geo.setAttribute('color',new T.Uint8BufferAttribute(b.c,3,true));
      geo.computeVertexNormals();
      const cc0Means={slate:[.475,1.25],siding:[.289,1.15],stucco:[.83,.85],stone:[.696,1.05],archConcrete:[.723,.95]};
      const hasCC0=key in cc0Means&&!!library?.pictures?.[key==='slate'?'roofTiles':key==='siding'?'woodSiding':key==='stone'?'ashlar':key];
      const physical=['brick','tonedBrick','brooksStone','stucco506','officeStone'].includes(key)||hasCC0;
      const Material=physical&&library?T.MeshStandardMaterial:T.MeshLambertMaterial;
      const mat=new Material({vertexColors:true,side:T.DoubleSide,...styles[key]});
      if(key==='pane'||key==='highGlass')mat.onBeforeCompile=reflectSky;
      if(key==='highGlass')reflectWeather(scene,mat);
      if(key==='pane')reflectDaylight(scene,mat);
      if(key==='tonedBrick')mat.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
          float course=dot(texture2D(map,vMapUv).rgb,vec3(.2126,.7152,.0722));
          diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))),diffuseColor.rgb,.74);
          diffuseColor.rgb*=clamp(.4+.6*course/.112,.5,1.45);
        `);
      };
      if(hasCC0){
        const [mean,gain]=cc0Means[key];
        mat.onBeforeCompile=s=>{
          s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
            vec3 c0=texture2D(map,vMapUv).rgb;
            float l0=dot(c0,vec3(.2126,.7152,.0722));
            diffuseColor.rgb*=clamp(1.+${gain.toFixed(2)}*(l0-${mean.toFixed(3)}),.66,1.32);
          `);
        };
      }
      if((key==='officeStone'||key==='brooksStone'||key==='stucco506')&&library){
        mat.map=library.concrete.map;
        mat.normalMap=library.concrete.normalMap;
        const stucco=key==='stucco506';
        mat.normalScale.setScalar(stucco?.08:.26);
        mat.onBeforeCompile=s=>{
          s.uniforms.grainStrength={value:stucco?.29:.88};
          s.fragmentShader='uniform float grainStrength;\n'+s.fragmentShader.replace('#include <map_fragment>',`
            vec3 grain=texture2D(map,vMapUv).rgb;
            vec3 rotated=texture2D(map,mat2(.72,.69,-.69,.72)*vMapUv*1.7).rgb;
            float luma=dot(mix(grain,rotated,.54),vec3(.213,.715,.072));
            diffuseColor.rgb*=1.+grainStrength*clamp(luma-.15,-.11,.13);
          `);
        };
      }
      if(key==='plain'||physical)surfaceWeather(scene,mat,key,scene.userData.rainFilm??{value:0});
      applyBake(library,key,geo,mat);
      const mesh=new T.Mesh(geo,mat);
      lots.attach(geo,b,mesh);
      // The kit outlives the build, and these source arrays held about 110 MB.
      b.p=b.uv=b.c=b.index=null;
      mesh.name='Architecture / '+key;
      mesh.castShadow=key!=='pane';
      mesh.receiveShadow=true;
      scene.add(mesh);
      if(key==='brooksTube')courtTubes=mat;
      else if(mat.emissiveMap)lit.push(mat);
    }
    return (nightAmount,weather)=>{
      daylight.value=1-T.MathUtils.clamp(nightAmount,0,1);
      // The surveyed overcast entrance (#5784) has its stair lights on.
      if(courtTubes) courtTubes.emissiveIntensity=Math.max((weather>=2?1.17:0),1.45*(1-daylight.value));
      for(const m of lit)m.emissiveIntensity=T.MathUtils.clamp(nightAmount,0,1)*1.45;
    };
  }
  return {rand,tri,quad,edge,roof,windowUV,finish,layer,band:lots.band,whole:lots.whole,
    bench:(...args)=>frameBench(scene,...args)};
}

// A gable follows the longer pair of sides on four-corner housing footprints.
// Complex outlines retain a flat cap so a roof never bridges an open courtyard.
function gable(k,ring,front,eave,rise,tone) {
  const mid=(p,q)=>[(p[0]+q[0])*.5,eave+rise,(p[2]+q[2])*.5];
  const [a,b,c,d]=Array.from({length:4},(_,i)=>{
    const [x,z]=ring[(front+i)%4]; return [x,eave,z];
  });
  const p=mid(a,d), q=mid(b,c);
  const spans=Math.hypot(b[0]-a[0],b[2]-a[2])/2.7;
  const runs=Math.hypot(p[0]-a[0],p[2]-a[2],rise)/2.7;
  k.quad('slate',a,b,q,p,tone,spans,runs);
  k.quad('slate',d,c,q,p,tone,spans,runs);
  k.tri('plain',a,d,p,'#b5a393');
  k.tri('plain',c,b,q,'#b5a393');
}

// Named secondary landmarks get distinct rhythms based on the local photo
// survey. A bay here is only a rendering unit. It does not mark a real room.
const profiles={
  way_1204559522:{front:9,rows:4,sash:4,pitch:2.98,glass:.68,mode:'reynolds'},
  way_154926873:{front:0,rows:3,sash:3,pitch:4.09,glass:.92,mode:'lair'},
  way_118545858:{front:8,rows:5,sash:5,pitch:2.99,glass:.55,mode:'wise'},
  way_154927057:{front:4,rows:6,sash:4,pitch:2.69,glass:.63,mode:'white'},
  way_117906318:{front:9,rows:5,sash:4,pitch:3.12,glass:.61,mode:'brooks'},
  way_117906331:{front:9,rows:4,sash:1,pitch:2.45,glass:.62,mode:'oglebay'},
  way_118537377:{front:0,rows:3,sash:5,pitch:3.06,glass:.53,mode:'field'},
  way_106856454:{rows:8,sash:4,pitch:2.72,glass:.62,mode:'knapp'},
  way_118536396:{rows:7,sash:3,pitch:4.48,glass:.78,mode:'science'},
  way_154927002:{rows:4,sash:2,pitch:3.46,glass:.61,mode:'armstrong'},
};
const glassTints=['#dfebf6','#ffffff','#d0dce6','#f7ede1'];
const limestone='#d6c5ad', flashing='#454955';
function lobby(f,x,ground,doorWidth,h,home,detail) {
  const panels=home?1:2, frame=home?'#643c2a':flashing;
  f.box(x,ground+h/2,.076,doorWidth,h,.179,frame);
  for(let i=0;i<panels;i++) {
    const w=doorWidth/panels;
    const u=x+(i-(panels-1)/2)*w;
    f.box(u,ground+h*.582,.178,w-.148,h*(home? .427:.698),.036,'#41566a');
    detail?.(0,'entry');
    f.box(u+(i?-.329:.329)*w,ground+1.08,.211,.034,.36,.034,'#ddc69b');
    detail?.(shared,'entry');
  }
  const trim=home?'#eee4da':limestone;
  for(const sign of [-1,1])f.box(x+sign*(doorWidth/2+.088),ground+h*.5,.088,.161,h,.24,trim);
  f.box(x,ground+h+.104,.281,doorWidth+.733,.177,.852,trim);
  f.box(x,ground+.071,.114,doorWidth+.479,.159,.462,'#9e9384');
}

function observatory(f,y,kit) {
  // White Hall's roof observatory. A second, shallow dome marks the planetarium.
  for(const [u,r,h,rise] of [[-21,2.14,1.72,2.14],[11,4.81,.87,2.53]]) {
    f.post(u,y+h/2,-9,r*1.089,h,'#747780');
    f.post(u,y+h,-9,r*1.134,.195,'#313945');
    const pt=(i,j)=>{
      const a=i*Math.PI/12, b=j*Math.PI/9, d=r*Math.cos(a);
      return f.point(u+d*Math.sin(b),y+h+rise*Math.sin(a),-9+d*Math.cos(b));
    };
    for(let j=0;j<18;j++) {
      const tint=j===0||j===17?'#919ba5':'#bfc6cb';
      for(let i=0;i<5;i++)kit.quad('plain',pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),tint);
      kit.tri('plain',pt(5,j),pt(5,j+1),pt(6,0),tint);
    }
  }
}

// The low lab wing has broad service louvers and uninterrupted mullions.
// Split at the setback, leaving the original full-height block at the rear.
function labWing(b,world,k){
  const {wing,roof,plant,cladding,base,head,piers,glazing,lights,vents}=chemistry;
  const ring=b.ring.slice(),[a,d]=ring.slice(3,5);
  const inset=(p,r)=>{
    const u=wing/Math.hypot(p[0]-r[0],p[1]-r[1]);
    return p.map((v,j)=>v+(r[j]-v)*u);
  };
  ring[3]=inset(a,ring[2]);ring[4]=inset(d,ring[5]);
  // A lower link abuts Clark. Only its outer finish spans the 0.6 m
  // collision margin so the two footprints never overlap.
  district({...b,ring:ring.slice(1,7),height:plant-b.base},world,k);
  const [l,r]=[ring[0],ring[7]].map(([x,z])=>[x-.68,z-.409]);
  const link=[l,ring[1],ring[6],r];
  k.roof(link,chemistry.linkRoof,'#86868a');
  for(const i of [0,2]){
    const {point:p,width:w}=k.edge(link,i),a=w/2,y=chemistry.linkRoof;
    k.quad('brick',p(-a,284),p(a,284),p(a,y),p(-a,y),'#f5dfcf',w/1.5,(y-284)/1.5);
    for(const v of [293.1,297.6]){
      k.quad('pane',p(-a+.54,v,.04),p(a-.54,v,.04),p(a-.54,v+2,.04),p(-a+.54,v+2,.04),'#b9c6cd',1,1,k.windowUV(3));
    }
  }
  const plan=[a,d,ring[4],ring[3]];
  k.roof(plan,roof,'#777984');
  for(let i=0;i<3;i++){
    const g=k.edge(plan,i===2?3:i),w=g.width,f=g.sub(-w/2,0),p=f.point;
    function band(l,r,b,t,d,color,key='plain',uv){
      k.quad(key,p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),color,(r-l)/1.47,(t-b)/1.47,uv);
    }
    band(0,w,282,roof,0,'#ffe2c8','brick');
    band(0,w,cladding,roof,.075,'#8c9298');
    for(let j=0;j<w;j+=.41)f.box(j,(cladding+roof)/2,.09,.018,roof-cladding,.024,'#717583');
    f.box(w/2,cladding,.114,w,.095,.118,'#d9d9da');
    for(const u of i===0?piers:[i===1?6.02:9.34]){
      f.box(u,291.64,.137,.57,17.85,.35,'#d2c6b0');
      f.box(u,300.23,.5,.68,.17,1.13,'#5a4c41');
      f.box(u,300.13,.78,.56,.07,.46,'#f9e8b8');
    }
    for(const u of i===0?glazing:[]){
      const left=u-1.51,right=u+1.51;
      band(left,right,base,head,.065,'#cce5ff','pane',k.windowUV(4));
      for(const y of [295.09,297.8])band(left,right,y,y+.65,.091,'#1d293e');
      for(const y of [base,...lights,head])f.box(u,y,.108,3.05,.056,.098,'#afb9be');
      for(const x of [left,u,right])f.box(x,(base+head)/2,.108,.063,head-base,.097,'#b7c1c5');
    }
    if(i===0){
      band(2.84,5.62,base,292.58,.036,'#743e36');
      band(w-2.65,w-.57,286,289.55,.05,'#412822');
    }
    const extent=i===0?1.23:1.72;
    for(const x of i===0?[1.45,4.21]:i===1?[3.78,8.36]:[7.14,11.41]){
      for(const [y,h] of vents){
        band(x-extent,x+extent,y,y+h,.062,'#321f22');
        const n=Math.floor(h/.14);
        for(let j=0;j<n;j++)f.box(x,y+(j+.5)*h/n,.09,2*extent,.052,.089,'#7c4340');
        f.box(x,y+h/2,.16,.046,h,.046,'#c3a898');
      }
    }
    if(i===1)for(const u of [12,15.02])for(const y of [293.93,297.36]){
      band(u-.59,u+.59,y,y+1.91,.05,'#e4e7df','pane',k.windowUV(5));
    }
  }
}

function district(b,world,k) {
  const {rand,quad,edge,roof,windowUV}=k;
  const {ring,base,height,floors,material}=b;
  const landmark=historic[b.id], profile=profiles[b.id]||{}, mode=profile.mode;
  const home=(b.kind==='house'||b.kind==='residential'||b.kind==='yes')&&height<=16&&ring.length<13;
  const school=b.kind==='university'||b.kind==='college'||mode;
  const brick=material==='brick', tint=new T.Color(b.color);
  const wallType=brick?'brick':material==='wood'||material==='metal'?'siding':material==='stone'?'stone':material==='stucco'?'stucco':material==='concrete'?'archConcrete':'plain';
  const tintColor=brick?tint.lerp(new T.Color('#fff7e8'),.71+rand()*.23):
    material==='stone'?new T.Color('#ede5d9'):tint;
  const tone=landmark?.name==='Stewart'?0xe3c598:landmark?.name==='Purinton'?0xc2b9a9:
    tintColor.offsetHSL(0,-.04,rand()*.12-.06).getHex();
  const roofColor=['#636367','#676f72','#575864','#727575','#4f5862'][Math.floor(rand()*5)];
  const peak=home && ring.length===4 && height>4 ? Math.min(height*.17,2.31) : 0;
  const end=b.id===high485.id?high485.roof:base+height-peak-(landmark?.pitch||0);
  const low=Math.min(base,...ring.map(([x,z])=>world.heightAt(x,z)))-2;
  if(mode==='brooks')return buildBrooks(k,ring,low,paint);
  // District houses use the same scheduler as the campus envelopes. Do not
  // simplify a named frontage, landmark, or an independently built roof.
  const ordinary=!landmark&&!mode&&!halls17[b.id]&&!campusRoofs[b.id]&&
    b.id!==high485.id&&b.id!=='way_154927093';
  const detail=ordinary?k.band:null;
  if(ordinary)k.whole('district');
  const levels=profile.rows||(landmark?Math.max(2,Math.round((end-base)/4.7)):
    Math.max(1,Math.min(floors,Math.round((end-base)/(school?3.55:2.9)))));
  const fh=(end-base)/levels, style=profile.sash??(landmark?0:home?2:school?(rand()>.5?1:3):Math.floor(rand()*4));
  const spacing=profile.pitch||((home?3:school?3.45:3.9)+rand()*.85);
  const coverage=profile.glass||((style===3 ? .7 : .46)+.09*rand());
  const edges=ring.map((_,i)=>edge(ring,i));
  const longest=edges.reduce((a,f)=>a.width>f.width?a:f);
  const principal=edges[profile.front]||longest;
  const grid=wallGrid(edges,base);
  const accent=mode==='knapp'?'#918a7d':mode==='reynolds'?'#c69475':limestone;
  if(mode==='reynolds')reynoldsWing(k,ring,low,end,roofColor);
  for(let face=0;face<edges.length;face++) {
    if(mode==='reynolds'&&face<10)continue;
    if(landmark?.faces.includes(face))continue;
    const f=edges[face], w=f.width, p=f.point, a=w/2;
    if(b.id===high485.id&&face===high485.face){
      highStreetFront(k,f,world,paint,low);
      continue;
    }
    const strip=(l,r,y,h,d,color)=>quad('plain',p(l,y,d),p(r,y,d),p(r,y+h,d),p(l,y+h,d),color);
    const atrium=mode==='lair'&&[0,1,19,21,22].includes(face);
    const round=mode==='wise'&&face<=4;
    const panel=mode==='white'||mode==='oglebay';
    const masonry=round?'ashlar':wallType;
    const scale=masonry==='ashlar'?2.35:1.36;
    const courses=grid(face);
    if(b.id==='way_154927093'&&face===beamStreet.hodges.edge){
      // West facade measured from the Beechurst median. Groups of large
      // rectangular lights alternate with pairs of narrower windows.
      const {groups,rows}=beamStreet.hodges;
      const wall=(l,r,y,h)=>quad('brick',p(l,y),p(r,y),p(r,h),p(l,h),
        0xf9e3d9,1,1,courses.rect(l,r,y,h));
      let base=low;
      for(const [j,y] of rows.entries()){
        const h=j===0?1.91:2.14,top=y+h/2;
        wall(-a,a,base,y-h/2);
        let left=-a;
        for(const [offset,width] of groups){
          const x=offset-a,l=x-width/2,r=x+width/2,d=-.142;
          wall(left,l,y-h/2,top);
          const n=width>3?3:1;
          quad('pane',p(l,y-h/2,d),p(r,y-h/2,d),p(r,top,d),p(l,top,d),
            j===0?0x937973:0xa5bacb,1,1,k.windowUV(4));
          for(const u of [l,r])f.box(u,y,-.066,.078,h,.223,0x292e37);
          for(let i=1;i<n;i++)f.box(l+i*width/n,y,d+.03,.045,h,.063,0x202b36);
          f.box(x,y+.23,d+.029,width,.053,.07,0x252e39);
          f.box(x,top,-.061,width+.076,.072,.226,0x463936);
          f.box(x,y-h/2,-.044,width+.132,.087,.278,0xafa294);
          left=r;
        }
        wall(left,a,y-h/2,top);base=top;
      }
      wall(-a,a,base,end);
      for(const y of [267.62,271.05,275.15,279.25,end-.25])
        f.box(0,y,.045,w,.083,.127,0x814b43);
      continue;
    }
    const curtain=atrium||mode==='reynolds'&&face===16;
    const recess=w>=1.5&&!curtain&&!round&&!panel&&mode!=='reynolds';
    const fill=(l,r,b,t,d=0)=>{
      if(r-l<.0001||t-b<.0001)return;
      quad(masonry,p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),round?'#eee6d7':tone,
        (r-l)/scale,(t-b)/scale,masonry==='brick'?courses.rect(l,r,b,t):null);
    };
    if(recess){
      k.band(1);fill(-a,a,low,end,-.065);
      if(ordinary){
        for(const x of [-a,a])quad('plain',p(x,low),p(x,low,-.065),p(x,end,-.065),p(x,end),tone);
        quad('plain',p(-a,end),p(a,end),p(a,end,-.065),p(-a,end,-.065),roofColor);
      }
      k.band(2);fill(-a,a,low,end);
      k.band(-1);
    }else fill(-a,a,low,end);
    if(w<1.5)continue;
    const count=Math.max(1,Math.round(w/spacing)), bay=w/count;
    const width=Math.min(bay-.204,bay*coverage);
    const entry=!landmark&&f===principal&&w>4;
    const doorIndex=Math.floor(count/2);
    if(mode==='reynolds'&&!curtain) {
      strip(-a,a,low,end-fh*3-low,.019,'#c0b29d');
      f.box(0,end-fh*3,.18,w,.332,.481,flashing);
    }
    // Thin vertical piers and a dark spandrel behind the glass define the
    // modern facades without a separate 3D frame for every ordinary window.
    if(curtain)strip(-a,a,low,end-low-.18,.022,'#272e37');
    for(let i=0;i<count;i++) {
      const x=-a+(i+.5)*bay;
      const [cx,,cz]=p(x,0,.144);
      const ground=world.heightAt(cx,cz);
      const door=entry&&i===doorIndex&&ground<end-2.694;
      if(door){
        detail?.(shared,'entry');
        lobby(f,x,ground,Math.min(home?1.09:2.527,bay-.388),home?2.19:2.445,home,detail);
        detail?.(shared);
      }
      if(door&&atrium) {
        f.box(x,ground+2.84,1.007,6.65,.375,2.12,'#203955');
        f.box(x,ground+2.724,2.072,6.57,.083,.047,'#e7b751');
        for(const side of [-1,1])f.post(x+side*2.532,ground+1.142,.45,.092,3.174,'#a0a4ab');
      }
      const accentBay=panel&&w>8&&i>0&&i<count-1&&
        (mode==='oglebay'?i%4!==0:Math.abs(i-count/2+.5)<2.071);
      if(accentBay)strip(x-bay/2,x+bay/2,ground-.7,end-ground+.342,.022,accent);
      if(curtain||mode==='knapp'||mode==='field'&&i%2===0) {
        const over=atrium? .363:.17;
        const tall=end-ground+.59;
        if(tall>0)f.box(x-bay/2+.067,ground-.59+tall/2,over*.5,atrium? .348:.193,tall,over,
          mode==='reynolds'?flashing:accent);
      }
      // The brick end wall of the Mountainlair is largely unperforated.
      if(mode==='lair' && face===2 && i>0 && i<count-1){
        if(recess){k.band(0);fill(x-bay/2,x+bay/2,low,end);k.band(-1);}
        continue;
      }
      let remaining=end;
      for(let j=0;j<levels;j++) {
        if(mode==='reynolds'&&!curtain&&j===levels-1)break;
        const y=end-(j+1)*fh;
        const ribbon=curtain||round&&j===0;
        const topGap=ribbon? .075:mode==='reynolds'? .16:.19;
        const upper=y+(1-topGap)*fh;
        if(upper<ground+.502||door&&upper<ground+3.316)break;
        const paneW=ribbon?bay-.321:width;
        const bottom=Math.max(ground+(door?2.994:.398),y+fh*(ribbon? .075:home? .31:mode==='reynolds'? .103:.214));
        if(upper-bottom<.49)continue;
        const l=x-paneW/2,r=x+paneW/2;
        const uv=windowUV(ribbon?3:style);
        const glassTint=glassTints[(i+j+face)%4];
        const windowAt=d=>quad('pane',p(l,bottom,d),p(r,bottom,d),p(r,upper,d),p(l,upper,d),glassTint,1,1,uv);
        if(recess){
          k.band(0);
          const d=-detail21.reveal;
          fill(x-bay/2,x+bay/2,upper,remaining);
          fill(x-bay/2,l,bottom,upper);fill(r,x+bay/2,bottom,upper);
          remaining=bottom;
          windowAt(d);
          for(const u of [l,r])quad('plain',p(u,bottom),p(u,bottom,d),p(u,upper,d),p(u,upper),0x615855);
          quad('plain',p(l,upper),p(r,upper),p(r,upper,d),p(l,upper,d),0x48433d);
          quad('plain',p(l,bottom,.065),p(r,bottom,.065),p(r,bottom,d),p(l,bottom,d),accent);
          for(const u of [l,r-.051])strip(u,u+.051,bottom,upper-bottom,d+.026,0x403f3e);
          k.band(1);windowAt(-.007);
          k.band(2);strip(l,r,bottom,upper-bottom,.077,0x475c67);
          k.band(-1);
        }else windowAt(.048);
        if(ribbon)continue;
        detail?.(throughMiddle);
        if(school&&style!==4||home)strip(l-.086,r+.086,bottom-.104,.105,.064,home?'#e5ddd3':accent);
        if(school&&style===1) {
          strip(l-.12,r+.12,upper,.132,.062,'#d8c8b3');
        } else if(home&&brick&&bay-width>.86) {
          for(const start of [l-.374,r+.046])strip(start,start+.328,bottom,upper-bottom,.061,'#364552');
        }
        detail?.(shared);
      }
      if(recess){k.band(0);fill(x-bay/2,x+bay/2,low,remaining);k.band(-1);}
    }
    if(w>2) {
      detail?.(0,'roof');
      f.box(0,end-.055,0,w+.086,.178,.376,home?'#ece5d7':roofColor);
      if(ordinary){
        k.band(1,'roof');
        strip(-a,a,end-.144,.178,.188,home?'#ece5d7':roofColor);
        quad('plain',p(-a,end+.034),p(a,end+.034),p(a,end+.034,.188),p(-a,end+.034,.188),home?'#ece5d7':roofColor);
        k.band(throughMiddle,'roof');
      }
      if(school) {
        strip(-a,a,end-.465,.283,.063,mode==='reynolds'?flashing:accent);
        if(curtain||round||mode==='reynolds') {
          for(let j=1;j<levels;j++)f.box(0,end-fh*j,.076,w,.139,.246,round?accent:flashing);
        } else if(levels>2) {
          f.box(0,end-fh,.026,w+.03,.151,.141,accent);
        }
      }
      detail?.(shared);
    }
  }
  detail?.(shared,'roof');
  if(peak) {
    gable(k,ring,edges.indexOf(longest),end,peak,brick?'#c2a6a1':'#abb5c0');
  } else {
    if(mode==='reynolds')return;
    roof(ring,end,roofColor);
    if(mode==='white')observatory(edges[4],end,k);
    if(school && !landmark && longest.width>15 && !campusRoofs[b.id]&&!halls17[b.id]) {
      longest.box(0,end+.345,-2.88,3.47,.758,1.716,'#95979b');
      detail?.(throughMiddle,'roof');
      longest.box(0,end+.759,-2.88,3.58,.131,1.753,'#666a6d');
      detail?.(0,'roof');
      longest.box(0,end+.413,-1.996,3.038,.338,.052,'#454950');
    }
  }
  detail?.(shared);
}

export function buildHalls(scene,data,world,shapes,textures={}) {
  if(!data.low&&textures.library)scene.userData.facadeField=roofField(data.buildings);
  const lots=parcels(data.low);
  const kit=fabric(scene,shapes,textures.wall_brick,textures.library,lots);
  const trim=facadeTrim(scene,data.low,lots);
  const replaced=new Set();
  const circle=new Set(['way_154524440','way_154524516','way_154927088',wesley.id,corner.id]);
  for(const b of data.buildings) {
    lots.select(b);
    if(downtown19(b,world,kit,paint)||health19(b,world,kit,paint)||evansdale19(b,world,kit,paint)||summitHall(b,world,kit,paint)){
      replaced.add(b.id);
      continue;
    }
    if(evansdale17(b,world,kit,paint)||health17(b,world,kit,paint))continue;
    if(downtown17(b,world,kit,paint))continue;
    if(downtown18(b,world,kit,paint)||evansdale18(b,world,kit,paint)||residence18(b,world,kit,paint)||health18(b,world,kit,paint)){
      replaced.add(b.id);
      continue;
    }
    if(campusHall(b,world,kit,trim))continue;
    if(b.id===chemistry.id)labWing(b,world,kit);
    else if(!circle.has(b.id)&&!buildNorthHigh(b,world,kit,paint,data.cvs))district(b,world,kit);
  }
  lots.select(null);
  const circleLights=buildCircle(data.buildings.filter(b=>!replaced.has(b.id)&&(circle.has(b.id)||historic[b.id])),world,kit,paint,scene);
  const windows=kit.finish();
  const trimView=trim.finish();
  const update=(night,hour=9.75,season=2,eye,weather=0)=>{
    lots.update(eye);
    trimView(eye);
    windows(night,weather);
    circleLights?.(night,hour,season);
  };
  update.sites=lots.sites;
  update.cells=lots.cells;
  update.traffic=lots.traffic;
  return update;
}
