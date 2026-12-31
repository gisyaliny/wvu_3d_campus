// Towers PRT station: two island platforms under flat roofs on a space frame,
// reached from footpaths that pass below the channels.
import * as T from './vendor/three.module.min.js';
import {turn,origin,level,islands,portal,entry} from './params/towers-station.js';
import {standing} from './beechurst-station.js';
import {tracks54} from './params/towers54.js';

const concrete=0xaaa498,shade=0x8b867b,steel=0xb9bfbf,frame=0xb4b7b3,white=0xe6e8e6,black=0x25282b,wood=0x94603f,tile=0x7b776d,yellow=0xe2b52f;
const both=[-1,1];
const cards={up:[0,.75,.5,1],down:[.5,.75,1,1],notice:[0,.5,.25,.75],name:[.25,.5,.75,.75],exit:[.75,.5,1,.75],gate1:[0,.375,.5,.5],gate2:[.5,.375,1,.5]};

function printed(){
  if(typeof document==='undefined')return null;
  const el=document.createElement('canvas');el.width=el.height=1024;
  const c=el.getContext('2d');c.textBaseline='middle';
  const led=(x,y,w,h,rows)=>{
    c.fillStyle='#15130f';c.fillRect(x,y,w,h);c.fillStyle='#ffad2e';c.font='bold '+(rows.length>1?44:62)+'px monospace';
    rows.forEach(([a,b],i)=>{const v=y+h*(i+.5)/rows.length;c.fillText(a,x+18,v,w*.66);c.textAlign='right';c.fillText(b,x+w-18,v);c.textAlign='left';});
    c.fillStyle='#15130f90';for(let i=0;i<h;i+=5)c.fillRect(x,y+i,w,1);
  };
  led(0,0,512,256,[['Health Science','Open'],['Engineering','Open'],['Walnut','Open'],['','']]);
  led(512,0,512,256,[['Beechurst','Open'],['',''],['','']]);
  c.textAlign='center';
  c.fillStyle='#f1efe8';c.fillRect(0,256,256,256);c.fillStyle='#8f2a26';c.font='bold 27px Arial';
  ['NO ALCOHOLIC','BEVERAGES PERMITTED'].forEach((t,i)=>c.fillText(t,128,292+i*34,240));
  c.fillRect(12,366,232,5);['AREA UNDER','VIDEO SURVEILLANCE'].forEach((t,i)=>c.fillText(t,128,408+i*36,240));
  c.fillStyle='#1f5fae';c.fillRect(256,256,512,256);c.fillStyle='#fff';c.font='bold 82px Arial';
  c.fillText('TOWERS',512,316);c.fillText('STATION',512,396);c.font='bold 34px Arial';c.fillText('WVU HOUSING COMPLEX',512,466);
  c.fillStyle='#27416e';c.fillRect(768,256,256,256);c.fillStyle='#fff';c.font='bold 88px Arial';c.fillText('EXIT',896,350);
  c.beginPath();c.moveTo(860,410);c.lineTo(932,410);c.lineTo(896,462);c.fill();
  c.textAlign='left';led(0,512,512,128,[['GATE 1','OPEN']]);led(512,512,512,128,[['GATE 2','OPEN']]);
  const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function buildTowersStation({route,world,low,add,geometry,mats,car}){
  const s=route.stations[3],group=add('PRT / Towers',s,low?335:560);
  group.position.set(origin[0],0,origin[1]);group.rotation.y=turn;
  const map=printed();
  mats.plate=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.35,side:T.DoubleSide,vertexColors:true});
  mats.tar=mats.shell;
  const {box,tube,quad,finish}=geometry(group,mats,group.name);
  const {floor,deck,track,eaves,top}=level;
  // Upright card facing +u (sign 1) or -u.
  const card=(u,y,v,w,h,name,sign=1)=>{
    box(u-sign*.05,y,v,.08,h+.08,w+.08,black);
    quad([u,y-h/2,v+sign*w/2],[u,y-h/2,v-sign*w/2],[u,y+h/2,v-sign*w/2],[u,y+h/2,v+sign*w/2],0xffffff,'plate',cards[name]);
  };
  const inside=(ring,u,v)=>{
    let odd=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if((b>v)!==(d>v)&&u<a+(v-b)*(c-a)/(d-b))odd=!odd;}
    return odd;
  };
  function slab(ring,low,high,cap,edge,under){
    for(const tri of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
      const [a,b,c]=tri.map(i=>ring[i]);
      quad([a[0],high,a[1]],[b[0],high,b[1]],[c[0],high,c[1]],[c[0],high,c[1]],cap,'tar');
      if(under)quad([a[0],low,a[1]],[c[0],low,c[1]],[b[0],low,b[1]],[b[0],low,b[1]],under);
    }
    ring.forEach(([u,v],i)=>{const [p,q]=ring[(i+1)%ring.length];quad([u,low,v],[p,low,q],[p,high,q],[u,high,v],edge);});
  }

  for(const [k,{west,east,v:[from,to],roof,raised}] of islands.entries()){
    const {half,stair,pier}=portal,front=k?1.6:portal.front;
    const e0=east(0)+front,w0=west(0)-1.6,hole=[west(0)+3.4,east(0)-1.94];   // inside the glass screens
    // Platform in one-metre strips between the channels, open over the stair.
    const edge=1.24,steps=Math.round(to-from);
    for(let i=0;i<steps;i++){
      const a=from+i,b=a+1,l=[west(a)+edge,west(b)+edge],r=[east(a)-edge,east(b)-edge];
      const strip=(p,q)=>{
        quad([p[0],deck,a],[p[1],deck,b],[q[1],deck,b],[q[0],deck,a],0xd8d3c8);
        quad([p[0],deck-.45,a],[q[0],deck-.45,a],[q[1],deck-.45,b],[p[1],deck-.45,b],shade);
      };
      if(a>=-stair-.01&&b<=stair+.51){strip(l,[hole[0],hole[0]]);strip([hole[1],hole[1]],r);}
      else strip(l,r);
      for(const [p,sign] of [[l,1],[r,-1]]){
        quad([p[0],deck-.75,a],[p[1],deck-.75,b],[p[1],deck,b],[p[0],deck,a],shade);
        quad([p[0]+sign*.05,deck+.008,a],[p[1]+sign*.05,deck+.008,b],[p[1]+sign*.3,deck+.008,b],[p[0]+sign*.3,deck+.008,a],yellow);
      }
      // Glass screens with gates at the three berths.
      for(const [line,sign] of [[west,1],[east,-1]]){
        const m=a+.5,gate=[-5.5,0,5.5].some(g=>Math.abs(g-m)<.8),u=line(m)+sign*(edge+.42);
        const lean=Math.atan2(line(b)-line(a),1);
        for(const y of gate?[2.55]:[.1,1.05,2.55])tube([line(a)+sign*(edge+.42),deck+y,a],[line(b)+sign*(edge+.42),deck+y,b],.045,steel,4);
        box(line(a)+sign*(edge+.42),deck+1.28,a,.09,2.56,.09,steel);
        if(gate)continue;
        const h=[deck+.14,deck+2.5],d=Math.tan(lean)/2;
        quad([u-d,h[0],a],[u+d,h[0],b],[u+d,h[1],b],[u-d,h[1],a],0x9fc0cc,'pane');
      }
    }
    for(const end of [from,to]){
      const l=west(end)+edge,r=east(end)-edge;
      quad([l,deck-.75,end],[r,deck-.75,end],[r,deck,end],[l,deck,end],shade);
      for(const y of [.1,1.05,2.55])box((l+r)/2,deck+y,end,r-l,.09,.09,steel);
      for(let u=l;u<=r+.01;u+=(r-l)/8)box(u,deck+1.28,end,.09,2.56,.09,steel);
      quad([l,deck+.14,end],[r,deck+.14,end],[r,deck+2.5,end],[l,deck+2.5,end],0x9fc0cc,'pane');
    }
    for(const [g,name] of [[-5.5,'gate1'],[5.5,'gate2']])for(const [line,sign] of [[west,1],[east,-1]])card(line(g)+sign*(edge+.6),deck+2.85,g,1.9,.42,name,sign);

    // Stair between the two passages, and the walls of the passages.
    const risers=22,run=e0-1.9-(hole[0]+.3),y0=floor;
    for(let i=0;i<risers;i++){
      const u=e0-1.9-run*(i+.5)/risers,h=(deck-y0)*(i+1)/risers;
      box(u,y0+h/2-.15,0,run/risers+.004,h+.3,stair*2-.1,i%2?0xa19b90:concrete);
    }
    for(const v of [-stair,0,stair])tube([e0-1.9,floor+1,v*.93],[hole[0]+.3,deck+1,v*.93],.035,steel,5);
    const wall=(u0,v0,u1,v1,h0,h1,color=concrete)=>{
      const l=Math.hypot(u1-u0,v1-v0),p=(v1-v0)/l*.14,q=-(u1-u0)/l*.14;
      for(const t of both)quad([u0+p*t,h0,v0+q*t],[u1+p*t,h0,v1+q*t],[u1+p*t,h1,v1+q*t],[u0+p*t,h1,v0+q*t],color);
      quad([u0-p,h1,v0-q],[u1-p,h1,v1-q],[u1+p,h1,v1+q],[u0+p,h1,v0+q],shade);
      for(const [u,v] of [[u0,v0],[u1,v1]])quad([u-p,h0,v-q],[u+p,h0,v+q],[u+p,h1,v+q],[u-p,h1,v-q],color);
    };
    for(const t of both){
      wall(e0,t*half,w0,t*half,floor-1,deck-.45);
      wall(e0-1.7,t*stair,w0+1.4,t*stair,floor-1,deck-.45);
      // Parapet of square tiles round the stair opening.
      wall(hole[0],t*(stair+.12),hole[1],t*(stair+.12),deck-.45,deck+1.05,tile);
    }
    wall(w0+1.4,-stair,w0+1.4,stair,floor-1,deck-.45);
    wall(hole[1],-stair,hole[1],stair,deck-.45,deck+1.05,tile);
    if(k)wall(w0,-half,w0,half,floor-1,deck-.45);
    // Tiled core that carries the services up to the roof, with the exit sign.
    // It stands between the glass screen of the west channel and the stair.
    const core=hole[0]-.75;
    box(core,(deck+eaves-.3)/2,3.6,1.3,eaves-.3-deck,1.9,tile);
    for(let j=1;j<9;j++)box(core,deck+j*.4,3.6,1.32,.02,1.92,0x5f5b53);
    card(hole[0]-.1,deck+2.9,0,.9,.9,'exit',-1);card(core+.75,deck+2.8,-3.6,2.3,1.15,'name');card(core-.75,deck+2.8,-3.6,2.3,1.15,'name',-1);

    // Portal: header, piers, message boards.
    const beam=track+.32;
    const portals=k?[[east(0)+1.55,1]]:[[e0,1],[west(0)-1.55,-1]];
    for(const [u,sign] of portals){
      box(u,(track-.75+beam)/2,0,.4,beam-track+.75,half*2+.4,concrete);
      for(const t of both)box(u-sign*.1,(floor+track-.7)/2,t*stair,.6,track-.7-floor,pier,concrete);
      card(u+sign*.24,track-.27,-sign*-2.3,2.5,.72,'up',sign);card(u+sign*.24,track-.27,-sign*2.5,2.5,.72,'down',sign);
      card(u+sign*.24,track-.2,0,.85,.85,'notice',sign);
      // Chain-link screen above the header.
      for(let v=-half;v<=half+.01;v+=half/3)tube([u,beam,v],[u,beam+1.25,v],.035,steel,5);
      for(const y of [.45,.85,1.25])tube([u,beam+y,-half],[u,beam+y,half],.028,steel,4);
    }
    if(!k)for(const t of both){
      const [a,b]=portal.wing,p=[e0+.2,t*half],q=[a,t*b];
      const ground=world.groundAt(...[0,1].map(i=>origin[i]+(i?[-Math.sin(turn),Math.cos(turn)]:[Math.cos(turn),Math.sin(turn)]).reduce((n,m,j)=>n+m*[a,t*b][j],0)));
      const h=Math.max(floor+.5,ground+.35);
      for(const o of [0,.35])quad([p[0],floor-1,p[1]+t*o],[q[0],floor-1,q[1]+t*o],[q[0],h,q[1]+t*o],[p[0],beam,p[1]+t*o],concrete);
      quad([p[0],beam,p[1]],[q[0],h,q[1]],[q[0],h,q[1]+t*.35],[p[0],beam,p[1]+t*.35],0xc3beb2);
    }

    // Roof: tar with a white edge, timber ceiling and a raised centre.
    slab(roof,eaves-.3,eaves,black,white,wood);
    slab(raised,eaves,top,black,white);
    // Space frame: top and bottom grids half a module apart, joined by diagonals.
    const size=low?4:2.05,high=eaves-.42,under=eaves-1.42,ends=roof.map(p=>p[0]),reach=roof.map(p=>p[1]);
    const u0=Math.min(...ends),v0=Math.min(...reach),nu=Math.ceil((Math.max(...ends)-u0)/size),nv=Math.ceil((Math.max(...reach)-v0)/size);
    const upper=(i,j)=>{const u=u0+.3+i*size,v=v0+.3+j*size;return inside(roof,u,v)&&[u,high,v];};
    const lower=(i,j)=>{const u=u0+.3+(i+.5)*size,v=v0+.3+(j+.5)*size;return inside(roof,u,v)&&[u,under,v];};
    const bar=(a,b,r)=>{if(a&&b)tube(a,b,r,frame,3);};
    for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
      const a=upper(i,j),b=lower(i,j);
      bar(a,upper(i+1,j),.045);bar(a,upper(i,j+1),.045);bar(b,lower(i+1,j),.045);bar(b,lower(i,j+1),.045);
      for(const [m,n] of [[0,0],[1,0],[0,1],[1,1]])bar(b,upper(i+m,j+n),.032);
      if(b&&i%3===1&&j%3===1){box(b[0],under-.22,b[2],.4,.24,.4,white);box(b[0],under-.36,b[2],.3,.05,.3,0xfff3d8,'lamp');}
    }
    for(let v=from+3;v<to;v+=(to-from-6)/3)for(const u of [west(v)+4.2,east(v)-4.2])if(inside(roof,u,v)&&!(Math.abs(v)<stair+.4)){
      box(u,(deck+under)/2,v,.24,under-deck,.24,0xd4d7d5);box(u,deck+.03,v,.5,.06,.5,steel);
    }
    // Turnstiles beside the stair and handrails across the platform.
    for(const v of [-6.4,-5.4,-4.4]){box(hole[0]-1,deck+.52,v,1.15,.95,.3,steel);box(hole[0]-1,deck+1.01,v,1.25,.06,.36,0xd2d6d6);}
    for(const t of both)for(let u=hole[0];u<hole[1];u+=.32)box(u,deck+.55,t*(stair+3.2),.03,1,.03,steel);
    for(const t of both)for(const y of [.1,1.05])box((hole[0]+hole[1])/2,deck+y,t*(stair+3.2),hole[1]-hole[0],.05,.05,steel);
  }
  finish();
  // Vehicles waiting in the channels. Which berths are taken is a guess.
  const poses=[[106922903,-5.6],[106922903,0],[106922903,5.6],[106922893,-8.4],[106922893,-2.8],[106922893,2.8],[106922858,-7],[106922858,4]].map(([id,m])=>{
    const p=tracks54[id],i=Math.max(1,Math.min(p.length-2,Math.round((p.length-1)/2+m/1.8))),[a,b]=[p[i-1],p[i+1]];
    return {p:new T.Vector3(p[i][0],p[i][2],p[i][1]),yaw:Math.atan2(b[0]-a[0],a[1]-b[1])};
  });
  return {entry:{...entry},parked:standing(car,poses,add,s,'PRT / Towers vehicles',low)};
}
