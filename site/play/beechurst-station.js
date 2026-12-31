// Beechurst station: loops, four boarding channels, two island platforms, the
// cut of the through tracks and the ground round them. World coordinates.
// Written from survey returns and photographs, see docs/game/beechurst51.md.
import * as T from './vendor/three.module.min.js';
import {platforms51,roof51,floor51,plaza51,stairWidth51,walls51,fence51,lamps51,emergency51,lift51,
  bents51,parked51,entry51} from './params/beechurst51.js';
import {flyingWV} from './banner23.js';

const rust=0x453a34,dark=0x2a2728,lip=0x5b5049,deckTone=0xa09c92,wheel=0x827e75,white=0xffffff,trim=0xececE6;
const stone=0xb4ada0,coping=0xc4beb1,tile=0x2c2522,joint=0x3d332e,floorTone=0xc6c3ba,grey=0x9aa1a3,black=0x17181a;
const both=[-1,1];

/** Points at a constant distance to the left (negative) or right of a line. */
const normals=line=>line.map((p,i)=>{
  const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  return [-(b[1]-a[1])/l,(b[0]-a[0])/l];
});
const gapTo=(line,x,z)=>{let d=Infinity;for(const p of line)d=Math.min(d,(p[0]-x)**2+(p[1]-z)**2);return Math.sqrt(d);};

/** Columns below the elevated part of each track. Shared with collision. */
export function supports51(route,ground){
  const out=[],main=route.line.filter(p=>Math.abs(p.d-route.stations[1].d)<90).map(p=>[p.x,p.z]);
  const {centres}=route.beechurst;
  for(const z of bents51){
    const line=centres.west,i=line.reduce((k,p,j)=>Math.abs(p[1]-z)<Math.abs(line[k][1]-z)?j:k,0);
    out.push({track:'west',i,p:line[i],wide:true});
  }
  for(const [name,line] of Object.entries(centres)){
    if(name==='west')continue;
    for(let i=5;i<line.length-3;i+=9){
      const p=line[i],[x,z,y]=p;
      if(x< -119||z< -14||z>65||y-ground(x,z)<1.7||gapTo(main,x,z)<4.7)continue;
      if(out.some(q=>Math.hypot(q.p[0]-x,q.p[1]-z)<4))continue;
      // The lower walk runs between the platforms and along x=-116.
      if(z>23.4&&z<29.6||Math.abs(x+115.6)<1.3)continue;
      out.push({track:name,i,p});
    }
  }
  return out;
}

/** Walkers stay out of the cut, where the tracks are close to the ground. */
export function cutBlocks51(route,ground){
  const s=route.stations[1],out=[];let left=[],right=[];
  const close=()=>{if(left.length>1)out.push({ring:[...left,...right.reverse()]});left=[];right=[];};
  for(let d=-60;d<=70;d+=2){
    const p=route.sample(s.d+d),at=u=>[p.x+u*Math.cos(p.yaw),p.z+u*Math.sin(p.yaw)];
    const top=Math.max(...[-3.2,-1.6,0,1.6,3.2].map(u=>ground(...at(u))));
    if(p.y-top<3.2){left.push(at(-3.25));right.push(at(3.25));}else close();
  }
  close();return out;
}

function printed(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d');c.textBaseline='middle';
  const mark=(x,y,h)=>{if(typeof Path2D==='undefined')return;c.save();c.translate(x,y);c.scale(h/205,h/205);c.fill(new Path2D(flyingWV));c.restore();};
  // Row 0: long banner of the station wall. An original pattern, not the photograph.
  c.fillStyle='#14306b';c.fillRect(0,0,1024,170);
  c.fillStyle='#e9ae1c';for(let i=0;i<5;i++){c.beginPath();c.moveTo(430+i*120,170);c.lineTo(530+i*120,0);c.lineTo(580+i*120,0);c.lineTo(480+i*120,170);c.fill();}
  c.fillStyle='#ffffff';c.font='bold 74px Arial';c.fillText('EXIT',36,60,190);c.fillRect(240,30,64,60);
  c.fillStyle='#14306b';c.font='bold 58px Arial';c.fillText('→',247,60,52);
  c.fillStyle='#ffffff';c.font='32px Arial';c.fillText('Beechurst Avenue',36,128,300);
  // Row 1: second banner.
  c.fillStyle='#eaaa00';c.fillRect(0,170,1024,170);c.fillStyle='#002855';c.fillRect(0,170,300,170);
  c.fillStyle='#eaaa00';mark(66,190,128);c.fillStyle='#002855';c.font='900 78px Arial';c.fillText("LET'S GO, MOUNTAINEERS",330,258,660);
  // Row 2: vertical texts, drawn along the row.
  c.fillStyle='#101a33';c.fillRect(0,340,1024,86);c.fillStyle='#ffffff';c.font='bold 50px Arial';c.fillText('BEECHURST STATION',30,384,960);
  c.fillStyle='#121314';c.fillRect(0,426,1024,86);c.fillStyle='#ffffff';c.font='bold 62px Arial';c.fillText('EMERGENCY',40,470,940);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}

export function buildBeechurst({route,world,low,add,geometry,mats,car}){
  const ground=(x,z)=>(world.groundAt??world.heightAt)(x,z),C=route.beechurst.centres;
  const s=route.stations[1],main=route.line.filter(p=>Math.abs(p.d-s.d)<170);
  const mainAt=(x,z)=>{let best=Infinity,hit;for(const p of main){const e=(p.x-x)**2+(p.z-z)**2;if(e<best){best=e;hit=p;}}return [Math.sqrt(best),hit.y];};
  const hall=add('PRT / Beechurst',s,low?335:560),tracks=add('PRT / Beechurst loops',s,low?335:560);
  const {quad,box,tube,finish}=geometry(tracks,mats,tracks.name);
  const cement=mats.pier?'pier':'shell';

  // Which parts of an edge lie inside another track.
  const covered=(name,x,z,y,reach=1.42)=>{
    for(const [k,line] of Object.entries(C))if(k!==name&&gapTo(line,x,z)<reach)return true;
    const [d,h]=mainAt(x,z);return d<3.15&&Math.abs(h-y)<.7;
  };
  const step=low?4:2;
  for(const [name,line] of Object.entries(C)){
    // Shallow girders where the channels span the cut, so vehicles pass below.
    const N=normals(line),deep=name==='west'||name==='east'?1:.74;
    for(let i=step;i<line.length+step-1;i+=step){
      const j=Math.min(i,line.length-1),h=i-step,a=line[h],b=line[j];
      const [gap]=mainAt((a[0]+b[0])/2,(a[1]+b[1])/2);
      if(gap<2.3)continue;
      // The wider deck of the common tracks and the outer loops lie on top.
      const sink=(gap<5?.02:0)+(name.length<3||name.startsWith('n2')||name.startsWith('s')?.012:0);
      const at=(p,n)=>(u,v)=>[p[0]+n[0]*u,p[2]+v-sink,p[1]+n[1]*u],A=at(a,N[h]),B=at(b,N[j]);
      const strip=(u,v,x,y,color)=>quad(A(u,v),B(u,v),B(x,y),A(x,y),color);
      strip(-1.42,0,1.42,0,deckTone);
      for(const u of [-.78,.78])strip(u-.17,.01,u+.17,.01,wheel);
      const high=a[2]-ground(a[0],a[1])>1.3||b[2]-ground(b[0],b[1])>1.3;
      strip(-1.6,-.34,1.6,-.34,dark);
      for(const k of both){
        const mid=[(a[0]+b[0])/2+(N[h][0]+N[j][0])*.8*k,(a[1]+b[1])/2+(N[h][1]+N[j][1])*.8*k];
        if(high){
          const painted=!covered(name,...[0,1].map(m=>(a[m]+b[m])/2+(N[h][m]+N[j][m])*.8*k),a[2])&&k*N[h][0]<-.25;
          strip(k*(painted?1.6:1.12),-.34,k*(painted?1.6:1.12),-deep,painted?0xc9b7a0:dark);strip(k*.92,-deep,k*1.32,-deep,lip);
          if(!low)strip(k*.92,.04-deep,k*1.32,.04-deep,lip);
        }
        if(covered(name,...mid,a[2]))continue;
        strip(k*1.42,.36,k*1.42,0,dark);strip(k*1.42,.36,k*1.62,.36,lip);
        // The faces towards the river are painted, those towards campus rusted (photos 7 and 12).
        strip(k*1.62,.36,k*1.62,-.34,k*N[h][0]<-.25?0xd3c2ab:rust);
        strip(k*1.63,.05,k*1.63,.11,lip);
        strip(k*1.4,.2,k*1.4,.27,0xaaa89f);
      }
    }
  }
  for(const {track,i,p:[x,z,y],wide} of supports51(route,ground)){
    const n=normals(C[track])[i],g=ground(x,z)-.5,top=y-(wide||track==='east'?1:.74);
    // A rectangular shaft with a flared head, wider for the bents at the street.
    const w=wide?.62:.36,reach=wide?1.75:1.45,d=wide?.45:.36,t=[-n[1],n[0]];
    const at=(u,h,v)=>[x+n[0]*u+t[0]*v,h,z+n[1]*u+t[1]*v];
    const rows=[[w,g],[w,top-1.5],[w+.12,top-1.05],[w+(reach-w)*.55,top-.62],[reach,top-.42],[reach,top]];
    for(let k=1;k<rows.length;k++){
      const [a,ya]=rows[k-1],[b,yb]=rows[k];
      for(const e of both){
        quad(at(-a,ya,e*d),at(a,ya,e*d),at(b,yb,e*d),at(-b,yb,e*d),stone,cement);
        quad(at(e*a,ya,-d),at(e*a,ya,d),at(e*b,yb,d),at(e*b,yb,-d),stone,cement);
      }
    }
    quad(at(-reach,top,-d),at(reach,top,-d),at(reach,top,d),at(-reach,top,d),coping,cement);
  }

  // White tubular rail and grated walk on the inside of every loop (photos 7 and 10).
  const part=(line,from,to)=>line.slice(from,to+1);
  const index=(line,z)=>line.reduce((k,p,i)=>Math.abs(p[1]-z)<Math.abs(line[k][1]-z)?i:k,0);
  const W=C.west,E=C.east,back=line=>line.slice().reverse();
  const eastEnd=E.reduce((k,p,i)=>p[0]>E[k][0]?i:k,0);
  const Ez=z=>eastEnd+index(E.slice(eastEnd),z),Wz=z=>index(W,z);
  const westOf=(line,x)=>line.filter(p=>p[0]<x),eastOf=(line,x)=>line.filter(p=>p[0]>x);
  const rings=[
    [part(W,Wz(-24),Wz(1)),C.n8,part(E,Ez(-2),E.length-30)],
    [part(W,Wz(13),Wz(25)),C.s29,part(E,Ez(20),Ez(12.5)),back(C.n21)],
    [back(westOf(C.n8,-115.4)),part(W,Wz(3),Wz(11.5)),westOf(C.n21,-115.4)],
    [eastOf(C.n21,-88.6),part(E,Ez(11.5),Ez(.5)),back(eastOf(C.n8,-88.8))],
    [part(E,60,eastEnd),C.s45,part(W,Wz(57),Wz(82))],
  ];
  function railing(list){
    const line=list.flat(),N=normals(line),pts=[];
    let along=0;
    line.forEach((p,i)=>{
      if(i)along+=Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1]);
      const x=p[0]-N[i][0]*1.98,z=p[1]-N[i][1]*1.98;
      // Leave gaps over every other track.
      let free=mainAt(x,z)[0]>3.5||Math.abs(mainAt(x,z)[1]-p[2])>1.2;
      for(const other of Object.values(C))if(gapTo(other,x,z)<1.72)free=false;
      if(free&&(!pts.at(-1)?.length||Math.hypot(pts.at(-1).at(-1)[0]-x,pts.at(-1).at(-1)[2]-z)>.45)){
        if(!pts.length||pts.at(-1)===null)pts.push([]);
        if(pts.at(-1).length&&Math.hypot(pts.at(-1).at(-1)[0]-x,pts.at(-1).at(-1)[2]-z)>3)pts.push([]);
        pts.at(-1).push([x,p[2],z,N[i]]);
      }
    });
    for(const run of pts)for(let i=0;i<run.length;i++){
      const [x,y,z,n]=run[i],up=h=>[x,y+h,z];
      if(!(i%2)||i===run.length-1)tube(up(-.3),up(1.07),.032,white,low?3:5);
      if(!i)continue;
      const [a,b,c,m]=run[i-1];
      for(const h of [.56,1.07])tube([a,b+h,c],up(h),.03,white,low?3:5);
      quad([a,b-.03,c],up(-.03),[x+n[0]*.36,y-.03,z+n[1]*.36],[a+m[0]*.36,b-.03,c+m[1]*.36],0x7d8689);
      // Insulated pipes below the walk.
      if(!low)for(const [o,h] of [[.18,-.3],[.4,-.42]])
        tube([a-m[0]*o,b+h,c-m[1]*o],[x-n[0]*o,y+h,z-n[1]*o],.085,0xb9bec0,5);
    }
  }
  for(const r of rings)railing(r);
  // White drums on the junction, in two aerial photographs of different years.
  for(let i=0;i<6;i++){
    const x=-127.4-i*.56,z=-16.2-i*.88,y=270.05;
    tube([x,y,z],[x,y+.92,z],.3,0xd9d3c6,low?6:10);tube([x,y+.92,z],[x,y+.95,z],.31,0xb9b2a4,low?6:10);
  }

  // Retaining walls and copings.
  for(const wall of walls51)for(let i=1;i<wall.length;i++){
    const [x,z,h]=wall[i-1],[X,Z,H]=wall[i],l=Math.hypot(X-x,Z-z),n=[-(Z-z)/l*.22,(X-x)/l*.22];
    const g=Math.min(...both.flatMap(k=>[ground(x+n[0]*5*k,z+n[1]*5*k),ground(X+n[0]*5*k,Z+n[1]*5*k)]))-.5;
    const a=(k,y,e=1)=>[x+n[0]*k*e,y,z+n[1]*k*e],b=(k,y,e=1)=>[X+n[0]*k*e,y,Z+n[1]*k*e];
    for(const k of both){
      quad(a(k,g),b(k,g),b(k,H),a(k,h),stone,cement);
      quad(a(k,h-.02,1.25),b(k,H-.02,1.25),b(k,H+.1,1.25),a(k,h+.1,1.25),coping);
    }
    quad(a(-1,h+.1,1.25),b(-1,H+.1,1.25),b(1,H+.1,1.25),a(1,h+.1,1.25),coping);
    for(const [f,y] of [[a,h],[b,H]])quad(f(-1,g),f(1,g),f(1,y+.1),f(-1,y+.1),stone,cement);
  }
  finish();
  station({hall,low,geometry,mats,ground,mainAt});
  const poses=parked51.map(([name,x,z])=>{
    const line=C[name],far=p=>z===undefined?Math.abs(p[0]-x):Math.hypot(p[0]-x,p[1]-z);
    const i=Math.min(line.length-2,Math.max(1,line.reduce((k,p,j)=>far(p)<far(line[k])?j:k,0)));
    const a=line[i-1],b=line[i+1],p=line[i];
    return {p:new T.Vector3(p[0],p[2],p[1]),yaw:Math.atan2(b[0]-a[0],a[1]-b[1])};
  });
  const parked=standing(car,poses,add,s,'PRT / Beechurst vehicles',low);
  return {entry:{...entry51},parked};
}

function station({hall,low,geometry,mats,ground,mainAt}){
  const {quad,box,tube,finish}=geometry(hall,mats,hall.name),cement=mats.pier?'pier':'shell';
  // Paving of the lower walk and gravel at the east end of the platforms.
  const flat=(ring,y,color)=>quad(...ring.map(([x,z])=>[x,y??ground(x,z)+.05,z]),color);
  for(let x=-116.4;x<-99;x+=2.9)for(let z=10;z<47;z+=3.1)
    flat([[x,z],[x+2.85,z],[x+2.85,z+3.05],[x,z+3.05]],plaza51+.045,(Math.round(x+z)&1)?0xaaa599:0xa6a195);
  flat([[-89.2,11],[-86.2,9.4],[-85.4,14.6],[-88.8,17]],270,0x8b8378);
  flat([[-89,22.6],[-84.6,20],[-84.2,24.2],[-88.8,27.4]],270,0x8b8378);
  const panels=[];
  for(const p of platforms51){
    const {at,length:L,width:D,u:[u0,u1],v:[v0,v1]}=p,[s0,s1,sv]=p.stair,h=stairWidth51/2;
    const P=(u,v,y)=>{const [x,z]=at(u,v);return [x,y,z];};
    /** Box aligned with the platform. */
    function solid(a,b,c,d,y,Y,color,key){
      const r=[[a,c],[b,c],[b,d],[a,d]];
      quad(...r.map(([u,v])=>P(u,v,Y)),color,key);quad(...r.map(([u,v])=>P(u,v,y)),color,key);
      r.forEach(([u,v],i)=>{const [m,n]=r[(i+1)%4];quad(P(u,v,y),P(m,n,y),P(m,n,Y),P(u,v,Y),color,key);});
    }
    const slab=(a,b,c,d)=>{solid(a,b,c,d,floor51-.42,floor51,floorTone);};
    slab(u0,s0,v0,v1);slab(s1,u1,v0,v1);slab(s0,s1,v0,sv-h);slab(s0,s1,sv+h,v1);
    for(const v of [v0-.02,v1+.02])solid(u0,u1,v-.05,v+.05,floor51-.5,floor51+.012,0xb5ad9e);
    if(!low)for(let u=u0+1.5;u<u1;u+=1.5)if(u<s0-.1||u>s1+.1)
      quad(P(u-.01,v0+.1,floor51+.004),P(u+.01,v0+.1,floor51+.004),P(u+.01,v1-.1,floor51+.004),P(u-.01,v1-.1,floor51+.004),0xaaa79e);
    // Beams below the slab, columns from the lower walk to the roof.
    for(const [u,v] of p.columns){
      // No column stands in the cut: there the slab spans between its walls.
      const [x,z]=at(u,v),g=mainAt(x,z)[0]<4.1?floor51-.42:ground(x,z)-.3;
      solid(u-.25,u+.25,v-.25,v+.25,g,roof51.top-.6,0xbcb6a9,cement);
    }
    for(const u of new Set(p.columns.map(c=>c[0]))){
      solid(u-.2,u+.2,v0+.3,v1-.3,floor51-.85,floor51-.42,stone,cement);
      solid(u-.16,u+.16,.35,D-.35,roof51.top-.92,roof51.top-.5,0x77756f);
    }
    // Roof: dark weathered membrane with rust stains, white edge in two steps, dark soffit.
    const T0=roof51.top;
    solid(0,L,0,D,T0-.24,T0,white);
    quad(P(.16,.16,T0+.012),P(L-.16,.16,T0+.012),P(L-.16,D-.16,T0+.012),P(.16,D-.16,T0+.012),0x55585a);
    // Ponding stains, larger along the edge the water runs to.
    for(let i=0;i<14;i++){
      const u=1.4+(L-5)*((i*.618)%1),v=i%3?D-1.1-(i*.37%1)*1.6:1+(i*.53%1)*(D-3),w=.7+(i*.71%1)*1.9,h=.25+(i*.43%1)*.55;
      quad(P(u,v,T0+.015),P(u+w,v+.1,T0+.015),P(u+w*.8,v+h,T0+.015),P(u+w*.15,v+h*.8,T0+.015),i%4?0x655f59:0x6d5344);
    }
    solid(.13,L-.13,.13,D-.13,T0-roof51.fascia,T0-.24,trim);
    solid(.3,L-.3,.3,D-.3,T0-.52,T0-roof51.fascia,0x6f6d68);
    for(let u=6;u<L-2;u+=7.6)quad(P(u,.2,T0+.018),P(u+.05,.2,T0+.018),P(u+.05,D-.2,T0+.018),P(u,D-.2,T0+.018),0x45484a);
    const [ku,kv]=p.skylight;
    solid(ku-.75,ku+.75,kv-.55,kv+.55,T0,T0+.2,white);solid(ku-.62,ku+.62,kv-.42,kv+.42,T0+.2,T0+.34,0x4e5558);
    for(const [u,v] of p.boxes)solid(u-.36,u+.36,v-.3,v+.3,T0+.05,T0+.36,0x4a4d4f);
    for(const k of [.12,.42,.78])for(const v of [2.1,D-2.4]){
      const [x,z]=at(L*k,v);tube([x,T0,z],[x,T0+.32,z],.07,0x3d3f41,6);box(x,T0+.35,z,.3,.07,.3,0x3d3f41);
    }
    // Soffit lights.
    for(let u=3;u<L-2;u+=4.6)for(const v of [2.5,D-2.5])solid(u-.9,u+.9,v-.07,v+.07,T0-.57,T0-.53,0xfff6dc,'lamp');
    // Dark tiled wall in the middle with banners on both faces.
    const [wa,wb,wv]=p.wall,wt=T0-.52;
    solid(wa,wb,wv-.16,wv+.16,floor51,wt,tile);
    if(!low)for(const k of both){
      for(let y=floor51+.3;y<wt;y+=.3)quad(P(wa,wv+k*.166,y),P(wb,wv+k*.166,y),P(wb,wv+k*.166,y+.018),P(wa,wv+k*.166,y+.018),joint);
      for(let u=wa+.6;u<wb;u+=.6)quad(P(u,wv+k*.166,floor51),P(u+.018,wv+k*.166,floor51),P(u+.018,wv+k*.166,wt),P(u,wv+k*.166,wt),joint);
    }
    for(const k of both){
      const v=wv+k*.19,mid=(wa+wb)/2,sheet=(a,b,y,Y,row,turn)=>panels.push({a:P(k<0?b:a,v,0),b:P(k<0?a:b,v,0),y,Y,row,turn});
      sheet(mid-5.2,mid-.45,floor51+1.05,floor51+2.15,0);sheet(mid+.55,mid+5.3,floor51+1.05,floor51+2.15,1);
      sheet(mid-.22,mid+.28,floor51+.75,floor51+2.75,2,true);
    }
    // Fare gates beside the wall.
    for(let j=0;j<4;j++)for(const v of [wv-3.1+j*1.05]){
      solid(wa-1.75,wa-.55,v-.13,v+.13,floor51,floor51+1.02,grey);solid(wa-1.75,wa-.55,v-.14,v+.14,floor51+1.02,floor51+1.07,0x34393c);
    }
    // Stair from the lower walk.
    const rise=floor51-plaza51,n=26,run=(s1-s0)/n;
    for(let j=0;j<n;j++)solid(s0+j*run,s0+(j+1)*run+.02,sv-h,sv+h,plaza51+Math.max(-.2,rise*(j-2)/n),plaza51+rise*(j+1)/n,j%2?0xb9b4a8:0xb2ada1);
    const picket=(a,b)=>{
      const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.3)return;
      const q=t=>at(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t),k=Math.ceil(l/(low?.6:.14));
      const A=q(0),B=q(1);
      for(const y of [.1,1.05])tube([A[0],floor51+y,A[1]],[B[0],floor51+y,B[1]],.026,grey,4);
      for(let i=0;i<=k;i++){const [x,z]=q(i/k);box(x,floor51+.57,z,.018,.95,.018,grey);}
      for(let i=0;i<=Math.ceil(l/1.8);i++){const [x,z]=q(i/Math.ceil(l/1.8));box(x,floor51+.54,z,.055,1.08,.055,grey);}
    };
    for(const v of [sv-h-.06,sv+h+.06]){
      picket([s0,v],[s1,v]);
      const [a,b]=at(s0,v),[c,d]=at(s1,v);
      for(const y of [.5,.95])tube([a,plaza51+y,b],[c,floor51+y,d],.028,white,5);
    }
    picket([s0-.05,sv-h],[s0-.05,sv+h]);
    // Platform edges: rails between the doors of the standing vehicles.
    for(const [v,names] of [[v0+.12,p.name==='north'?['n8']:['s29']],[v1-.12,p.name==='north'?['n21']:['s45']]]){
      const doors=[...parked51.filter(c=>names.includes(c[0])).map(c=>c[1])]
        .map(x=>p.to(x,at((x-at(0,v)[0])/(at(1,v)[0]-at(0,v)[0]),v)[1])[0]).sort((a,b)=>a-b);
      let u=u0+.1;for(const d of doors){if(d-1.15>u)picket([u,v],[d-1.15,v]);u=Math.max(u,d+1.15);}
      if(u1-.1>u)picket([u,v],[u1-.1,v]);
    }
    p.ends.forEach((closed,i)=>{
      const u=i?u1-.1:u0+.1;
      if(closed)picket([u,v0+.1],[u,v1-.1]);
      else{picket([u,v0+.1],[u,D/2-1.2]);picket([u,D/2+1.2],[u,v1-.1]);}
    });
  }
  // Lift and stair block measured between the platforms at x=-99.
  const l=lift51;
  box(l.x,(plaza51-.3+l.top)/2,l.z,l.w,l.top-plaza51+.3,l.d,0xb0a99c,cement);
  box(l.x,l.top+.07,l.z,l.w+.24,.16,l.d+.24,coping);
  box(l.x-l.w/2-.03,plaza51+1.1,l.z,.07,2.2,1.25,0x8a9092);box(l.x-l.w/2-.07,plaza51+1.1,l.z,.03,2.2,.03,black);
  box(l.x-l.w/2-.04,plaza51+2.45,l.z,.06,.3,1.6,0x14306b);

  // Spiked fence between the loop and the campus walk.
  for(let i=1;i<fence51.length;i++){
    const [x,z]=fence51[i-1],[X,Z]=fence51[i],length=Math.hypot(X-x,Z-z),n=Math.ceil(length/2.4);
    for(let j=0;j<n;j++){
      const q=t=>{const a=x+(X-x)*(j+t)/n,b=z+(Z-z)*(j+t)/n;return [a,ground(a,b),b];},[a,g,b]=q(0),[c,k,d]=q(1);
      box(a,g+.86,b,.075,1.72,.075,black);tube([a,g+1.72,b],[a,g+1.84,b],.05,black,4);
      for(const y of [.22,1.32])tube([a,g+y,b],[c,k+y,d],.024,black,4);
      const m=low?5:16;
      for(let t=1;t<m;t++){const [e,y,f]=q(t/m);tube([e,y+.1,f],[e,y+1.58,f],.012,black,3);}
    }
  }
  for(const [x,z] of lamps51){
    const g=ground(x,z);
    tube([x,g,z],[x,g+.8,z],.1,black,8);tube([x,g+.8,z],[x,g+3.1,z],.05,black,8);
    tube([x,g+3.1,z],[x,g+3.55,z],.15,0xe9e2cc,8,'lamp');box(x,g+3.12,z,.3,.05,.3,black);
    tube([x,g+3.55,z],[x,g+3.72,z],.2,black,8);tube([x,g+3.72,z],[x,g+3.95,z],.04,black,6);
  }
  const [ex,ez]=emergency51,eg=ground(ex,ez);
  box(ex,eg+1.25,ez,.36,2.5,.36,black);box(ex,eg+2.54,ez,.4,.08,.4,0x26282a);
  tube([ex,eg+2.58,ez],[ex,eg+2.82,ez],.13,0x49b9ea,10,'lamp');
  for(const k of both)panels.push({a:[ex-.12*k,0,ez+.19*k],b:[ex+.12*k,0,ez+.19*k],y:eg+.7,Y:eg+2.3,row:3,turn:true});
  // Pale light pole and control cabinet at the east switch.
  box(-87.6,270.5,.6,.62,1.5,.9,0xe5e5e0);
  tube([-88.4,269.3,1.6],[-88.4,275.6,1.6],.085,0xd5d4cd,8);tube([-88.4,275.6,1.6],[-87,275.9,2],.06,0xd5d4cd,6);box(-86.8,275.9,2.05,.6,.1,.26,0xd5d4cd);
  finish();

  const g=new T.BufferGeometry(),pos=[],uv=[],idx=[];
  const rows=[[0,.332],[.332,.664],[.664,.832],[.832,1]];
  for(const {a,b,y,Y,row,turn} of panels){
    const i=pos.length/3,[p,q]=rows[row];
    pos.push(a[0],y,a[2],b[0],y,b[2],b[0],Y,b[2],a[0],Y,a[2]);
    uv.push(...(turn?[1,1-p,1,1-q,0,1-q,0,1-p]:[0,1-q,1,1-q,1,1-p,0,1-p]));idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  const signs=new T.Mesh(g,new T.MeshLambertMaterial({map:printed(),side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:0}));
  signs.name='PRT / Beechurst / signs';hall.add(signs);
}

/** Vehicles at the other berths, one draw call for each material. */
export function standing(car,poses,add,s,name,low){
  const group=add(name,s,low?160:330),up=new T.Vector3(0,1,0),m=new T.Matrix4();
  for(const part of car.children){
    const mesh=new T.InstancedMesh(part.geometry,part.material,poses.length);
    poses.forEach(({p,yaw},i)=>mesh.setMatrixAt(i,m.compose(p,new T.Quaternion().setFromAxisAngle(up,-yaw),new T.Vector3(1,1,1))));
    mesh.castShadow=part.castShadow;mesh.receiveShadow=part.receiveShadow;mesh.name=group.name+' / '+part.name.split('/').at(-1).trim();
    mesh.computeBoundingSphere();group.add(mesh);
  }
  return group;
}
