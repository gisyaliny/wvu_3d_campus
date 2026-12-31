import {sight} from './params/lens.js';
import * as T from './vendor/three.module.min.js';
import {anchor,bearing,ercWorld,halls,towersParameters} from './params/towers-halls.js';

const pale=0xe6e4de, trim=0x424044, rib=0x4d392f, gray=0x898a88, white=0xe4e6e4;
const concrete=0xc9c2b4, teal=0x1f5a5c, tar=0x3a3c3f;
const sides=[-1,1];
function canvasMap(w,h,draw) {
  if(typeof document==='undefined')return null;
  const el=document.createElement('canvas');
  el.width=w; el.height=h; draw(el.getContext('2d'));
  const map=new T.CanvasTexture(el);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
  return map;
}

const lobbyPane=28;
function finishes(rand) {
  const brick=canvasMap(512,512,c=>{
    c.fillStyle='#b99a7c'; c.fillRect(0,0,512,512);
    for(let y=0;y<32;y++)for(let x=-1;x<13;x++){
      c.fillStyle='hsl('+(22+rand()*7)+' '+(32+rand()*9)+'% '+(52+rand()*12)+'%)';
      c.fillRect((x+y%2*.5)*512/13,y*16,38.1,14.52);
    }
  });
  const panes=canvasMap(1024,512,c=>{
    for(let i=0;i<32;i++){
      const x=i%8*128,y=Math.floor(i/8)*128;
      const g=c.createLinearGradient(x,y,x+18,y+128);
      if(i>=lobbyPane){ // undivided ground-floor glass; its bars are modelled
        g.addColorStop(0,'#5f7f86');g.addColorStop(.5,'#2b4147');g.addColorStop(1,'#1d2c31');
        c.fillStyle=g;c.fillRect(x,y,128,128);continue;
      }
      g.addColorStop(0,'#222527');g.addColorStop(.21,i%2?'#91a0aa':'#637785');
      g.addColorStop(1,i%3?'#35464e':'#232733');
      c.fillStyle=g;c.fillRect(x,y,128,128);
      if(i%4) {
        c.fillStyle=['#dcdad2','#c3c4c0','#eceae2'][i%3];
        const depth=rand()*91+12;
        c.fillRect(x,y,128,depth);
        c.fillStyle='#685d5337';
        for(let r=3;r<depth;r+=4)c.fillRect(x,y+r,128,1);
      }
      c.fillStyle='#e8edf431';c.fillRect(x+11,y,3,128);
      c.fillStyle='#252525';c.fillRect(x,y,7,128);c.fillRect(x+121,y,7,128);
      c.fillRect(x,y,128,8);c.fillRect(x,y+121,128,7);
      c.fillStyle='#c1b7a6';c.fillRect(x+62,y+4,4,120);
      c.fillStyle='#2f333a';c.fillRect(x+66,y+4,2,120);
    }
  });
  const light=canvasMap(1024,512,c=>{
    c.fillStyle='#000';c.fillRect(0,0,1024,512);
    for(let i=0;i<32;i++){
      if(i%3===0||i%7===0)continue;
      const x=i%8*128,y=Math.floor(i/8)*128;
      const g=c.createLinearGradient(x,y,x,y+128);
      g.addColorStop(0,i%4?'#ffeca4':'#e9f6ff');g.addColorStop(1,i%4?'#c37036':'#637284');
      c.fillStyle=g;c.fillRect(x+7,y+8,114,113);
      if(i>=lobbyPane)continue;
      c.fillStyle='#000';c.fillRect(x+61,y,8,128);
      c.fillStyle='#261d0fba';
      for(let j=0;j<4;j++)c.fillRect(x+7+j*28,y+92+rand()*18,28,13);
    }
  });
  const labels=canvasMap(1024,1024,c=>{
    c.textAlign='center';c.textBaseline='middle';
    c.shadowColor='#312718';c.shadowOffsetX=3;c.shadowOffsetY=4;c.shadowBlur=2;
    halls.forEach(({name},i)=>{
      c.fillStyle='#fffaf0';c.font='bold 55px Arial';
      c.fillText(name.toUpperCase(),512,i*128+36,289);
      c.fillText('TOWER',512,i*128+92,225);
    });
  });
  // Coursed fieldstone in buff, grey and rust, 3.24 x 2.51 m to the tile.
  const stone=canvasMap(512,512,c=>{
    c.fillStyle='#6d6458';c.fillRect(0,0,512,512);
    for(let y=0;y<512;){
      const h=Math.min(512-y,16+rand()*28);
      for(let x=0;x<512;){
        const w=Math.min(512-x,34+rand()*88),[a,b,d]=[[32,26,62],[26,34,47],[215,7,55],[36,30,71],[20,30,38]][Math.floor(rand()*5)];
        c.fillStyle='hsl('+a+' '+b+'% '+(d+rand()*9-4)+'%)';c.fillRect(x+1,y+1,w-3,h-3);x+=w;
      }
      y+=h;
    }
  });
  return {maps:[brick,panes,labels,stone],light};
}

// Clip the stepped terraces to the original ground-level envelope. Each
// survey zone intersects this particular footprint in one connected polygon.
function terrace(loop,[minU,minV,maxU,maxV]) {
  for(const [axis,limit,sign] of [[0,minU,1],[1,minV,1],[0,maxU,-1],[1,maxV,-1]]) {
    const next=[];
    for(const [i,a] of loop.entries()){
      const b=loop[(i+1)%loop.length];
      const da=(a[axis]-limit)*sign,db=(b[axis]-limit)*sign;
      if(da>=0)next.push(a);
      if(da*db<0)next.push(a.map((v,j)=>v+(b[j]-v)*da/(da-db)));
    }
    loop=next;
  }
  return loop;
}

export function buildTowersHalls(scene,data,world) {
  const plan=towersParameters(data.buildings||data.outside||[]);
  if(!plan)return {skip:new Set(),update(){}};
  const {erc,outline,covers,skip,podium,entry,dormWindows:win}=plan;
  const group=new T.Group();
  group.name='Evansdale Residential Complex';
  const [x0,z0]=anchor;
  const grade=(u,v)=>world.heightAt(...ercWorld(u,v));
  group.position.set(x0,0,z0);group.rotation.y=-bearing;
  let seed=475;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const {maps,light}=finishes(rand);
  const batches=maps.map(map=>({map,position:[],uv:[]}));
  const temp=new T.Object3D(), instances=[];
  function block(x,y,z,w,h,d,tint,angle=0) {
    if(h<=0)return;
    temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.y=-angle;temp.updateMatrix();
    instances.push([temp.matrix.clone(),new T.Color(tint)]);
  }
  // Local x follows the exterior clockwise. Depth is measured outwards.
  function face([x,z],[a,b]) {
    const w=Math.hypot(a-x,b-z), angle=Math.atan2(b-z,a-x);
    const c=(a-x)/w,s=(b-z)/w;
    const pt=(u,y,d=0)=>[x+c*u+s*d,y,z+s*u-c*d];
    const box=(u,y,d,l,h,r,tint)=>block(...pt(u,y,d),l,h,r,tint,angle);
    function sheet(layer,u,bottom,width,h,depth,index=0) {
      const m=batches[layer];
      const p=pt(u+width/2,bottom,depth),q=pt(u-width/2,bottom,depth);
      const r=pt(u-width/2,bottom+h,depth),t=pt(u+width/2,bottom+h,depth);
      m.position.push(...p,...q,...r,...p,...r,...t);
      const inset=index<4 ? .334 : .003;
      const left=layer===1?(index%8+.014)/8:layer===2?inset:(u-width/2)/3.24;
      const right=layer===1?left+.1215:layer===2?1-inset:left+width/3.24;
      const top=layer===1?1-(Math.floor(index/8)+.014)/4:layer===2?1-(index+.014)/8:(bottom+h-320)/2.51;
      const low=layer===1?top-.243:layer===2?top-.1215:(bottom-320)/2.51;
      m.uv.push(left,low,right,low,right,top,left,low,right,top,left,top);
    }
    const glass=(u,bottom,width,height,d)=>sheet(1,u,bottom,width,height,d,Math.floor(rand()*lobbyPane));
    const label=(u,bottom,width,d,i)=>sheet(2,u,bottom,width,i<4?win.nameHeight:width/8,d,i);
    return {w,box,pt,sheet,glass,label};
  }

  function walls(corners,draw) {
    corners.forEach((p,i)=>draw(face(p,corners[(i+1)%corners.length]),i));
  }

  function tower({name,u,v,width,depth,roof,wallSpan,angle,house,court,plant,annex,racks},index) {
    const [x,z]=ercWorld(u,v);
    group.userData.towers.push({name:name+' Tower',x,z,roof});
    const c=Math.cos(angle),s=Math.sin(angle);
    const pt=(a,b)=>[u+c*a-s*b,v+s*a+c*b];
    const rect=([a,b,d,e])=>[pt(a,b),pt(d,b),pt(d,e),pt(a,e)];
    function slab([a,b,d,e],bottom,top,color){
      const [x,z]=pt((a+d)/2,(b+e)/2);
      block(x,(top+bottom)/2,z,d-a,top-bottom,e-b,color,angle);
    }
    const half=wallSpan/2,base=329.39;
    const footprint=[-half,-half,half,half];
    slab(footprint,base-.2,base,0xafa498);
    slab([-width/2,-depth/2,width/2,depth/2],roof-.34,roof,tar);
    // Split masonry around each opening. Deep window reveals and independently
    // lit two-sash panes remain visible at grazing angles.
    walls(rect(footprint),({w,sheet,glass,box,label,pt},side)=>{
      const midY=(roof+base)/2,span=roof-base;
      const first=(w-win.pitch*(win.bays-1))/2;
      const edge=first-win.width/2;
      sheet(0,edge/2,base,edge,span,0);
      sheet(0,w-edge/2,base,edge,span,0);
      for(let j=0;j<win.bays;j++){
        const mid=first+j*win.pitch;
        let below=base;
        for(let k=0;k<win.rows;k++){
          const y=win.firstSill+k*win.storey;
          sheet(0,mid,below,win.width,y-below,0);
          below=y+win.height;
          glass(mid,y,win.width,win.height,-win.recess);
          box(mid,y-.042,-.017,win.width+.14,.084,.328,0xbdb1a1);
          box(mid,below+.038,-.054,win.width+.045,.076,.196,0x63524a);
        }
        sheet(0,mid,below,win.width,roof-below,0);
        for(const sign of sides){
          const [a,,b]=pt(mid+sign*win.width/2,0);
          const [d,,e]=pt(mid+sign*win.width/2,0,-win.recess-.012);
          face([a,b],[d,e]).sheet(0,(win.recess+.012)/2,base,win.recess+.012,span,0);
        }
        if(j===0)continue;
        const x=mid-win.pitch/2;
        sheet(0,x,base,win.pitch-win.width,span,0);
        box(x,midY,.07,.26,span,.165,rib);
      }
      // Cast panels between the lobby canopy and the first bedrooms.
      const low=podium.canopy,band=base+.08-low;
      box(w/2,low+band/2,-.02,w+.1,band,.14,concrete);
      for(let j=1;j<14;j++)box(w*j/14,low+band/2,.053,.024,band,.01,0xa39c8f);
      box(w/2,low+band*.55,.053,w,.024,.01,0xa39c8f);
      box(w/2,roof-.165,.06,w+.5,.32,.4,pale);
      box(w/2,roof-.36,.034,w+.16,.063,.133,0x69615b);
      if(side===2||side===3)label(w-edge/2,win.nameBase,win.nameWidth,.037,index);
    });

    function room(bounds) {
      const [u0,v0,u1,v1,top]=bounds;
      slab(bounds,roof,top-.18,white);
      slab([u0-.08,v0-.08,u1+.08,v1+.08],top-.18,top,tar);
      walls(rect(bounds),({w,box})=>{
        const h=top-roof-.26;
        for(let j=.4;j<w;j+=.4)box(j,roof+h/2,.02,.09,h,.06,0xcfd2d1);
        box(w/2,top-.13,.09,w+.2,.24,.06,white);
      });
    }
    room(house);
    if(annex)room(annex);
    if(plant)room(plant);
    walls(rect(court),({w,box},side)=>{
      if(side===(index<2?2:3))return;
      const h=court[4]-roof;
      box(w/2,roof+h/2,0,w,h,.1,white);
      for(let j=.4;j<w;j+=.4)box(j,roof+h/2,.06,.09,h,.06,0xcfd2d1);
      box(w/2,court[4]-.096,0,w,.192,.22,pale);
    });
    for(const rack of racks) {
      // A frame over the open part has its posts on the main deck.
      const supported=rack[0]>=house[0]&&rack[1]>=house[1]&&rack[2]<=house[2]&&rack[3]<=house[3];
      const foot=supported?house[4]:roof,h=rack[4]-foot;
      walls(rect(rack),({w,box})=>{
        const n=Math.ceil(w/3);
        for(let i=0;i<n;i++)box(w*i/n,foot+h/2,0,.088,h,.088,trim);
        for(let j=0;j<3;j++)box(w/2,rack[4]-.045-j*.41,0,w,.09,.08,gray);
      });
    }
  }
  group.userData.towers=[];
  halls.forEach(tower);

  const roofPoints=[],roofColors=[],paint=new T.Color();
  const tint=(n,color)=>{paint.set(color);for(let i=0;i<n;i++)roofColors.push(paint.r,paint.g,paint.b);};
  const quad=(a,b,c,d,color)=>{roofPoints.push(...a,...b,...c,...a,...c,...d);tint(6,color);};
  function cover(loop,top,low,wall) {
    for(const tri of T.ShapeUtils.triangulateShape(loop.map(p=>new T.Vector2(...p)),[])){
      for(const i of tri)roofPoints.push(loop[i][0],top,loop[i][1]);
      tint(3,0x6b6d70);
    }
    if(low===undefined)return;
    walls(loop,({w,box,sheet})=>{
      if(wall)box(w/2,(top+low)/2,-.05,w,top-low,.12,wall);
      else sheet(0,w/2,low,w,top-low,(top-low)*.008);
      box(w/2,top-.095,.048,w+.067,.19,.239,pale);
      box(w/2,top-.218,.021,w+.046,.056,.136,trim);
    });
  }
  cover(outline,podium.baseRoof);
  for(const {bounds,top,wall} of podium.zones)cover(terrace(outline,bounds),top,podium.baseRoof,wall);
  function entrance({box,pt,sheet},{along:u,underPorch}){
    const [x,,z]=pt(u,0,.56),y=grade(x,z)-.046;
    const {leafWidth:w,leafHeight:h,transom,leaves}=entry;
    const width=w*leaves,head=h+transom;
    box(u,y+head/2-.098,.088,width+.41,head+.306,.208,trim);
    for(let i=0;i<leaves;i++){
      const x=u+w*(i-(leaves-1)/2);
      sheet(1,x,y,w,h,.212,4*(1+i));
      sheet(1,x,y+h+.048,w,transom-.048,.216,4*(i+3));
      box(x,y+.158,.246,w-.1,.278,.055,0x736d63);
      box(x,y+1.01,.245,w-.085,.071,.055,pale);
      const pull=x+(i%2===0?1:-1)*(w/2-.143);
      box(pull,y+1.12,.313,.033,.436,.048,pale);
      for(const s of sides)box(pull,y+1.12+s*.196,.278,.03,.041,.09,pale);
    }
    const canopy=y+entry.canopy;
    box(u,canopy-.059,.813,width+1.58,.245,1.93,pale);
    if(underPorch)return;
    for(const s of sides){
      const a=u+s*(width/2+.38);
      box(a,y+head*.5,.159,.22,head+.31,.324,pale);
      box(a,canopy-.216,.873,.145,.16,1.67,trim);
    }
  }

  // Scalloped slab over the ground floor of three towers: one lobe per bay.
  function canopy({w,pt},[a,b]) {
    const n=Math.max(2,Math.round(w/podium.pier)),step=w/n/8,top=podium.canopy+.06,low=top-.24;
    const out=u=>1.45+.85*Math.abs(Math.sin(Math.PI*u*n/w));
    for(let u=-a*1.45;u<w+b*1.45-.01;u+=step){
      const e=Math.min(u+step,w+b*1.45),p=out(u),q=out(e);
      quad(pt(u,top,-1.2),pt(e,top,-1.2),pt(e,top,q),pt(u,top,p),0xd9dad6);
      quad(pt(u,low,-1.2),pt(e,low,-1.2),pt(e,low,q),pt(u,low,p),0xd8d5cc);
      quad(pt(u,low,p),pt(e,low,q),pt(e,top,q),pt(u,top,p),0xeceae3);
    }
  }
  // Shallow barrel vaults over the glazed dining bays.
  function vaults({w,pt,box,sheet},depth) {
    const n=podium.vaults,span=w/n,spring=podium.baseRoof-.42,rise=1.2,parts=12;
    const y=t=>spring+rise*(1-(2*t-1)**2);
    for(let j=0;j<n;j++){
      const at=j*span,[x,,z]=pt(at+span/2,0),foot=grade(x,z);
      box(at+span/2,(foot-1+foot+.95)/2,.06,span,1.95,.2,concrete);
      box(at+span/2,foot+1.35,.05,span-.3,.8,.1,teal);
      for(let i=0;i<parts;i++){
        const s=i/parts,t=(i+1)/parts,a=at+s*span,b=at+t*span,p=y(s),q=y(t);
        sheet(1,(a+b)/2,foot+1.75,b-a,(p+q)/2-foot-1.75,.07,lobbyPane+i%4);
        for(const [lift,color] of [[0,pale],[.26,0x85878a]])
          quad(pt(a,p+lift,-depth),pt(b,q+lift,-depth),pt(b,q+lift,1.15),pt(a,p+lift,1.15),color);
        quad(pt(a,p,1.15),pt(b,q,1.15),pt(b,q+.26,1.15),pt(a,p+.26,1.15),0xeceae3);
        if(i&&i%2===0)box(a,(foot+.95+p)/2,.11,.075,p-foot-.95,.09,0xb9bbb8);
      }
      box(at+span/2,foot+3.4,.11,span,.075,.09,0xb9bbb8);
    }
    for(let j=0;j<=n;j++){
      const [x,,z]=pt(j*span,0),foot=grade(x,z);
      box(j*span,(foot-.5+spring)/2,.2,.32,spring-foot+.5,.5,concrete);
    }
  }

  walls(outline,(f,side)=>{
    const {w,box,pt,sheet}=f,under=erc.base-2.1,top=podium.baseRoof;
    const porch=podium.terrace.side===side?podium.terrace:null,wall=porch?porch.from:w;
    sheet(0,wall/2,under,wall,top-under,0);
    if(!podium.arched[side])box(w/2,top-.176,.036,w+.054,.35,.184,pale);
    const door=entry.doors.find(d=>d.side===side);
    if(podium.arched[side])vaults(f,podium.arched[side]);
    else {
      const n=Math.max(1,Math.round(w/podium.pier)),pitch=w/n,rough=podium.stone.includes(side);
      for(let j=0;j<=n;j++){
        const [x,,z]=pt(pitch*j,0),foot=grade(x,z)-.4;
        if(door&&Math.abs(door.along-pitch*j)<2.6)continue;
        box(pitch*j,(foot+top)/2,.12,.5,top-foot,.42,concrete);
      }
      for(let j=0;j<n;j++){
        const u=pitch*(j+.5),[x,,z]=pt(u,0),foot=grade(x,z);
        if(porch&&u>porch.from)continue;
        if(door&&Math.abs(door.along-u)<pitch/2+2.2)continue;
        const ww=pitch-.5,head=top-.55,sill=rough?Math.max(foot+.5,head-3.1):foot+.35;
        sheet(rough?3:0,u,under,ww,sill-under,.03);
        if(head-sill<1.2)continue;
        box(u,sill+.45,.04,ww,.9,.08,teal);
        for(let k=0;k<3;k++)sheet(1,u+(k-1)*ww/3,sill+.9,ww/3,head-sill-.9,.055,lobbyPane+(j+k)%4);
        for(const k of [-.5,-1/6,1/6,.5])box(u+k*ww,(sill+head)/2,.09,.08,head-sill,.08,0xb9bbb8);
        for(const y of [sill+.02,sill+.9,sill+2.2])if(y<head)box(u,y,.09,ww,.07,.08,0xb9bbb8);
        box(u,head+.14,.04,ww,.28,.1,pale);
      }
      if(podium.lobed[side])canopy(f,podium.lobed[side]);
    }
    if(porch){
      // Raised open terrace: fieldstone parapet, blue coping, rail and a wall set back.
      const {from,floor,deep}=porch,l=w-from,u=from+l/2;
      sheet(3,u,under,l,floor+.12-under,0);
      box(u,floor+.16,.02,l,.1,.4,0x31539b);
      box(u,floor-.1,-deep/2,l,.2,deep,0x8d8b86);
      box(u,top-.35,-deep/2,l,.12,deep,pale);
      sheet(0,u,floor,l,top-floor-.3,-deep);
      const [a,,b]=pt(from,0),[c,,d]=pt(from,0,-deep);
      face([c,d],[a,b]).sheet(0,deep/2,floor,deep,top-floor-.3,0);
      for(const k of [.62,1.1])box(u,floor+k,.02,l,.05,.05,0xb9bbb8);
      for(let k=0;k<=l;k+=1.25)box(from+k,floor+.65,.02,.05,.95,.05,0xb9bbb8);
      for(const [k,color] of [[.3,0x35569c],[.42,0x6d7579],[.7,0x2b4147]])box(from+l*k,floor+1.08,-deep+.04,1.05,2.16,.08,color);
      const windows=[.16,.5,.83];
      for(const k of windows){box(from+l*k,floor-.95,.04,1.7,1.05,.1,pale);sheet(1,from+l*k,floor-1.38,1.45,.85,.1,lobbyPane);}
    }
    if(door)entrance(f,door);
  });
  for(const {ring:p,top} of covers){
    const [x,z]=p[0],[a,c]=p[1],w=Math.hypot(x-a,z-c),d=Math.hypot(a-p[2][0],c-p[2][1]);
    const xMid=(x+p[2][0])/2,zMid=(z+p[2][1])/2;
    const angle=Math.atan2(c-z,a-x);
    block(xMid,top-.167,zMid,w+.179,.334,d+.102,pale,angle);
    block(xMid,top-.418,zMid,w,.168,d,white,angle);
    walls(p,({w,box,pt},side)=>{
      if(side===0)return;
      box(w/2,top-.25,.03,w+.1,.42,.12,white);
      if(side===2)return;
      for(const u of [1.19,w/2,w-1.19]){
        const [x,,z]=pt(u,0,-.484),foot=grade(x,z)-.44;
        box(u,(foot+top)/2,-.484,.2,top-foot,.2,0xf0f0ec);
      }
    });
  }
  const cap=new T.BufferGeometry();
  cap.setAttribute('position',new T.Float32BufferAttribute(roofPoints,3));
  cap.setAttribute('color',new T.Float32BufferAttribute(roofColors,3));
  cap.computeVertexNormals();
  const common=new T.Mesh(cap,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  common.receiveShadow=true;common.castShadow=true;
  group.add(common);
  const solid=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),instances.length);
  instances.forEach(([matrix,color],i)=>{solid.setMatrixAt(i,matrix);solid.setColorAt(i,color);});
  solid.castShadow=solid.receiveShadow=true;
  group.add(solid);
  let glass;
  batches.forEach(({map,position,uv},i)=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    const mat=new T.MeshLambertMaterial({map,vertexColors:false,side:T.DoubleSide});
    if(i===1) {
      glass=mat; mat.emissiveMap=light;
      mat.emissive.setHex(0xffffff);mat.emissiveIntensity=0;
    }
    const mesh=new T.Mesh(geo,mat);
    mesh.castShadow=i===0;mesh.receiveShadow=true;
    if(i===2)mat.alphaTest=.39;
    mesh.name=['ERC masonry','ERC glazing','ERC lettering','ERC fieldstone'][i];
    group.add(mesh);
  });
  scene.add(group);
  return {skip,update(eye,night=0){
    group.visible=(eye.x-x0-78)**2+(eye.z-z0+42)**2<sight.landmark**2;
    glass.emissiveIntensity=T.MathUtils.clamp(night,0,1)*1.065;
  }};
}

