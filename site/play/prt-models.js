import * as T from './vendor/three.module.min.js';
import {drawUnderpasses} from './underpasses.js';
import {platforms,stationLayout} from './params/prt-stations.js';
import {buildStationHall} from './prt-stations.js';
import {buildTowersGuideway} from './towers-route.js';
import {bee} from './params/prt-beechurst.js';
import {projectConcrete} from './scenery-assets.js';
import {beamSpan,beamBay,beamPier} from './beechurst-span.js';
import {buildBeechurst} from './beechurst-station.js';
import {buildTowersStation} from './towers-station.js';
import {upper,buildEngineeringTracks,engineeringPlatforms,engineeringVehicles} from './engineering-station.js';
import {flyingWV} from './banner23.js';

// Metres. Local -Z follows the route, +X is the right-hand side.
// Sources and the limits of this visual reconstruction are in docs/game/prt-models.md.
const navy=0x092758, blue=0x0a3473, gold=0xffbd0b, yellow=0xffd03e;
const royal=0x2347c0, amber=0xf3b513;
const tyre=0x161c25, rubber=0x283241, steel=0xa6afae, ivory=0xeee7d7;
const concrete=0xa69f94, slate=0x596575, pale=0xd3cfc1, iron=0x3c4651;
const both=[-1,1], pi=Math.PI;
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const palette=new Map();
function rgb(hex) {
  if(!palette.has(hex))palette.set(hex,new T.Color(hex).toArray().map(c=>Math.round(255*c)));
  return palette.get(hex);
}

// An offline atlas shared by every vehicle marking and every station sign.
function signs(stations) {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=2048;
  const c=canvas.getContext('2d');
  c.textBaseline='middle';
  for(let row=0;row<16;row++){
    c.save();
    c.translate(0,row*128);
    c.fillStyle=row<5?'#092758':row===5?'#101819':row===6?'#ffbd0b':'#092758';
    c.fillRect(0,0,1024,128);
    if(row>=11){
      const name=['Walnut Street Station','Beechurst Station','Dr. Samy Elias · Engineering','Towers Station','Health Sciences Station'][row-11];
      c.fillStyle='#122948';c.fillRect(0,0,1024,128);
      c.fillStyle='#ffcc39';c.fillRect(0,119,1024,9);
      c.font='900 italic 70px Arial';c.fillText('PRT',22,65,149);
      c.fillStyle='#f8fcff';c.font='bold 68px Arial';c.fillText(name,204,65,786);
    } else if(row>=8){
      c.fillStyle='#111823';c.fillRect(0,0,1024,128);
      c.font='bold 77px monospace';c.fillStyle='#ffc154';
      if(row===10)c.fillText('←  Exit   /   Stairs',36,66,945);
      else {
        c.fillText('Gate '+(row-7),56,66);
        c.fillStyle='#97f7ad';c.fillText('Open',755,66,234);
        c.fillStyle='#10161250';
        for(let i=0;i<128;i+=5)c.fillRect(0,i,1024,1);
      }
    } else if(row<5) {
      c.fillStyle='#ffc721'; c.fillRect(0,0,210,128);
      c.fillStyle='#092758'; c.font='italic 900 82px Arial'; c.fillText('PRT',19,69,164);
      c.fillStyle='#fff'; c.font='bold 78px Arial';
      c.fillText(stations[row]?.name||'',250,68,739);
    } else if(row===5) {
      c.font='bold 76px monospace'; c.fillStyle='#ffb345';
      c.fillText('BOARDING',35,68); c.fillStyle='#a0ffac'; c.fillText('ALL STATIONS',466,68,522);
      c.fillStyle='#12131156';
      for(let i=0;i<128;i+=5)c.fillRect(0,i,1024,1);
    } else {
      if(row===7){c.fillStyle='#1b3796';c.fillRect(0,0,1024,128);}
      c.fillStyle=row===6?'#092758':'#f4f6ff';
      c.font=row===6?'bold 85px Georgia':'bold 84px Arial';
      c.fillText(row===6?'West Virginia University':'Personal Rapid Transit',20,68,983);
    }
    c.restore();
  }
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

/** Yellow Flying WV on the blue of the body panel. */
function wordmark(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const c=canvas.getContext('2d');c.fillStyle='#2347c0';c.fillRect(0,0,256,256);
  c.fillStyle='#ffd21f';c.translate(6,16);c.scale(.985,.985);
  if(typeof Path2D!=='undefined')c.fill(new Path2D(flyingWV));
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

function materials(stations) {
  const solid=options=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,...options});
  const map=signs(stations);
  return {
    shell:solid({}),
    cabin:solid({emissive:0xffebbd,emissiveIntensity:0}),
    lamp:solid({emissive:0xffe6ae,emissiveIntensity:.35}),
    board:solid({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.3}),
    mark:solid({map:wordmark()}),
    pane:new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.16,depthWrite:false}),
  };
}

// Batch by material within a station, vehicle or short piece of guideway.
// A flat quad shares its corners but adjacent faces retain their hard normals.
function geometry(parent,mats,name) {
  const layers={};
  // `row` is a line of the sign atlas, or [u0,v0,u1,v1] on a station's own plate.
  function quad(a,b,c,d,color,key='shell',row=0) {
    const g=layers[key]||={p:[],i:[],c:[],uv:[]};
    const i=g.p.length/3, tint=rgb(color);
    g.p.push(...a,...b,...c,...d);
    g.c.push(...tint,...tint,...tint,...tint);
    g.i.push(i,i+1,i+2,i,i+2,i+3);
    if(key==='board'){
      const v=1-(row+.024)/16,w=v-.0595;
      g.uv.push(.004,w,.996,w,.996,v,.004,v);
    }else if(key==='mark')g.uv.push(0,0,1,0,1,1,0,1);
    else if(key==='plate'){const [p,q,r,s]=row;g.uv.push(p,q,r,q,r,s,p,s);}
  }
  function box(x,y,z,w,h,l,color,key) {
    const a=x-w/2,b=x+w/2,p=y-h/2,q=y+h/2,u=z-l/2,v=z+l/2;
    const ring=t=>[[a,t,u],[b,t,u],[b,t,v],[a,t,v]];
    const bottom=ring(p), top=ring(q);
    quad(...bottom,color,key);
    quad(top[3],top[2],top[1],top[0],color,key);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(bottom[i],top[i],top[j],bottom[j],color,key);
    }
  }
  function tube(a,b,r,color,sides=6,key) {
    const axis=vec(...b).sub(vec(...a)).normalize();
    const u=vec(0,1,0);
    if(Math.abs(axis.y)>.98)u.set(1,0,0);
    const v=vec().crossVectors(axis,u).normalize();
    u.crossVectors(v,axis).normalize();
    function point(p,i) {
      const theta=i*2*pi/sides;
      return vec(...p).addScaledVector(u,r*Math.sin(theta)).addScaledVector(v,r*Math.cos(theta)).toArray();
    }
    for(let i=0;i<sides;i++) {
      const p=point(a,i),q=point(a,i+1),s=point(b,i),t=point(b,i+1);
      quad(p,s,t,q,color,key);
      if(sides>=10) {
        quad(p,q,a,a,color,key);
        quad(t,s,b,b,color,key);
      }
    }
  }
  function finish() {
    for(const [key,layer] of Object.entries(layers)) {
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(layer.p,3));
      g.setAttribute('color',new T.Uint8BufferAttribute(layer.c,3,true));
      if(layer.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(layer.uv,2));
      g.setIndex(layer.i);
      g.computeVertexNormals();
      if(key==='pier')projectConcrete(g);
      const mesh=new T.Mesh(g,mats[key]);
      mesh.name=name+' / '+key;
      mesh.castShadow=key==='shell'||key==='pier';
      mesh.receiveShadow=key==='pier'||(key!=='pane'&&key!=='lamp'&&key!=='tar'&&name!=='PRT guideway');
      parent.add(mesh);
    }
  }
  return {quad,box,tube,finish};
}

function vehicle(mats,low) {
  const car=new T.Group();
  car.name='PRT 33';
  const {quad,box,tube,finish}=geometry(car,mats,car.name);
  const cabin='cabin', lamp='lamp';
  const rectangle=(map,x,y,w,h,color,key,row)=>quad(
    map(x-w/2,y-h/2),map(x+w/2,y-h/2),map(x+w/2,y+h/2),map(x-w/2,y+h/2),color,key,row);
  // Narrow radiused rubber gaskets with a clear line of sight from the cabin.
  function window(map,w,h,inset,color) {
    const arc=(i,r)=> {
      const corner=Math.floor(i/5)%4, a=pi/2*(corner+(i%5)/4);
      return map((corner===1||corner===2?-1:1)*(w/2-inset)+Math.cos(a)*r,
        (corner>=2?-1:1)*(h/2-inset)+Math.sin(a)*r);
    };
    for(let i=0;i<20;i++){
      const p=arc(i,inset-.041),q=arc(i+1,inset-.041);
      quad(arc(i,inset),arc(i+1,inset),q,p,tyre);
      quad(p,q,map(0,0),map(0,0),0x254b62,'pane');
      const corner=Math.floor(i/5);
      const x=(corner===1||corner===2?-1:1)*w/2,y=(corner>=2?-1:1)*h/2;
      if(i%5!==4)quad(arc(i,inset),map(x,y),map(x,y),arc(i+1,inset),color);
    }
  }
  box(0,.389,0,1.68,.303,4.235,rubber);
  box(0,.566,0,1.925,.093,4.445,slate);
  box(0,.621,0,1.857,.035,4.337,0x47494b,cabin);
  box(0,2.50,0,1.95,.156,4.445,amber);
  box(0,2.413,0,1.87,.046,4.25,ivory,cabin);
  box(0,2.604,0,1.671,.102,4.163,yellow);
  // Sloping rain gutters and recessed strips above the seats.
  for(const s of both) {
    quad([s*.976,2.575,-2.22],[s*.976,2.575,2.22],[s*.831,2.658,2.08],[s*.831,2.658,-2.08],yellow);
    quad([-.976,2.575,s*2.22],[.976,2.575,s*2.22],[.831,2.658,s*2.08],[-.831,2.658,s*2.08],yellow);
    box(s*.294,2.381,0,.026,.021,3.93,steel,cabin);
  }
  for(const side of both) {
    const x=side*.981;
    box(.53*side,2.375,0,.25,.038,3.678,0xfff5de,lamp);
    box(.53*side,2.351,0,.209,.014,3.488,ivory,lamp);
    // Blue panel in a yellow frame: lower band, sill, header and roof edge.
    box(side*.953,1.18,0,.076,.51,4.13,royal);
    box(side*.955,.735,0,.078,.38,4.409,amber);
    box(x,2.4,0,.05,.1,4.13,royal);
    box(x,2.5,0,.062,.13,4.421,gold);
    // Windows from the rear: pane, emblem panel, door, pane. Both sides are mirrored.
    const pane=(z,w)=>window((a,b)=>[side*.978,1.883+b,z-a*side],w,.935,.1,royal);
    pane(1.6,.86);pane(-.385,.92);pane(-1.5,1.04);
    const fill=(a,b)=>box(side*.972,1.883,(a+b)/2,.05,.94,b-a,royal);
    fill(.075,1.17);fill(-.98,-.845);fill(2.03,2.065);fill(-2.065,-2.02);
    // Door leaves with rubber edges and a joint in the glass.
    for(const z of [.1,-.385,-.87])box(side*1.0,1.5,z,.02,1.72,z===-.385?.045:.028,tyre);
    box(side*1.0,2.37,-.385,.02,.03,1,steel);
    rectangle((a,b)=>[side*1.004,1.9+b,.61-a*side],0,0,.78,.78,0xffffff,'mark');
    rectangle((a,b)=>[side*1.0,1.115+b,1.02-a*side],0,0,1.72,.215,0xffffff,'board',7);
    box(side*.996,1.1,-1.46,.012,.062,1.1,gold);
    box(side*.926,1.025,0,.04,.785,4.219,0xd5bd81,cabin);
    for(const end of both) {
      const z=end*1.493;
      tube([side*.63,.312,z],[side*.903,.312,z],.312,tyre,low?12:20);
      tube([side*.904,.311,z],[side*.929,.311,z],.182,steel,12);
      tube([side*.93,.311,z],[side*.951,.311,z],.091,iron,12);
      box(side*.926,.45,z-end*.42,.169,.101,.332,rubber);
      tube([side*.926,.35,z-end*.42],[side*.926,.437,z-end*.42],.092,steel,10);
      box(side*.976,1.955,end*2.119,.071,1.047,.182,gold);
      // Inward-facing molded seats in both end bays and four standing poles.
      const base=end*1.451;
      box(side*.702,.856,base,.45,.423,1.20,0xb39b69,cabin);
      box(side*.846,1.199,base,.172,.375,1.212,0xdfc991,cabin);
      box(side*.729,1.179,base-end*.573,.39,.231,.076,ivory,cabin);
      for(const offset of [-.272,.272]) {
        box(side*.672,1.085,base+offset,.51,.131,.529,ivory,cabin);
        box(side*.858,1.243,base+offset,.131,.337,.532,ivory,cabin);
      }
      tube([side*.525,.637,end*.693],[side*.525,2.394,end*.693],.021,steel,8,cabin);
      for(const h of [.662,2.36])box(side*.525,h,end*.693,.09,.032,.09,iron,cabin);
    }
    box(side*.895,1.002,0,.041,.706,.043,rubber,cabin);
    for(const end of both) {
      box(side*.895,1.002,end*.614,.048,.776,.046,steel,cabin);
      box(side*.893,.663,end*.303,.042,.049,.548,rubber,cabin);
      box(side*.911,2.346,end*1.378,.05,.101,1.313,ivory,cabin);
    }
    if(!low) {
      box(side*.883,1.234,.689,.063,.289,.129,rubber,cabin);
      box(side*.848,1.266,.689,.017,.107,.084,0xd45242,cabin);
      box(side*.845,1.151,.689,.019,.039,.047,0x5cd0a5,cabin);
    }
  }
  for(const end of both) {
    box(0,.438,end*2.259,1.807,.134,.204,tyre);
    box(0,.923,end*2.218,1.956,.873,.228,gold);
    box(0,.767,end*2.337,1.849,.026,.024,0xc3871e);
    box(0,1.044,end*2.082,1.857,.788,.091,0xdec478,cabin);
    box(0,1.134,end*2.026,.676,.526,.048,slate,cabin);
    for(let i=0;i<9;i++)box(0,.904+i*.057,end*1.997,.656,.015,.02,steel,cabin);
    const face=(a,b)=>[-end*a,1.89+b,end*(2.271-b*.108)];
    window(face,1.669,1.088,.113,gold);
    rectangle((a,b)=>[end*a,1.06+b,end*2.337],0,0,1.491,.187,0xffffff,'board',6);
    for(const side of both) {
      tube([side*.909,1.28,end*2.25],[side*.909,2.458,end*2.139],.107,gold,12);
      box(side*.919,1.89,end*2.119,.158,1.14,.208,gold);
      box(side*.817,.631,end*2.335,.119,.077,.021,end<0?ivory:0xca351c,end<0?lamp:'shell');
    }
    box(0,2.466,end*2.153,1.893,.143,.163,yellow);
  }
  finish();
  car.visible=false;
  return car;
}

// Sweep the cross-section instead of placing overlapping boxes around bends.
// The axle path lies 1.65 m to the right of the shared centreline in either direction.
function guideway(route,world,low,add,mats) {
  const line=route.line;
  if(line.length<2)return;
  const start=line[0].d, end=line[line.length-1].d;
  const rows=Math.max(1,Math.ceil((end-start)/(low?6:3)));
  const run=(end-start)/rows;
  const section=d=>{
    const a=route.sample(d);
    const dx=Math.cos(a.yaw), dz=Math.sin(a.yaw);
    return (u,v)=>[a.x+u*dx,a.y+v,a.z+u*dz];
  };
  const stride=Math.max(1,Math.ceil(168/run));
  let prev=section(start), nextPier=start+9;
  for(let base=0;base<rows;base+=stride) {
    const count=Math.min(stride,rows-base);
    const centre=route.sample(start+(base+count*.5)*run);
    const group=add('PRT guideway',centre,(low?310:530)+count*run/2);
    const {quad,box,tube,finish}=geometry(group,mats,group.name);
    for(let i=base+1;i<=base+count;i++){
      const d=i===rows?end:start+i*run, p=section(d);
      // Past Towers each lane has its own deck: towers-guideway.js.
      if(route.towers?.apart(d-run/2)){prev=p;continue;}
      const strip=(u,y,x,h,color)=>quad(prev(u,y),p(u,y),p(x,h),prev(x,h),color);
      strip(-3.11,0,3.11,0,concrete);
      const rel=d-route.stations[1]?.d;
      const span=route.pilot&&beamSpan(rel-run/2);
      // Weathered steel girders carry the line over the lot south of the station.
      const steelwork=route.pilot&&rel<0&&rel>-340;
      if(span)beamBay(span,rel,run,prev,p,quad,tube,low,route.beechurst&&(s=>route.beechurst.open(d-run/2,s)));
      else strip(-2.47,-.91,2.47,-.91,slate);
      if(route.pilot&&rel>=-95&&rel<156)for(const pier of bee.steel.piers)
        if(pier[0]<=rel&&pier[0]>rel-run)beamPier(route,world,pier,mats.pier?
          (a,b,c,d,t)=>quad(a,b,c,d,t,'pier'):quad);
      for(const s of both) {
        if(!span)strip(3.22*s,-.45,2.47*s,-.91,steelwork?0x453833:0x878378);
        const open=route.towers?.open(d-run/2,s)||route.beechurst?.open(d-run/2,s)||route.engineering?.open(d-run/2,s);
        if(!span)strip(3.22*s,0,3.22*s,-.45,steelwork?0x5b4a41:0xb8b3a7);
        if(!open&&!span){
          strip(3.22*s,.57,3.22*s,0,steelwork?0x6a574c:0xb8b3a7);
          strip(3.22*s,.57,3.008*s,.57,steelwork?0x7c685b:pale);
          strip(3.008*s,.57,3.008*s,0,iron);
        }
        strip(.158*s,.554,.158*s,0,iron);
        for(const side of both) {
          const x=1.65*s+side*.78;
          strip(x-.171,.009,x+.171,.009,0x817c73);
        }
        for(const rail of (open?[.166]:[3.002,.166])) {
          strip(rail*s,.255,rail*s,.324,steel);
          if(!low)for(const h of [.12,.415])strip(rail*s,h,rail*s,h+.037,0xc5ac83);
        }
      }
      strip(-.158,.554,.158,.554,pale);
      if(d>=nextPier){
        nextPier+=17.4;
        if(route.pilot&&beamSpan(rel)){prev=p;continue;}
        const [x,y,z]=p(0,0), bottom=world.heightAt(x,z)-.55, h=y-.88-bottom;
        if(h>0){
          box(x,bottom+h/2,z,1.074,h,1.074,concrete);
          if(steelwork&&h>2.6){
            // Hammerhead over the lot south of the station, as in the aerial photograph.
            const A=section(d-.8),B=section(d+.8),top=-.92,rows=[[-2.9,-1.35],[-.75,-2.2],[.75,-2.2],[2.9,-1.35]];
            for(let i=1;i<rows.length;i++){
              const [l,a]=rows[i-1],[r,b]=rows[i];
              for(const s of [A,B])quad(s(l,top),s(r,top),s(r,b),s(l,a),concrete);
              quad(A(l,a),A(r,b),B(r,b),B(l,a),0x7c756b);
            }
            for(const e of both)quad(A(e*2.9,top),B(e*2.9,top),B(e*2.9,-1.35),A(e*2.9,-1.35),0x968f84);
            quad(A(-2.9,top),A(2.9,top),B(2.9,top),B(-2.9,top),0xa39d92);
          }
          if(h>.52&&!(steelwork&&h>2.6))box(x,y-1.134,z,1.89,.522,1.889,0x868279);
          if(h>2)box(x,bottom+.405,z,1.451,.81,1.45,0x877f73);
        }
      }
      prev=p;
    }
    finish();
  }
}

function entrance(s,world,preferred) {
  const dx=Math.cos(s.yaw), dz=Math.sin(s.yaw);
  // Project local sidewalks onto the gate side of each deck. The available
  // run for the stair landing limits travel towards the negative end.
  // These offsets are game estimates, not surveyed turnstile locations.
  const target=platforms.find(p=>p.id===s.id)?.offset??0;
  let result, best=-Infinity;
  for(const side of [preferred,-preferred])for(const offset of [target,0,4,-4,7,-7]){
    const x=s.x+dx*side*13.85-dz*offset,z=s.z+dz*side*13.85+dx*offset;
    const ground=world.heightAt(x,z);
    let score=(side===preferred?4:0)-Math.abs(offset-target)*.33-Math.abs(s.y-ground-4)*.35;
    // The rider materializes 5.4 m outside the gate. Check the whole
    // approach, including both shoulders and the walking slope limit.
    for(const k of [-1,0,1]) {
      let prev;
      for(let t=-6;t<=4;t+=.5) {
        const a=x-dx*t*side-dz*k,b=z-dz*t*side+dx*k;
        if(world.canStand&&!world.canStand(a,b))score-=!t&&!k?10000:100;
        const h=world.heightAt(a,b);
        if(prev!==undefined && Math.abs(h-prev)>.39)score-=50;
        score-=Math.abs(h-ground)*.035;
        prev=h;
      }
    }
    if(score>best){
      best=score;
      result={x,z,ground,offset,side,yaw:s.yaw-side*pi/2};
    }
  }
  return result;
}

function station(s,i,world,low,add,mats,raised) {
  // The platforms of Engineering stand across the line, above the through tracks.
  if(raised)s={...s,y:upper};
  const group=add('PRT / '+s.name,s,low?335:560);
  group.position.set(s.x,s.y,s.z);
  group.rotation.y=-s.yaw;
  const {box,tube,quad,finish}=geometry(group,mats,group.name);
  const entry=entrance(s,world,platforms[i].side);
  const {side,offset}=entry;
  const floor=.635;
  const layout=stationLayout(s,i,side,offset);
  const {half,top,color:trim}=layout;
  const angle=s.yaw, dx=Math.cos(angle),dz=Math.sin(angle);
  const ground=(u,z)=>world.heightAt(s.x+dx*u-dz*z,s.z+dz*u+dx*z)-s.y-.37;
  const post=(x,z,y,w,color)=>{
    const bottom=ground(x,z);
    if(bottom<y)box(x,(bottom+y)/2,z,w,y-bottom,w,color);
  };
  const board=(sign,x,y,z,w,row,back=false)=>{
    const a=z+w*sign/2,b=z-w*sign/2,h=w/16;
    box(x-sign*.069,y,z,.115,h*2+.124,w+.18,iron);
    quad([x,y-h,a],[x,y-h,b],[x,y+h,b],[x,y+h,a],0xffffff,'board',row);
    if(back) {
      const rear=x-sign*.138;
      quad([rear,y-h,b],[rear,y-h,a],[rear,y+h,a],[rear,y+h,b],0xffffff,'board',row);
      for(const u of [-.32,.32])box(x-sign*.069,y+h+.134,z+w*u,.04,.36,.047,iron);
    }
  };
  if(raised)engineeringPlatforms({s,world,box,quad,tube,board,low});
  else for(const sign of both) {
    const x=sign*5.242;
    box(x,.29,0,4.17,.68,2*half,pale);
    box(sign*3.48,.638,0,.306,.023,half*2-.16,gold);
    box(x,top,0,4.174,.24,2*half+.65,trim);
    box(x,top+.162,0,4.263,.115,2*half+.84,pale);
    box(sign*3.208,top-.167,0,.157,.294,2*half+.656,trim);
    for(let j=0;j<7;j++) {
      const z=(j-3)*(half-.48)/3;
      if(j%2===0)post(x,z,-.01,.786,concrete);
      const px=sign*6.614;
      box(px,(top+floor)/2,z,.208,top-floor,.216,trim);
      box(x,top-.195,z,4.467,.239,.164,iron);
      if(j!==6)box(x,top-.152,z+half/6,.211,.111,2.013,ivory,'lamp');
      if(i===3){
        tube([px,top-1.26,z],[sign*3.121,top-.14,z],.061,steel);
        if(j!==6)tube([px,top-1.26,z],[px,top-.148,z+(half-.48)/3],.044,steel);
      }
    }
    for(const end of both) {
      for(const [a,b] of [[1.12,3.867],[5.636,half]]){
        const length=b-a,z=end*(a+b)/2;
        for(const y of [floor+.151,floor+1.048])box(sign*3.876,y,z,.066,.062,length,steel);
        const n=Math.ceil(length/(low?.871:.337));
        for(let j=0;j<=n;j++)box(sign*3.876,floor+.557,end*(a+j*length/n),.04,1.026,.04,steel);
      }
      box(x,floor+.267,end*(half-3.45),.607,.53,2.643,blue);
      box(x,floor+.553,end*(half-3.45),.653,.086,2.685,steel);
      box(x+sign*.277,floor+.803,end*(half-3.45),.07,.461,2.685,blue);
      for(const u of [-1.19,1.19])box(x,floor+.69,end*(half-3.45)+u,.55,.24,.047,steel);
      const outer=sign*7.186;
      const rail=(z0,z1)=>{
        if(z1<=z0)return;
        box(outer,1.742,(z0+z1)/2,.081,.081,z1-z0,steel);
        const n=Math.ceil((z1-z0)/1.31);
        for(let j=0;j<=n;j++)box(outer,1.176,z0+(z1-z0)*j/n,.051,1.118,.051,steel);
      };
      if(sign!==side)rail(end<0?-half:0,end<0?0:half);
      else if(end<0)rail(-half,Math.min(-3.297+offset-8.53,-3));
      else rail(Math.max(2.967+offset,0),half);
    }
    board(-sign,sign*3.619,top-.703,0,4.869,i,true);
    for(const end of both){
      const opening=4.75*end;
      board(-sign,sign*3.639,top-.756,opening,3.33,end>0?9:8,true);
      box(sign*3.615,.659,opening,.624,.027,1.72,0xebaa31);
      for(const t of [-.855,.855])box(sign*3.699,1.739,opening+t,.087,2.2,.092,steel);
      box(sign*3.699,2.83,opening,.101,.108,1.817,steel);
      if(i===4)box(sign*3.703,1.777,opening,.021,1.952,1.65,0x639dbc,'pane');
    }
    if(sign!==side)board(sign,sign*7.739,top-.299,0,7.55,i);
    for(const end of both){
      box(sign*7.19,1.15,end*(half-2.5),.103,1.045,4.91,trim);
      if(i===2||i===4){
        box(sign*7.19,2.914,end*(half-2.5),.065,2.561,4.91,0x6290ac,'pane');
        for(let j=0;j<=4;j++)box(sign*7.19,2.88,end*(half-j*1.24),.102,2.74,.081,trim);
      }
    }
  }
  buildStationHall({s,i,world,low,layout,ground,box,tube,quad,post,board});
  if(i===0||i===4){
    // The measured run ends at the boarding point. Support the whole chassis
    // beyond it, then terminate the two lanes beneath the pedestrian crossing.
    const end=i===0?1:-1;
    box(0,-.428,end*3.37,6.43,.85,6.75,concrete);
    for(const x of [-3.112,0,3.112])box(x,.271,end*1.512,.192,.55,3.029,iron);
    for(const x of [-1.65,1.65]){
      box(x,.182,end*2.896,1.891,.364,.243,tyre);
      box(x,.349,end*2.895,1.943,.072,.269,yellow);
      post(x,end*5.539,-.825,.865,concrete);
    }
    box(0,floor-.127,end*4.86,7,.25,3.61,pale);
    for(const x of [-2.83,2.83])box(x,2.289,end*6.136,.135,3.313,.135,trim);
    for(const x of [-3.11,3.11])box(x,top,end*4.86,.28,.235,4.283,trim);
    box(0,floor+.96,end*6.544,7.203,.089,.09,steel);
    for(let j=-9;j<=9;j++)box(j*.39,floor+.47,end*6.544,.051,.963,.051,steel);
  }
  finish();
  return {x:entry.x,z:entry.z,yaw:entry.yaw};
}

export function createPrtModels(scene,route,world,low=false,library) {
  const mats=materials(route.stations);
  if(library)mats.pier=library.concrete;
  const car=vehicle(mats,low), ranges=[];
  scene.add(car);
  function add(name,centre,range) {
    const group=new T.Group();
    group.name=name;
    ranges.push({group,x:centre.x,z:centre.z,radiusSq:range*range});
    scene.add(group);
    return group;
  }
  guideway(route,world,low,add,mats);
  drawUnderpasses(route,world,add,geometry,mats);
  const updateBypass=route.towers&&buildTowersGuideway(scene,route.towers,world,low);
  const yard=route.beechurst&&buildBeechurst({route,world,low,add,geometry,mats,car});
  const towers=route.towers&&buildTowersStation({route,world,low,add,geometry,mats,car});
  const entries=route.stations.map((s,i)=>i===1&&yard?yard.entry:i===3&&towers?towers.entry:station(s,i,world,low,add,mats,i===2&&!!route.engineering));
  const berths=route.engineering&&engineeringVehicles({route,car,add,low});
  if(route.engineering)buildEngineeringTracks({route,world,low,add,geometry,mats});
  // The berths are cleared while a trip starts or ends at that station.
  function update(eye,night=0,trip=[]) {
    updateBypass?.(eye);
    for(const r of ranges)r.group.visible=(eye.x-r.x)**2+(eye.z-r.z)**2<r.radiusSq;
    if(yard&&trip.includes(1))yard.parked.visible=false;
    if(towers&&trip.includes(3))towers.parked.visible=false;
    if(berths&&trip.includes(2))berths.visible=false;
    const n=T.MathUtils.clamp(night,0,1);
    mats.lamp.emissiveIntensity=.38+1.24*n;
    mats.board.emissiveIntensity=.24+.71*n;
    mats.cabin.emissiveIntensity=.018+.24*n;
  }
  return {car,entries,update};
}
