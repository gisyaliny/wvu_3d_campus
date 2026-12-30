import {canady,rec,museum,survey17} from './params/evansdale17.js';

const concrete=0xddd7c8,trim=0x595954,metal=0x8d918c,teal=0x30535b,brick=0xffe1cf;
export function evansdale17(b,world,k,paint){
  const spec=[canady,rec,museum].find(r=>r.id===b.id);
  if(!spec)return false;
  const r=b.ring,p=survey17(spec);
  if(!r?.length||[r.length,...r[0],...r.at(-1)].some((a,i)=>Math.abs(a-spec.check[i])>.03))return false;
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
  function shell(ring,top,col=concrete,mat='plain',holes={},base=low,cap=.11){
    k.roof(ring,top,0x92918a);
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
      if(cap)f.box(w/2,top-cap/2,0,w+.06,cap,.24,trim);
      return Object.assign(f,{width:w});
    });
  }
  const block=(a,...args)=>shell(rect(a),a[4],...args);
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
    const main=[...r.slice(0,8),p(-22,-29),p(22,-29),p(36,-11.12),
      ...r.slice(22,26),p(12,36),p(0,38),p(-10,36)];
    for(const [i,f]of shell(main,drum).entries()){
      if(i>=7&&i<=9)continue;
      ribbons(f,a.ribbon,2.08);
      joints(f,330,drum-.12,2.75);
      f.box(f.width/2,332.98,.067,f.width+.04,.79,.39,0xeae4d3);
      f.box(f.width/2,326.95,.082,f.width+.05,1.68,.32,0xd3cbb8);
    }
    const drumRing=Array.from({length:60},(_,i)=>{
      const s=i*Math.PI/30;return p(x+radius*Math.cos(s),v+radius*Math.sin(s));
    });
    for(const f of shell(drumRing,top,0xdad2c3,'plain',{},drum-.04,.22)){
      f.box(0,337.04,0,.054,6.83,.09,0xb8ae9d);
      f.box(f.width/2,340.22,.042,f.width+.03,.47,.2,concrete);
    }
    for(const f of block(a.stage,0xcec8b9,'plain',{},drum-.08,.25)){
      joints(f,drum,352,2.54);
      f.box(f.width/2,351.76,.07,f.width+.06,.45,.26,concrete);
    }
    const arc=[...r.slice(25),r[0],p(0,24)],doors={};
    for(let i=1;i<=4;i++){
      const w=k.edge(arc,i).width;
      doors[i]=[[.32,w-.32,entry-.05,327.31,6,i===2||i===3]];
    }
    for(const [i,f]of shell(arc,lobby,concrete,'plain',doors).entries()){
      if(i>5)continue;
      const w=f.width;
      f.box(w/2,327.4,.53,w+.32,.24,1.37,0xb3aa94);
      f.box(w/2,328.49,.34,w+.26,1.94,1.04,0xe1dbc9);
      f.box(w/2,329.53,.45,w+.36,.23,1.42,0x605e59);
      if(i>=1&&i<=4){
        f.box(0,325.05,.24,.56,4.83,.72,concrete);
        for(let j=0;j<12;j++)f.box((j+.5)*w/12,328.49,.88,.046,1.81,.06,0xb9b19f);
      }
    }
    const wing=block(a.east);
    for(const f of wing.slice(0,3)){
      ribbons(f,a.studio,2.68);joints(f,326.54,337.22,3.2);
      f.box(f.width/2,332.04,.01,f.width,.13,.06,0x9e9d93);
    }
    block([17,22,-28.95,-16.7,333.42]);
    block(a.back);block([40.54,60.26,-56.78,-50,328.51]);
    const annex=block(a.shop,0xe4dfd2,'plain',{2:[[4.7,7.1,323.45,326.02,2,true]]});
    for(const i of [0,1,3])ribbons(annex[i],a.studio,2.2);
    for(const s of a.plant)for(const f of block(s,0xb4b2a9,'plain',{},337.35)){
      for(let j=0;j<4;j++)f.box(f.width/2,337.79+j*.3,.028,f.width,.097,.1,trim);
    }
  }

  // Sections run from station a to b. Close the two ends, both curved
  // flanks and the continuous metal sheet against the lower building.
  function vault([a,b,peak,y,c,left,right],base,rotate,pool=false){
    const n=24;
    function section(i){
      const s=a+(b-a)*i/n;
      return [left,pool?Math.min(right,.5*(s+73)-.7):right].map(t=>{
        const h=y-c*(s-peak+(pool?.12*(t+10):0))**2;
        return rotate?pt(t,s,h):pt(s,t,h);
      });
    }
    const at=([x,,z],h)=>[x,h,z];
    function flank(A,B){
      const w=Math.hypot(A[0]-B[0],A[2]-B[2]);
      k.quad('brick',at(A,base),at(B,base),at(B,B[1]-.25),at(A,A[1]-.25),brick,w/1.42,(A[1]-base)/1.42);
      k.quad('plain',at(A,A[1]-.25),at(B,B[1]-.25),B,A,teal);
    }
    for(let i=0;i<n;i++){
      const [W,E]=section(i),[X,F]=section(i+1);
      k.quad('plain',W,E,F,X,i%2?0x9ca19f:0x979e9d);
      flank(W,X);flank(E,F);
      if(!i)flank(W,E);if(i===n-1)flank(F,X);
    }
  }
  if(spec===rec){
    const a=rec;
    // Lower OSM shell remains continuous beneath the intersecting court roofs.
    const footprint=r.slice();
    for(const i of a.doors){
      const e=k.edge(r,i);
      for(let j=0;j<2;j++){
        const [x,,z]=e.point((j-.5)*e.width,0,-.44);
        footprint[i+j]=[x,z];
      }
    }
    const base=shell(footprint,a.base,brick,'brick',{},low,0);
    for(const f of base){
      f.box(f.width/2,a.plinth-.95,0,f.width+.04,3.13,.15,0xb7a68d);
    }
    block(a.lobby,brick,'brick',{},a.base-.05);
    const E=a.east;
    const east=shell([p(E[0],E[2]),r[21],r[22],r[23],r[24],p(E[0],E[3])],
      E[4],brick,'brick',{2:[[.32,8.35,319.36,329.65,6,true,324.04]]},low);
    const W=a.west;
    block(W,brick,'brick',{},a.base-.07);
    const west=shell([r[39],p(-20,17.6),p(-20,22.51),r[38]],329.62,
      brick,'brick',{3:[[.15,4.81,320.31,328.93,4,true,324.51]]});
    for(const f of [east[2],west[3]]){
      f.box(f.width/2,324.03,.82,f.width+.35,.26,1.93,teal);
      for(const i of [.15,f.width-.17])f.box(i,324.5,.2,.32,9.97,.55,metal);
    }
    ribbons(east[3],[[324.94,329.04]],1.75);
    ribbons(west[2],[[324.97,328.91]],1.78);
    const north=shell([r[12],...r.slice(13,19),p(50,1),p(23,1)],327.77,brick,'brick',{},a.base-.05);
    for(let i=0;i<6;i++)ribbons(north[i],[[324.02,327.22]],1.66);
    for(const roof of [a.southCourt,a.northCourt,a.pool])
      vault(roof,a.base-.02,roof===a.southCourt,roof===a.pool);
    const [,v,peak,y,c,left,right]=a.southCourt,top=y-c*(v-peak)**2;
    const f=k.edge([p(1,v),p(-1,v)],0),box=f.box;
    const [sill,head,n]=a.clerestory,step=(right-left)/n;
    box(-(left+right)/2,top-.28,.21,right-left+.67,.51,.83,teal);
    box(-(left+right)/2,top-.013,.22,right-left+.79,.095,.98,0x678687);
    for(let j=0;j<n;j++){
      const x=-left-(j+.5)*step,w=step*.595;
      box(x,(head+sill)/2,.048,w,head-sill,.125,j%3?0xd7d6c3:0xc9c8b6);
      for(let i=0;i<=4;i++)box(x+w*(i/4-.5),(sill+head)/2,.123,.038,head-sill,.046,0x787d72);
      for(let i=0;i<=5;i++)box(x,sill+i*(head-sill)/5,.12,w,.048,.046,0x868a7e);
      const d=x+step*.5;
      if(j%2===0||j===n-1)box(d,325.77,.24,.115,10.34,.22,0x465d5d);
    }
    for(const [l,h,q]of a.hoods){
      const [t,u]=a.hoodRoof;
      const A=pt(l,v,t),B=pt(h,v,t),C=pt(h,q,u),D=pt(l,q,u);
      k.quad('plain',A,B,C,D,metal);
      const end=(m,n)=>k.quad('plain',m,n,[n[0],323.46,n[2]],[m[0],323.46,m[2]],teal);
      end(A,D);end(C,B);end(D,C);
      box(-(l+h)/2,u-.36,q-v,h-l+.44,.72,.38,teal);
      box(-(l+h)/2,t-.045,.065,h-l+.2,.21,.21,teal);
      for(let i=0;i<=10;i++){
        const x=l+(h-l)*i/10;
        k.quad('plain',pt(x,v,t+.021),pt(x,q,u+.021),pt(x+.046,q,u+.021),pt(x+.046,v,t+.021),trim);
      }
      for(const x of [l,h])box(-x,322.78,q-v+.11,.135,2.91,.16,teal);
    }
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
