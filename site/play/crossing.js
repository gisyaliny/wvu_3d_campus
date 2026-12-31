import * as T from './vendor/three.module.min.js';
import {reflectWeather} from './atmosphere.js';
import {field} from './params/field.js';
import {applyBake} from './finish.js';
import {brickSurface} from './architecture.js';
import {crossingParams} from './params/crossing.js';
import {lobbyDetails as D} from './params/engineering.js';

// Strada's two-wing scheme, registered to the local survey. Measurement
// ranges, photos and the map constraints are recorded in crossing-calibration.md.
const zinc=0x7a838e, alum=0xa7aeb5, stone=0xd6caba, trim=0x514c4b;
const shadow=0x292f38;
function texture(width,height,draw) {
  if(typeof document==='undefined')return null;
  const el=document.createElement('canvas');
  el.width=width; el.height=height;
  draw(el.getContext('2d'));
  const map=new T.CanvasTexture(el);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function buildCrossing(scene,building,world,library) {
  const {perimeter,q,edges,stair,levels:L,roofs:R,facades:F,axes,core,lobby,joint,canopy,bridge,toLocal,toWorld}=crossingParams(building);
  const low=building.base-2, metal=0x575e68,light=0xdbe0df;
  const P=(u,h,v)=>{const [x,z]=toWorld(u,v);return [x,h,z];};
  let seed=21780;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const brickPitch=library?1.4:3.4;
  const masonry=library?brickSurface(library).map:texture(512,512,c=>{
    c.fillStyle='#876b5d';c.fillRect(0,0,512,512);
    for(let i=0;i<32;i++)for(let j=-1;j<13;j++){
      c.fillStyle='hsl('+(4+rand()*8)+' 37% '+(27+rand()*11)+'%)';
      c.fillRect(j*512/13+(i%2)*256/13,i*16,38.15,14.78);
    }
  });
  function rooms(c,night){
    for(let i=4;i<8;i++){
      const x=i*128;
      c.fillStyle=night?'#44351e':i===4?'#6b655c':'#353532';c.fillRect(x,0,128,256);
      c.fillStyle=night?'#b3925a':'#bbb6a6';c.fillRect(x,0,128,39);
      c.fillStyle=night?'#2a2019':'#363436';c.fillRect(x,211,128,45);
      c.fillStyle='#fff6d6';c.fillRect(x+21,20,86,5);
      if(i===4){
        c.fillStyle='#9b8c7b';c.fillRect(x+16,63,28,149);
        c.fillStyle='#243e51';c.fillRect(x+57,100,55,116);
        c.fillStyle='#7894a4';c.fillRect(x+63,106,43,69);
      }else if(i===5){
        for(let j=0;j<5;j++){
          const y=79+26*j;
          for(let k=0;k<19;k++){
            c.fillStyle=['#867655','#7b4239','#919baa','#284d65','#a79d79'][(17*k+j*k+3*j)%5];
            const h=14+(j+k)%8;
            c.fillRect(x+7+6*k,y-h,4,h);
          }
          c.fillStyle='#a48562';c.fillRect(x+4,y,120,3);
        }
      }else{
        c.fillStyle='#21252a';c.fillRect(x,0,128,256);
        c.save();c.translate(x+64,123);c.scale(1,14);
        c.fillStyle='#fff3d8';c.textAlign='center';c.textBaseline='middle';c.font='bold 12px Arial';
        c.fillText(i===6?'EVANSDALE CROSSING':'WVU BOOKSTORE',0,0,119);c.restore();
      }
    }
  }
  const glass=texture(1024,256,c=>{
    for(let j=0;j<4;j++){
      const x=j*128;
      const g=c.createLinearGradient(x,0,x+36,256);
      g.addColorStop(0,'#27394a');g.addColorStop(.28,['#839da9','#6d909f','#547483','#90abb5'][j]);
      g.addColorStop(.71,'#526875');g.addColorStop(1,'#343b42');
      c.fillStyle=g;c.fillRect(x,0,128,256);
      c.fillStyle='#212b3170';
      for(let i=0;i<7;i++)c.fillRect(x+i*18,167+rand()*43,19,95);
      c.fillStyle='#e9fcff20';c.fillRect(x+6,0,4,256);
      if(j%2){
        c.fillStyle='#ffebbb99';c.fillRect(x+23,58,76,3);
        c.fillStyle='#27323355';c.fillRect(x,0,128,36);
      }
    }
    rooms(c,false);
  });
  const inside=texture(1024,256,c=>{
    // Keep the room lighting independent of the reflected sky.
    for(let j=0;j<4;j++){
      const x=j*128,g=c.createLinearGradient(x,0,x,256);
      g.addColorStop(0,'#151819');
      g.addColorStop(.24,['#1f2c35','#ffdfa4','#b4d8eb','#ffca87'][j]);
      g.addColorStop(1,j?'#544332':'#131a1f');
      c.fillStyle=g;c.fillRect(x,0,128,256);
      if(j){
        c.fillStyle='#fff2d3';c.fillRect(x+19,42,83,5);
        c.fillStyle='#342d2880';c.fillRect(x+8,182,108,6);
        for(let k=0;k<3;k++)c.fillRect(x+10+k*39,159+(j*17+k*23)%36,22,54);
        c.fillStyle='#362e2966';c.fillRect(x+1,0,11,256);
      }
    }
    rooms(c,true);
  });
  const sign=texture(512,160,c=>{
    c.fillStyle='#7a838e';c.fillRect(0,0,512,160);
    c.textAlign='center';c.fillStyle='#f5f4ed';c.font='bold 102px Georgia';
    c.fillText('WVU',256,118,448);
  });
  // A continuous strip of sky and reflected tree crowns across each
  // curtain wall. Its transparency exposes actual spandrels and floor slabs.
  const reflection=texture(1024,384,c=>{
    const sky=c.createLinearGradient(0,0,0,384);
    for(const [t,col] of [[0,'#6299b2'],[.58,'#b2d6df'],[.74,'#c1cfd1'],[1,'#355566']])sky.addColorStop(t,col);
    c.fillStyle=sky;c.fillRect(0,0,1024,384);
    for(let i=0;i<160;i++){
      c.fillStyle=i%4?'#1d3d5138':'#36545e59';
      c.beginPath();c.arc(i*6.5,344+Math.sin(i*.114)*19+rand()*29,21+rand()*24,0,7);c.fill();
    }
    c.fillStyle='#eff9ff21';
    for(const x of [87,366,771]){
      c.beginPath();c.moveTo(x,0);c.lineTo(x+83,0);c.lineTo(x-61,384);c.lineTo(x-170,384);c.fill();
    }
  });
  const layers=[masonry,glass,sign,null,reflection].map(map=>({map,p:[],uv:[]}));
  const boxes=[], temp=new T.Object3D();
  function box(x,y,z,w,h,d,tint,angle) {
    if(w<=0||h<=0||d<=0)return;
    temp.position.set(x,y,z);temp.rotation.y=-angle;temp.scale.set(w,h,d);
    temp.updateMatrix();boxes.push([temp.matrix.clone(),new T.Color(tint)]);
  }
  function facade(a,b) {
    const [x,z]=toWorld(...a), [endX,endZ]=toWorld(...b), w=Math.hypot(endX-x,endZ-z);
    const ca=(endX-x)/w,sa=(endZ-z)/w,angle=Math.atan2(sa,ca);
    const p=(u,h,d=0)=>[x+u*ca+d*sa,h,z+u*sa-d*ca];
    const block=(u,h,d,l,v,r,color)=>box(...p(u,h,d),l,v,r,color,angle);
    function sheet(layer,left,right,bottom,top,d=0) {
      const l=layers[layer>=5?1:layer],w=right-left,h=top-bottom;
      const atlas=layer===1||layer>=5;
      const u=layer===0?-right/brickPitch:atlas?((layer===1?Math.floor(rand()*4):layer-1)+.012)/8:0;
      const du=layer===0?w/brickPitch:atlas?.122:1,v=layer===0?h/brickPitch:1;
      const A=p(right,bottom,d),B=p(left,bottom,d),C=p(left,top,d),D=p(right,top,d);
      l.p.push(...A,...B,...C,...A,...C,...D);
      const y0=layer===0?(bottom-low)/brickPitch:0;
      l.uv.push(u,y0,u+du,y0,u+du,y0+v,u,y0,u+du,y0+v,u,y0+v);
    }
    function windows(left,right,y,top,n,divisions=[.5],depth=.059,metal=light,clear=false) {
      const bay=(right-left)/n,mid=(right+left)/2,h=top-y;
      if(clear)sheet(4,left,right,y,top,depth);
      else for(let i=0;i<n;i++)sheet(1,left+i*bay,left+(i+1)*bay,y,top,depth);
      for(let i=0;i<=n;i++)block(left+i*bay,y+h/2,depth+.037,.055,h,.082,metal);
      for(const t of [0,...divisions,1])block(mid,y+t*h,depth+.049,right-left+.067,.053,.073,metal);
    }
    function doors(mid,y,width,d) {
      windows(mid-width/2,mid+width/2,y+.027,y+2.436,4,[.394],d);
      for(const side of [-1,1]){
        block(mid+side*.168,y+1.11,d+.155,.04,.692,.048,stone);
        for(const height of [.792,1.427])block(mid+side*.168,y+height,d+.11,.049,.061,.115,stone);
      }
      block(mid,y+.068,d+.016,width,.127,.163,alum);
      block(mid,y+2.49,d+.017,width,.113,.145,light);
    }
    function railing(a,b,h,d) {
      const count=Math.ceil((b-a)/1.82);
      for(let j=0;j<=count;j++)block(a+(b-a)*j/count,h+.39,d,.039,.79,.044,metal);
      for(const t of [.31,.757])block((a+b)/2,h+t,d,b-a,.034,.046,metal);
    }
    return {w,block,sheet,windows,doors,railing,p};
  }
  const axis=facade([0,0],[1,0]);
  function cap(poly,y) {
    const outline=poly.map(p=>new T.Vector2(...p));
    for(const tri of T.ShapeUtils.triangulateShape(outline,[]))for(const i of tri){
      const [u,v]=poly[i],h=typeof y==='function'?y(v):y;
      layers[3].p.push(...P(u,h,v));layers[3].uv.push(0,0);
    }
  }
  const rect=([a,b,c,d])=>[[a,c],[b,c],[b,d],[a,d]];
  const inset=(a,b,y,top,d,w,color)=>axis.block((a+b)/2,(y+top)/2,-d,b-a,top-y,w,color);
  function awning(f,u,w,depth,y) {
    f.block(u,y-.106,depth*.49,w,.179,depth,metal);
    f.block(u,y-.032,depth*.494,w+.109,.064,depth+.086,shadow);
    for(let i=-2;i<=2;i++)f.block(u+i*w*.205,y-.253,depth*.464,.073,.127,depth*.899,trim);
  }

  // Brick coursing is continuous across the gaps between real openings.
  // Individual lights are inset behind a jamb on each side.
  function wing(name,f,grid,head,terrace=false) {
    const {w,block,sheet,windows,doors,p,railing}=f,m=F.estimated;
    const calibrated=name==='long'?F.long.street:null;
    const publicFace=name==='long'||name==='short';
    if(name==='end'){
      // OpenClaw 6618. Continuous service elevation below the mechanical
      // screen. Do not repeat the public storefronts around this corner.
      const {door:u,width,height,vent:[x,y],joints,screen}=F.end.service;
      const [a,,b]=p(u,0,.17),grade=world.groundAt(a,b);
      sheet(0,0,w,low,L.brickCoping);
      for(const t of joints)block(t,(low+L.brickCoping)/2,.008,.035,L.brickCoping-low,.039,0x684138);
      block(u,grade+height/2,.04,width+.16,height+.09,.14,shadow);
      block(u,grade+height/2,.119,width,height,.039,0xc4b7ac);
      block(u-.39,grade+.96,.17,.156,.042,.094,metal);
      block(u,grade+height+.32,.17,.334,.159,.247,shadow);
      block(x,y,.053,.78,.53,.11,metal);
      for(let i=0;i<5;i++)block(x,y-.22+i*.107,.128,.77,.035,.068,alum);
      block(w/2,335.96,.033,w,.172,.29,stone);
      block(w/2,(head+336)/2,-.44,w,head-336,.169,0xbec2c3);
      const [l,r,h]=screen;
      block((l+r)/2,336+h/2,.02,r-l,h,.132,shadow);
      for(let i=0;i<22;i++)block((l+r)/2,336+.087+i*.143,.111,r-l,.068,.089,0x71787b);
      block(w/2,head,-.12,w,.108,.92,alum);
      return;
    }
    function brick(left,right,y,top){
      if(right-left>.008&&top>y)sheet(0,left,right,y,top);
    }
    const strip=(y,top,holes)=>{
      let left=0;
      for(const [a,b] of holes){
        brick(left,a,y,top);
        left=b;
      }
      brick(left,w,y,top);
    };
    function surround(a,b,y,top,depth){
      const d=depth/2;
      for(const x of [a,b])block(x,(y+top)/2,d,.061,top-y,.019-depth,trim);
      for(const h of [y,top])block((a+b)/2,h,d,b-a,.056,.019-depth,shadow);
    }
    block(w/2,L.brickCoping-.044,.011,w,.087,.229,trim);
    block(w/2,(head+L.brickCoping)/2,-.163,w,head-L.brickCoping,.094,zinc);
    block(w/2,head-.046,.018,w+.05,.092,.325,shadow);
    if(terrace)railing(.29,w-.23,head,-.17);
    const small=[],shops=[];
    for(let j=0;j<grid.length;j++){
      const x=grid[j],first=j===0,last=j===grid.length-1;
      const a=first?0:x-m.pier/2,b=last?w:x+m.pier/2,width=b-a,center=(a+b)/2;
      block(center,(head+L.brickCoping)/2,.031,width,head-L.brickCoping,.223,stone);
      for(let k=1;k<5;k++)block(center,L.brickCoping+(head-L.brickCoping)*k/5,.147,width,.015,.011,0xb3a899);
      if(publicFace) {
        sheet(0,a,b,low,L.brickCoping-.075,.125);
        for(const t of [a,b])block(t,(low+L.brickCoping)/2,.061,.025,L.brickCoping-low-.08,.133,0x713f33);
      }
      if(last)break;
      const pitch=grid[j+1]-x,u=x+pitch/2;
      const [px,,pz]=p(u,0,.066),grade=world.heightAt(px,pz);
      const inner=pitch-m.pier-.073;
      windows(u-inner/2,u+inner/2,...L.fourthWindow,calibrated?.lights??Math.max(2,Math.round(inner/1.84)),
        calibrated?field.topRails:[.333,.667],-.045);
      if(calibrated){
        block(u,339.395,-.054,inner,.988,.081,0xabb2bb);
        block(u,338.827,.01,inner,.079,.155,shadow);
        block(u,335.99,.082,inner+.12,.085,.246,calibrated.coping);
      }
      const count=publicFace?m.lights:Math.max(1,Math.round(pitch/3.5));
      for(let k=0;k<count;k++){
        const center=u+(k-(count-1)/2)*pitch*.91/count;
        const width=calibrated?.windowWidth??m.windowWidth;
        const a=center-width/2,b=center+width/2;
        small.push([a,b]);
        for(const [y,top] of L.upperWindows){
          surround(a,b,y,top,-.176);
          windows(a,b,y,top,2,[.495],-.168);
          block(center,y-.047,-.021,width+.14,.089,.344,calibrated?light:stone);
        }
      }
      if(grade>L.storefrontHead-.25)continue;
      const opening=pitch-m.pier-.29,storefrontY=Math.max(L.street,grade-.11);
      const left=u-opening/2,right=u+opening/2;
      shops.push([left,right]);
      brick(left,right,low,storefrontY);
      block(u,(L.storefrontHead+L.estimatedSecond)/2,.027,opening,L.estimatedSecond-L.storefrontHead,.139,metal);
      if(calibrated){
        const h=L.storefrontHead;
        block(u,h+.53,.122,opening,.49,.13,0x818993);
        block(u,h+.894,.129,opening,.287,.071,shadow);
        for(const offset of calibrated.grille)block(u,h+offset,.188,opening,.045,.133,light);
        for(const t of calibrated.uprights)block(left+t*opening,h+.897,.213,.085,.27,.141,light);
        block(u,h+1.062,.147,opening,.059,.18,stone);
      }else for(const offset of [.28,.46,.64,.82])block(u,L.storefrontHead+offset,.111,opening,.027,.037,zinc);
      surround(left,right,storefrontY,L.storefrontHead,-.223);
      if(publicFace){
        const count=calibrated?.lights??m.storefrontLights;
        for(let k=0;k<count;k++){
          const x=left+opening*(k+.5)/count;
          sheet(name==='short'?6:5,x-opening/count/2,x+opening/count/2,storefrontY,L.storefrontHead,-1.15);
          block(x,L.storefrontHead-.18,-.54,.62,.07,.14,0xffebbc);
          block(x,storefrontY+.682,-.832,opening/count,.94,.19,0x765641);
          block(x,storefrontY+1.153,-.775,opening/count,.055,.31,0xcba268);
        }
        windows(left,right,storefrontY,L.storefrontHead,count,calibrated?field.storeRails:[.35,.675],-.209,calibrated?light:alum,true);
        block(u,L.storefrontHead+.13,-.12,opening,.097,.597,metal);
        if(j===F[name].entranceBay){
          block(u,L.storefrontHead+.496,.177,opening,.48,.11,shadow);
          sheet(name==='short'?8:7,left+.06,right-.06,L.storefrontHead+.3,L.storefrontHead+.70,.238);
        }
      }else windows(left,right,storefrontY,L.storefrontHead,m.storefrontLights,[.661],-.209);
      block(u,storefrontY-.089,-.09,opening,.177,.324,stone);
      if(publicFace){
        if(j===F[name].entranceBay){
          doors(u,storefrontY,3.695,-.169);
          if(!calibrated)awning(f,u,opening,.959,L.storefrontHead+.258);
        }
        block(x+.083,storefrontY+2.974,.186,.167,1.102,.152,metal);
        block(x+.083,storefrontY+2.974,.267,.111,1.013,.054,0xffddae);
      }
    }
    strip(low,L.storefrontHead,shops);
    let bottom=L.storefrontHead;
    for(const [y,top] of L.upperWindows){
      brick(0,w,bottom,y);strip(y,top,small);bottom=top;
    }
    brick(0,w,bottom,L.brickCoping);
  }
  cap(perimeter,L.deck);
  // The shared terrain meets all thresholds. No raised plate across the
  // walkable court between the entrance and the outer edge of the canopy.
  for(const name of ['long','short','end','rear','return']){
    const terrace=name==='long';
    wing(name,facade(...edges[name]),axes[name],terrace||name==='rear'?L.frontCap:L.shortCap,terrace);
  }
  for(const [a,b] of [[q[1],stair[0]],[stair[3],q[2]]]){
    const f=facade(a,b);
    wing('north',f,[0,f.w],L.frontCap,true);
  }
  // Stair body is a projected volume with two deep returns. The outer
  // screen is set behind the zinc fascia, with a dark gap below each blade.
  const plate=F.stair.sign;
  cap(stair,R.stair);
  for(let i=0;i<4;i++){
    const {w,block,sheet}=facade(stair[i],stair[(i+1)%4]);
    const start=i===3?L.deck:L.brickCoping;
    if(i!==3){
      sheet(0,0,w,low,start);
      block(w/2,start-.065,.023,w+.087,.129,.219,stone);
    }
    block(w/2,(start+R.stair)/2,-.079,w,R.stair-start,.156,zinc);
    const seams=Math.round(w/1.28);
    for(let j=0;j<=seams;j++)block(w*j/seams,(start+R.stair)/2,.002,.017,R.stair-start,.014,metal);
    block(w/2,R.stair-.061,0,w+.091,.121,.185,alum);
    const span=R.stairScreen-R.stair;
    block(w/2,R.stair+span/2,-.29,w-.51,span,.078,shadow);
    for(let j=0;j<9;j++)block(w/2,R.stair+span*(j+.5)/9,-.193,w-.325,.069,.145,metal);
    if(i===1)sheet(2,(w-plate.width)/2,(w+plate.width)/2,plate.centerY-plate.height/2,
      plate.centerY+plate.height/2,.037);
  }

  function curtain(f,main=false) {
    const {w,sheet,windows,block,doors}=f,n=Math.max(2,Math.round(w/1.24));
    sheet(0,0,w,low,L.street);
    let previous=L.street;
    // Set the interior wall back from the clear glass. Aligned ceilings,
    // inset lamps, and vertical posts remain visible at oblique angles.
    for(const [y,h] of F.estimated.glassBands){
      block(w/2,(previous+y)/2,-.093,w,y-previous,.191,zinc);
      block(w/2,h-.073,-.595,w,.146,1.188,0xd8d2c6);
      block(w/2,y+.014,-.584,w,.058,1.16,metal);
      for(let j=0;j<n;j++){
        const left=j*w/n,right=(j+1)*w/n;
        sheet(5,left,right,y,h,-1.146);
        block(left,(y+h)/2,-1.098,.102,h-y,.132,metal);
        block((left+right)/2,h-.195,-.711,.414,.061,.356,0xfff3c9);
      }
      for(const x of [.077,w-.077])block(x,(y+h)/2,-.573,.15,h-y,1.16,zinc);
      windows(.1,w-.1,y,h,n,[D.divider[0]],-.062,alum,true);
      if(y>L.street+.5){
        const a=w*.22;
        for(const u of [a,w-a]){
          block(u,y+.344,-.731,1.076,.42,.454,0x283e52);
          block(u,y+.683,-.923,1.077,.31,.11,0x415769);
          for(const side of [-1,1])block(u+.419*side,y+.118,-.701,.047,.223,.049,metal);
        }
        for(let j=0;j<3;j++){
          const x=w*(j+1)/4;
          block(x,h-.203,-.52,.055,.067,.888,0xfff2df);
          block(x,y+.854,-.399,.025,1.706,.025,alum);
        }
        block(w/2,y+1.01,-.399,w-.24,.042,.061,alum);
      }
      for(const u of [0,w])block(u,(y+h)/2,.006,.136,h-y,.131,zinc);
      for(let j=0;j<=n;j++)block(.1+(w-.2)*j/n,(previous+y)/2,.01,.019,y-previous,.016,metal);
      previous=h;
    }
    block(w/2,(R.coreCoping+previous)/2,-.088,w,R.coreCoping-previous,.176,zinc);
    block(w/2,R.coreCoping-.069,.031,w+.03,.138,.193,metal);
    if(main){
      doors(w/2,L.street,D.doorWidth,-.012);
      awning(f,w/2,canopy.u[1]-canopy.u[0],canopy.v[1]-canopy.v[0],L.entranceCanopy);
      const width=canopy.u[1]-canopy.u[0],depth=canopy.v[1]-canopy.v[0];
      for(let j=0;j<19;j++)block(w/2,L.entranceCanopy-.22,(j+.5)*depth/19,width,.046,.199,0x30363d);
      block(w/2,L.entranceCanopy-.139,depth,width+.114,.232,.081,0x242933);
      for(const side of [-1,1]){
        block(w/2+side*width/2,L.entranceCanopy-.153,depth/2,.08,.241,depth,0x242933);
        block(w/2+side*1.846,L.street+1.294,.076,.072,2.58,.09,alum);
        block(w/2+side*1.247,L.street+1.46,.069,.21,.172,.014,0x183549);
      }
    }
  }
  for(let i=0;i<lobby.length-1;i++)curtain(facade(lobby[i],lobby[i+1]),i===0);
  for(const f of [facade(q[3],lobby[0]),facade(lobby.at(-1),joint)]) {
    f.block(f.w/2,(low+L.frontCap)/2,-.089,f.w,L.frontCap-low,.179,zinc);
    for(const [y,h] of F.estimated.glassBands.slice(0,4))
      f.windows(.085,f.w-.085,y,h,Math.max(2,Math.round(f.w/1.25)),[.285]);
  }
  // The occupied penthouse and shallow folded overhang have opposite falls.
  // The original survey height lies on the main membrane, below equipment.
  const [u0,u1,v0,v1]=R.lounge.bounds;
  const [ea,eb,ec,ed]=R.eaves.bounds;
  const lounge=rect(R.lounge.bounds),eave=rect(R.eaves.bounds);
  cap(lounge,R.lounge.heightAt);cap(eave,R.eaves.heightAt);
  cap(rect([ea,u0,ed,v1]),()=>R.eaves.heightAt(ed));
  function fascia(a,b,height,deep,tint) {
    const f=facade(a,b), h0=height(a[1]),h1=height(b[1]);
    const A=f.p(0,h0),B=f.p(f.w,h1),C=f.p(f.w,h1-deep),D=f.p(0,h0-deep);
    layers[3].p.push(...A,...B,...C,...A,...C,...D);
    layers[3].uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
    f.block(f.w/2,Math.min(h0,h1)-deep,-.061,f.w,.072,.169,tint);
  }
  for(let i=0;i<lounge.length;i++){
    const a=lounge[i],b=lounge[(i+1)%4],f=facade(a,b);
    const h=R.lounge.heightAt((a[1]+b[1])/2);
    f.block(f.w/2,(L.deck+h)/2-.11,-.131,f.w,h-L.deck-.19,.264,metal);
    fascia(a,b,R.lounge.heightAt,.34,shadow);
    if(i!==1)f.windows(.397,f.w-.397,L.deck+.34,343.307,Math.round(f.w/1.337),[.39],.054,zinc);
    fascia(eave[i],eave[(i+1)%4],R.eaves.heightAt,i===2?.63:.344,shadow);
  }
  const trimY=R.eaves.heightAt(ed);
  inset(ea,u0,trimY-.49,trimY,v1,.129,shadow);
  axis.block(ea,(trimY+trimY-.45)/2,-(ed+v1)/2,.146,.45,v1-ed,metal);
  axis.block(u0,trimY-.248,-(ed+v1)/2,.17,.498,v1-ed,metal);
  for(const u of axes.long.map(x=>x+q[2][0]))if(u<eb)inset(u-.092,u+.092,L.deck,R.eaves.heightAt(ec)-.297,ec+.32,.178,zinc);
  // Utilities are concentrated on the central circulation volume.
  cap(core,R.core.heightAt);
  for(let i=0;i<core.length;i++) {
    const f=facade(core[i],core[(i+1)%core.length]);
    if(i>=lobby.length-1){
      f.block(f.w/2,(L.deck+R.coreCoping)/2,-.096,f.w,R.coreCoping-L.deck,.193,zinc);
      if(i===6||i===7)f.windows(.24,f.w-.24,L.deck+.15,343.04,3,[.58],.061);
    }
    f.block(f.w/2,R.coreCoping-.071,-.04,f.w+.059,.142,.215,alum);
  }
  const topReturn=facade(core[0],lobby[0]);
  topReturn.block(topReturn.w/2,(L.deck+R.coreCoping)/2,-.073,topReturn.w,R.coreCoping-L.deck,.146,zinc);
  for(const [a,b,c,d] of R.plant.units){
    const top=R.plant.top,y=R.core.heightAt(c);
    inset(a,b,y,top-.093,(c+d)/2,d-c,metal);
    inset(a-.042,b+.042,top-.093,top,(c+d)/2,d-c+.084,alum);
    for(let j=0;j<6;j++)inset(a+.052,b-.052,top-.265-j*.134,top-.203-j*.134,c,.095,shadow);
  }
  // The playable bridge ends at B. Join its outer roof and glazing to the
  // recessed penthouse, strictly behind the existing fifth-floor portal.
  const [x,z]=bridge.b,dx=x-bridge.a[0],dz=z-bridge.a[1],dist=Math.hypot(dx,dz);
  const landing=(d,offset)=>toLocal(x+(dx*d+dz*offset)/dist,z+(dz*d-dx*offset)/dist);
  const [a,b]=bridge.landing, link=facade(landing(a,0),landing(b,0));
  link.block(link.w/2,bridge.top-.102,0,link.w,.204,bridge.width,metal);
  link.block(link.w/2,L.deck+.036,0,link.w,.125,3.22,metal);
  for(const s of [-1,1]){
    link.block(link.w/2,342.59,1.36*s,link.w,.71,.63,metal);
    const section=facade(landing(a,1.47*s),landing(b,1.47*s));
    section.windows(0,section.w,L.deck+.09,bridge.top-.14,2,[.31,.78],0,zinc);
  }
  const group=new T.Group();
  group.name='Evansdale Crossing';
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),boxes.length);
  boxes.forEach(([matrix,tint],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint);});
  mesh.name='Crossing / cladding and frames';
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);
  let glazing,curtainGlass;
  layers.forEach(({map,p,uv},i)=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const mat=i===0&&library?
      new T.MeshStandardMaterial({side:T.DoubleSide,...brickSurface(library),color:0xd5b6af}):
      new T.MeshLambertMaterial({side:T.DoubleSide,map,color:i===3?0x3b4450:0xffffff});
    if(i===4){
      curtainGlass=mat;
      mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true;mat.opacity=.48;
    }
    if(i===1){
      glazing=mat;
      mat.emissiveMap=inside;mat.emissive.setHex(0xfff3de);mat.emissiveIntensity=0;
    }
    if(i===0||i===1)applyBake(library,i===0?'crossingBrick':'crossingGlass',g,mat);
    if(i===1||i===4)reflectWeather(scene,mat);
    const m=new T.Mesh(g,mat);
    m.name='Crossing / '+['brick','glass','letters','roof','curtain wall'][i];
    m.castShadow=i===3||i===0;
    m.receiveShadow=true;
    group.add(m);
  });
  scene.add(group);
  return (night=0)=>{
    const n=T.MathUtils.clamp(night,0,1);
    glazing.emissiveIntensity=n*1.04;
    curtainGlass.opacity=.48-.3*n;
  };
}
