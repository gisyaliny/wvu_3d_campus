import {compass25 as P} from './params/brooks-compass25.js';
import {compassFacade,returnBay} from './brooks-compass25.js';
import {hall as h,brooksFrame,courtFace as F,bond,vestibule as lobby,portals23} from './params/brooks.js';
import {brooks,brooksFace} from './params/beam-street.js';
import {entryFinishes,portal23} from './brooks-portals23.js';
import {northCorner} from './params/brooks-north22.js';
import {loadingFace,loadingScreen} from './brooks-north22.js';

const stone=0xd5c9b4,steel=0x777e7d,sash=0x3d4142,brick=0xf8dfcf;
const {east:E,south:S,north:N,court:C,deck:D}=h;
const A=14.53,B=38.69,V=26.46,W=9.45;

// Keep the raw footprint for indexing. The recessed walls have a separate collider.
export function buildBrooks(k,ring,low,paint){
  const p=brooksFrame(ring),r=ring.slice();
  glassSurface(k,paint);
  entryFinishes(k,paint);
  r[0]=p(-bond.start,C);r[1]=p(F.stairU,C);r[2]=p(F.stairU,V);r[3]=p(A,V);
  r[4]=p(A,E);r[6]=p(S,E);r[8]=p(S,21.59);r[9]=p(-18.9,21.59);
  northCorner(r,p);
  const shelf=[p(N,C),p(N,W),p(S,W),r[8]];
  const shell=courses(bond.outline.map(i=>r[i]),bond.start,bond.start,bond.outline.indexOf(bond.westFrom));
  const upper=courses(shelf,-N,shell[bond.outline.indexOf(8)].start);
  k=masonryKit(k,[...shell,...upper]);
  for(let i=9;i<22;i++){
    const f=k.edge(r,i);
    brooksFace(k,f,i,low,brooks.rim);
    // Pale concrete parapet round the planted roof, seen in the 2020s aerial photo.
    f.box(0,brooks.rim-.32,-.36,f.width,.8,.1,0xc9c3b6);
    f.box(0,brooks.rim+.06,-.18,f.width,.12,.52,0xd0cabd);
  }
  loadingFace(k,r,low);
  loadingScreen(k,p);
  k.roof([r[0],...shelf,...r.slice(9)],brooks.top,0x55713a);
  k.roof([...shelf.slice().reverse(),...r.slice(1,5),r[6]],D,0x797c73);

  function side(a,b,y,t,material='brick',color=brick,chart){
    const f=k.edge([a,b],0),l=f.width/2,m=f.point;
    k.quad(material,m(-l,y),m(l,y),m(l,t),m(-l,t),color,l*1.4,(t-y)/1.4,chart?.uv(m(-l,y),m(l,y),t));
    return f;
  }
  for(let j=0;j<3;j++){
    const f=side(shelf[j],shelf[j+1],brooks.top,D);
    f.box(0,D-.12,0,f.width,.24,.24,stone);
  }
  side(p(8.7,E),p(A,E),289.87,290.53);
  // Upper roof volumes sit directly on the rear slab. The four edges
  // coincident with the window walls are closed by the façades below.
  for(const [a,b,c,d,y,type] of h.caps){
    const rect=[p(a,c),p(b,c),p(b,d),p(a,d)];
    const metal=type==='metal',green=type==='green';
    const [split,rim]=portals23.bridge.roofJoin;
    const contour=[...rect,rect[0]];
    let edge=courses(contour,0,0);
    if(d===E&&a===split){
      // Carry the long east wall's bond around the newly exposed step.
      const origin=shell[bond.outline.indexOf(4)].start+(A-split)-edge[3].start;
      edge=courses(contour,origin,origin);
    }
    if(type==='tower'&&a===S){
      side(rect[3],rect[0],289.87,y,'brick',brick,edge[3]);
      side(p(S,21.59),rect[0],D,289.87,'brick',brick,edge[3]);
    }
    k.roof(rect,y,green?0x788555:metal?0x888b87:0x747574);
    for(let j=0;j<4;j++){
      if(j===1&&b===A||j===2&&d===E||j===3&&a===S)continue;
      // The two stepped east caps share an internal face at the centre
      // of the upper entrance. Retain only the exposed parapet above it.
      if(d===E&&j===1&&b===split)continue;
      const start=d===E&&j===3&&a===split?rim:D;
      const f=side(rect[j],rect[(j+1)%4],start,y,metal?'plain':'brick',metal?0x686b68:brick,metal?null:edge[j]);
      if(metal){
        for(let u=.35;u<f.width;u+=1.08)f.box(u-f.width/2,(D+y)/2,0,.052,y-D,.09,steel);
        for(let i=0;i<4;i++)f.box(0,y-.26-i*.2,0,f.width,.1,.1,0x383b3b);
      }
      if(type==='tower')f.box(0,y+.13,0,f.width,.3,.21,0x918579);
      f.box(0,y-.05,0,f.width+.07,.103,.22,metal?0x9e9f9b:stone);
    }
  }
  // Position a façade along a constant u/v. Windows cut real apertures
  // instead of laying unbroken brick behind the glass.
  function wall(key,a,b,height,doors=[],grade=()=>270,glass=false){
    const along=a[0]===b[0]?1:0,L=a[along],R=b[along],sign=Math.sign(R-L);
    const f=k.edge([p(...a),p(...b)],0),w=f.width,m=f.sub(-w/2,0);
    const box=m.box;
    const point=(s,y,d=0)=>m.point(s,y,d);
    function panel(l,r,y,t,material='brick',d=0,color=brick){
      if(r-l<.001||t-y<.001)return;
      const pane=material==='pane';
      k.quad(material,point(l,y,d),point(r,y,d),point(r,t,d),point(l,t,d),
        color,(r-l)/1.4,(t-y)/1.4,pane?k.windowUV(glass&&y>274?3:4):null);
    }
    const openings=[];
    for(const id of doors){
      const loc=h.doors[id],[,,sill,width,cap]=loc,x=(loc[along]-L)*sign;
      const head=F.doors[id]?.[0]??sill+(portals23[id]?.opening??3.08);
      openings.push({x,sill,head,width,id});
      if(id==='south'){
        openings.push({x,sill:head,head:P.curtainTop,width,id:'curtain'});
        compassFacade(k,m,x,sill,width,head);
      }
      if(id==='south'){
        const [l,r,Y,T,pitch]=P.clerestory;
        const mid=L-(l+r)/2,n=Math.round((r-l)/pitch);
        openings.push({x:mid,sill:Y,head:T,width:r-l,id:'curtain'});
        for(let j=0;j<n;j++){
          const a=L-r+j*(r-l)/n,b=a+(r-l)/n;
          panel(a,b,Y,T,'pane',-.098,0x8498a5);
          box(a,(Y+T)/2,-.033,.068,T-Y,.16,steel);
        }
        box(mid,Y-.052,.024,r-l,.106,.205,stone);
        box(mid,T+.095,.413,r-l+.2,.17,.95,stone);
        box(mid,T+.174,.875,r-l+.23,.072,.065,steel);
      }
      if(cap){
        const [y,W,d]=cap,bridge=id==='bridge',z=bridge?.26:id==='stair'?F.shade[1]:.23;
        const middle=x+(id==='stair'?F.shade[0]-loc[1]:id==='lower'?-.45:0);
        box(middle,y-z/2,d/2,W,z,d,bridge?0xaaa295:steel);
        if(id!=='south')box(middle,y-z+.025,d,W+.04,.055,.12,0x3a4142);
        if(bridge){
          for(const s of [-1,1]){
            const e=x+s*(W/2-.085);
            box(e,y+.065,d/2,.168,.13,d,stone);
            for(const v of [.11,.91,1.65])box(e,y+.63,v,.076,1.07,.076,sash);
            for(const a of [.2,.96,1.115])box(e,y+a,d/2,.064,.056,d,0x384648);
            box(e-s*.123,y+.878,d/2,.043,.043,d+.038,0x445050);
            box(e-s*.061,y+.878,.114,.163,.043,.043,0x445050);
          }
        }else if(id==='stair'){
          box(middle,y-z+.037,d/2,W-.05,.075,d-.08,0x484344);
          for(const v of F.shade[2])box(v-C,y-z/2,d+.007,.017,z,.027,sash);
          box(middle,y-.018,d+.015,W+.014,.041,.089,0x555453);
          for(const v of [21.18,23.54])box(v-C,y-z-.01,.73,.234,.042,.222,0xc5bdab);
        }else if(id!=='south'){
          for(let i=1;i<7;i++)box(middle+W*(i/7-.5),y-z-.05,d/2,.09,.115,d,0x51585a);
        }
      }
      if(id==='lower'){
        const map=paint(768,96,(c,w,h)=>{
          c.fillStyle='#343e41';c.fillRect(0,0,w,h);
          c.textAlign='center';c.fillStyle='#f5eee0';c.font='600 62px Georgia,serif';
          c.fillText('B R O O K S   H A L L',w/2,68);
        });
        k.layer('brooksSign',{map});
        const q=(s,y)=>point(s,y,1.94);
        k.quad('brooksSign',q(x+1.45,285.16),q(x-1.45,285.16),q(x-1.45,285.53),q(x+1.45,285.53),0xffffff);
      }
    }
    if(key==='end'){
      const [x,width,base,height]=P.returnWindow;
      for(const y of h.levels.slice(0,3))openings.push({x,width,sill:y+base,head:y+base+height,id:'blinds'});
      returnBay(k,m,paint);
    }
    if(!glass)for(const v of h.bays[key]){
      const east=key==='east',at=east?v:key==='end'?-Math.abs(v):Math.abs(v),x=(at-L)*sign;
      const pair=east?![3.05,5.04,-2.14].includes(v):v<0;
      for(const floor of h.levels){
        if(key==='south'&&(at<29.4||floor>286||floor<278||
          (floor>282&&!P.upperBays.includes(at))||(floor===278.51&&at>32)))continue;
        if(key==='end'&&((floor<=278.51&&x<4.6)||(floor===270.71&&x<7.72)))continue;
        const row=key==='court'&&floor===h.levels[0]?F.lower.find(t=>t[0]===at):null;
        const roofBay=key==='north'&&floor>286;
        const sill=row?.[2]??floor+(roofBay?.16:.82),head=row?.[3]??(roofBay?F.metal[0]-.18:floor+2.98),width=row?.[1]??(pair?2.13:1.27);
        if(head>height||sill<grade(at))continue;
        if(openings.some(o=>o.sill<head&&o.head>sill&&Math.abs(x-o.x)<(width+o.width)/2+.28))continue;
        openings.push({x,width,sill,head,pair});
      }
    }
    const stoneTop=key==='east'?282.64:270.55;
    const lines=[...new Set([low,stoneTop,height,...openings.flatMap(o=>[o.sill,o.head])])].sort((a,b)=>a-b);
    openings.sort((a,b)=>a.x-b.x);
    for(let i=1;i<lines.length;i++){
      const y=lines[i-1],t=lines[i];
      const masonry=(l,r)=>t<=stoneTop||glass?panel(l,r,y,t,'brooksStone',0,stone):panel(l,r,y,t);
      let l=0;
      for(const o of openings)if(o.sill<=y&&o.head>=t){
        masonry(l,o.x-o.width/2);
        l=o.x+o.width/2;
      }
      masonry(l,w);
    }
    for(const {x,sill:y,head:t,width:g,id,pair} of openings){
      const H=t-y,l=x-g/2,r=x+g/2,center=(t+y)/2;
      if(id==='curtain'||id==='blinds')continue;
      const north=id==='stair'||id==='court';
      if(north){
        doorAssembly(k,m,id,x,l,r,y,t);
        continue;
      }
      if(id==='south'||id==='bridge'){
        portal23(k,m,id,x,y,g);
        continue;
      }
      const frame=sash,depth=id?-.19:-.109;
      panel(l,r,y,t,'pane',depth,id?0x9ba9a5:0xbdc9c8);
      for(const s of [l,r])box(s,center,depth/2,.074,H,-depth+.09,frame);
      box(x,t,depth/2,g+.07,.09,-depth+.13,frame);
      box(x,y,depth/2,g+.18,.104,-depth+.22,id?steel:stone);
      if(id){
        const mid=Math.min(.985,g/2-.07);
        for(const s of [-mid,0,mid])box(x+s,center,depth+.045,.083,H,.12,frame);
        for(const s of [-1,1]){
          const a=x+s*mid/2;
          box(a,y+.18,depth+.02,mid,.31,.075,frame);
          box(a,y+1.04,depth+.105,mid-.09,.069,.09,0xb6b7ac);
          box(x+s*.153,y+1.04,depth+.145,.041,.47,.053,0xd4d5cf);
          const side=x+s*(g/2+.4);
          box(side,y+2.09,.106,.19,.32,.23,sash);
          box(side,y+2.07,.21,.15,.19,.046,0xe4d7ae);
        }
        if(H>2.3)box(x,y+2.19,depth+.042,g,.11,.13,frame);
        box(x+g/2+.28,y+1.21,.035,.183,.25,.062,0x31506e);
      }else{
        if(pair)box(x,center,-.073,.068,H,.092,frame);
        box(x,t-.51,-.064,g,.05,.09,frame);
        if(key==='court'){
          box(x,y-.114,.017,g+.14,.157,.197,stone);
          box(x,y+.49,-.048,g,.061,.116,frame);
          for(const j of [l,r])box(j,center,-.015,.07,H,.082,0x2d3030);
        }else if(key==='south'||key==='east'){
          const door=h.doors[key==='south'?'south':'bridge'];
          const [extent,rise,lip,cap,gap]=portals23.return;
          if(Math.abs((door[along]-L)*sign-x)>extent||y<door[2]||y>door[2]+rise)continue;
          // A projecting drip and recessed seam only on the adjacent bays.
          box(x,y-.057,.064,g+.159,gap,.078,0x55524d);
          box(x,y-.097,.012,g+.132,.071,.184,0xb3a691);
          box(x,t+.045,.021,g+.117,lip,cap,0x81817a);
          box(x,t-.032,.069,g+.055,gap,.015,0x232728);
          for(const j of [l+.041,r-.041])box(j,center,-.049,gap,H-.058,.096,0x272a2b);
        }
      }
    }
    if(key==='north'){
      const [base,top,a,b,pitch]=F.metal,mid=(base+top)/2;
      box(w/2,mid,.077,w,top-base,.17,0x565c5e);
      box(w/2,base,.073,w,.069,.22,0x747774);
      for(let s=a+.49;s<b;s+=pitch)box(s-a,mid,.177,.067,top-base,.052,0x828383);
      box(w/2,top,.059,w,.09,.267,0x757677);
    }else if(!glass)box(w/2,height-.105,.034,w+.03,.207,.23,stone);
    if(key==='court'){
      for(const pos of F.lamps){
        const x=N-pos,[w,d,Y]=F.lamp;
        box(x,Y,d/2,w,.114,d,0x3e4146);
        box(x,Y+.051,d*.41,w-.032,.057,d*.83,0x5f656b);
        box(x,Y-.056,d/2,w-.048,.024,d-.04,0xd6ccaf);
        box(x,Y-.043,d,w+.01,.052,.027,sash);
        box(x,Y-.061,d/2,.016,.022,d,0x505353);
      }
      const [u,y]=F.outlet;
      box(N-u,y,.026,.146,.091,.051,sash);
      box(N-u,y,.056,.089,.049,.016,0xd5d9cc);
    }
    if(!glass){
      let left=0;
      const trim=r=>box((left+r)/2,stoneTop,.052,r-left,.145,.165,stone);
      for(const o of openings)if(o.sill<stoneTop&&o.head>stoneTop){
        trim(o.x-o.width/2-.06);
        left=o.x+o.width/2+.06;
      }
      trim(w);
    }
  }
  wall('corner',[-bond.start,C],[N,C],brooks.rim);
  wall('court',[N,C],[B,C],D,['court']);
  const canopy=h.doors.stair[4][0];
  wall('stair',[B,C],[B,V],canopy,['stair'],undefined,true);
  side(p(B,C),p(F.stairU,C),canopy,D);
  side(p(B,V),p(F.stairU,V),low,canopy,'brick',brick,shell[2]);
  k.roof([p(B,C),p(B,V),p(F.stairU,V),p(F.stairU,C)],canopy,0x8d8985);
  upperGlass(k,p);
  wall('recess',[F.stairU,V],[A,V],D,[],s=>s>31?271:274);
  wall('north',[A,V],[A,E],290.53,[],v=>274.4+.27*(v-V));
  side(p(A,V),p(A,46.4),290.53,290.7);
  wall('east',[A,E],[S,E],289.87,['bridge','lower'],()=>281.86);
  wall('south',[S,E],[S,21.59],289.87,['south'],v=>270.71+Math.max(0,v-29)*.43);
  wall('end',[S,21.59],[-18.9,21.59],brooks.rim);
}

// Unroll in metres. The first part of the building retains the exact
// courtyard photo pitch. Spread the fractional tile needed to close
// the final seam over the west wing, or a whole stand-alone roof volume.
function courses(path,start,end,adjust=0){
  const [w,h]=F.brick.map((m,i)=>m*bond.tiles[i]);
  const lengths=path.slice(1).map(([x,z],i)=>Math.hypot(x-path[i][0],z-path[i][1]));
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const gap=start+sum(lengths)-end;
  const factor=1+(Math.round(gap/w)*w-gap)/sum(lengths.slice(adjust));
  let cursor=start;
  return lengths.map((len,i)=>{
    const [x,z]=path[i],c=(path[i+1][0]-x)/len,s=(path[i+1][1]-z)/len;
    const advance=i>=adjust?factor:1,origin=cursor;
    cursor+=len*advance;
    const at=q=>c*(q[0]-x)+s*(q[2]-z);
    const across=q=>c*(q[2]-z)-s*(q[0]-x);
    return {
      start:origin,
      matches:(a,b)=>Math.abs(across(a))+Math.abs(across(b))<.00001&&
        Math.min(at(a),at(b))>-.00001&&Math.max(at(a),at(b))<len+.00001,
      uv(a,b,Y,stone=false){
        const xs=[at(a),at(b)].map(u=>(origin+u*advance)/(stone?1.6:w));
        const ys=[a[1],Y].map(y=>(y-bond.y)/(stone?1.6:h));
        return (i,j)=>[xs[i],ys[j]];
      }
    };
  });
}
function masonryKit(k,runs){
  return {...k,quad(key,a,b,c,d,tint,u,v,uv){
    if(!uv&&(key==='brick'||key==='brooksStone')){
      // A single run may contain dozens of clipped rectangles, with an
      // opening between them. Carry phase over the actual intervening gap.
      const course=runs.find(f=>f.matches(a,b));
      if(course)uv=course.uv(a,b,d[1],key==='brooksStone');
      else{
        // A stone jamb or infill outside the main brick contour.
        const width=Math.hypot(b[0]-a[0],b[2]-a[2]);
        uv=(i,j)=>[i*width/1.6,((j?d:a)[1]-bond.y)/1.6];
      }
    }
    k.quad(key,a,b,c,d,tint,u,v,uv);
  }};
}

// The shared daylight shader supplies the reflection. The physical door
// recess, inner leaves and lighting remain local to Brooks.
function glassSurface(k,paint){
  const map=paint(256,96,(c,w,h)=>{
    c.fillStyle='#322e25';c.fillRect(0,0,w,h);
    c.fillStyle='#fd3018';c.textAlign='center';c.font='bold 85px Arial';
    c.fillText('EXIT',w/2,79);
  });
  k.layer('brooksExit',{map,emissiveMap:map,emissive:0xf33414,emissiveIntensity:0});
  k.layer('brooksGlass',{transparent:true,opacity:.43,depthWrite:false});
  const glow=paint(4,4,c=>{c.fillStyle='#fff';c.fillRect(0,0,4,4)});
  k.layer('brooksTube',{emissiveMap:glow,emissive:0xffd393,emissiveIntensity:0});
}

// Court fixtures use absolute metres along each facade. The wing returns
// face one another, so the positive x direction of their frames differs.
function doorAssembly(k,f,key,x,l,r,y,t){
  const box=f.box,pt=f.point,stair=key==='stair';
  const [,head,width,bar]=F.doors[key],mid=x+(stair?h.stairOffset:0);
  const frame=0xb5ada7,aluminium=0xd5d0c3,dark=0x454542;
  const glass=(a,b,h,H,d=-lobby.outside)=>k.quad('brooksGlass',
    pt(a,h,d),pt(b,h,d),pt(b,H,d),pt(a,H,d),0x919fa8);
  glass(l,r,y,t);
  const post=(u,a,b,w=.086,d=-.137,color=frame)=>box(u,(a+b)/2,d,w,b-a,.106,color);
  const rail=(a,b,q,w=.084,d=-.137,color=frame)=>box((a+b)/2,q,d,b-a,w,.104,color);
  for(const a of [l,r]){
    post(a,y,t,.08,-.09);
    post(a,y,t,.043,-.014,dark);
  }
  rail(l,r,t,.085,-.093);
  rail(l,r,y+.022,.05,-.091,steel);
  rail(l,r,head,.092);
  if(stair)for(const v of F.sidelights)post(x+v-h.doors.stair[1],y,t,.068);
  for(const sign of [-1,1]){
    const jamb=mid+sign*width/2,center=mid+sign*width/4;
    post(jamb,y,t,.072);
    if(!stair)post(jamb+sign*.12,y,t,.18);
    const a=center-width/4+.017,b=center+width/4-.017;
    for(const j of [a+.048,b-.048])post(j,y+.01,head-.054,.096,-.096);
    rail(a,b,y+.151,.285,-.10);
    rail(a,b,head-.107,.108,-.097);
    rail(a+.092,b-.092,bar,.078,-.253,aluminium);
    rail(a+.092,b-.092,bar+.024,.015,-.313,0x808480);
    // Recessed glazing bead, not a dark stripe over the clear opening.
    const bead=lobby.bead;
    for(const j of [a+.096,b-.096])post(j,y+.292,head-.162,bead,-.127,dark);
    for(const Y of [y+.292,head-.162])rail(a+.094,b-.094,Y,bead,-.126,dark);
    for(const ratio of lobby.hinges){
      const Y=y+(head-y)*ratio;
      f.post(jamb,Y,-.027,.017,lobby.stop,0xc9cfd0);
      f.post(jamb,Y,-.027,.02,.012,0x787a78);
    }
    if(stair){
      const at=mid+sign*.087;
      post(at,bar-.155,bar+.169,.033,.015,aluminium);
      for(const dy of [-.13,.14])box(at,bar+dy,-.022,.043,.038,.122,aluminium);
    }
  }
  innerLobby(k,f,key,l,r,y,t,mid);
  if(stair){
    const u=mid+.64;
    box(u,bar+.54,-.12,.162,.162,.043,0x1263a3);
    box(u,bar+.559,-.092,.039,.063,.01,0xe7f3ff);
    box(u-.019,bar+.531,-.092,.077,.018,.01,0xe7f3ff);
  }else{
    // The interior EXIT face reads in reverse from outside the glass.
    const [u,Y,W,H,depth]=F.exit,center=x+h.doors.court[0]-u;
    const corner=(a,b)=>pt(center+a*W/2,Y+b*H/2,-depth);
    k.quad('brooksExit',corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1),0xffffff);
    box(center,Y,-depth-.029,W+.028,H+.027,.051,0x373737);
    box(center,(t+Y)/2,-depth-.025,.056,t-Y,.055,0x3d3b33);
    // Stops under the two outer leaves.
    for(const j of [-1,1])f.post(mid+j*1.06,y+.025,.21,.036,.074,0x332f2e);
  }
}

function tubePair(k,f,m,Y,d){
  const [,,span,w,gap]=lobby.tube;
  f.box(m,Y+.037,d,span+.082,.065,gap+.157,0x817f78);
  for(const edge of [-gap/2,gap/2]){
    const q=(s,t)=>f.point(m+s*span/2,Y,d+edge+t*w/2);
    k.quad('brooksTube',q(-1,-1),q(1,-1),q(1,1),q(-1,1),0xffedc2);
  }
}

// Everything behind the front glass is a shallow closed set. Dimensions
// beyond the first threshold are inferred, not an indoor navigation map.
function innerLobby(k,f,key,l,r,y,t,m){
  const {depth,lamps,mat:[near,far,matWidth]}=lobby[key],stair=key==='stair';
  const p=f.point,box=f.box,x=(l+r)/2,w=r-l,H=t-y;
  box(x,y-.055,-depth/2,w,.11,depth,0x97978f);
  box(m,y+.007,-(near+far)/2,matWidth,.014,far-near,0x343841);
  box(x,t-.069,-depth/2,w,.096,depth,0xbebeb3);
  for(let d=.71;d<depth;d+=.61)box(x,t-.12,-d,w,.012,.012,0x888a83);
  for(const [d,offset] of lamps)tubePair(k,f,x+offset,t-.186,-d);
  const panel=(u,z,a,b,Y,T,tint)=>box((u+z)/2,(Y+T)/2,-(a+b)/2,z-u,T-Y,b-a,tint);
  panel(l,r,depth,depth+.08,y,t,stair?0x616868:0x666461);
  for(const sign of [-1,1]){
    if(stair&&sign<0)continue;
    const u=x+sign*(w/2-.05);
    box(u,(y+t)/2,-depth/2,.1,H,depth,stair?0xafaaa0:0x9ba2a5);
    box(u-sign*.05,y+.052,-depth/2,.039,.105,depth,0x555556);
  }
  if(!stair){
    const [d,Y]=lobby.court.call;
    box(r-.128,y+Y,-d,.06,.142,.091,0x972b26);
    box(r-.164,y+Y,-d,.012,.045,.059,0xd2bb9d);
    return;
  }
  const {second,clear,columns,window,head}=lobby.stair;
  const [a,b,d,R]=columns;
  for(const s of [l+a,r-b])f.post(s,(y+t)/2,-d,R,H,0xb8b8ac);
  // P7, viewer's right: the masonry turns inwards, enclosing a deep light.
  const [edge,span,sill,rise]=window,lower=y+sill,upper=lower+rise,end=edge+span;
  const brick=(a,b,Y,T)=>{
    const q=(d,h)=>p(l+.06,h,-d);
    k.quad('brick',q(a,Y),q(b,Y),q(b,T),q(a,T),0xe4c8b3,1,1,
      (i,j)=>[(i?b:a)/(5*F.brick[0]),((j?T:Y)-bond.y)/(14*F.brick[1])]);
  };
  brick(0,depth,y,lower);brick(0,depth,upper,t);
  brick(0,edge,lower,upper);brick(end,depth,lower,upper);
  const q=(z,Y)=>p(l,Y,-z);
  k.quad('pane',q(edge,lower),q(end,lower),q(end,upper),q(edge,upper),
    0x818988,1,1,k.windowUV(4));
  for(const z of [edge,end])box(l+.041,(lower+upper)/2,-z,.12,rise,.072,sash);
  box(l+.067,lower,-(edge+end)/2,.207,.097,span+.15,stone);
  // Second pair of leaves beyond the mat. Open transoms and a background
  // panel preserve parallax without overlapping transparent surfaces.
  const Y=y+head;
  for(const sign of [-1,1]){
    const u=m+sign*clear/2,center=m+sign*clear/4;
    for(const z of [u,m+sign*.045])box(z,y+head/2,-second,.081,head,.108,0xa59e90);
    box(center,y+.162,-second,clear/2,.294,.08,0x827e73);
    box(center,y+1.076,-second,clear/2,.068,.088,0xada999);
    box(u,(Y+t)/2,-second,.076,t-Y,.113,steel);
    const end=sign<0?l+.06:r-.1;
    box((u+end)/2,(y+t)/2,-second,Math.abs(end-u)-.064,H,.078,0x596465);
  }
  box(m,Y,-second,clear,.114,.128,0x727475);
  box(m,Y+.25,-depth+.028,clear,.38,.066,0xa5aa98);
  for(const sign of [-1,0,1])box(m+sign*.79,y+1.34,-depth+.072,.055,2.68,.097,0x343b3b);
}

function upperGlass(k,p){
  const [l,r]=F.glass,U=F.stairU,t=D-.14,y=h.doors.stair[4][0],end=26.46;
  const f=k.edge([p(U,C),p(U,end)],0).sub(-(C+end)/2,0);
  const pt=f.point,box=f.box;
  const rect=(key,a,b,h,H,d,col)=>k.quad(key,pt(a,h,d),pt(b,h,d),pt(b,H,d),pt(a,H,d),col);
  for(const [a,b]of [[C,l],[r,end]]){
    rect('brick',a,b,y,D,0,brick);
    box((a+b)/2,t+.068,.03,b-a,.18,.17,steel);
  }
  rect('brooksGlass',l,r,y,t,0,0xa2b9ce);
  for(const u of [l,...F.bars,r])box(u,(y+t)/2,.039,.067,t-y,.189,0x676766);
  for(const v of [y,...F.rails,t])box((r+l)/2,v,.017,r-l,.058,.135,0x3b4145);
  box((r+l)/2,t+.071,.075,r-l+.14,.144,.20,steel);
  box((l+r)/2,(y+t)/2,-2.65,r-l,t-y,.1,0x44505c);
  for(const v of [l,r])box(v,(y+t)/2,-1.31,.15,t-y,2.66,0x757a78);
  for(const q of lobby.floors){
    box(22.99,q,-1.43,4.1,.19,2.32,0x878882);
    const [u,d]=lobby.tube;
    tubePair(k,f,u,q-.164,-d);
  }
}
