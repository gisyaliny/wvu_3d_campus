import {canady,rec,museum,survey17} from './params/evansdale17.js';
import {recCenter} from './rec54.js';
import {teeth} from './params/evansdale62.js';
import {science65,arts65} from './params/evansdale65.js';

const concrete=0xddd7c8,white=0xf7f2e8,trim=0x595954,metal=0x8d918c,teal=0x30535b,brick=0xffe1cf;
export function evansdale17(b,world,k,paint){
  const spec=[canady,rec,museum,science65].find(r=>r.id===b.id);
  if(!spec)return false;
  const r=b.ring,p=survey17(spec);
  if(!r?.length||[r.length,...r[0],...r.at(-1)].some((a,i)=>Math.abs(a-spec.check[i])>.03))return false;
  if(spec===rec){recCenter(b,world,k,paint);return true;}
  const low=Math.min(b.base,...r.map(q=>world.heightAt(...q)))-1.5;
  const local=k.edge([p(-1,0),p(1,0)],0),pt=(u,v,y)=>local.point(u,y,-v);
  const rect=([a,b,c,d])=>[p(a,c),p(b,c),p(b,d),p(a,d)];
  const wall=(f,l,h,y,t,mat,col,depth=0)=>{
    if(h-l<.001||t-y<.001)return;
    const m=f.point;
    k.quad(mat,m(l,y,depth),m(h,y,depth),m(h,t,depth),m(l,t,depth),col,
      (h-l)/(mat==='brick'?1.4:3),(t-y)/(mat==='brick'?1.4:3),mat==='pane'?k.windowUV(4):null);
  };
  // Face openings are sorted and cut from the actual shell. Return and
  // head strips bridge the recessed curtain wall to the cladding.
  function window(f,l,h,y,t,n=1,doors=false,band=0){
    const w=h-l,x=(l+h)/2,c=0x323e43,dep=.16,box=f.box;
    for(let i=0;i<n;i++)
      wall(f,l+w*i/n,l+w*(i+1)/n,y,t,'pane',doors?0xbfcad1:0xe7f3f6,-dep);
    for(const a of [y,t])box(x,a,-.05,w+.11,.115,.29,c);
    for(let i=0;i<=n;i++)box(l+w*i/n,(y+t)/2,-.064,.095,t-y,.23,c);
    if(band){
      box(x,band,-.125,w,.86,.09,0x778c82);
      for(const a of [-.44,.44])box(x,band+a,-.06,w,.07,.13,c);
    }
    if(doors){
      const head=y+2.36;
      box(x,head,-.04,w,.11,.14,c);
      box(x,y+1.18,-.054,.105,2.36,.21,c);
      for(const s of [-1,1]){
        box(x+s*.95,y+1.18,-.05,.108,2.36,.22,c);
        box(x+s*.14,y+1.14,.035,.04,.71,.085,0xd6d2c1);
        box(x+s*.46,y+.16,-.071,.89,.2,.15,0x606868);
      }
    }
  }
  // Openings in metres from edge start. Keep all wall heights absolute.
  function shell(ring,top,col=spec===canady?white:concrete,mat='plain',holes={},base=low,cap=.11){
    k.roof(ring,top,spec===science65?0x36343a:0x92918a);
    return ring.map((_,i)=>{
      const e=k.edge(ring,i),w=e.width,f=e.sub(-w/2,0);
      let x=0;
      for(const [l,h,y,t,...detail]of holes[i]||[]){
        wall(f,x,l,base,top,mat,col);
        wall(f,l,h,base,y,mat,col);
        wall(f,l,h,t,top,mat,col);
        window(f,l,h,y,t,...detail);
        x=h;
      }
      wall(f,x,w,base,top,mat,col);
      if(cap)f.box(w/2,top-cap/2,0,w+.06,cap,.24,spec===canady?0xe6e1d6:trim);
      return Object.assign(f,{width:w});
    });
  }
  const block=(a,...args)=>shell(rect(a),a[4],...args);
  // North side of the arts center (street photographs 8936 and 995): light strips between the concrete
  // panels, steel doors with lamps and bumper posts, dust collectors, skip and sea container.
  function dock65(){
    const A=arts65,light=0xefede6,steel=0x8e9ba6,yellow=0xe0b030,zinc=0xb9bfc2,north=-A.north;
    const g=(u,v)=>world.heightAt(...p(u,v));
    const on=(u,v,y,w,h,l,c)=>local.box(u,y,-v,w,h,l,c);          // w along u, l along v
    for(const u of A.strips.north)on(u,A.north-.05,(low+333.3)/2,.42,333.3-low,.16,light);
    for(const [list,u,t] of [[A.strips.east,21.8,337.2],[A.strips.back,25.9,328.45]])for(const v of list)on(u-.05,v,(low+t)/2,.16,t-low,.42,light);
    for(const t of [320.6,325,329.4]){
      on(3.2,A.north-.01,t,37,.05,.03,0xbab4a6);on(21.78,-39.9,t,.03,.05,20.6,0xbab4a6);
      if(t<328)on(25.88,-57.9,t,.03,.05,14,0xbab4a6);
    }
    const door=(u,v,side)=>{                                       // side: 1 faces north, 0 faces west
      const y=g(u-(side?0:.8),v-(side?.8:0)),face=(a,b,d,w,h,l,c)=>side?on(u+a,v-d,y+b,w,h,l,c):on(u-d,v+a,y+b,l,h,w,c);
      face(0,1.06,.02,1.1,2.12,.1,0x6f7a83);face(0,1.025,.08,.95,2.05,.05,steel);face(.36,1,.13,.05,.16,.06,0x3a4045);
      face(0,2.5,.14,.42,.22,.26,0x4a5258);face(0,2.42,.3,.34,.08,.1,0xfff3cf);
      for(const e of [-1.15,1.15]){const [a,b]=side?[u+e,v-1]:[u-1,v+e];local.post(a,g(a,b)+.5,-b,.08,1.1,yellow);}
    };
    for(const u of A.doors.north)door(u,A.north,1);
    for(const v of A.doors.back)door(25.9,v,0);
    for(const u of A.doors.block)door(u,A.westBlock[2],1);
    // Two cabinet dust collectors on legs over their drums, galvanised ducts up the wall.
    for(const v of A.collectors){
      const u=24.9,y=g(u,v);
      for(const a of [-.55,.55])for(const b of [-.75,.75])on(u+a,v+b,y+.9,.07,1.8,.07,0x2f3b3d);
      on(u,v,y+1.55,.8,.7,1.1,0x31403f);on(u,v,y+2.5,1.3,1.35,1.8,0x3c4f4d);on(u-.67,v,y+2.75,.03,.5,1.2,0x6d7f62);
      for(const b of [-.42,.42])local.post(u,y+.48,-(v+b),.29,.9,b<0?0x25282b:0x2b4f8a);
      for(const b of [-1.25,1.25])local.post(u-.6,g(u-.6,v+b)+.5,-(v+b),.07,1.1,yellow);
    }
    const foot=g(25.4,-60);
    A.ducts.forEach((v,i)=>{
      const top=foot+(i%2?6.9:7.3),r=i%2?.27:.17;
      local.post(25.45,foot+(i%2?4.9:5.1),-v,r,top-foot-(i%2?3.2:3.5),zinc);
      on(25.65,v,top,.75,r*2,r*2,zinc);on(25.86,v,top,.05,1,1,0xa7adb0);
      for(const h of [4.3,5.9])local.post(25.45,foot+h,-v,r+.03,.07,0x3b4144);
      on(25.45,v,foot+3.25,.5,.3,.6,0x525e60);
    });
    on(25.45,-59.7,foot+7.25,.36,.36,2.6,zinc);
    {
      const [a,b,out,wall,deck,roof]=A.gallery,m=(a+b)/2,w=b-a,c=(out+wall)/2,d=wall-out;
      on(m,c,deck-.14,w,.28,d,0xcfcabb);on(m,c,deck-.45,w-.6,.34,.25,0x59605f);
      on(m,c-.2,roof+.02,w+.4,.24,d+.4,0xe2e0d8);on(m,c-.2,roof-.16,w+.1,.12,d+.1,0xb9b4a6);
      // Thin hangers, rails and two columns below.
      for(let i=0;i<=12;i++)on(a+.1+(w-.2)*i/12,out+.06,(deck+roof)/2,.07,roof-deck,.07,light);
      for(const v of [out+1.05,out+2.1])on(a+.1,v,(deck+roof)/2,.07,roof-deck,.07,light);
      for(const h of [.4,.75,1.1]){on(m,out+.06,deck+h,w,.045,.045,steel);on(a+.1,c,deck+h,.045,.045,d,steel);on(b-.1,c,deck+h,.045,.045,d,steel);}
      for(const u of [a+4,b-3]){const y=g(u,out+.8);local.post(u,(y+deck)/2-.15,-(out+.8),.11,deck-y,0x6d7472);}
      // Plant on the deck: a cabinet with a bent duct, wrapped pallets, a line along the wall (estimated).
      on(a+2,wall-1,deck+1.2,1.3,2.4,1.1,0xa3a8a8);on(a+1.1,wall-.9,deck+3.2,1.2,.9,.9,0x8c9292);
      local.post(a+4.1,deck+1.6,-(wall-.9),.22,2.6,zinc);on(a+3.2,wall-.9,deck+2.95,1.8,.42,.42,zinc);
      for(const [x,h] of [[7,1.05],[8.3,1.2],[9.7,.95]])on(a+x,wall-1.1,deck+h/2,1.15,h,1.1,0xc3c5c4);
      on(a+7.5,wall-.2,deck+2.2,9,.14,.14,0x3b4144);
      // Service doors behind it, under the deck.
      for(const x of [3.4,7.6]){const y=g(a+x,wall-.8);on(a+x,wall-.02,y+1.15,1.9,2.3,.1,0x6f7a78);on(a+x,wall-.08,y+1.1,1.7,2.15,.05,0x59625f);on(a+x,wall-.2,y+2.55,.4,.2,.3,0xfff3cf);}
    }
    // Studio windows with teal spandrels and two louvres high on the wall above the annex.
    for(const [a,b] of [[32.5,38],[26.1,28.4]]){
      const w=b-a,m=(a+b)/2,v=-54.66,n=Math.round(w/1.35);
      on(m,v,333.6,w,4.1,.1,0x2f8f8d);on(m,v-.04,333.7,w-.15,2.6,.1,0x46525a);
      for(let i=0;i<=n;i++)on(a+w*i/n,v-.08,333.6,.09,4.1,.08,0x5b9d9a);for(const y of [332.4,333.7,335])on(m,v-.08,y,w,.08,.08,0x5b9d9a);
    }
    for(const [a,b,y,h] of [[45,47.7,335.5,1.1],[50.5,51.6,336.3,.45]]){
      on((a+b)/2,-54.65,y,b-a,h,.08,0x6e7579);for(let t=.1;t<h;t+=.16)on((a+b)/2,-54.7,y-h/2+t,b-a-.1,.05,.06,0x3c4347);
    }
    const [su,sv]=A.skip,s=g(su,sv);on(su,sv,s+.75,1.5,1.25,1.85,0x24478c);on(su,sv,s+1.42,1.6,.12,1.95,0x1c2f5c);
    const [cu,c0,c1]=A.container,c=Math.max(g(cu,c0),g(cu,c1)),m=(c0+c1)/2;
    on(cu,m,c+1.33,2.4,2.5,c1-c0-.1,0xd5d8d8);
    for(const e of [-1.2,1.2])for(const q of [c0,c1])on(cu+e,q,c+1.32,.12,2.59,.12,0xaeb4b6);
    for(const y of [.07,2.55])for(const e of [-1.2,1.2])on(cu+e,m,c+y,.1,.14,c1-c0,0xaeb4b6);
    for(let q=c0+.3;q<c1-.2;q+=.28)for(const e of [-1.215,1.215])on(cu+e,q,c+1.33,.03,2.3,.1,0xbfc4c5);
    for(const e of [-.35,.35])on(cu+e,c0-.02,c+1.3,.05,2.3,.05,0x8b9294);
  }
  function ribbons(f,bands,pitch){
    const w=f.width,n=Math.max(1,Math.round(w/pitch));
    for(const [y,t] of bands){
      for(let j=0;j<n;j++)wall(f,j*w/n,(j+1)*w/n,y,t,'pane',0xa0b0b7,.044);
      for(const a of [y,t])f.box(w/2,a,.066,w+.07,.14,.24,0x605f59);
      for(let j=0;j<=n;j++)f.box(w*j/n,(y+t)/2,.088,.083,t-y,.088,trim);
    }
  }
  function joints(f,y,t,pitch){
    const n=Math.ceil(f.width/pitch);
    for(let i=0;i<n;i++)f.box(i*f.width/n,(y+t)/2,.012,.038,t-y,.033,0xb2a99c);
  }

  if(spec===canady){
    const a=canady,{entry,drum,lobby,upper:[x,v,radius,top]}=a;
    const main=[...r.slice(0,8),p(-22,arts65.north),p(21.8,arts65.north),p(36,-11.12),
      ...r.slice(22,26),p(12,36),p(0,38),p(-10,36)];
    for(const [i,f]of shell(main,drum).entries()){
      if(i>=7&&i<=9)continue;
      ribbons(f,a.ribbon,2.08);
      // White piers part the upper windows, in fours.
      const n=Math.max(1,Math.round(f.width/2.08)),[y,t]=a.ribbon[1];
      for(let j=0;j<=n;j++)f.box(f.width*j/n,(y+t)/2,.06,j%4?.5:1.15,t-y+.16,.26,0xfbf7ee);
      f.box(f.width/2,332.98,.067,f.width+.04,.79,.39,0xfbf7ee);
      f.box(f.width/2,326.95,.082,f.width+.05,1.68,.32,0xf4efe4);
    }
    const drumRing=Array.from({length:60},(_,i)=>{
      const s=i*Math.PI/30;return p(x+radius*Math.cos(s),v+radius*Math.sin(s));
    });
    for(const f of shell(drumRing,top,0xf6f1e7,'plain',{},drum-.04,.22)){
      f.box(0,337.04,0,.054,6.83,.09,0xe2dccf);
      f.box(f.width/2,340.22,.042,f.width+.03,.47,.2,white);
    }
    for(const f of block(a.stage,0xf6f1e7,'plain',{},drum-.08,.25)){
      joints(f,drum,352,2.54);
      f.box(f.width/2,351.76,.07,f.width+.06,.45,.26,white);
    }
    const arc=[...r.slice(25),r[0],p(0,24)],doors={};
    // Glass only behind the middle of the covered walk; white panels either side (arts69.js).
    for(const [i,from,to] of [[2,.4,1],[3,0,.58]]){
      const w=k.edge(arc,i).width;
      doors[i]=[[w*from+.3*(i===3),w*to-.3*(i===2),entry-.05,327.31,5,true]];
    }
    for(const [i,f]of shell(arc,lobby,white,'plain',doors).entries()){
      if(i>5)continue;
      const w=f.width;
      if(i<1||i>4)f.box(w/2,327.4,.53,w+.32,.24,1.37,0xe9e3d6);
      f.box(w/2,328.49,.34,w+.26,1.94,1.04,0xf7f2e8);
      f.box(w/2,329.53,.45,w+.36,.23,1.42,0xd9d4c8);
      if(i>=1&&i<=4){
        for(let j=0;j<12;j++)f.box((j+.5)*w/12,328.49,.88,.046,1.81,.06,0xe4decf);
      }
    }
    const wing=shell(arts65.east.map(q=>p(...q)),a.east[4]);
    for(const f of wing.slice(1,3)){
      ribbons(f,a.studio,2.68);joints(f,326.54,337.22,3.2);
      f.box(f.width/2,332.04,.01,f.width,.13,.06,0x9e9d93);
    }
    block(arts65.link);block(arts65.westBlock);
    dock65();
    block(a.back);block([40.54,60.26,-56.78,-50,328.51]);
    const annex=block(a.shop,0xe4dfd2,'plain',{2:[[4.7,7.1,323.45,326.02,2,true]]});
    for(const i of [0,1,3])ribbons(annex[i],a.studio,2.2);
    {const [l,h,n,m]=a.east,y=teeth.low+.02;k.quad('plain',pt(l+.3,n+.3,y),pt(h-.3,n+.3,y),pt(h-.3,m-.3,y),pt(l+.3,m-.3,y),0x3b4049);}
    // Seven north lights: white slopes, glass towards the north.
    for(const v of teeth.v){
      const [l,h]=teeth.u,{low:y,top:t,cap:c,run}=teeth,n=12,x=i=>l+(h-l)*i/n;
      k.quad('plain',pt(l,v,t),pt(h,v,t),pt(h,v+c,t),pt(l,v+c,t),0xeceeec);k.quad('plain',pt(l,v+c,t),pt(h,v+c,t),pt(h,v+run,y),pt(l,v+run,y),0xeceeec);
      for(let i=0;i<n;i++)k.quad('pane',pt(x(i),v,y),pt(x(i+1),v,y),pt(x(i+1),v,t),pt(x(i),v,t),0xa9b8c0,1,1,k.windowUV(4));
      for(const u of [l,h])k.quad('plain',pt(u,v,y),pt(u,v+run,y),pt(u,v+c,t),pt(u,v,t),0xdfe1de);
    }
    // Dark upper roof at the north-east corner; it reaches two metres over the wall below (laser, photo).
    block([39,59.3,-55,-47.6,339.55],0xf3eee3,'plain',{},328.4);
    k.quad('plain',pt(39.2,-54.8,339.58),pt(59.1,-54.8,339.58),pt(59.1,-47.8,339.58),pt(39.2,-47.8,339.58),0x333b46);
  }

  // Low wing of Engineering Sciences. It was drawn as a red brick house with one roof at 346.9 m.
  if(spec===science65){
    const s=spec,mat='glazed65',fascia=0x37312e,lower=0x9a8d83,panel=0x8d9496,ground=(f,x)=>{const [X,,Z]=f.point(x,0,1);return world.heightAt(X,Z);};
    const map=paint(390,384,c=>{
      c.fillStyle='#9c9d9b';c.fillRect(0,0,390,384);
      for(let j=0;j<32;j++)for(let i=-1;i<13;i++){
        c.fillStyle=['#eeeeea','#dfe0dd','#f6f5f1','#e6e5e0','#d3d4d1'][(i*7+j*3+20)%5];c.fillRect((i+j%2/2)*30,j*12,28.6,10.6);
      }
    });
    map.wrapS=map.wrapT=1000;map.anisotropy=8;k.layer(mat,{map});
    // Every wall: openings as [centre, width, kind]; the panes of a window stand either side of a dark post.
    const wing=(ring,top)=>{
      const holes={},items=[];
      ring.forEach((_,i)=>{
        const e=k.edge(ring,i),w=e.width;if(w<7)return;
        const f=e.sub(-w/2,0),n=Math.floor((w-2.4)/s.pitch),list=s.walls[r.indexOf(ring[i])]??Array.from({length:n},(_,j)=>[(w-(n-1)*s.pitch)/2+j*s.pitch,2.1,'high']);
        for(const [x,width,kind] of list){
          const g=ground(f,x),high=kind==='high';items.push([i,x,width,kind,g]);
          if(kind==='steel'||kind==='entry')continue;
          const t=top-.45,y=high?Math.max(s.base+.7,g+.75):kind==='roller'?g+3.35:kind==='glass'?g+2.9:g+.35;
          if(t-y<.8)continue;
          const pane=width<1.5?width:(width-.24)/2;
          for(const d of width<1.5?[0]:[-1,1]){const c=x+d*(pane+.24)/2;(holes[i]??=[]).push([c-pane/2,c+pane/2,y,t]);items.push([i,c,pane,high?'sash':kind==='tan'?'boards':'glazing',y,t]);}
        }
        holes[i]?.sort((a,b)=>a[0]-b[0]);
      });
      const faces=shell(ring,top,0xffffff,mat,holes,low,0);
      for(const [i,x,w,kind,y,t] of items){
        const f=faces[i],door=(a,h,c)=>f.box(x+a,y+h/2,.11,w>1.5?.98:.95,h,.05,c);
        if(kind==='sash'){                                         // grey head panel, then awning sashes
          const rows=Math.max(3,Math.round((t-y)/.85));f.box(x,t-.42,-.1,w-.08,.84,.07,panel);
          for(let q=1;q<rows;q++)f.box(x,y+(t-.84-y)*q/(rows-1),-.08,w,.07,.1,0xb7bcbc);
        }else if(kind==='glazing'||kind==='boards'){
          const rows=Math.max(1,Math.round((t-y)/1.45));
          for(let q=1;q<rows;q++)f.box(x,y+(t-y)*q/rows,-.08,w,.08,.1,0xb7bcbc);
          if(kind==='boards')for(let q=0;q<rows;q++)f.box(x,y+(t-y)*(q+.5)/rows,-.1,w-.08,(t-y)/rows-.1,.05,q>1?0xc9a869:0x8b8580);
          else if(rows>2)f.box(x,y+(t-y)/rows/2,-.1,w-.08,(t-y)/rows-.1,.05,0x777c7c);
        }else if(kind==='roller'){
          f.box(x,y+1.55,.05,w+.24,3.2,.08,0x555d60);f.box(x,y+1.5,.1,w,3,.05,0xa3aaad);for(let q=.25;q<3;q+=.25)f.box(x,y+q,.13,w,.03,.02,0x80878a);
        }else if(kind==='steel'){f.box(x,y+1.08,.05,1.12,2.16,.08,0x555d60);door(0,2.05,0x7f8b92);}
        else if(kind==='glass'||kind==='entry'){
          f.box(x,y+1.3,.05,w+.3,2.6,.08,0x555d60);
          for(const e of [-1,1]){f.box(x+e*w/4,y+1.05,.11,w/2-.06,2,.05,0x31424b);f.box(x+e*.12,y+1.05,.16,.04,.5,.05,0xd6d2c1);}
          if(kind==='entry'){                                      // flat canopy with the name of the hub, sign beside it
            f.box(x+.4,y+3,.95,5,.26,1.9,0xe3e5e4);f.box(x+.4,y+3.24,1.85,4,.2,.05,0x6d7478);
            for(const e of [-1.9,2.7])f.post(x+e,y+1.44,1.75,.06,2.88,0x9aa2a6);f.box(x-1.9,y+1.5,.1,1.15,1.05,.08,0x1f3b5c);
          }
        }
      }
      for(const f of faces){
        const w=f.width;
        f.box(w/2,top-.16,.07,w+.3,.46,.3,fascia);
        // The storey cut into the slope has darker brick.
        const a=ground(f,.5),b=ground(f,w-.5);
        if(Math.min(a,b)<s.base-1.6)wall(f,0,w,low,s.base,mat,lower,.03);
      }
      return faces;
    };
    const ring=s.plan(r),faces=wing(ring,s.top);wing(s.strip(r),s.low);
    const yard=faces[ring.indexOf(r[24])];
    for(const [l,h,d,t] of s.stores){
      const y=ground(yard,(l+h)/2),q=yard.point,c=[[l,0],[l,d],[h,d],[h,0]];
      for(let i=0;i<3;i++){const [a,e]=c[i],[b,j]=c[i+1];k.quad(mat,q(a,y-1,e),q(b,y-1,j),q(b,y+t,j),q(a,y+t,e),0xffffff,Math.hypot(b-a,j-e)/3,(t+1)/3);}
      k.quad('plain',q(l,y+t,0),q(l,y+t,d),q(h,y+t,d),q(h,y+t,0),0x3a3633);yard.box((l+h)/2,y+t+.02,d,h-l+.16,.24,.16,fascia);
      yard.box((l+h)/2,y+1.03,d+.03,.95,2.05,.06,0x7f8b92);
    }
    return true;
  }
  if(spec===museum){
    const m=museum,rose=0xd0b7a4,stone='evStone';
    let seed=89;
    const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    const map=paint(512,512,c=>{
      c.fillStyle='#655947';c.fillRect(0,0,512,512);
      const tones=['#b19e89','#998264','#c8b49e','#b6a286','#816e58','#958373'];
      for(let y=0;y<512;){
        const h=Math.min(512-y,[12,16,20,24,36][Math.floor(rnd()*5)]);
        for(let x=-rnd()*40;x<512;){
          const w=23+Math.floor(rnd()*58);
          c.fillStyle=tones[Math.floor(rnd()*6)];
          c.fillRect(x,y,w-1,h-1);
          c.fillStyle='#fff3c830';c.fillRect(x,y,w-1,2);x+=w;
        }
        y+=h;
      }
    });
    map.wrapS=map.wrapT=1000;
    k.layer(stone,{map});
    const faces=block(m.hall,rose);
    for(const f of faces){
      joints(f,309.11,317.4,3.68);
      f.box(f.width/2,317.31,.42,f.width+1.69,.34,1.14,0xb7a18b);
      f.box(f.width/2,317.49,.5,f.width+1.94,.105,1.19,trim);
    }
    const [a,c,b,h,s]=m.ridge;
    for(const v of [a,b]){
      const y=h-Math.abs(v-c)*s;
      k.quad('plain',pt(0,c,h),pt(43,c,h),pt(43,v,y),pt(0,v,y),0xa69c92);
      k.quad('plain',pt(0,v,y),pt(43,v,y),pt(43,v,317.55),pt(0,v,317.55),rose);
      for(const u of [0,43])
        k.quad('plain',pt(u,c,h),pt(u,v,y),pt(u,v,317.55),pt(u,c,317.55),rose);
    }
    const gallery=block(m.gallery,0xffffff,stone,{
      0:m.doors.map(([l,h])=>[l-.12,h-.12,307.89,312.71,4,true,310.97]),
      3:[[.21,2.8,308.23,312.73,2,true]]
    });
    const front=block(m.atrium,0xfdf6ed,stone,{
      0:m.slots.map(([l,h])=>[l-17,h-17,308.46,316.72,Math.ceil((h-l)/1.69),false,312.68])
    });
    for(const [i,edges]of [gallery,front].entries())for(const f of edges){
      const top=m.parapet[i];
      if(i)f.box(f.width/2,307.23,0,f.width+.036,2.26,.28,rose);
      wall(f,0,f.width,top-.6,top,stone,0xffffff,.041);
      f.box(f.width/2,top-.31,-.084,f.width,.55,.2,0x827865);
      f.box(f.width/2,top-.016,0,f.width+.08,.073,.29,trim);
    }
    for(const [l,h]of m.doors){
      gallery[0].box((l+h)/2-.12,310.83,.64,h-l+.64,.136,1.62,metal);
      for(const x of [l+.2,h-.2])gallery[0].box(x-.12,310.94,.6,.055,.135,1.4,trim);
    }
    for(const x of [1.1,4.65,8.17,11.64]){
      gallery[0].box(x+1.3,310.06,.08,2.53,3.77,.21,rose);
    }
  }
  return true;
}
