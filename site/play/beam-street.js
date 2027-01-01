// Beechurst underpasses, street level. All line endpoints use [x,z,y].
import * as T from './vendor/three.module.min.js';
import {streetKit} from './scenery-assets.js';
import {shadeVerge} from './finish.js';
import {groundTexture} from './landscape.js';
import {beamStreet as B,brooks} from './params/beam-street.js';
import {reynolds} from './params/reynolds.js';
import {wallStations,wallSpan} from './params/lots48.js';
const iron=0x292b2c,wire=0x242324,wood=0x695045,pale=0xd0c6b2,warm=0xffe3a1;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),up=([x,z,h],d)=>[x,z,h+d];
export function buildBeamStreet(scene,world,{box,post,leaf},low,textures){
  const g=(x,z)=>world.heightAt(x,z),kit=streetKit(scene,textures?.library,g,low);
  function line([x,z,y],[a,b,h],t,c,d=t){
    box((x+a)/2,(y+h)/2,(z+b)/2,Math.hypot(a-x,h-y,b-z)+.003,t,d,c,
      Math.atan2(z-b,a-x),Math.atan2(h-y,Math.hypot(a-x,b-z)));
  }
  function rail(a,b,h=.95){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.15);
    for(let j=0;j<=n;j++){
      const [x,z,y]=mix(a,b,j/n);
      post(x,y+h/2,z,.032,h,iron);
    }
    for(const v of [h*.51,h])line(up(a,v),up(b,v),.044,iron);
  }
  function shrub(x,z,h,r,lift=0,tone=0x66843b){
    const y=g(x,z)+lift;
    if(h>2)post(x,y+h*.38,z,h*.026,h*.8,wood);
    const n=low?5:10;
    for(let k=0;k<n;k++){
      const a=k*2.4,l=k/n;
      leaf(x+r*Math.sin(a)*.56,y+h*(.44+l*.4),z+r*Math.cos(a)*.56,
        r*1.69,h*.66,1,k%3?tone:0x879941,a,l-.5);
    }
  }
  // Planted roof of Brooks Hall: tall shrubs along the upper wall, low growth
  // towards the parapet (aerial photograph from the north).
  for(let i=0;i<(low?14:34);i++){
    const tall=i%5<3,t=(i*.618)%1,w=(i*.377%1),x=-101.5-13*t,z=-21.6-10*t*t-(tall?w*4.4:5.5+w*5);
    shrub(x,z,tall?1.9+w*.9:.7,tall?1.7+w*.6:1.1,brooks.top-g(x,z),tall?0x6f8a3a:0x5c7434);
  }
  // Power crossarms, insulators and a separate lower cable bundle. The
  // two spans passing under the steelwork use a lower attachment.
  const cable=(a,b,r,drop)=>{
    const n=low?3:7;
    let last=a;
    for(let j=1;j<=n;j++){
      const t=j/n,next=up(mix(a,b,t),-4*drop*t*(1-t));
      line(last,next,r,wire);
      last=next;
    }
  };
  const pole=(i,u,rise,lower=false)=>{
    const [x,z,h,v]=B.poles[i],yaw=z<21?.212:.02;
    return [x+u*Math.cos(yaw),z-u*Math.sin(yaw),g(x,z)+(lower?v:h)+rise];
  };
  B.poles.forEach(([x,z,h,v],i)=>{
    const y=g(x,z),p=(u,j)=>pole(i,u,j),double=i===1||i===2;
    post(x,y+h/2,z,.178,h+.56,wood);
    line(p(-1.66,0),p(1.66,0),.118,wood);
    for(const u of [-1,1])line(p(0,-.86),p(u,0),.066,iron);
    for(const u of [-1.45,.47,1.45]){
      const [a,b,k]=p(u,.14);
      post(a,k,b,.076,.28,iron);
      if(i)cable(pole(i-1,u,.25),p(u,.25),.031,double?.52:.96);
    }
    if(double){
      for(const k of [-.65,-2.38]){
        line(p(-1.56,k),p(1.56,k),.12,iron);
        for(const u of [-1.2,-.5,.5,1.2])line(p(u,k),p(u,k+.43),.12,iron);
      }
      post(x-.38,y+h-2.9,z,.277,.92,0x878483);
      line(p(-.36,-2.42),p(-.36,-.5),.043,wire);
    }
    if(!i)return;
    box(x,y+v-.48,z,.34,1.49,.16,iron);
    if(!low){
      for(const h of [v-.25,v-.82,v-1.12]){
        post(x,y+h,z,.181,.096,0x86817d);
        box(x+.15,y+h,z,.27,.08,.38,iron);
      }
      for(const s of [-1,1])line([x,z,y+v+2.21],[x+.64*s,z,y+v+2.9],.054,wood);
    }
    for(const j of low?[0,.38,1.18]:[0,.21,.39,.63,.92,1.18]){
      const a=pole(i-1,.06,-j,true),b=pole(i,.06,-j,true);
      // Keep the street-side bundle below the Reynolds pedestrian truss.
      if(i===6)b[2]-=1.42;
      if(i===7)a[2]-=1.42;
      cable(a,b,j<.45?.047:.029,.31+.09*j);
    }
    if(i===5)post(x,y+1,z,.178,.23,0xe09e78);
  });
  // Recessed concrete return, panel joints and rail on the rising edge.
  for(const run of B.walls)for(let j=1;j<run.length;j++){
    const a=run[j-1],b=run[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.93);
    for(let k=0;k<n;k++){
      const start=mix(a,b,k/n),end=mix(a,b,(k+1)/n);
      const h=Math.max(.3,start[2]-g(...start),end[2]-g(...end))+.53;
      line(up(start,-h/2),up(end,-h/2),h,k%2?0xb3a799:0xb8ac9e,.438);
      line(start,end,.104,pale,.47);
    }
    rail(a,b,.54);
  }
  // Wall between the Hall Street lot and Beechurst, wide enough to cover the
  // step of the 1 m ground, with pavement on top and the fence along its edge.
  {
    const [front,back]=wallSpan,mid=(p,q,y)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,y];
    const run=wallStations([front,back,front-.5,back+.3]).map(([a,b,toe,top])=>({a,b,low:g(...toe),h:g(...top)+.07}));
    for(let i=1;i<run.length;i++){
      const p=run[i-1],q=run[i],t=(p.h+q.h)/2-Math.min(p.low,q.low)+.4;
      line(mid(p.a,p.b,p.h-t/2-.05),mid(q.a,q.b,q.h-t/2-.05),t,i>>1&1?0x978e81:0x9b9285,back-front);
      line(mid(p.a,p.b,p.h-.03),mid(q.a,q.b,q.h-.03),.06,0xb9b0a3,back-front+.06);
      rail([...p.a,p.h],[...q.a,q.h],1.2);
    }
  }
  function light(x,z,wall){
    const y=g(x,z),h=wall?6.6:4.65;
    if(wall){
      box(x,y+3.12,z,.68,.34,.38,iron);
      post(x,y+4.8,z,.073,3.4,iron);
    }else{
      post(x,y+2.21,z,.061,4.49,iron);
      post(x,y+.19,z,.185,.44,pale);
      post(x,y+.66,z,.111,.5,iron);
    }
    for(const s of [-1,1])line([x,z,y+h-.5],[x+.18*s,z,y+h-.03],.037,iron);
    post(x,y+h-.19,z,.147,.28,warm);
    post(x,y+h,z,.248,.099,iron);
    post(x,y+h+.09,z,.102,.13,iron);
  }
  for(const [x,z] of B.lights)light(x,z,false);
  for(const [x,z] of B.wallLights)light(x,z,true);
  for(let i=0;i<2;i++){
    const run=B.walls[i];
    for(let j=1;j<run.length;j++){
      const a=run[j-1],b=run[j],l=Math.hypot(a[0]-b[0],a[1]-b[1]);
      const pipe=([x,z])=>[x-(b[1]-a[1])*.263/l,z+(b[0]-a[0])*.263/l,g(x,z)+.38];
      line(pipe(a),pipe(b),.061,0x88827b);
      if(!low)for(let k=1;k<l;k+=2.4){
        const [x,z,y]=mix(pipe(a),pipe(b),k/l);
        box(x,y,z,.105,.144,.113,0x585858);
      }
    }
  }
  // Grated storm inlets in the gutter and the round sidewalk lid.
  for(const [x,z,yaw] of B.drains){
    const h=g(x,z)+.048;
    box(x,h,z,.531,.055,.925,0x312f2c,yaw);
    if(!low)for(let j=-4;j<=4;j++){
      box(x+.104*j*Math.sin(yaw),h+.034,z+.104*j*Math.cos(yaw),.552,.026,.043,0x855b40,yaw);
    }
    box(x,h+.032,z,.044,.021,.938,0x966e53,yaw);
  }
  {
    const [x,z]=B.lid,y=g(x,z);
    post(x,y-.011,z,.382,.112,0x735848);
    post(x,y+.029,z,.315,.063,0x493c37);
  }
  // Low terrace leading off the sidewalk towards the river, with metal
  // hoops and narrow shrubs. Leave the crosswalk through it open.
  for(let j=1;j<B.railFoot.length;j++){
    const a=B.railFoot[j-1],b=B.railFoot[j];
    const top=([x,z])=>[x,z,g(x,z)+.48];
    line(up(top(a),-.53),up(top(b),-.53),1.04,pale,.426);
    line(top(a),top(b),.089,0xdcd1bf,.52);
    for(let i=0;i<6;i++){
      const [x,z]=mix(a,b,(i+.5)/6);
      shrub(x-.43,z,.63,.77,.344);
    }
  }
  for(const s of [-1,1]){
    const on=([x,z])=>[x+.53*s,z+.848*s,g(x,z)+.198];
    rail(on(B.steps[0]),on(B.steps[1]));
  }
  for(let k=0;k<12;k++){
    const [x,z]=mix(...B.steps,k/11);
    box(x,g(x,z)-.22,z,.413,.719,2,0xbcaf9e,.564);
  }
  // Yellow bollards and blue call pedestal at the downhill footpath.
  for(const [x,z] of B.yellow){
    const y=g(x,z);
    post(x,y+.606,z,.092,1.236,0xffcc16);
    box(x,y+.035,z,.285,.07,.285,0xcca11c);
  }
  {
    const [x,z]=B.blue,y=g(x,z);
    box(x,y+1.27,z,.34,2.67,.34,Number.parseInt(reynolds.blue.slice(1),16));
    box(x,y+1.26,z+.18,.22,.45,.042,0x778291);
    box(x,y+2.66,z,.27,.21,.27,0x58ceff);
    box(x,y+2.8,z,.34,.078,.34,iron);
    for(const side of [-1,1]){
      if(side<0)box(x,y+1.26,z+side*.18,.215,.39,.041,0x909da7);
      box(x,y+1.31,z+side*.207,.12,.11,.026,iron);
      box(x,y+1.17,z+side*.208,.058,.058,.025,0xc43825);
      if(typeof document!=='undefined'){
        label(x,y+1.996,z+side*.179,side===1?0:Math.PI,1.04,.163,'EMERGENCY').rotateZ(Math.PI*.5);
      }
    }
    for(const a of [-151.45,-150.54]){
      const h=g(a,-16.95);
      for(const s of [-1,1])post(a,h+.44,-16.95+s*.26,.034,.89,0x95979a);
      box(a,h+.88,-16.95,.066,.07,.54,0x95979a);
    }
  }
  // Rounded gravel refuge outside the east edge line.
  {
    const [a,b,w]=B.island;
    const grade=(x,z)=>g(x,z)+.265;
    for(let k=0;k<26;k++){
      const p=mix(a,b,k/26),q=mix(a,b,(k+1)/26);
      const slab=(offset,h,c,t)=>{
        const at=([x,z])=>[x+offset,z,grade(x+offset,z)-h/2];
        line(at(p),at(q),h,c,t);
      };
      slab(0,.37,k%3?0x998b78:0x978975,w);
      for(const s of [-1,1])slab(s*(w/2-.06),.46,pale,.15);
    }
    for(const [x,z] of [a,b])post(x,grade(x,z)-.201,z,1.49,.45,0xae9f89);
    // The later summer view shows gravel instead of the temporary cones.
    for(let k=0;k<(low?96:440);k++){
      const [X,z]=mix(a,b,(k*.618034)%1),x=X+(((k*.161803)%1)-.5)*(w-.23);
      const size=.063+.063*(k%5);
      box(x,grade(x,z)+.005,z,size,.047,size*.67,
        [0x79716a,0xa99b8c,0xbfb69e,0x6c6864][k%4],k*.7);
    }
  }
  for(const [i,z] of B.hodges.pines.entries()){
    const x=-111.81+(z-80)*-.04,h=3.66+.51*(i%4);
    post(x,g(x,z)+h/2,z,.105,h,wood);
    for(let k=0;k<6;k++){
      const y=g(x,z)+h*(.21+.13*k),r=1.69-k*.213;
      for(let j=0;j<(low?2:5);j++){
        const a=j*2.4+.57*k;
        leaf(x+Math.cos(a)*r*.36,y,z+Math.sin(a)*r*.36,r*1.53,h*.291,1,
          [0x2f5633,0x355b34,0x244935][(k+j)%3],a,.1);
      }
    }
  }
  // Hodges planter, narrow evergreen silhouettes and the bins beside it.
  const [start,end]=B.planter;
  for(let k=0;k<16;k++){
    const a=mix(start,end,k/16),b=mix(start,end,(k+1)/16);
    const A=[...a,g(...a)+.28],D=[...b,g(...b)+.28];
    line(A,D,.79,k%2?pale:0xbfb7a6,1.12);
    line(up(A,.401),up(D,.401),.093,0xded6c8,1.22);
    line(up(A,.46),up(D,.46),.046,0x725044,.89);
    shrub(...mix(a,b,.5),k%3?1.48:1.76,.65,.74,0x355836);
  }
  for(const [x,z] of [[-115.2,98.1],[-112.7,115.6],[-116.3,129.5]]){
    const y=g(x,z);
    if(kit.bins){kit.add('bin',x,y,z,0,.76,1.165,.76);continue;}
    post(x,y+.52,z,.39,1.06,iron);
    post(x,y+1.12,z,.412,.099,0x55544f);
    if(!low)for(let j=0;j<10;j++)post(x+.334*Math.sin(j*.628),y+.5,z+.334*Math.cos(j*.628),.021,.9,0x565455);
  }
  for(const [x,z] of [[-111.6,104.1],[-111.8,115.2]])
    kit.add('bench',x,g(x,z),z,-Math.PI/2,1.68,.5,.49);
  kit.finish();
  for(let k=0;k<11;k++){
    const z=1+k*6.78,x=z<25?-146.3+z*.24:-142+(z-25)*.069;
    shrub(x,z,k%3?2.36:3.2,.96,.03,0x50823c);
    if(!low)for(let i=1;i<7;i++)shrub(x+.56,z+i*.89,.54,.52);
  }
  for(const [x,z,r] of [[-146.56,81.2,2.22],[-141.79,85,1.67],[-143.88,90,2.06],
    [-151.55,-12.2,2.2],[-150.73,-20.8,2.33],[-155.39,-39,2.85],[-156,-41.8,2.23],
    [-161,-53.2,2.22],[-163.15,-63.9,1.92]])shrub(x,z,r*1.12,r);
  {
    const [x,z]=B.tree,y=g(x,z);
    post(x,y+4.85,z,.358,9.86,0x504233);
    for(let i=0;i<8;i++){
      const u=x+Math.cos(i*2.4)*2.1,v=z+Math.sin(i*2.4)*2.1;
      line([x,z,y+4+i*.26],[u,v,y+8+i*.34],.186,wood);
      shrub(u,v,1.93,1.96,7.1+i*.42);
    }
  }
  // Bridge warning marker on the north return and the pedestrian sign.
  const gold=0xffbd13;
  for(const i of [0,1]){
    const [x,z]=B.marks[i],y=g(x,z),a=i?3.34:2.75,h=3.27;
    post(x,y+1.67,z,.045,3.4,i?0x84807c:gold);
    const glyph=(u,v,w,b,c,angle=0,d=.075)=>{
      box(x+u*Math.cos(a)+d*Math.sin(a),y+h+v,z-u*Math.sin(a)+d*Math.cos(a),w,b,.021,c,a,angle);
    };
    glyph(0,0,.855,.855,iron,Math.PI/4,.043);
    glyph(0,0,.796,.796,gold,Math.PI/4,.06);
    if(i){
      for(const s of [-1,1]){
        glyph(0,s*.27,.043,.21,iron);
        for(const j of [-1,1])glyph(.058*j,s*.319,.17,.042,iron,-s*j*.785);
      }
      for(const u of [-.16,-.07,.03,.12])glyph(u,0,.05,.119,iron);
    }else{
      glyph(0,.148,.123,.123,iron,.08);
      glyph(0,-.012,.104,.235,iron,.31);
      for(const s of [-1,1]){
        glyph(s*.095,-.182,.059,.213,iron,.78*s);
        glyph(s*.135,-.01,.061,.18,iron,.76*s);
      }
      glyph(0,-.848,.59,.52,iron,0,.061);
      glyph(0,-.848,.56,.495,gold,0,.08);
      for(const d of [-.95,-.85,-.75])glyph(0,d,.31,.042,iron,0,.101);
    }
  }
  // The imported halls already own the roof and upper floors. Fit the
  // ground-level limestone, entrance glazing and trim to their OSM edges.
  function label(x,y,z,yaw,w,h,text){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=96;
    const ctx=canvas.getContext('2d');
    ctx.textAlign='center';ctx.font='bold 54px sans-serif';
    ctx.fillStyle='#494544';ctx.fillText(text,258,69,482);
    ctx.fillStyle='#fff7e8';ctx.fillText(text,256,66,482);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),
      new T.MeshBasicMaterial({map,alphaTest:.14}));
    mesh.name=text;
    mesh.position.set(x,y,z);mesh.rotation.y=yaw;
    scene.add(mesh);
    return mesh;
  }
  for(const [i,[a,b,h,count]] of B.faces.entries()){
    if(i===2)continue; // Hodges Hall has its own base: downtown61.js
    const w=Math.hypot(a[0]-b[0],a[1]-b[1]),s=i<2?1:-1;
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),dx=Math.sin(yaw)*s,dz=Math.cos(yaw)*s;
    const at=(u,y,v)=>{
      const [x,z]=mix(a,b,u/w);
      return [x+dx*v,y,z+dz*v];
    };
    const part=(u,y,v,l,t,d,c)=>box(...at(u,y,v),l,t,d,c,yaw);
    const stone=i<2?0xb8a188:i===2?0xc9b196:0xcdbb9e;
    part(w/2,h-3.49,.122,w,7,.226,stone);
    part(w/2,h,.198,w,.174,.282,0xd6bea0);
    if(i<2)part(w/2,h+.26,.144,w,.208,.224,0x60534c);
    if(i===2){
      const u=B.hodges.entry,[x,,z]=at(u,0,.49),y=g(x,z);
      part(u,y+1.36,.348,3.41,2.72,.36,0x222831);
      for(const sign of [-1,1]){
        part(u+sign*1.63,y+1.35,.52,.311,2.7,.841,stone);
        part(u+sign*.93,y+1.16,.544,.048,1.64,.059,0x777972);
      }
      part(u,y+2.88,.62,4.44,.22,1.74,pale);
      part(u,y+.06,.77,4.43,.176,1.67,stone);
    }
    for(let j=0;j<count;j++){
      if(i===2&&j===0)continue;
      const u=(j+.5)*w/count,[x,,z]=at(u,0,.25);
      const bottom=g(x,z),entry=i===0&&j===0;
      const ph=Math.max(.5,h-bottom-(entry?.36:.94)),width=entry?2.046:i===0?1.47:i===2?1.72:1.29;
      const c=h-ph/2-.4;
      part(u,c,.238,width+.14,ph+.14,.055,0x655c53);
      part(u,c,.271,width,ph,.033,entry?0x263442:0x475966);
      part(u,c,.298,.058,ph,.043,iron);
      part(u,c+ph*.217,.298,width,.055,.043,iron);
      if(entry){
        part(u,h-.34,.349,width+.48,.118,.575,pale);
        for(const j of [-1,1])part(u+j*.116,bottom+1.19,.336,.038,.54,.092,0x9c9a8b);
      }else if(!low)part(u,c-ph*.5-.05,.257,width+.22,.114,.202,pale);
    }
    if(i===1){
      label(...at(w*.39,h-1.34,.264),yaw,6.24,1.014,'REYNOLDS HALL');
      rail([a[0]+dx*.21,a[1]+dz*.21,h],[b[0]+dx*.21,b[1]+dz*.21,h],.57);
    }
  }
  // Brooks sign and stairs along the uphill bank, with the pale
  // block retaining wall continuing beyond the stairs.
  {
    const [x,z]=B.marks[2],y=g(x,z),yaw=-1.38;
    box(x,y+.35,z,2.12,.88,1.06,0xa38570,yaw);
    box(x,y+.82,z,2.23,.12,1.13,pale,yaw);
    box(x,y+1.57,z,1.89,1.41,.27,0x122944,yaw);
    label(x-.155,y+1.75,z+.03,yaw,1.54,.3,'Brooks Hall');
    const [a,b]=B.marks[3],h=g(a,b);
    post(a,h+2.94,b,.088,5.93,iron);
    box(a-.24,h+5.93,b,.63,.112,.32,iron);
    box(a-.29,h+5.84,b,.41,.074,.23,warm);
    const [u,v,w]=brooks.steps;
    for(let j=0;j<19;j++){
      const [x,z]=mix(u,v,j/18);
      box(x,g(x,z)-.067,z,.443,.35,1.98,pale,.204);
    }
    for(let j=0;j<14;j++){
      const [x,z]=mix(v,w,j/13);
      box(x,g(x,z)-.086,z,.478,.326,1.98,pale,.204);
      shrub(...mix(...brooks.planters,j/13),.73,.51);
    }
    for(const s of [-1,1]){
      const at=([x,z])=>[x+.194*s,z+.99*s,g(x,z)+.081];
      rail(at(v),at(w));
    }
    const [i,j]=brooks.hydrant,Y=g(i,j);
    post(i,Y+.34,j,.152,.77,gold);
    post(i,Y+.74,j,.187,.112,gold);
    post(i,Y+.839,j,.081,.107,gold);
    for(const s of [-1,1])box(i,Y+.469,j+s*.124,.19,.16,.256,gold,.19);
    const run=brooks.path;
    for(let m=1;m<run.length;m++){
      const a=m===1?mix(run[0],run[1],.313):run[m-1],b=run[m];
      const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.18);
      const cap=([x,z])=>[x,z,g(x+3.44,z)+.28];
      for(let t=0;t<n;t++){
        const p=cap(mix(a,b,t/n)),q=cap(mix(a,b,(t+1)/n));
        const h=Math.max(.61,p[2]-g(...p)+.34),rows=low?3:Math.max(3,Math.round(h/.315));
        for(let k=0;k<rows;k++){
          const y=-h*(k+.5)/rows;
          line(up(p,y),up(q,y),h/rows+.005,(k+t)%2?0xaba899:0xb7b1a2,.49);
          if(!low){
            line(up(p,y-h*.5/rows),up(q,y-h*.5/rows),.017,0x726c61,.506);
            const [x,z,v]=mix(p,q,k%2?.69:.19);
            box(x,v+y,z,.515,h/rows,.019,0x746f67,Math.atan2(p[0]-q[0],p[1]-q[1]));
          }
        }
        line(p,q,.105,pale,.574);
        if(!low&&m>1)for(let i=0;i<9;i++){
          const [x,z,v]=mix(p,q,(i+.5)/9);
          post(x,v+.416,z,.018,.78,iron);
        }
      }
      if(m>1)rail(cap(a),cap(b),.83);
    }
  }
  // Parking lot edge and open metal guard beside the falling slope.
  for(const [a,b] of [
    [[-155.33,-40.6],[-157.82,-52]], [[-164.35,-80],[-174.17,-122]],
    [[-142.5,87],[-144.4,111]]
  ]){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5);
    const lift=([x,z])=>[x,z,g(x,z)];
    for(let j=0;j<n;j++){
      const u=lift(mix(a,b,j/n)),v=lift(mix(a,b,(j+1)/n));
      rail(u,v,1.146);
      if(!low)for(let k=0;k<11;k++){
        const [x,z,y]=mix(u,v,(k+.5)/11);
        post(x,y+.543,z,.021,1.092,iron);
      }
    }
  }
  const pos=[],rgb=[],idx=[],uv=[],sections=[];
  // Short, sun-bleached tufts at the exposed soil boundary on the bank.
  const [a,b,c,d]=B.verges[0];
  for(let i=0;i<(low?120:520);i++){
    const t=(i*.61803399)%1,u=.025+((i*.42519)%1)**2*.64;
    const [x,z]=mix(mix(a,b,t),mix(d,c,t),u);
    leaf(x,g(x,z)+.071,z,.162,.114,1,i%3?0x9c884a:0x889447,i*2.4,0);
  }
  // Planting strip in front of the new terrace. The concrete face itself
  // is part of Reynolds Hall, including the return at the parking entrance.
  for(const [x,z,h,r] of B.plants)shrub(x,z,h,r);
  shrub(-140.08,81.72,2.51,1.07);
  const paths=brooks.path.slice(1).flatMap((b,j)=>{
    const a=brooks.path[j],back=([x,z])=>[x-2.56,z],hill=([x,z])=>[x+7.6,z-1.5];
    return [[a,b,hill(b),hill(a),0x8b8249,0x677335],[back(a),back(b),b,a,0xb7ab98,0xb6ad9c]];
  });
  for(const [a,b,c,d,p,q] of [...B.verges,...paths]){
    const start=idx.length;
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(low?1:.65)),m=low?6:11;
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const [x,z]=mix(mix(a,b,i/n),mix(d,c,i/n),j/m),k=pos.length/3;
      pos.push(x,g(x,z)+.052,z);
      uv.push(x*.278,z*.278);
      const color=new T.Color(p).lerp(new T.Color(q),j/m).multiplyScalar(.97+.082*Math.sin(x*z));
      // Shredded bark instead of lawn below the guideway (aerial photograph).
      // The verge shader lifts tints by about half, hence the dark values.
      if(z>-33&&z<-9&&sections.length%2===0)color.setRGB(.062,.044,.03).multiplyScalar(.8+.4*Math.abs(Math.sin(x*7.3+z*5.1)));
      rgb.push(color.r,color.g,color.b);
      if(i&&j)idx.push(k-m-2,k-1,k,k,k-m-1,k-m-2);
    }
    sections.push([start,idx.length-start]);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geom.setIndex(idx);geom.computeVertexNormals();
  // Share the same metric ground maps as the terrain. Only the exposed
  // bank uses turf. Avoid repeating the foliage texture on the sidewalk.
  const materials=['ground_green','ground_sidewalk'].map((key,i)=>{
    const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
    if(textures?.[key]){
      mat.map=groundTexture(textures[key]);
      mat.color.setScalar(i?1.65:2.14);
    }
    shadeVerge(mat,textures?.library);
    return mat;
  });
  sections.forEach(([start,count],j)=>geom.addGroup(start,count,j%2));
  const strip=new T.Mesh(geom,materials);
  strip.name='Beechurst verges';strip.receiveShadow=true;scene.add(strip);
}
