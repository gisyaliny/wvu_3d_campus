// Reynolds Hall. Every dimension comes from params/reynolds49.js.
// The street wall under the terrace is in beam-street.js and the truss in reynolds-walk.js.
import {block as B,faces,tall,bay,loggia,lobby,base,podium,screen,pavilion as P,vestibule as V,louvre,stair,
  retaining,louvrePanel,steps49,bollards49,lamps49} from './params/reynolds49.js';
import {brickModule} from './params/finish20.js';
import {shared} from './params/lod22.js';

const brick=0xbf6448,course=0xb95d43,panel=0x8f4331,steel=0x343c43,metal=0x8d969b,stone=0xe2d1b5;
const zinc=0x8b9390,soffit=0x3b4044,white=0xe4e4df,glass=0xc7d9e6,dark=0x23292e;
const id='way_1204559522',lerp=(a,b,t)=>a+(b-a)*t;

function layers(k,paint){
  const tile=(w,h,draw)=>{const t=paint(w,h,draw);t.wrapS=t.wrapT=1000;return t;};
  // Staggered zinc sheets, 4.8 by 4.8 m per tile.
  k.layer('reyZinc',{map:tile(512,512,(c,w,h)=>{
    let seed=7;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<10;i++){
      let y=-rand()*200;
      while(y<h){
        const run=130+rand()*170,g=205+rand()*50;
        c.fillStyle=`rgb(${g-6},${g},${g-1})`;c.fillRect(i*w/10,y,w/10,run);
        c.fillStyle='#777';c.fillRect(i*w/10,y,w/10,2);y+=run;
      }
      c.fillStyle='#707070';c.fillRect(i*w/10,0,2,h);
    }
  })});
  // Standing seams every .5 m, light edge and shadow.
  k.layer('reySeam',{map:tile(128,16,(c,w,h)=>{
    c.fillStyle='#d8d8d8';c.fillRect(0,0,w,h);
    c.fillStyle='#fff';c.fillRect(0,0,12,h);c.fillStyle='#4a4a4a';c.fillRect(12,0,16,h);
  })});
  k.layer('reyLouvre',{map:tile(256,64,(c,w,h)=>{
    c.fillStyle='#ededed';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=8){c.fillStyle='#b4b4b4';c.fillRect(0,y,w,3);}
    c.fillStyle='#9d9d9d';c.fillRect(0,0,3,h);
  })});
  // Limestone slabs 1.5 by .75 m in half bond.
  k.layer('reyStone',{map:tile(512,512,(c,w,h)=>{
    let seed=11;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
    for(let j=0;j<4;j++)for(let i=-1;i<3;i++){
      const g=228+rand()*24,x=(i+(j%2)*.5)*w/2,y=j*h/4;
      c.fillStyle=`rgb(${g},${g},${g})`;c.fillRect(x,y,w/2,h/4);
      c.fillStyle='#b9b4ab';c.fillRect(x,y,w/2,2);c.fillRect(x,y,2,h/4);
    }
  })});
  // Split-face blocks of the river wall, .6 by .3 m.
  k.layer('reyBlock',{map:tile(512,512,(c,w,h)=>{
    let seed=5;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
    c.fillStyle='#6d6a64';c.fillRect(0,0,w,h);
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const g=190+rand()*60,x=(i+(j%2)*.5)*w/4,y=j*h/8;
      c.fillStyle=`rgb(${g},${g-3},${g-9})`;c.fillRect(x+3,y+3,w/4-5,h/8-5);
      for(let n=0;n<14;n++){c.fillStyle=n%2?'#ffffff30':'#00000024';c.fillRect(x+4+rand()*(w/4-30),y+4+rand()*(h/8-22),8+rand()*22,4+rand()*14);}
    }
  })});
  k.layer('reyGlass',{transparent:true,opacity:.62,depthWrite:false});
  // Lobby and pavilion glass: dark by day, the room behind it only just shows.
  k.layer('reyDark',{transparent:true,opacity:.86,depthWrite:false});
  k.layer('reyMark',{alphaTest:.5,map:paint(256,256,(c,w)=>{
    c.scale(w/3.4,w/3.4);c.strokeStyle='#fff';c.lineWidth=.5;c.lineJoin='miter';c.miterLimit=6;
    const run=p=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
    run([[.05,.3],[.6,.3],[1.12,1.42],[1.62,.52],[2.08,1.42],[2.62,.3],[3.3,.3]]);
    run([[1.2,1.55],[1.95,2.85],[2.6,1.66],[3.3,1.66]]);
  })});
}

export function reynoldsHall(b,world,k,paint){
  if(b.id!==id)return false;
  layers(k,paint);k.whole('reynolds');k.band(shared);
  // Frame of a wall seen from outside: s from the left end, d outwards.
  const wall=(p,q)=>{
    const f=k.edge([q,p],0),L=f.width,at=(s,y,d=0)=>f.point(L/2-s,y,d);
    const box=(s,y,d,w,h,l,c)=>f.box(L/2-s,y,d,w,h,l,c);
    const quad=(key,l,r,lo,hi,d,c,size)=>{
      const uv=key==='pane'?k.windowUV(5):key==='plain'||key==='reyGlass'||key==='reyDark'?null:
        (x,y)=>[lerp(l,r,x)/size[0],lerp(lo,hi,y)/size[1]];
      k.quad(key,at(l,lo,d),at(r,lo,d),at(r,hi,d),at(l,hi,d),c,1,1,uv);
    };
    const brickAt=(l,r,lo,hi,d=0,c=brick)=>{if(r-l>.01&&hi-lo>.01)quad('tonedBrick',l,r,lo,hi,d,c,brickModule);};
    // A ledge or reveal between two depths.
    const flat=(l,r,y,d,e,c)=>k.quad('plain',at(l,y,d),at(r,y,d),at(r,y,e),at(l,y,e),c);
    const jamb=(s,lo,hi,d,e,c)=>k.quad('plain',at(s,lo,d),at(s,lo,e),at(s,hi,e),at(s,hi,d),c);
    return {L,at,box,quad,brickAt,flat,jamb,post:(s,y,d,r,h,c)=>f.post(L/2-s,y,d,r,h,c)};
  };
  const near=draw=>{k.band(0);draw();k.band(shared);};
  // Glass with its metal head, sill, transom and mullions.
  function pane(f,l,r,lo,hi,d=-.24,n=1){
    const y0=lo+.24,y1=hi-.28;
    f.quad('plain',l,r,lo,y0,d+.05,metal);f.quad('plain',l,r,y1,hi,d+.05,metal);
    for(let i=0;i<n;i++)f.quad('pane',l+i*(r-l)/n,l+(i+1)*(r-l)/n,y0,y1,d,glass);
    near(()=>{
      f.box((l+r)/2,y0,d+.12,r-l,.07,.3,metal);
      f.box((l+r)/2,y1-.52,d+.03,r-l,.055,.07,steel);
      for(let i=0;i<=n;i++)f.box(lerp(l+.03,r-.03,i/n),(y0+y1)/2,d+.03,.06,y1-y0,.08,steel);
    });
  }
  function opening(f,l,r,lo,hi,kind){
    const deep=-.24,split=1.4,a=kind==='r'?r-split:l,z=kind==='l'?l+split:r;
    if(kind!=='c'){
      f.jamb(l,lo,hi,0,deep,panel);f.jamb(r,lo,hi,0,deep,panel);
      f.flat(l,r,hi,0,deep,panel);f.flat(l,r,lo,0,deep,course);
    }
    if(kind==='l')f.brickAt(z,r,lo,hi,-.11,panel);
    if(kind==='r')f.brickAt(l,a,lo,hi,-.11,panel);
    if(kind==='l'||kind==='r')f.jamb(kind==='l'?z:a,lo,hi,-.11,deep,panel);
    pane(f,a,z,lo,hi,kind==='c'?-.05:deep,Math.max(1,Math.round((z-a)/1.25)));
  }
  const W={};
  for(const [name,face] of Object.entries(faces)){
    const f=W[name]=wall(B[face.from],B[face.to]);
    const rows=face.rows.map(row=>face.flip?row.map(([l,r,t])=>[f.L-r,f.L-l,{l:'r',r:'l'}[t]??t]).reverse():row);
    rows.forEach((row,j)=>{
      const [lo,hi]=B.rows[j];let s=0;
      for(const [l,r,kind] of row){
        f.brickAt(s,l,lo,hi);s=Math.max(s,Math.min(r,f.L));
        if(kind!=='v')opening(f,l,Math.min(r,f.L),lo,hi,kind);
      }
      f.brickAt(s,f.L,lo,hi);
    });
    // Projecting courses. Two-storey glass and the loggia interrupt them.
    const cuts=tall[name]??[];
    B.bands.forEach(([lo,hi],j)=>{
      let s=0;
      for(const [l,r] of [...cuts.filter(c=>c[2]===j-1),[f.L,f.L]]){
        if(l>s){
          f.brickAt(s,l,lo,hi,.09,course);
          f.flat(s,l,hi,0,.09,course);f.flat(s,l,lo,0,.09,panel);
        }
        s=r;
      }
    });
    f.quad('plain',0,f.L,B.skirt,B.bands[0][0],.04,metal);
    f.box(f.L/2,(B.top+B.coping)/2,-.12,f.L-.1,B.coping-B.top,.42,0x7b8488);
    for(const [l,r,low,high] of cuts){
      const lo=B.rows[low][0],hi=B.rows[high][1];
      f.jamb(l,lo,hi,0,-.24,panel);f.jamb(r,lo,hi,0,-.24,panel);f.flat(l,r,hi,0,-.24,panel);
      const mid=(lo+hi)/2;pane(f,l,r,lo,mid,-.24,3);pane(f,l,r,mid,hi,-.24,3);
    }
  }
  // Angled glass on the river side: deep at its north end, almost flush at the south.
  for(const [l,r,j] of bay.west){
    const f=W.west,[lo,hi]=B.rows[j],a=f.at(l,0,-bay.deep),z=f.at(r,0,-bay.shallow);
    const g=wall([a[0],a[2]],[z[0],z[2]]);
    pane(g,0,g.L,lo,hi,0,6);
    for(const [y,c] of [[lo,metal],[hi,soffit]])k.quad('plain',f.at(l,y),f.at(r,y),f.at(r,y,-bay.shallow),f.at(l,y,-bay.deep),c);
    if(j<2)f.jamb(l,lo,hi,0,-bay.deep,panel);
    f.jamb(r,lo,hi,0,-bay.shallow,panel);
  }
  // Corner terrace on the fifth floor.
  {
    const n=W.north,w=W.west,[lo,hi]=B.rows[2],[dn,dw]=loggia.depth;
    const corner=[n.at(n.L,0)[0],n.at(n.L,0)[2]];
    // Inner corner of the glazed room behind the terrace.
    const inner=n.at(n.L-dw,0,-dn),left=n.at(loggia.north,0,-dn),end=w.at(loggia.west,0,-dw);
    const back=wall([left[0],left[2]],[inner[0],inner[2]]),side=wall([inner[0],inner[2]],[end[0],end[2]]);
    pane(back,0,back.L,lo,hi,0,6);pane(side,0,side.L,lo,hi,0,8);
    n.jamb(loggia.north,lo,hi,0,-dn,panel);
    w.jamb(loggia.west,lo,hi,0,-dw,0x596066);
    const plan=[n.at(loggia.north,0),[corner[0],0,corner[1]],w.at(loggia.west,0),end,inner,left].map(p=>[p[0],p[2]]);
    k.roof(plan,lo+.02,0xb9b7ae);k.roof(plan,hi,soffit);
    n.quad('reyGlass',loggia.north,n.L,lo,loggia.rail,-.1,0xa9c6d0);w.quad('reyGlass',0,loggia.west,lo,loggia.rail,-.1,0xa9c6d0);
    n.box((loggia.north+n.L)/2,loggia.rail,-.1,n.L-loggia.north,.05,.06,metal);
    w.box(loggia.west/2,loggia.rail,-.1,loggia.west,.05,.06,metal);
    for(const s of loggia.columns)w.post(s,(lo+hi)/2,-.85,.36,hi-lo,0x596066);
  }
  const ring=[B.nw,B.ne,B.se,B.step,B.inner,B.sw];
  k.roof(ring,B.coping-.1,white);
  k.roof(ring,B.skirt,soffit);
  // Plant screen with its own raised roof and the units standing in front of it.
  screen.ring.forEach((p,i)=>{
    const f=wall(screen.ring[(i+1)%4],p);
    f.quad('reyLouvre',0,f.L,B.coping-.2,screen.top,0,0xd6d8d8,[2.4,.64]);
    f.box(f.L/2,screen.top,0,f.L,.1,.18,0x8b8f91);
  });
  k.roof(screen.ring,screen.roof,0xc9c9c5);
  near(()=>{
    for(const [s,d,l,h,t] of [[7,-8,2.6,1.2,1.4],[10.6,-7.2,1.6,.9,1.2],[20,-15,2.4,1.5,1.8]])W.north.box(s,B.coping+h/2-.1,d,l,h,t,0xaab0b2);
  });
  {
    // Units inside the screen as the aerial from the north shows them, and the
    // ducts that come through its north and street sides.
    const [a,b,,e]=screen.ring,at=(u,v)=>[a[0]+(b[0]-a[0])*u+(e[0]-a[0])*v,a[1]+(b[1]-a[1])*u+(e[1]-a[1])*v];
    const unit=(u,v,w,d,h,tone,y=screen.roof)=>{const [x,z]=at(u,v),f=k.edge([[x-w/2,z],[x+w/2,z]],0);f.box(0,y+h/2,0,w,h,d,tone);
      if(d>2)for(let i=-1;i<2;i+=2)f.post(i*w/4,y+h+.08,0,.55,.16,0x5a6062);};
    for(const [u,v,w,d,h,tone] of [[.3,.1,6,3.4,1.15,0xb9bdbd],[.72,.12,3.2,4.6,.95,0xd4d5d1],[.28,.27,5,5.4,.8,0xcfd0cc],[.72,.33,6.2,4,1.2,0xa9afb0],
      [.3,.47,6.4,3.2,1.05,0xb9bdbd],[.72,.55,3.6,6,.9,0xd4d5d1],[.3,.66,4.4,4.8,1.1,0xa9afb0],[.7,.8,6,3.6,1,0xb9bdbd],[.3,.88,5.2,3,.85,0xcfd0cc]])unit(u,v,w,d,h,tone);
    for(const [u,v,w,d,h] of [[.3,-.03,2.6,2,1.1],[.62,-.025,1.6,1.8,.9],[1.05,.18,1.5,2.4,1],[1.05,.62,1.5,3,1.1]])unit(u,v,w,d,h,0x9aa1a3,B.coping-.1);
  }
  // Mark on the upper left of the north wall.
  {
    const f=W.north,[l,r,lo,hi]=[1.55,4.75,280.85,284.05];
    k.quad('reyMark',f.at(l,lo,.17),f.at(r,lo,.17),f.at(r,hi,.17),f.at(l,hi,.17),0xf1f3f2);
  }

  // Glazed lobby under the overhang, with the seated stair behind it.
  const n=W.north,w=W.west,nwGlass=n.at(n.L-lobby.westInset,0,-lobby.northInset);
  const flat=p=>[p[0],p[2]],cornerGlass=flat(nwGlass);
  const northEnd=flat(n.at(18.4,0,-lobby.northInset)),westEnd=flat(w.at(lobby.end,0,-lobby.westInset));
  for(const [p,q,step] of [[northEnd,cornerGlass,1.55],[cornerGlass,westEnd,1.55]]){
    const f=wall(p,q),count=Math.round(f.L/step),hi=B.skirt,lo=lobby.floor-.2;
    for(let i=0;i<count;i++)for(const [y,t,c] of [[lo,265,0x1d2a2c],[265,267.25,0x243539],[267.25,hi,0x2c4046]])
      f.quad('reyDark',i*f.L/count,(i+1)*f.L/count,y,t,0,(i*7+y|0)%5?c:0x35494c);
    for(const y of [lo+.1,265.0,267.25,hi-.1])f.box(f.L/2,y,0,f.L,.1,.16,0x59646a);
    for(let i=0;i<=count;i++)f.box(i*f.L/count,(lo+hi)/2,0,.085,hi-lo,.17,0x59646a);
  }
  const lobbyRing=[cornerGlass,flat(n.at(4,0,-lobby.northInset)),flat(n.at(4,0,-24)),flat(w.at(24,0,-15)),westEnd];
  k.roof(lobbyRing,lobby.floor,0x8d877c);
  {
    const back=wall(flat(w.at(7,0,-13)),flat(w.at(lobby.end,0,-13)));
    back.quad('plain',0,back.L,lobby.floor,B.skirt,0,0x6d5544);
    const far=wall(flat(w.at(lobby.end,0,-lobby.westInset)),flat(w.at(lobby.end,0,-13)));
    far.quad('plain',0,far.L,lobby.floor,B.skirt,0,0x89847c);
    const [a,z,rise]=lobby.seats,steps=12;
    for(let i=0;i<steps;i++){
      const s=lerp(a,z,(i+.5)/steps),h=(rise-lobby.floor)*(i+1)/steps;
      w.box(s,lobby.floor+h/2,-7.2,(z-a)/steps,h,8,i%2?0x7a756b:0x827c71);
      near(()=>w.box(s-.3,lobby.floor+h+.05,-8.6,.5,.09,5,0x6e5038));
    }
    near(()=>{for(let i=0;i<5;i++)w.box(6+i*4,B.skirt-.35,-7,.12,.08,9,0xffd9a0);});
  }
  for(const s of lobby.columns)w.post(s,(lobby.floor+B.skirt)/2-.1,-1.05,.4,B.skirt-lobby.floor+.4,0x596066);
  // Limestone base towards the river.
  {
    const s0=base.edge[0][0],slab=(l,r,lo,hi)=>w.quad('reyStone',l,r,lo,hi,0,stone,[3,3]);
    for(let i=1;i<base.edge.length;i++){
      const [a,h]=base.edge[i-1],[z,g]=base.edge[i],uv=(x,y)=>[lerp(a,z,x)/3,(y?lerp(h,g,x):base.foot)/3];
      k.quad('reyStone',w.at(a,base.foot),w.at(z,base.foot),w.at(z,g),w.at(a,h),stone,1,1,uv);
      k.quad('plain',w.at(a,h),w.at(z,g),w.at(z,g,-lobby.westInset),w.at(a,h,-lobby.westInset),0xddd0b7);
    }
    w.jamb(s0,base.foot,base.edge[0][1],0,-lobby.westInset,stone);
    let s=lobby.end-.2;
    for(const [l,r] of base.openings){
      slab(s,l,base.foot,base.top);slab(l,r,base.foot,base.sill);slab(l,r,base.head,base.top);s=r;
      const [lo,hi]=base.spandrel,d=-.24;
      for(const u of [l,r])w.jamb(u,base.sill,base.head,0,d,0xbcab90);
      w.flat(l,r,base.sill,0,d,0xd8cab1);w.flat(l,r,base.head,0,d,0x9d8f79);
      w.quad('pane',l,r,base.sill,lo,d,glass);w.quad('pane',l,r,hi,base.head,d,glass);
      w.quad('plain',l,r,lo,hi,d+.04,0x6f777b);
      near(()=>{
        for(const u of [l+.04,(l+r)/2,r-.04])w.box(u,(base.sill+base.head)/2,d+.05,.07,base.head-base.sill,.12,steel);
        for(const y of [258.5,263.6])w.box((l+r)/2,y,d+.05,r-l,.06,.1,steel);
      });
    }
    slab(s,w.L,base.foot,base.top);
    w.box((25+w.L)/2,base.top+.05,-.35,w.L-25,.14,.9,0xddd0b7);
    // Glass strip between the stone and the brick, behind a row of columns.
    w.quad('pane',25,w.L,base.top,B.skirt,-base.clerestory,0xb4c8d5);
    for(const u of base.columns)w.post(u,(base.top+B.skirt)/2,-.45,.3,B.skirt-base.top,0x596066);
    near(()=>{for(let u=25;u<w.L;u+=1.53)w.box(u,(base.top+B.skirt)/2,-base.clerestory,.06,B.skirt-base.top,.12,steel);});
    // The same base turns the south corner.
    const f=W.south;f.quad('reyStone',0,f.L,base.foot,base.top,0,stone,[3,3]);
    f.quad('pane',0,f.L,base.top,B.skirt,-.3,0xb4c8d5);f.box(f.L/2,base.top+.05,-.1,f.L,.14,.5,0xddd0b7);
    near(()=>{for(let u=0;u<f.L;u+=1.53)f.box(u,(base.top+B.skirt)/2,-.28,.07,B.skirt-base.top,.12,steel);});
    for(const g of [W.return,W.southEast])g.brickAt(0,g.L,base.foot,B.skirt);
  }
  // Terrace level on the Beechurst side.
  {
    const f=W.east,L=f.L,y=podium.terrace,hi=B.skirt,cut=L-podium.piers;
    k.roof([[-152.1,2.6],[-148.6,4.33],[-145.79,27.53],[-146.3,32],[-155.4,32],[-155.4,2.6]],y,0xb7b2a6);
    k.roof([[-146.3,32],[-145.79,27.53],[-141.49,80.68],[-146.2,81.1],[-151.5,32]],y-.12,0x5b6341);
    // Glass set back behind columns next to the footbridge.
    f.quad('pane',cut,L,y,hi,-podium.inset,0x9fb3c0);
    f.quad('plain',cut,cut+4.6,y,hi,-podium.inset+.05,dark);
    f.jamb(cut,y,hi,0,-podium.inset,panel);
    for(const u of podium.columns)f.post(L-u,(y+hi)/2,-.55,.3,hi-y,0x596066);
    near(()=>{for(let u=cut+4.6;u<L;u+=1.5)f.box(u,(y+hi)/2,-podium.inset,.07,hi-y,.12,steel);});
    // Brick piers continue to the planted roof further south.
    let s=0;
    for(const [l,r] of faces.east.rows[0].map(([l,r])=>[L-r,L-l]).reverse()){
      if(r>cut)break;
      f.brickAt(s,l,base.foot,hi);s=r;
      f.brickAt(l,r,base.foot,y+.6);pane(f,l,r,y+.6,hi,-.24,2);
      f.jamb(l,y,hi,0,-.24,panel);f.jamb(r,y,hi,0,-.24,panel);
    }
    f.brickAt(s,cut,base.foot,hi);
    const g=wall([-152.1,2.6],[-155.5,2.35]);g.quad('reyStone',0,g.L,261,y,0,stone,[3,3]);
    // Railing along the street edge.
    for(const [p,q] of [[[-145.95,27.4],[-148.72,4.5]]]){
      const r=wall(p,q);
      for(const h of [.55,1.05])r.box(r.L/2,y+h,0,r.L,.05,.05,steel);
      near(()=>{for(let u=0;u<=r.L;u+=.6)r.box(u,y+.53,0,.03,1.06,.03,steel);});
    }
  }
  // Louvred yard at the south-east corner.
  louvre.ring.forEach((p,i)=>{
    const f=wall(louvre.ring[(i+1)%4],p);
    f.quad('reyLouvre',0,f.L,louvre.foot,louvre.top,0,0x565e64,[2.4,.8]);
    f.box(f.L/2,louvre.top,0,f.L,.12,.2,0x3a4248);
  });

  // Zinc pavilion: four roof planes meet at the hip.
  {
    const c=[P.nw,P.n,P.ne,P.se,P.sw],roofUV=(a,b)=>{
      const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
      return p=>[((p[0]-a[0])*dx+(p[2]-a[2])*dz)/l/.5,0];
    };
    const plane=(a,b,...rest)=>{
      const uv=roofUV(a,b),pts=[a,b,...rest];
      for(let i=1;i<pts.length-1;i++)k.tri('reySeam',pts[0],pts[i],pts[i+1],0x687482,uv(pts[0]),uv(pts[i]),uv(pts[i+1]));
    };
    plane(P.ne,P.se,P.sw,P.hip);plane(P.n,P.ne,P.hip);plane(P.nw,P.n,P.hip);plane(P.sw,P.nw,P.hip);
    // Raised caps where the planes meet.
    for(const p of [P.nw,P.n,P.ne,P.sw]){
      const l=Math.hypot(p[0]-P.hip[0],p[2]-P.hip[2]),n=[-(p[2]-P.hip[2])/l*.13,(p[0]-P.hip[0])/l*.13],q=(o,s)=>[o[0]+n[0]*s,o[1]+.045,o[2]+n[1]*s];
      k.quad('plain',q(P.hip,1),q(P.hip,-1),q(p,-1),q(p,1),0x8593a1);
    }
    const side=(right,left)=>{                                    // clockwise order gives right to left from outside
      const a=[left[0],left[2]],b=[right[0],right[2]],f=wall(a,b);
      return {f,skin:(l,r,lo0,lo1)=>{
        const y=s=>lerp(left[1],right[1],s/f.L);
        k.quad('reyZinc',f.at(l,lo0),f.at(r,lo1),f.at(r,y(r)),f.at(l,y(l)),zinc,1,1,
          (x,t)=>[lerp(l,r,x)/4.8,(t?y(lerp(l,r,x)):lerp(lo0,lo1,x))/4.8]);
      },cap:()=>k.quad('plain',f.at(0,left[1]+.02,.1),f.at(f.L,right[1]+.02,.1),f.at(f.L,right[1]-.1,.1),f.at(0,left[1]-.1,.1),0x3f474d)};
    };
    const east=side(P.ne,P.se),north=side(P.n,P.ne),nose=side(P.nw,P.n),west=side(P.sw,P.nw);
    for(const q of [east,north,nose,west])q.cap();
    east.skin(0,east.f.L,260.8,260.8);north.skin(0,north.f.L,260.8,260.8);
    // The river face opens into a glass wall; its soffit climbs across the nose.
    void c;const [hi,lo]=P.soffit;
    // Wall points run left to right for the viewer: from the north corner to the river corner.
    const N=nose.f,S=west.f;
    const open=2.9;nose.skin(0,open,260.8,260.8);nose.skin(open,N.L,P.foot,hi);
    k.tri('reyDark',N.at(open,P.foot,-.25),N.at(N.L,P.foot,-.25),N.at(N.L,hi,-.25),0x1f2a2c);
    west.skin(0,S.L,hi,lo);
    for(let u=0;u<S.L;u+=1.55)S.quad('reyDark',u,Math.min(S.L,u+1.55),P.foot,hi,-.3,(u/1.55|0)%4?0x1f2a2c:0x34403c);
    N.quad('plain',0,N.L,260.8,P.foot+.05,-.02,0x55595a);S.quad('plain',0,S.L,260.8,P.foot+.05,-.1,0x55595a);
    k.quad('plain',S.at(0,hi),S.at(S.L,lo),S.at(S.L,lo,-.6),S.at(0,hi,-.6),soffit);
    for(let u=0;u<S.L;u+=1.55){const h=lerp(hi,lo,u/S.L);S.box(u,(P.foot+h)/2,-.28,.09,h-P.foot,.2,0x59646a);}
    near(()=>{
      for(let u=open+1.4;u<N.L;u+=1.4){const h=lerp(P.foot,hi,(u-open)/(N.L-open));N.box(u,(P.foot+h)/2,-.25,.07,h-P.foot,.16,steel);}
      S.box(2.6,263.4,-.22,1.2,3.1,.12,metal);S.box(2.6,263.3,-.17,1,2.7,.1,dark);
    });
    const plan=[P.nw,P.n,P.ne,P.se,P.sw].map(p=>[p[0],p[2]]);
    k.roof(plan,P.foot,0x77716a);k.roof(plan,267.9,0x4d4a48);
    const core=wall([-163,-12],[-162,5]);core.quad('plain',0,core.L,P.foot,267.9,0,0x7a5e47);
    near(()=>{for(let i=0;i<6;i++)S.box(3+i*3,267.6,-4,.14,.08,6,0xffd9a0);});
  }
  // Entrance box with two pairs of doors.
  {
    const f=wall(V.a,V.b),h=V.top-V.foot,m=f.L/2;
    f.box(m,V.top-.16,-V.depth/2,f.L,.32,V.depth,metal);
    for(const u of [.14,f.L-.14])f.box(u,V.foot+h/2,-V.depth/2,.28,h,V.depth,0x858d91);
    f.quad('reyGlass',.28,f.L-.28,V.foot,V.top-.3,-.25,0x465862);
    for(let i=0;i<=4;i++)f.box(.34+i*(f.L-.68)/4,V.foot+1.75,-.2,i%2?.09:.18,3.5,.12,steel);
    f.box(m,V.foot+2.75,-.2,f.L-.5,.12,.12,steel);
    near(()=>{for(const i of [.93,1.07,2.93,3.07])f.box(.34+i*(f.L-.68)/4,V.foot+1.15,-.08,.035,.7,.05,0xc9ccce);});
  }
  // Stair from the terrace to the street.
  {
    const {top:t,bottom:q,width,steps}=stair,dx=t[0]-q[0],dz=t[1]-q[1],run=Math.hypot(dx,dz);
    const f=k.edge([[q[0],q[1]],[t[0],t[1]]],0),rise=t[2]-q[2];
    for(let i=0;i<steps;i++){
      const y=q[2]+rise*(i+1)/steps;
      f.box(run*((i+.5)/steps-.5),y-.35,0,run/steps+.01,.7,width,i%2?0xc3bcae:0xbcb5a7);
    }
    for(const d of [-width/2-.12,width/2+.12]){
      const p=(u,h)=>f.point(run*(u-.5),q[2]+rise*u+h,d);
      k.quad('reyStone',p(0,-2),p(1,-6.2),p(1,.12),p(0,.12),stone,1,1,(x,y)=>[x*run/3,y*1.6]);
      k.quad('plain',p(0,.98),p(1,.98),p(1,1.05),p(0,1.05),steel);
      near(()=>{for(let i=0;i<=24;i++)f.box(run*(i/24-.5),q[2]+rise*i/24+.55,d,.03,1,.03,steel);});
    }
  }
  // Terrace walls and the way down to the river walk.
  for(const {line:[p,q],tops:[a,b],kind,cap=1.15} of retaining){
    const f=wall(p,q),foot=Math.min(world.groundAt(p[0]-1.2,p[1]),world.groundAt(q[0]-1.2,q[1]))-1.4,uv=kind==='block'?2.4:3;
    k.quad(kind==='block'?'reyBlock':'reyStone',f.at(0,foot),f.at(f.L,foot),f.at(f.L,b),f.at(0,a),kind==='block'?0xd3cec2:kind==='cast'?0xa9a49a:stone,1,1,
      (x,y)=>[x*f.L/uv,(y?lerp(a,b,x):foot)/uv]);
    k.quad('plain',f.at(0,a,.05),f.at(f.L,b,.05),f.at(f.L,b,-cap),f.at(0,a,-cap),0xd8cfbd);
    k.quad('plain',f.at(0,a-.16,.05),f.at(f.L,b-.16,.05),f.at(f.L,b,.05),f.at(0,a,.05),0xcfc5b1);
    k.quad('plain',f.at(0,a-1,-cap),f.at(f.L,b-1,-cap),f.at(f.L,b,-cap),f.at(0,a,-cap),0xcfc5b1);
    for(const h of [.38,.74,1.08])k.quad('plain',f.at(0,a+h,-.3),f.at(f.L,b+h,-.3),f.at(f.L,b+h+.05,-.3),f.at(0,a+h+.05,-.3),steel);
    near(()=>{for(let u=0;u<=f.L;u+=1.5)f.box(u,lerp(a,b,u/f.L)+.54,-.3,.05,1.08,.05,steel);});
  }
  {
    const [p,q,lo,hi]=louvrePanel,f=wall(q,p);
    f.quad('reyLouvre',0,f.L,lo,hi,.04,0xf2f1ec,[1.3,.64]);
    for(const y of [lo,hi])f.box(f.L/2,y,.03,f.L+.1,.1,.12,0x8a8a86);
    for(let i=0;i<=4;i++)f.box(i*f.L/4,(lo+hi)/2,.05,.09,hi-lo,.1,0x8a8a86);
    const {from:a,to:z,width,count}=steps49,g=k.edge([[a[0],a[1]],[z[0],z[1]]],0),run=g.width;
    for(let i=0;i<count;i++){
      const y=lerp(a[2],z[2],(i+1)/count);
      g.box(run*((i+.5)/count-.5),y-.2,0,run/count+.02,.52,width,i%2?0xc9c2b4:0xc1baab);
    }
    near(()=>{
      for(const d of [-width/2+.1,width/2-.1])for(let i=0;i<=8;i++)g.box(run*(i/8-.5),lerp(a[2],z[2],i/8)+.5,d,.045,1,.045,steel);
    });
    for(const d of [-width/2+.1,width/2-.1])k.quad('plain',g.point(-run/2,a[2]+.96,d),g.point(run/2,z[2]+.96,d),g.point(run/2,z[2]+1.03,d),g.point(-run/2,a[2]+1.03,d),steel);
  }
  const spot=k.edge([[0,0],[1,0]],0);
  const post=(x,y,z,r,h,c)=>spot.post(x-.5,y+h/2,-z,r,h,c);
  for(const [x,z] of bollards49){
    const y=world.groundAt(x,z);post(x,y,z,.1,.95,0xb9bcbc);post(x,y+.82,z,.085,.1,0xfff1cf);post(x,y+.95,z,.11,.05,0xa9acad);
  }
  for(const [x,z] of lamps49){
    const y=world.groundAt(x,z);post(x,y,z,.2,.45,0xb9b4a9);post(x,y,z,.065,4.3,0x25292c);post(x,y+4.3,z,.16,.42,0xfff1cf);post(x,y+4.72,z,.26,.08,0x25292c);
  }
  k.band(shared);
  return true;
}
