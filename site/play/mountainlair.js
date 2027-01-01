import {sight} from './params/lens.js';
import * as T from './vendor/three.module.min.js';

import {mountainlairId as id, mountainlairParams, calibratedMountainlairRing} from './params/mountainlair.js';

// Mountainlair, 1550 University Avenue. See docs/game/mountainlair.md for
// the survey datums and the street-level references used for this drawing.
const both=[-1,1];
const marble=0xe6e3d9, gray=0xa7adb0, sill=0x7f8383, dark=0x303744;
const aluminum=0xb9c1c1, navy=0x102e52, brass=0xd8ac54;
function tile(width,height,draw) {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

// Exterior and light masks use the same window coordinates. The afternoon
// reflection crosses several bays, with the interior visible after sunset.
function materials() {
  let seed=48657;
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const brick=tile(512,512,c=>{
    c.fillStyle='#906854';c.fillRect(0,0,512,512);
    for(let j=0;j<32;j++)for(let i=-1;i<14;i++){
      c.fillStyle='hsl('+(12+9*rnd())+' 37% '+(35+rnd()*14)+'%)';
      c.fillRect((i+j%2*.5)*512/14,j*16,35.4,14.73);
    }
  });
  const glass=tile(1024,768,c=>{
    const grad=c.createLinearGradient(0,0,90,768);
    for(const [t,h] of [[0,'#475f76'],[.21,'#8fb6ce'],[.43,'#b8c9cc'],[.57,'#677983'],[1,'#233344']])
      grad.addColorStop(t,h);
    c.fillStyle=grad;c.fillRect(0,0,1024,768);
    for(let i=0;i<7;i++){
      const y=425+rnd()*70;
      c.fillStyle='#38414d89'; c.fillRect(i*162,y,170,230);
      for(let j=0;j<6;j++)for(let k=0;k<4;k++){
        c.fillStyle=rnd()<.7?'#222e3c75':'#e0dace38';
        c.fillRect(i*162+j*27,y+k*45+8,15,25);
      }
    }
    function branch(x,y,dir,len,n) {
      const a=x+Math.cos(dir)*len,b=y+Math.sin(dir)*len;
      c.strokeStyle='#17243273'; c.lineWidth=n*n*.236;
      c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
      if(n)for(const sign of both)branch(a,b,dir+sign*(.144+rnd()*.535),len*(.56+rnd()*.277),n-1);
    }
    for(const x of [121,444,855])branch(x,748,-1.67+rnd()*.23,143,7);
    c.fillStyle='#18263350';c.fillRect(0,653,1024,115);
    for(let i=0;i<18;i++){
      c.fillStyle=i%2?'#e2f2ff13':'#1d315119';c.fillRect(i*57,0,57,768);
    }
  });
  const glow=tile(1024,768,c=>{
    c.fillStyle='#0e1418'; c.fillRect(0,0,1024,768);
    for(let i=0;i<3;i++)for(let j=0;j<6;j++){
      const y=256*i,x=j*171,g=c.createLinearGradient(0,y,0,y+256);
      g.addColorStop(0,'#281f1a');g.addColorStop(.2,rnd()>.3?'#ffcd83':'#b9d1d9');
      g.addColorStop(1,'#6b3c25'); c.fillStyle=g;c.fillRect(x,y,171,256);
      c.fillStyle='#fff0bd';c.fillRect(x+14,y+32,111,6);
      c.fillStyle='#362824b0';
      for(let k=0;k<5;k++)c.fillRect(x+31*k,y+183+rnd()*34,24,39);
      c.fillRect(x+17,y+198,114,6);
      c.fillRect(x+117,y+134,19,67);
      c.beginPath();c.arc(x+126,y+126,10,0,7);c.fill();
    }
  });
  const signs=tile(512,64,c=>{
    c.fillStyle='#173250'; c.fillRect(0,0,512,64);
    c.textAlign='center'; c.textBaseline='middle';
    c.fillStyle='#f7f3de'; c.font='bold 38px Georgia';
    c.fillText('Mountainlair',256,33,466);
  });
  // The entrance curtain wall mirrors the open sky, the treetops and the towers of Woodburn Circle.
  const mirror=tile(768,512,c=>{
    const g=c.createLinearGradient(0,0,0,512);
    for(const [t,h] of [[0,'#5f93c4'],[.45,'#a9cbe4'],[.72,'#dfe9ec'],[1,'#8fa9a8']])g.addColorStop(t,h);
    c.fillStyle=g;c.fillRect(0,0,768,512);
    for(let i=0;i<26;i++){
      const x=rnd()*768,y=90+rnd()*210,r=26+rnd()*60,f=c.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,'#ffffffb0');f.addColorStop(1,'#ffffff00');c.fillStyle=f;c.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<1500;i++){const x=rnd()*768,h=70+45*Math.sin(x*.021)+30*Math.sin(x*.067+2);c.fillStyle=['#3c5836','#50703f','#2c4730'][i%3];c.beginPath();c.arc(x,512-rnd()*h,3+rnd()*7,0,7);c.fill();}
  });
  const banner=tile(512,768,c=>{
    const g=c.createLinearGradient(0,0,0,768);g.addColorStop(0,'#0d4f9e');g.addColorStop(.7,'#0a4a95');g.addColorStop(1,'#062f63');
    c.fillStyle=g;c.fillRect(0,0,512,768);c.textBaseline='alphabetic';
    c.fillStyle='#fff';c.textAlign='left';c.font='26px Georgia';c.fillText('West Virginia University',176,62,300);
    c.strokeStyle='#f0b323';c.lineWidth=7;c.beginPath();c.moveTo(118,44);c.lineTo(130,66);c.lineTo(141,50);c.lineTo(152,66);c.lineTo(164,44);c.stroke();
    for(const [text,y,size,ink] of [['BEFORE PRIDE. BEFORE RECOGNITION.',118,23],['AT WEST VIRGINIA UNIVERSITY WE ARE',150,24],['DETERMINED TO GO FIRST.',190,36],['IT’S IN OUR BLOOD.',236,45],
      ['HERE, GOING FIRST MEANS WE’RE BOLD',268,23],['DREAM BIG.',344,78],['TO TAKE RISKS. IT’S WHY WE GO',380,27],['KEEP GOING.',452,74],['SO WE WILL GO ABOVE. WE WILL GO BEYOND.',488,23],
      ['MOUNTAINEERS',540,55],['GO FIRST.',596,58,'#f0b323']]){c.fillStyle=ink??'#eaf1f8';c.font='900 '+size+'px Arial';c.fillText(text,36,y,440);}
  });
  const wall=map=>new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true});
  const window=wall(glass), signage=wall(signs);
  window.emissive.setHex(0xffffff);window.emissiveMap=glow;window.emissiveIntensity=0;
  signage.emissive.setHex(0xffffff);signage.emissiveMap=signs;signage.emissiveIntensity=.18;
  const sky=wall(mirror);
  sky.emissive.setHex(0xffffff);sky.emissiveMap=glow;sky.emissiveIntensity=0;
  return [wall(brick),window,signage,wall(null),sky,wall(banner)];
}

export function buildMountainlair(scene,data,world) {
  const b=(data.central?.buildings??data.buildings).find(o=>o.id===id);
  const skip=new Set();
  if(!b)return {skip,update(){}};
  skip.add(id);
  const group=new T.Group();
  group.name='Mountainlair';
  const {outline:q,roofs,massing,entrance:e,wings,bays,toWorld,toLocal}=mountainlairParams(b);
  const ring=b.sourceRing??b.ring, envelope=calibratedMountainlairRing(b).map(p=>toLocal(...p));
  const bottom=b.base-2.7, roof=roofs.hall.y, lower=roofs.north.y, middle=roofs.central.y;
  const point=(u,y,v)=>{const [x,z]=toWorld(u,v);return [x,y,z];};
  const mats=materials();
  const sets=mats.map(()=>({p:[],uv:[],c:[]}));
  const solid=[],temp=new T.Object3D(),colors=new Map();
  function tri(key,a,b,c,color,u=[0,0],v=[1,0],w=[0,1]) {
    if(!colors.has(color))colors.set(color,new T.Color(color).toArray());
    const tint=colors.get(color),set=sets[key];
    set.p.push(...a,...b,...c);set.c.push(...tint,...tint,...tint);set.uv.push(...u,...v,...w);
  }
  function quad(key,a,b,c,d,color,left=0,right=1,low=0,top=1) {
    tri(key,a,b,c,color,[left,low],[right,low],[right,top]);
    tri(key,a,c,d,color,[left,low],[right,top],[left,top]);
  }
  function frame(i,j=(i+1)%ring.length) {
    return facade(ring[i],ring[j]);
  }
  function facade([x,z],[a,c]) {
    const width=Math.hypot(a-x,c-z);
    const dx=(a-x)/width,dz=(c-z)/width;
    const angle=Math.atan2(dz,dx);
    // Positive u follows the perimeter, positive depth points out into the street.
    const point=(u,h,d=0)=>[x+u*dx+d*dz,h,z+u*dz-d*dx];
    function box(u,y,d,w,h,l,tint,tilt=0) {
      if(w<=0||h<=0||l<=0)return;
      temp.position.set(...point(u,y,d));temp.rotation.set(tilt,-angle,0,'YXZ');
      temp.scale.set(w,h,l);temp.updateMatrix();
      solid.push([temp.matrix.clone(),new T.Color(tint)]);
    }
    function panel(key,mid,y,d,w,h,col,...uv){
      quad(key,point(mid+w/2,y,d),point(mid-w/2,y,d),point(mid-w/2,y+h,d),point(mid+w/2,y+h,d),col,...uv);
    }
    function grade(u,d=0) {
      const [px,,pz]=point(u,0,d);
      return world.heightAt(px,pz);
    }
    return {point,box,width,panel,grade};
  }

  // A shallow stone arch with a real underside and a recessed back edge.
  function arch(f,mid,span,top,d,h=.674,rise=.259,thick=.55) {
    const pt=(t,back=0,lintel=false)=>f.point(mid+(t-.5)*span,
      lintel?top:top-h+rise*4*t*(1-t),d-back);
    for(let k=0;k<12;k++){
      const t=k/12,r=(k+1)/12;
      quad(3,pt(t),pt(r),pt(r,0,true),pt(t,0,true),marble);
      quad(3,pt(t),pt(t,thick),pt(r,thick),pt(r),0xb0ab9e);
      quad(3,pt(t,thick),pt(r,thick),pt(r,thick,true),pt(t,thick,true),gray);
    }
    f.box(mid,top-.045,d-thick/2,span+.063,.09,thick+.122,0xf0eee0);
  }
  function column(f,x,baseY,end,d,w,depth=.561) {
    f.box(x,(baseY+end)/2,d,w,end-baseY,depth,marble);
    f.box(x,baseY+.235,d,w+.091,.479,.63,gray);
    for(let y=baseY+1.477;y<end;y+=1.508)f.box(x,y,d+depth/2,w+.005,.024,.011,0xabaaa3);
  }
  function stripWindows(f,x,y,w,h,depth,n,tiers,tint,ofs=0,repeat=1){
    f.panel(1,x,y,depth,w,h,tint,ofs,ofs+repeat);
    for(let k=0;k<=n;k++)f.box(x+w*(k/n-.5),y+h/2,depth+.056,.062,h,.101,aluminum);
    for(let k=0;k<=tiers;k++)f.box(x,y+h*k/tiers,depth+.064,w,.066,.117,aluminum);
    f.box(x,y-.081,depth+.058,w,.126,.221,sill);
  }
  // The street frame's first axis is -v and its depth is -u.
  const street=facade(toWorld(0,0),toWorld(0,-1));
  const localFrame=(a,b)=>facade(toWorld(...a),toWorld(...b));
  function gate(mid) {
    const {thresholdY:y,doorU,pairWidth:w,pairHeight:h}=e.estimated;
    const d=-doorU;
    const {box,panel}=street;
    for(const side of both){
      const x=mid+side*w/4;
      box(x,y+h/2,d-.052,w/2-.015,h,.077,marble);
      panel(1,x,y+.19,d,w/2-.181,h-.285,0x85949f,side<0?.14:.54,side<0?.43:.83,0,.64);
      box(x,y+1.018,d+.026,w/2-.164,.135,.062,marble);
      box(x-side*w*.155,y+1.066,d+.093,.039,.451,.048,brass);
      for(const offset of [.88,1.25])box(x-side*w*.155,y+offset,d+.066,.041,.042,.101,brass);
      box(x,y+.098,d,w/2-.01,.167,.04,aluminum);
    }
    box(mid,y+h+.045,d,w+.033,.09,.127,marble);
  }

  function entrance() {
    const {frontU,glazingU,lintelY,copingY,estimated:m,columnsV,transomsY}=e;
    const {u0,u1,v0,v1,heightAt}=roofs.atrium;
    const {box,panel}=street, mid=-(v0+v1)/2, span=v1-v0;
    const glassBottom=transomsY[0], eave=heightAt(u0),ridge=heightAt(u1);
    const d=-frontU+m.columnDepth/2, threshold=m.thresholdY;
    // There is daylight behind both rows of arches. Only the ground floor
    // and the rake of the canopy reach the projecting outer screen.
    for(const v of columnsV)column(street,-v,e.plazaY-.22,copingY,-frontU,m.columnWidth,m.columnDepth);
    panel(3,mid,bottom,-m.doorU-.14,span,threshold-bottom,gray);
    panel(1,mid,threshold,-m.doorU-.122,span,lintelY-threshold,0x8a959e,0,1,.1,.76);
    panel(4,mid,glassBottom,-glazingU,span,eave-glassBottom,0xffffff);
    for(const y of [...transomsY,eave])box(mid,y,-glazingU+.024,span,.055,.086,aluminum);
    for(const {start,end,pitch} of bays){
      const x=-(start+end)/2;
      gate(x);
      arch(street,x,pitch,lintelY,d,.535,m.archRise*.74,m.archDepth);
      arch(street,x,pitch,copingY,d,.745,m.archRise,m.archDepth);
      for(let k=0;k<e.lightsPerBay;k++)
        box(-start-pitch*k/e.lightsPerBay,(glassBottom+eave)/2,-glazingU+.025,.051,eave-glassBottom,.081,aluminum);
      for(const side of both)box(x+side*m.pairWidth/2,(threshold+lintelY)/2,-m.doorU,.069,lintelY-threshold,.116,marble);
    }
    // Two independently surveyed inclines. Join the ribs to the analytical
    // endpoints so changing a pitch cannot leave floating battens.
    function rake(ua,ya,ub,yb,key,tint,divisions){
      quad(key,point(ua,ya,v1),point(ua,ya,v0),point(ub,yb,v0),point(ub,yb,v1),tint,0,1,.32,.97);
      const pitch=-Math.atan2(yb-ya,ub-ua);
      for(let k=0;k<=divisions;k++)box(-v0-span*k/divisions,(ya+yb)/2+.025,-(ua+ub)/2,
        .061,.077,Math.hypot(ub-ua,yb-ya),key===3?0xc6cbcc:aluminum,pitch);
      for(const t of [0,.5,1])box(mid,ya+(yb-ya)*t,-ua-(ub-ua)*t,span,.09,.106,aluminum,pitch);
    }
    rake(frontU,lintelY,m.canopyBackU,m.canopyBackY,1,0xe6f2ff,12);
    rake(u0,eave,u1,ridge,3,0x6f97bd,26);
    // A half-round metal vault sits in the glass slope, its straight side to the plaza.
    {
      const r=span*.45,vm=(v0+v1)/2,at=(a,k)=>{const u=u0+.5+Math.min(u1-u0-.6,r)*Math.sin(a)*k,h=heightAt(u)+.14+.55*(1-k*k);return point(u,h,vm+r*Math.cos(a)*k);};
      for(let i=0;i<20;i++)for(let j=0;j<4;j++){const a=Math.PI*i/20,b=Math.PI*(i+1)/20;quad(3,at(a,j/4),at(b,j/4),at(b,(j+1)/4),at(a,(j+1)/4),(i+j)%2?0xc9cfd2:0xbcc4c8);}
    }
    panel(3,mid,roof,-u1,span,ridge-roof,sill);
    box(mid,glassBottom,-(glazingU+m.canopyBackU)/2,span,.115,.18,sill);
    for(const v of [v0,v1]){
      // Side lights below the canopy and a separate raking clerestory above.
      const side=localFrame([m.doorU,v],[u1,v]);
      stripWindows(side,side.width/2,threshold-.25,side.width,lintelY-threshold+.25,0,9,1,0x8799a1);
      side.box(side.width/2,lintelY-.247,0,side.width,.494,.321,marble);
      tri(1,point(frontU,lintelY,v),point(u0,lintelY,v),point(u0,glassBottom,v),0xb2c0cb);
      quad(1,point(u0,lintelY,v),point(u1,lintelY,v),point(u1,ridge,v),point(u0,eave,v),0x808b95);
      for(let i=0;i<=7;i++){
        const u=u0+(u1-u0)*i/7;
        box(-v,(lintelY+heightAt(u))/2,-u,.084,heightAt(u)-lintelY,.061,aluminum);
      }
      for(const y of transomsY)box(-v,y,-(u0+u1)/2,.083,.053,u1-u0,aluminum);
    }
    // The visible stair is shallow in this smoothed game terrain.
    const depth=m.doorU-envelope[21][0];
    box(mid,threshold-.157,-m.doorU+depth/2,span,.314,depth+.034,0xd1cabb);
    box(mid,(threshold+e.plazaY)/2-.101,-envelope[21][0]+.168,span,.202,.34,0xb8b3a7);
  }

  function cap(points,height,tint) {
    const xy=points.map(p=>new T.Vector2(...p));
    for(const ids of T.ShapeUtils.triangulateShape(xy,[])) {
      const [a,b,c]=ids.map(i=>point(xy[i].x,typeof height==='function'?height(xy[i].x):height,xy[i].y));
      tri(3,a,b,c,tint);
    }
  }
  function wall(a,b,top,base=bottom) {
    const f=localFrame(a,b),w=f.width;
    f.panel(0,w/2,base,0,w,top-base,0xffffff,0,w/3.35,0,(top-base)/3.35);
    f.box(w/2,top-.117,.016,w+.043,.234,.307,sill);
    f.box(w/2,top-.039,.028,w+.09,.068,.406,aluminum);
    return f;
  }
  function eastWing(poly) {
    const h=roofs.east.heightAt;
    cap(poly,h,0x8f989d);
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],f=localFrame(a,b);
      const ha=h(a[0]),hb=h(b[0]),w=f.width;
      quad(0,f.point(0,bottom),f.point(w,bottom),f.point(w,hb),f.point(0,ha),
        0xded7cd,0,w/3.35,0,((ha+hb)/2-bottom)/3.35);
      for(let j=0;j<2;j++)quad(3,f.point(0,ha-.27+j*.21,.023),f.point(w,hb-.27+j*.21,.023),
        f.point(w,hb-.06+j*.21,.023),f.point(0,ha-.06+j*.21,.023),j?aluminum:sill);
      if(i===0||i>=poly.length-2)continue;
      const n=Math.floor(w/4.25);
      for(let j=0;j<n;j++){
        const x=(j+.5)*w/n,y=ha+(hb-ha)*x/w-1.882;
        if(y>f.grade(x)+.24)stripWindows(f,x,y,2.887,.922,.037,3,1,0x8592a1,j*.27,.28);
      }
    }
    const {u0,u1,v0,v1}=roofs.east;
    for(let v=v0;v<v1;v+=1.45)street.box(-v,(h(u0)+h(u1))/2+.018,-(u0+u1)/2,.063,.059,
      Math.hypot(u1-u0,h(u1)-h(u0)),0xb0b4bb,-Math.atan2(h(u1)-h(u0),u1-u0));
  }
  // Split the two height steps on the perimeter itself. The east roof
  // occupies its own cut-out, so no horizontal lid clips through the slope.
  function cut(i,v) {
    const [x,y]=q[i],[a,b]=q[i+1];
    return [x+(a-x)*(v-y)/(b-y),v];
  }
  const {northLimitV:vn,hallStartV:vh,eastBounds:bounds}=massing;
  const northL=[0,vn],northR=cut(4,vn),hallL=cut(0,vh),hallR=cut(8,vh);
  const [eastL,eastR]=bounds.v.map(v=>[bounds.u[0],v]);
  const {u1,v0,v1}=roofs.atrium;
  cap([q[1],q[2],q[3],q[4],northR,northL],lower,0x4b5158);
  cap([q[1],northL,northR,...q.slice(5,9),hallR,hallL],middle,0x474d55);
  cap([hallL,hallR,q[9],eastL,eastR,...q.slice(14,21),[u1,v1],[u1,v0],[u1,0],q[0]],roof,0x474d55);
  eastWing([eastL,...q.slice(9,15),eastR]);
  wall(q[1],northL,middle,lower);wall(northL,northR,middle,lower);
  wall(hallL,hallR,roof,middle);
  wall(hallR,q[9],roof);
  wall(q[0],hallL,roof);
  wall(q[4],northR,lower);wall(northR,q[5],middle);
  wall(q[20],[u1,v1],roof);
  wall([u1,v0],[u1,0],roof);
  wall([u1,0],q[0],roof);
  // The north return beside the entrance has plaza-level returns, not a
  // multi-storey brick wing. Retain the map envelope as a low planter.
  const planter=[envelope[23],q[23],[u1,0],[u1,v0]];
  for(let i=0;i<2;i++)wall(planter[i],planter[i+1],e.plazaY+.657);
  wall(planter[3],planter[0],e.plazaY+.657);
  cap(planter,e.plazaY+.657,0x465337);
  entrance();
  // Blue banner over the brick beside the entrance, as in the photographs since 2019.
  {const f=localFrame([-.3,4.85],[-.3,-2.35]);f.panel(5,f.width/2,e.plazaY+.75,.07,f.width,roof-e.plazaY-1.45,0xffffff);}

  const south=wings.south,sf=frame(south.edge);
  const axisV=q[south.edge][1],endV=q[south.edge+1][1];
  const axes=south.columnsV.map(v=>sf.width*(axisV-v)/(axisV-endV));
  const start=axes.at(-1),end=axes[0],span=end-start;
  const depth=south.estimated.glassSetback,pier=depth-.27;
  wall(q[south.edge],cut(south.edge,south.columnsV.at(-1)),roof);
  stripWindows(sf,(start+end)/2,south.transomY,span,south.copingY-south.transomY,0,16,3,0x5d707d,0,1.53);
  sf.panel(3,(start+end)/2,south.copingY,0,span,roof-south.copingY,sill);
  sf.panel(3,(start+end)/2,bottom,0,span,e.plazaY-bottom,gray);
  for(let i=0;i<axes.length;i++) {
    const x=axes[i];
    column(sf,x,e.plazaY-.67,south.copingY,pier,south.estimated.columnWidth);
    if(i===0)continue;
    const center=(x+axes[i-1])/2,pitch=axes[i-1]-x;
    arch(sf,center,pitch,south.copingY,depth);
    arch(sf,center,pitch,south.transomY,depth,.498,.165);
    stripWindows(sf,center,e.plazaY,pitch,south.transomY-e.plazaY,0,2,1,0x748391,i*.152,.19);
    sf.box(center,south.transomY-.137,.42,pitch,.18,.94,marble);
    for(const off of [.385,.82])sf.box(center,south.transomY+off,.508,pitch,.036,.057,aluminum);
    for(let j=0;j<5;j++)sf.box(x+pitch*(j+.5)/5,south.transomY+.4,.508,.033,.83,.037,aluminum);
  }
  for(const i of [0,1,2,3,5,6,7,8,14,15,16,17,18]){
    const top=massing.edges.north.includes(i)?lower:i<9?middle:roof;
    const f=wall(i===0?hallL:q[i],i===8?hallR:q[i+1],top),{width:w,box,panel}=f;
    if(i===0) {
      stripWindows(f,w*.51,292.751,w*.87,top-292.85,.069,14,3,0x839aae);
      for(let j=0;j<=7;j++)box(w*(.075+j*.124),295,.173,.196,9.53,.317,marble);
    } else if(i===wings.north.edge) {
      const {glazedFraction,frameWidth}=wings.north.estimated;
      const opening=w*glazedFraction/wings.north.endWindows;
      for(const side of both){
        const x=w/2+side*(w/2-opening/2-frameWidth);
        stripWindows(f,x,292.341,opening,4.191,.064,3,2,0x707e94);
        for(const sign of both)box(x+sign*(opening+frameWidth)/2,293.203,.146,frameWidth,7.595,.415,marble);
        box(x,292.12,.171,opening+.317,.632,.495,marble);
        stripWindows(f,x,289.641,opening,2.08,.059,3,1,0x7c8593);
        if(side<0)panel(2,x,291.971,.435,2.336,.292,0xffffff);
      }
    } else if(w>5.8&&i!==1){
      const count=Math.max(1,Math.floor(w/5));
      for(let j=0;j<count;j++){
        const u=(j+.5)*w/count,g=f.grade(u);
        for(let y=top-3.113;y>g+.237;y-=3.345)
          stripWindows(f,u,y,w/count*.787,2.127,.053,3,1,0x9da7b4,j*.261,.24);
        if(i===18)box(u,g+2.968,.514,w/count*.883,.174,1.085,navy,.117);
      }
    }
  }
  const rear=frame(18);
  for(let j=0;j<3;j++){
    const u=8.734+j*9.49;
    rear.box(u,roof+.481,-6.367,5.811,.994,3.782,gray);
    rear.box(u,roof+1.054,-6.367,6.04,.171,3.997,sill);
    for(let k=0;k<5;k++)rear.box(u,roof+.204+k*.156,-4.454,5.338,.08,.056,dark);
  }
  const bank=frame(19);
  for(let i=0;i<3;i++)for(let j=0;j<7;j++){
    const u=6.658+j*3.882,d=-12.27-i*3.55;
    bank.box(u,roof+.426,d,3.74,.131,2.392,dark,.193);
    for(let k=-1;k<=1;k++)bank.box(u+k*1.205,roof+.509,d,1.165,.054,2.257,0x213855,.193);
  }
  const trim= new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),solid.length);
  solid.forEach(([matrix,tint],i)=>{trim.setMatrixAt(i,matrix);trim.setColorAt(i,tint);});
  trim.name='Mountainlair / stone arcade and metalwork';
  trim.castShadow=trim.receiveShadow=true;
  group.add(trim);
  sets.forEach(({p,uv,c},i)=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mats[i]);
    mesh.name='Mountainlair / '+['brick','glazing','letters','shell','curtain wall','banner'][i];
    mesh.castShadow=i===0||i===3;
    mesh.receiveShadow=true;
    group.add(mesh);
  });
  scene.add(group);
  return {skip,update(eye,night=0){
    group.visible=(eye.x-117)**2+(eye.z-39)**2<sight.landmark**2;
    const n=T.MathUtils.clamp(night,0,1);
    mats[1].emissiveIntensity=n*1.132;
    mats[4].emissiveIntensity=n*1.132;
    mats[2].emissiveIntensity=.19+n*.737;
  }};
}

