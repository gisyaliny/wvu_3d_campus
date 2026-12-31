import {sight} from './params/lens.js';
import * as T from './vendor/three.module.min.js';
import {wiseId as id,wiseParameters} from './params/wise-library.js';
const stone=0xdbcdb5, sill=0xe9dfc9, bronze=0x4e4a41, steel=0x697475;
const shadow=0x473832, roof=0x2f353e;
const white=0xffffff;
const both=[-1,1];

// All textures are drawn locally. The rows in the glazing atlas represent
// different rooms, with a matching emissive mask for the night transition.
function surface(w,h,draw) {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'));
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.anisotropy=4;
  return texture;
}

function finishes() {
  let state=1931;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const blocks=(limestone)=>surface(512,512,c=>{
    const rows=limestone?8:48, cols=limestone?4:16;
    const w=512/cols,h=512/rows;
    c.fillStyle=limestone?'#998d78':'#a07e68';c.fillRect(0,0,512,512);
    for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
      const x=i*w+(j%2)*w*.5,y=j*h;
      const l=limestone?78+rand()*6:35+rand()*11;
      c.fillStyle='hsl('+(limestone?37:10+rand()*6)+' '+(limestone?29:43)+'% '+l+'%)';
      c.fillRect(x,y,w-1.18,h-1.17);
      c.fillStyle='#ffffff27';c.fillRect(x,y,w-1,limestone?2:1);
      c.fillStyle='#311e191b';c.fillRect(x,y+h-2,w-1,1);
    }
    for(let i=0;i<13000;i++){
      c.fillStyle=i%2?'#ffffed17':'#31130913';c.fillRect(rand()*512,rand()*512,1.6,1);
    }
  });
  function glazing(night) {
    return surface(1024,512,c=>{
      for(let i=0;i<16;i++){
        c.save();c.translate((i%8)*128,Math.floor(i/8)*256);
        c.beginPath();c.rect(0,0,128,256);c.clip();
        const lit=i%4!==1;
        const g=c.createLinearGradient(0,0,0,256);
        g.addColorStop(0,night?'#332719':'#273946');
        g.addColorStop(.14,night?'#fce3b2':'#677c8b');
        g.addColorStop(.58,night?'#d8b376':'#445868');
        g.addColorStop(1,night?'#634128':'#253742');
        c.fillStyle=g;c.fillRect(0,0,128,256);
        // Reflected daylight is continuous across the glazing. Interior
        // shade heights alone vary, without a painted scene on each pane.
        if(i%4===2){
          const h=22+Math.floor(i/4)*14;
          c.fillStyle=night?'#897252':'#989386';c.fillRect(0,0,128,h);
          c.fillStyle='#41281446';c.fillRect(0,h-2,128,2);
        }
        c.fillStyle='#1b212577';
        c.fillRect(0,0,128,5);c.fillRect(0,0,3,256);c.fillRect(125,0,3,256);
        if(night&&!lit){c.fillStyle='#04070a';c.fillRect(0,0,128,256);}
        c.restore();
      }
    });
  }
  const signs=surface(1536,320,c=>{
    c.fillStyle='#d8c9ae';c.fillRect(0,0,1536,320);
    c.textAlign='center';c.textBaseline='middle';
    for(const [i,label] of ['DOWNTOWN CAMPUS LIBRARY','WISE LIBRARY'].entries()){
      c.font='bold '+(i?135:97)+'px Georgia,serif';
      c.fillStyle='#fff2d6';c.fillText(label,768,84+i*160,1460);
      c.fillStyle='#3f392e';c.fillText(label,768,80+i*160,1460);
    }
  });
  function mat(map=null,extras={}){
    return new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,...extras});
  }
  return {
    structure:mat(), brick:mat(blocks(false)), limestone:mat(blocks(true)),
    windows:mat(glazing(false),{emissive:0xffdfad,emissiveMap:glazing(true),emissiveIntensity:0}),
    lettering:mat(signs,{emissive:0xffefd2,emissiveMap:signs,emissiveIntensity:0}),
    lamps:mat(null,{emissive:0xffdf99,emissiveIntensity:0}),
  };
}

export function buildWiseLibrary(scene,data,world) {
  const library=(data.central || data).buildings.find(b=>b.id===id);
  const skip=new Set();
  if(!library)return {skip,update(){}};
  const {frame,plan,parts,facades,entries}=wiseParameters(library);
  skip.add(id);
  const root=new T.Group();
  root.name='Wise Library · Downtown Campus Library';
  scene.add(root);
  const mats=finishes(),groups={},palette=new Map();
  // Project the single OSM footprint into coordinates along the Clark Hall
  // elevation. +u runs southeast, +v southwest, as in the roof survey.
  const {downtown,wise,atrium}=parts;
  const {bow,north}=facades;
  const position=(u,y,v)=>{
    const [x,z]=frame.world([u,v]);
    return [x,y,z];
  };
  function quad(a,b,d,e,color,key='structure',uv=[0,0,1,1]){
    const layer=groups[key]??={points:[],colors:[],indices:[],uv:[]};
    const i=layer.points.length/3;
    if(!palette.has(color))palette.set(color,new T.Color(color).toArray().map(n=>Math.round(n*255)));
    const rgb=palette.get(color);
    layer.points.push(...a,...b,...d,...e);layer.colors.push(...rgb,...rgb,...rgb,...rgb);
    const [u,v,h,k]=uv;
    layer.uv.push(u,v,h,v,h,k,u,k);
    layer.indices.push(i,i+1,i+2);
    if(d!==e)layer.indices.push(i,i+2,i+3);
  }
  function cap(poly,y,col=roof) {
    const pts=poly.map(([x,z])=>position(x,y,z));
    const faces=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]);
    for(const [i,j,k] of faces)quad(pts[i],pts[j],pts[k],pts[k],col);
  }
  function edge([u,v],[a,b]) {
    const w=Math.hypot(a-u,b-v),dx=(a-u)/w,dz=(b-v)/w;
    const at=(x,y,t=0)=>position(u+x*dx+t*dz,y,v+x*dz-t*dx);
    function panel(x,y,width,h,t,color,key,uv){
      quad(at(x,y,t),at(x+width,y,t),at(x+width,y+h,t),at(x,y+h,t),color,key,uv);
    }
    function block(x,y,width,h,t,color,key='structure',near=0){
      const end=x+width,q=y+h;
      panel(x,y,width,h,t,color,key);
      quad(at(x,y,near),at(x,y,t),at(x,q,t),at(x,q,near),color);
      quad(at(end,y,t),at(end,y,near),at(end,q,near),at(end,q,t),color);
      quad(at(x,q,t),at(end,q,t),at(end,q,near),at(x,q,near),color);
      quad(at(x,y,near),at(end,y,near),at(end,y,t),at(x,y,t),color);
    }
    function wall(low,high,isStone=false) {
      const scale=isStone?5.6:3.84;
      panel(0,low,w,high-low,0,white,isStone?'limestone':'brick',[0,0,w/scale,(high-low)/scale]);
    }
    return {w,at,panel,block,wall};
  }
  let index=0;
  function pane(face,x,y,w,h,divisions=2,depth=.06) {
    const {panel}=face;
    const tile=(index++*7)%16,u=tile%8/8,v=.5*Math.floor(tile/8);
    const margin=.052,unit=w/divisions;
    panel(x-margin,y-margin,w+2*margin,h+2*margin,depth-.018,bronze);
    for(let i=0;i<divisions;i++){
      panel(x+i*unit,y,unit,h,depth,white,'windows',[u+.001,v+.002,u+.124,v+.498]);
      if(i)panel(x+i*unit-.028,y,.056,h,depth+.015,bronze);
    }
    if(h>2.2)panel(x,y+h*.72,w,.054,depth+.023,bronze);
  }
  function bay(face,x,y,w,h,parts=2) {
    pane(face,x,y,w,h,parts);
    face.block(x-.17,y-.2,w+.34,.17,.21,sill);
    face.panel(x-.15,y+h+.04,w+.3,.15,.085,stone);
  }
  function entry(face,offset,p,old=false) {
    const x=p.u-offset;
    const {panel,block,at}=face;
    const [gx,,gz]=at(x,0,.53);
    const y=world.heightAt(gx,gz)+.048;
    const span=p.width, left=x-span/2, leaf=span/4;
    block(left-.54,y-.39,span+1.08,5.09,.12,stone);
    panel(left,y-.14,span,3.84,.15,shadow);
    for(let i=0;i<4;i++) {
      const a=left+.061+i*leaf,w=leaf-.122;
      pane(face,a,y+.07,w,p.height,1,.184);
      block(a,y+.08,w,.195,.234,bronze,'structure',.18);
      block(a+.05,y+1.06,w-.10,.062,.267,steel,'structure',.19);
      block(a+(i%2 ? .138 : w-.184),y+.88,.046,.55,.321,sill,'structure',.26);
      pane(face,a,y+p.height+.19,w,3.43-p.height,1,.198);
    }
    const v=old?0:.5;
    const [w,h]=p.sign;
    // Local +u points to the reader's left on the Clark Hall elevation.
    panel(x-w/2,y+4.16-h/2,w,h,.139,white,'lettering',[1,v+.012,0,v+.488]);
    const width=span+1.24;
    for(const sign of both){
      const a=x+sign*(span/2+.255);
      block(a-.207,y-.34,.414,4.91,.313,sill);
      block(a-.143,y+2.16,.286,.71,.404,bronze);
      panel(a-.092,y+2.22,.184,.56,.416,0xffebbb,'lamps');
      block(a-.258,y-.24,.516,.76,.413,stone);
      block(a-.302,y+4.37,.604,.19,.43,sill);
      quad(at(a-.033,y+3.32,p.canopy-.09),at(a+.033,y+3.32,p.canopy-.09),
        at(a+.033,y+4.32,.32),at(a-.033,y+4.32,.32),bronze);
    }
    block(x-width/2,y+3.10,width,.131,p.canopy,bronze);
    block(x-width/2-.04,y+3.23,width+.08,.076,p.canopy+.036,steel);
    for(let k=-2;k<=2;k++) {
      const cx=x+k*leaf;
      block(cx-.027,y+3.264,.054,.116,p.canopy-.02,bronze);
      quad(at(cx-.188,y+3.092,.52),at(cx+.188,y+3.092,.52),
        at(cx+.188,y+3.092,.9),at(cx-.188,y+3.092,.9),0xffe8b7,'lamps');
    }
    block(left-.06,y-.098,span+.12,.114,.46,stone);
    block(x-width/2-.06,y+4.57,width+.12,.146,.432,sill);
  }
  const wallBase=280.65;
  function trim(f,top) {
    f.block(-.014,top-.364,f.w+.028,.231,.183,stone);
    f.block(-.018,top-.133,f.w+.036,.133,.228,sill);
    f.panel(0,top-.442,f.w,.078,.04,bronze);
  }
  function rows(f,levels,left=0,right=f.w,spacing=4.1) {
    const count=Math.floor((right-left)/spacing);
    for(let i=0;i<count;i++){
      const w=Math.min(2.34,(right-left)/count*.57);
      const x=left+(right-left)*(i+.5)/count-w/2;
      const [a,,b]=f.at(x+w/2,0,.04);
      const grade=world.heightAt(a,b);
      for(const y of levels)if(y>grade+.18)bay(f,x,y,w,north.height,w>2.1?north.pairedLights:2);
    }
  }

  // Fold real window reveals into the curved wall. The clear stone between
  // adjacent window bands is swept independently of the footprint chords.
  const arc=Array.from({length:bow.segments+1},(_,i)=>bow.arc(i/bow.segments));
  const arcWidth=bow.span*bow.radius;
  function radial(t,y,r=0) {
    const [u,v]=bow.arc(t),[a,b]=bow.center;
    return position(u+(u-a)*r/bow.radius,y,v+(v-b)*r/bow.radius);
  }
  function course(y0,y1,r0=0,r1=0,color=white,material='limestone',t0=0,t1=1) {
    const n=Math.ceil((t1-t0)*bow.segments-1e-6);
    for(let i=0;i<n;i++){
      const t=t0+(t1-t0)*i/n,q=t0+(t1-t0)*(i+1)/n;
      quad(radial(t,y0,r0),radial(q,y0,r0),radial(q,y1,r1),radial(t,y1,r1),
        color,material,[t*arcWidth/5.6,y0/5.6,q*arcWidth/5.6,y1/5.6]);
    }
  }
  function arcBay(t,w,y0,y1,lights,depth){
    const left=t-w/(2*arcWidth),right=t+w/(2*arcWidth);
    const f=edge(bow.arc(left),bow.arc(right));
    for(const x of [0,f.w])quad(f.at(x,y0),f.at(x,y0,-depth),
      f.at(x,y1,-depth),f.at(x,y1),0x938569);
    pane(f,0,y0,f.w,y1-y0,lights,-depth);
    f.block(-.11,y0-.156,f.w+.22,.156,.138,sill,'structure',-depth);
    f.block(-.095,y1,f.w+.19,.126,.068,stone,'structure',-depth);
    if(lights===2)f.panel(0,y0+(y1-y0)*.33,f.w,.045,.009-depth,bronze);
  }
  const {lower,middle,ribbon,cornice}=bow;
  course(wallBase,lower.sill);
  course(lower.head,middle.sill);
  course(middle.head,ribbon.sill);
  course(ribbon.head,cornice.bottom);
  for(const band of [lower,middle])for(let i=0;i<bow.bays;i++){
    const half=band.widthFraction*.5,lo=(i+.5-half)/bow.bays,hi=(i+.5+half)/bow.bays;
    course(band.sill,band.head,0,0,white,'limestone',i/bow.bays,lo);
    course(band.sill,band.head,0,0,white,'limestone',hi,(i+1)/bow.bays);
    arcBay((i+.5)/bow.bays,bow.pitch*band.widthFraction,band.sill,band.head,1+band.mullions,.195);
  }
  for(let i=0;i<ribbon.groups;i++){
    const a=i/ribbon.groups,b=(i+1)/ribbon.groups,margin=.28/arcWidth;
    course(ribbon.sill,ribbon.head,0,0,white,'limestone',a,a+margin);
    course(ribbon.sill,ribbon.head,0,0,white,'limestone',b-margin,b);
    arcBay((a+b)/2,(b-a)*arcWidth-.56,ribbon.sill,ribbon.head,ribbon.lightsPerGroup,ribbon.reveal);
  }
  for(const [y,h,r,color] of [[283.48,.13,.124,stone],[290.42,.13,.094,sill],[296.27,.28,.213,sill]]){
    course(y,y,0,r,color,'structure');
    course(y,y+h,r,r,color,'structure');
    course(y+h,y+h,r,0,color,'structure');
  }
  // Walk the outside contour once, omitting the buried faces of stacked lips.
  const section=[
    [cornice.bottom,0],[cornice.bottom,.36],[cornice.bottom+.52,.36],
    [cornice.bottom+.52,cornice.projection],[cornice.bottom+.98,cornice.projection],
    [cornice.bottom+.98,.6],[cornice.top,.6],[cornice.top,0],[downtown.y,0],
  ];
  for(let i=1;i<section.length;i++){
    const [y,r]=section[i-1],[nextY,nextR]=section[i];
    course(y,nextY,r,nextR,i<=2?stone:i<=4?sill:steel,'structure');
  }

  const back=u=>[u,plan[19][1]+(u-plan[19][0])*(plan[18][1]-plan[19][1])/(plan[18][0]-plan[19][0])];
  const west=downtown.upper.bounds[2], east=wise.stacks.bounds[0];
  const wing=wise.crown.bounds[2]+.43;
  const rect=([a,b,d,e])=>[[a,b],[d,b],[d,e],[a,e]];
  const front=edge(plan[7],[west,0]);
  front.wall(wallBase,downtown.y);
  trim(front,downtown.y);
  front.block(0,282.21,west,1.02,.15,stone);
  entry(front,0,entries[0]);
  for(let j=0;j<north.piers.length;j++) {
    const a=north.piers[j],b=north.piers[j+1]??west;
    const start=j===0?1:0;
    rows(front,north.sillY.slice(start),a+.2,b-.2,3.85);
    front.block(a,284.1,.3,17.88,.084,0x79382a);
    front.block(a-.035,301.78,.37,.28,.124,sill);
  }
  for(const y of [289.22,297.59])front.block(0,y,west,.115,.103,stone);
  for(let i=5;i<7;i++){
    const f=edge(plan[i],plan[i+1]);f.wall(wallBase,downtown.y);
    rows(f,north.sillY,0,f.w,3.15);trim(f,downtown.y);
  }
  const rear=[back(west),...plan.slice(19),plan[0]];
  for(let i=1;i<rear.length;i++){
    const f=edge(rear[i-1],rear[i]);f.wall(wallBase,downtown.y);
    rows(f,north.sillY);trim(f,downtown.y);
  }
  cap([...arc,plan[6],plan[7],[west,0],...rear.slice(0,-1)],downtown.y);
  edge([west,0],back(west)).wall(atrium.frontY,downtown.y);

  // A notched upper wing wraps around the barrel vault. Short mechanical
  // housings have low continuous louvres rather than full-storey windows.
  function upper(part,bottom,style) {
    const poly=part.plan||rect(part.bounds),top=part.y;
    cap(poly,top);
    for(let i=0;i<poly.length;i++){
      const f=edge(poly[i],poly[(i+1)%poly.length]);
      // Keep overlapping upper volumes from doubling their common wall.
      const base=i===3 && style==='stack' ? wise.y
        : i===3 && style==='service' ? wise.stacks.y : bottom;
      f.wall(base,top);
      trim(f,top);
      if(style==='stack'){
        const bays=Math.max(1,Math.round(f.w/facades.wise.pitch));
        for(let j=0;j<bays;j++) {
          const u=(j+.5)*f.w/bays;
          f.block(u-.79,302.52,1.58,top-303.57,.115,stone);
          for(const y of facades.wise.stackSills)pane(f,u-.58,y,1.16,2.45,2,.17);
        }
        f.block(0,top-.94,f.w,.24,.208,stone);
      }else if(style==='vent'){
        const w=f.w*.76;
        f.panel(f.w*.12,bottom+.18,w,top-bottom-.66,.045,bronze);
        for(let y=bottom+.26;y<top-.48;y+=.165)f.panel(f.w*.12,y,w,.042,.08,steel);
      }else if(style==='floor' && !(i>=2 && i<=4))rows(f,[bottom+1.04],0,f.w,3.5);
      else if(style==='service' && i!==3){
        f.panel(0,top-.85,f.w,.21,.055,stone);
        f.panel(.21,bottom+.18,.17,top-bottom-.91,.052,0x82412c);
        f.panel(f.w-.38,bottom+.18,.17,top-bottom-.91,.052,0x82412c);
      }
    }
  }
  upper(downtown.upper,downtown.y,'floor');
  for(const block of downtown.plant)upper(block,downtown.upper.y,'vent');

  // Short public entrances at each end of the central link. The clerestory
  // and the cylindrical roof are separately set back from both street faces.
  const lobby=edge([west,0],[east,0]),rearAtrium=edge(back(east),back(west));
  lobby.wall(wallBase,atrium.frontY,true);
  entry(lobby,west,entries[1],true);
  const mid=entries[1].u-west;
  for(const sign of both){
    pane(lobby,mid+sign*5.19-1.15,288.34,2.3,3.31,2,.051);
    lobby.block(mid+sign*3.55-.14,287.37,.28,9.37,.176,sill);
  }
  for(let i=0;i<5;i++)pane(lobby,.46+i*(lobby.w-.74)/5,292.9,(lobby.w-.74)/5-.247,3.47,3);
  lobby.block(0,292.41,lobby.w,.17,.211,sill);
  trim(lobby,atrium.frontY);
  rearAtrium.wall(wallBase,atrium.backY);trim(rearAtrium,atrium.backY);
  rows(rearAtrium,[284.29,288.37,292.45]);
  cap([[west,0],[east,0],back(east),back(west)],atrium.frontY);
  const {profile,vRange:[z1,z2],ribs}=atrium;
  const station=(i,z,h=0)=>position(profile[i][0],profile[i][1]+h,z);
  for(let j=0;j<profile.length-1;j++){
    const [a,ay]=profile[j],[b,by]=profile[j+1];
    const glass=0x6f8998;
    quad(station(j,z1),station(j+1,z1),station(j+1,z2),station(j,z2),glass);
    for(const z of [z1,z2]) {
      quad(position(a,atrium.frontY,z),position(b,atrium.frontY,z),station(j+1,z),station(j,z),0x405968);
      quad(position(a,atrium.frontY,z-.02),position(a+.062,atrium.frontY,z-.02),
        position(a+.062,ay,z-.02),position(a,ay,z-.02),steel);
    }
    for(let k=0;k<=ribs;k++){
      const z=z1+(z2-z1-.087)*k/ribs;
      quad(station(j,z,.052),station(j+1,z,.052),station(j+1,z+.087,.052),station(j,z+.087,.052),steel);
    }
    quad(station(j,z1,.032),position(a+.041,ay+.032+(by-ay)*.041,z1),
      position(a+.041,ay+.032+(by-ay)*.041,z2),station(j,z2,.032),bronze);
  }
  const [right,top]=profile.at(-1);
  const glassWall=edge([right,z1],[right,z2]);
  glassWall.wall(atrium.frontY,top,true);
  for(let i=0;i<ribs;i++)pane(glassWall,.05+i*glassWall.w/ribs,298.26,glassWall.w/ribs-.13,top-298.63,1);

  // Wise Library has two lower end bays. Its reading-room block faces the
  // link and projects above both end roofs. All three terminate at survey y.
  const northEnd=[wing,0], southEnd=back(wing);
  const body=[[east,0],northEnd,southEnd,back(east)];
  const ends=[northEnd,...plan.slice(12,19),southEnd];
  cap(body,wise.y);cap(ends,wise.endsY);
  const heritage=facades.wise;
  function oldFace(f,main){
    const top=main?wise.y:wise.endsY;
    f.wall(wallBase,top);trim(f,top);
    f.block(0,284.2,f.w,.59,.168,stone);
    if(main)f.block(0,299.47,f.w,.17,.16,sill);
    const n=Math.floor(f.w/heritage.pitch);
    for(let j=0;j<n;j++){
      const width=heritage.windowWidth, x=(j+.5)*f.w/n-width/2;
      const [gx,,gz]=f.at(x+width/2,0,.1);
      const low=Math.max(287.51,world.heightAt(gx,gz)+.5);
      bay(f,x,low,width,290.76-low);
      const [bottom,head]=heritage.readingRoom;
      const high=main?head:top-1.28;
      bay(f,x,bottom,width,high-bottom);
      if(main)f.panel(x,295.14,width,.09,.116,bronze);
      f.block(x-.16,high+.05,width+.32,.284,.176,stone);
    }
  }
  oldFace(edge(body[0],body[1]),true);oldFace(edge(body[2],body[3]),true);
  edge(body[1],body[2]).wall(wise.endsY,wise.y);
  edge(body[3],body[0]).wall(atrium.frontY,wise.y);
  for(let j=1;j<ends.length;j++)oldFace(edge(ends[j-1],ends[j]),false);

  upper(wise.stacks,wise.endsY,'stack');
  upper(wise.headhouse,wise.stacks.y,'vent');
  upper(wise.crown,wise.headhouse.y,'vent');
  upper(wise.eastStep,wise.endsY,'service');
  cap(rect(wise.eastStep.bounds),wise.endsY,bronze);

  for(const [key,layer] of Object.entries(groups)){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(layer.points,3));
    geom.setAttribute('color',new T.Uint8BufferAttribute(layer.colors,3,true));
    geom.setAttribute('uv',new T.Float32BufferAttribute(layer.uv,2));
    geom.setIndex(layer.indices);
    geom.computeVertexNormals();geom.computeBoundingSphere();
    const mesh=new T.Mesh(geom,mats[key]);
    mesh.name='Wise Library / '+key;
    mesh.castShadow=key==='brick'||key==='limestone';
    mesh.receiveShadow=key!=='windows';
    root.add(mesh);
  }
  function update(eye,night=0) {
    const d=Math.hypot(eye.x-55,eye.z-220);
    root.visible=d<sight.landmark;
    if(!root.visible)return;
    mats.windows.emissiveIntensity=.85*night;
    mats.lettering.emissiveIntensity=.62*night;
    mats.lamps.emissiveIntensity=1.27*night;
  }
  return {skip,update};
}
