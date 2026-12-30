import {health19Site,ridge,urgent,willow,north,plaza,stacks} from './params/health19.js';

const cream=0xf5f0e3,iron=0x474d52,brown=0x53362e,glass=0xc5d7db,
  red=0xf0c3a6,navy=0x205591,silver=0xb8babc,roof=0x77787c;
export function health19(b,world,k,paint){
  const h=health19Site(b);
  if(!h)return false;
  const coords=r=>r.map(h.point),R=b.ring.map(h.local);
  function edge(r,i){
    const a=k.edge(coords(r),i);
    return {...a.sub(-a.width/2,0),w:a.width};
  }
  const axis=edge([[0,0],[1,0]],0);
  const box=(u,v,y,w,l,H,c)=>axis.box(u,y,-v,w,H,l,c);
  const ground=(e,u,d)=>{
    const [x,,z]=e.point(u,0,d);
    return world.heightAt(x,z);
  };
  const trim=h===plaza||h===willow?cream:h===urgent?brown:iron;
  function panel(e,a,b,y,t,c,mat='plain',d=0){
    if(b-a<=.0001||t-y<=.0001)return;
    const p=e.point;
    k.quad(mat,p(a,y,d),p(b,y,d),p(b,t,d),p(a,t,d),c,(b-a)/1.4,(t-y)/1.5,
      mat==='pane'?k.windowUV(4):null);
  }
  function label(e,u,y,d,w,H,text,bg,ink){
    if(!paint)return;
    const key='h19'+text;
    const map=paint(768,112,g=>{
      if(bg){g.fillStyle=bg;g.fillRect(0,0,768,112)}
      g.font='bold 84px Arial';g.textAlign='center';g.fillStyle=ink;
      g.fillText(text,384,86,744);
    });
    k.layer(key,{map,alphaTest:.44});
    const p=(x,v)=>e.point(u+x*w/2,y+v*H/2,d);
    k.quad(key,p(1,-1),p(-1,-1),p(-1,1),p(1,1),0xffffff);
  }
  function paving(e,u,w,D){
    const p=(a,d)=>e.point(u+a,ground(e,u+a,d)+.043,d);
    const N=Math.ceil(w),M=Math.ceil(D);
    for(let j=0;j<M;j++)for(let i=0;i<N;i++){
      const x=w*(i/N-.5),a=j*D/M,y=x+w/N,b=a+D/M;
      k.quad('plain',p(x,a),p(y,a),p(y,b),p(x,b),(i+j)%2?0xc7beb3:0xc4bbaf);
    }
  }
  // Independent tapered reveal returns avoid drawing glass over a solid wall.
  function shell(r,base,top,tint,decorate,mat='brick'){
    k.roof(coords(r),top,roof);
    for(let i=0;i<r.length;i++){
      const e=edge(r,i),{w,box,point:p}=e,holes=[];
      const opening=(u,span,y,H,n=1,rows=1,door=false)=>{
        const a=Math.max(.042,u-span/2),b=Math.min(w-.042,u+span/2),t=y+H;
        if(b-a<.22||y<base||t>top)return;
        const D=door?-.18:-.105;
        holes.push({a,b,y,t});
        for(let j=0;j<n;j++){
          const x=a+(b-a)*j/n;
          for(let s=0;s<rows;s++)panel(e,x,x+(b-a)/n,y+H*s/rows,y+H*(s+1)/rows,glass,'pane',D);
          if(j)panel(e,x-.032,x+.032,y,t,trim,'plain',D+.026);
        }
        for(let j=1;j<rows;j++)panel(e,a,b,y+j*H/rows-.04,y+j*H/rows+.04,trim,'plain',D+.035);
        for(const x of [a,b]){
          k.quad('plain',p(x,y,D),p(x,y),p(x,t),p(x,t,D),trim);
          panel(e,x-.044,x+.044,y,t,trim,'plain',.013);
        }
        for(const s of [y,t]){
          k.quad('plain',p(a,s,D),p(a,s),p(b,s),p(b,s,D),trim);
          panel(e,a-.04,b+.04,s-.04,s+.04,trim,'plain',.016);
        }
        if(door){
          for(const x of [-.14,.14])box(u+x,y+1.15,-.043,.052,.63,.061,cream);
          for(const s of [.16,2.21])box(u,y+s,-.11,span,.12,.10,trim);
        }
      };
      const door=(u,span,D=3.32)=>{
        const y=ground(e,u,.65);
        opening(u,span,y,2.89,4,1,true);
        paving(e,u,span+1.18,D);
        return y;
      };
      decorate?.(i,e,opening,door);
      holes.sort((a,b)=>a.a-b.a);
      const ys=[...new Set([base,top,...holes.flatMap(o=>[o.y,o.t])])].sort((a,b)=>a-b);
      for(let j=1;j<ys.length;j++){
        const y=ys[j-1],t=ys[j];let l=0;
        for(const o of holes)if(o.y<=y&&o.t>=t){
          panel(e,l,o.a,y,t,tint,mat);l=Math.max(o.b,l);
        }
        panel(e,l,w,y,t,tint,mat);
      }
      box(w/2,top-.066,0,w+.028,.136,.211,trim);
    }
  }
  function gable(e,x,y,peak,width,depth,color,c){
    const {point:p,box}=e;
    for(const d of [0,depth])k.tri('plain',p(x-width,y,d),p(x+width,y,d),p(x,peak,d),c);
    for(const dir of [-1,1]){
      const dx=dir*width;
      k.quad('plain',p(x+dx,y),p(x+dx,y,depth),p(x,peak,depth),p(x,peak),color,depth/3,width/2);
      box(x+dx/2,(y+peak)/2,depth,Math.hypot(width,peak-y)+.19,.15,.21,trim,Math.atan((y-peak)/dx));
    }
  }
  function masonry(key,palette,cols,rows){
    if(!paint)return 'plain';
    const map=paint(256,256,g=>{
      g.fillStyle=palette[0];g.fillRect(0,0,256,256);
      for(let i=-1;i<cols;i++)for(let j=0;j<rows;j++){
        g.fillStyle=palette[1+((i+2)*(j+3)+j)% (palette.length-1)];
        g.fillRect(256*(i+(j%2)*.5)/cols,256*j/rows,256/cols-1,256/rows-1);
      }
    });
    map.wrapS=map.wrapT=1000;
    k.layer(key,{map});
    return key;
  }
  const low=b.base-1.8,tan=0xc2b6a3,creamBrick=0xeac4a7;
  const navyText='#152e4d',ivory='#f7f4ee';
  const P=([u,v],y)=>axis.point(u,y,-v);
  const solid=(e,u,d,w,L,y,t,c)=>e.box(u,(y+t)/2,d,w,t-y,L,c);
  for(const [u,v,r] of h.posts||[]){
    const y=world.heightAt(...h.point([u,v]));
    const top=h===willow?h.level-(v>81?.89:.19):h===ridge?h.canopy-.38:h===urgent?343.38:356.01;
    const a=r*1.7;
    box(u,v,(top+y)/2-.05,a,a,top-y+.1,h===willow?silver:tan);
    box(u,v,top-.1,a+.13,a+.13,.21,cream);
    box(u,v,y+.37,a+.18,a+.18,.96,0x989189);
    if(h===willow)continue;
    for(let t=y+.15;t<top;t+=.206){
      box(u,v,t,a+.025,a+.025,.183,Math.floor(t*5)%3?0xae9780:0x8d7864);
    }
  }
  function band(e,y,c,w=.14){e.box(e.w/2,y,.024,e.w+.074,w,.125,c)}
  function mech(x,z,w,d,top){
    box(x,z,(top+h.deck)/2,w,d,top-h.deck,0xa3a5a1);
    box(x,z,top,w+.16,d+.16,.104,cream);
    const n=Math.max(1,Math.floor(Math.max(w,d)/1.73));
    for(let i=0;i<n;i++){
      const v=(i+.5)/n-.5;
      axis.post(x+(w>d?w*v:0),top+.085,-z-(w>d?0:d*v),.61,.11,iron);
    }
  }
  if(h===ridge){
    const brick=masonry('h19clay',['#b59177','#bf8463','#c38c71','#c89377','#b7795c'],5,17);
    shell(R,low,h.deck,0xf2e6db,(i,e,win,door)=>{
      const {w,box}=e;
      for(const y of [345.43,348.92,352.72,354.84])band(e,y,0x73564b,.072);
      win(w*.5,w-6.79,350.46,1.26,Math.round((w-6.79)/1.32));
      const west=i===0,n=Math.round(w/9.5);
      for(let j=0;j<n;j++){
        const u=(j+.5)*w/n;
        if(west&&Math.abs(w-u-h.door)<5.6)continue;
        win(u,w/n-1.28,345.97,1.24,6);
        if(!west&&ground(e,u,.12)<344.51)win(u,w/n-2.37,341.24,2.36,5);
      }
      if(!west)return;
      // The lot meets the mid-level entry, with a third level below grade.
      const u=w-h.door;
      door(u,4.38,8.55);
      for(const dir of [-1,1]){
        win(u+dir*3.45,2.27,345.82,2.85,2);
        win(u+dir*20,6.22,347.27,.81,6);
      }
      box(u,h.canopy-.4,3.34,7.12,.82,6.83,0xcab99f);
      box(u,h.canopy+.032,3.34,7.24,.113,6.93,iron);
      for(const x of [-2.43,2.43])box(u+x,h.canopy-.85,3.56,.23,.095,6.42,cream);
      label(e,u,h.canopy-.39,6.78,4.89,.69,'WVU Medicine',null,navyText);
    },brick);
    for(const a of h.air)mech(...a);
    return true;
  }
  if(h===urgent){
    const stone=masonry('h19stone',['#94816c','#897b66','#ac9d82','#d3c7ae','#b7ac8e'],4,10);
    shell(h.wall,low,h.roof,0xe4d5bc,(i,e,win,door)=>{
      const {w,box}=e;
      const sides=i===3?[[0,7.84],[11.34,w]]:i===0?[[0,13.78],[16.03,w]]:[[0,w]];
      for(const [a,b] of sides){
        panel(e,a,b,339.23,340.51,0xffffff,stone,.025);
        for(const y of [340.57,341.72])box((a+b)/2,y,.024,b-a,.115,.112,0xa28e75);
      }
      band(e,343.78,0xa28e75);
      if(i===0){
        door(14.91,2.14);
        label(e,19.73,342.66,.039,6.47,.913,'WVU Urgent Care','#ebdfc9',navyText);
        gable(e,14.91,342.88,343.8,1.57,1.46,navy,tan);
        box(14.91,342.83,.61,3.35,.17,1.64,brown);
        for(const x of [3.23,6.14])win(x,1.89,340.74,1.51,2);
        box(22.9,341.87,.14,.54,4.52,.42,tan);
      }
      if(i===2)for(const u of [3.41,7.38])win(u,2.34,340.63,1.91,2);
      if(i===3){
        const u=9.59;
        door(u,3.38,4.96);
        gable(e,u,343.34,344.41,3.2,3.12,navy,cream);
        box(u,343.26,1.47,6.61,.22,3.37,iron);
        for(const s of [-5.5,5.5])win(u+s,2.15,340.76,1.78,2);
      }
      if(i===4){
        label(e,w*.5,343.14,.068,7.3,.93,'WVU Urgent Care','#ebdfc9',navyText);
        for(let j=0;j<8;j++)win(3.05+j*4.01,j===0?2.19:1.91,341.06,j===0?1.27:.72,2);
      }
      if(i===5)for(const x of [3.93,13.77,17.05])win(x,2.18,340.87,1.31,2);
    },'plain');
    // Steep blue standing seam around the flat mechanical well.
    for(let i=0;i<6;i++){
      const j=(i+1)%6,e=edge(h.lip,i),a=h.crest[i],b=h.crest[j];
      const start=P(h.lip[i],h.eave),end=P(h.lip[j],h.eave),l=P(a,h.rim),r=P(b,h.rim);
      k.quad('plain',start,end,r,l,navy);
      k.quad('plain',l,r,P(b,h.roof),P(a,h.roof),iron);
      band(e,h.eave,0x163556,.21);
      const mix=(x,y,t)=>x.map((v,j)=>v+t*(y[j]-v)+(j===1?.018:0));
      const N=Math.ceil(e.w/.42);
      for(let q=1;q<N;q++){
        const t=q/N,u=t+.073/N;
        k.quad('plain',mix(start,end,t),mix(start,end,u),mix(l,r,u),mix(l,r,t),0x5688bd);
      }
    }
    for(const [x,z] of [[17.1,18.42],[22.22,21.4],[11.7,15]])box(x,z,344.74,1.72,2.06,1.35,silver);
    return true;
  }
  if(h===plaza){
    const wall=h.wall;
    const brick=masonry('h19red',['#d1b397','#b06a50','#a4543c','#b2604d','#ae5545'],6,16);
    shell(wall,low,h.deck,0xffffff,(i,e,win,door)=>{
      const {w,box}=e;
      for(const y of [315.52,316.42,317.39,320.14,322.55,323.64])
        if(y>319||i>=5)band(e,y,cream,y===317.39?.16:.086);
      if(i!==2)band(e,314.73,0xc7bba6,.73);
      if(i===2){
        door(w/2,4.11,6.22);
        box(w/2,318.34,2.28,w+.26,.41,4.71,0x5a5951);
        win(w/2,5.95,320.25,2.11,4);
      }
      if(i===0||i===4||i===5){
        const ext=i===5?10.15:w;
        win(ext/2,ext-1.56,314.91,3.19,4,3);
        win(ext/2,ext-1.91,320.19,2.26,4);
        const L=ext-.98;
        const p=e.point;
        for(let j=0;j<10;j++){
          const a=.49+j*L/10,b=a+L/10;
          k.quad('plain',p(a,319.32),p(a,318.28,1.67),p(b,318.28,1.67),p(b,319.32),0x665649);
          for(const l of [.04,.155])k.quad('plain',p(a+l,319.35),p(a+l,318.31,1.68),
            p(a+l+.042,318.31,1.68),p(a+l+.042,319.35),cream);
        }
        box(ext/2,318.21,1.68,L,.18,.071,0x52493f);
      }
      if(i<5)return;
      const n=i===7?6:4,offset=i===5?10.15:0;
      for(let j=0;j<n;j++){
        const x=offset+(w-offset)*(j+.5)/n;
        for(const d of [-1,1]){
          const u=x+d*1.024;
          for(const y of [315.13,320.18])win(u,1.43,y,2.22);
          for(const y of [316.03,316.89,321.97])panel(e,u-.69,u+.69,y,y+.065,cream,'plain',-.036);
        }
        panel(e,x-.298,x+.298,315.09,317.81,cream,'plain',.061);
        box(x,317.62,.078,3.68,.49,.16,cream);
      }
    },brick);
    box(9.92,13.68,323.89,23.87,11.98,.32,roof);
    mech(2.35,16,2.45,5.57,326.03);
    mech(17.26,22.73,2.39,5.34,325.54);
    return true;
  }
  if(h===stacks){
    const green=0x28675f,clay=0xe0b69c;
    const office=h.wall.slice(0,3).concat([[3.78,28.86]]);
    shell(office,low,h.office,clay,(i,e,win,door)=>{
      if(i===1){
        door(7.23,2.13,5.24);
        for(const u of [2.47,10.36,14.41,17.46])win(u,1.25,351.24,1.58,2);
        gable(e,7.23,355.62,356.68,2.56,2.49,green,cream);
        e.box(7.23,355.59,1.25,5.26,.19,2.52,green);
      }
      if(i===0){
        const y=ground(e,5,.56);
        e.box(6.2,y+2.01,.037,4.55,4.06,.17,0xa5a8a6);
        for(let j=0;j<13;j++)panel(e,3.96,8.43,y+.31*j,y+.31*j+.021,0x77787c,'plain',.132);
        e.box(10.24,y+1.26,.026,1.32,2.55,.15,silver);
        for(const u of [13,15.4])win(u,1.55,351.83,1.42,2);
        for(let n=0;n<21;n++){
          const p=i=>e.point(8.5+.68*Math.cos(i*.2992),355.87+.68*Math.sin(i*.2992),.036);
          k.tri('plain',e.point(8.5,355.87,.036),p(n),p(n+1),0x686d6c);
        }
      }
    });
    // Offset ridge. The shorter west plane meets the wall at a higher eave.
    for(const x of [3.23,21.36]){
      const slope=x<h.ridge?.335:.269;
      const y=h.top-Math.abs(x-h.ridge)*slope;
      const a=v=>P([x,v],y),t=v=>P([h.ridge,v],h.top);
      k.quad('plain',a(9.61),a(29.28),t(29.28),t(9.61),green);
      const face=v=>P([x,v],h.office);
      k.quad('plain',a(9.61),face(9.61),face(29.28),a(29.28),0xaa6c51);
      for(const v of [9.61,29.28])
        k.quad('plain',a(v),t(v),P([h.ridge,v],h.office),face(v),0xb07d62);
      for(let v=9.61;v<29.26;v+=.61)
        axis.box((x+h.ridge)/2,(y+h.top)/2,-v,Math.hypot(x-h.ridge,y-h.top),.05,.041,
          0x407c76,Math.atan((y-h.top)/(x-h.ridge)));
    }
    const base=h.wall.slice(3,7),a=362.59;
    shell(base,low,a,clay,(i,e)=>{
      band(e,356.99,0xac7f64,.26);
      for(let u=.52;u<e.w;u+=e.w/5){
        solid(e,u,.076,.24,.238,350,a,0xa16750);
        solid(e,u+.21,.149,.085,.103,350,a,0x635951);
      }
    });
    for(const [x,z,t,H] of h.hips){
      const m=(x+z)/2,s=(z-x)/2,y=28.43,v=73.2;
      const L=P([m,y+s],H),Q=P([m,v-s],H);
      for(const u of [x,z]){
        const C=P([u,y],t),D=P([u,v],t);
        k.quad('plain',C,D,Q,L,green);
        box(u,(v+y)/2,t,.235,v-y,.216,0x19443d);
        for(let n=y+s;n<v-s;n+=.72){
          const V=P([u,n],t),U=P([m,n],H);
          k.quad('plain',V,U,P([m,n+.044],H+.018),P([u,n+.044],t+.018),0x72908b);
        }
      }
      for(const j of [y,v]){
        k.tri('plain',P([x,j],t),P([z,j],t),j===y?L:Q,green);
        box(m,j,t,z-x,.191,.22,0x19443d);
      }
    }
    return true;
  }
  const isWillow=h===willow,wall=isWillow?0xe0dbce:0xd8ad91;
  const grooves=masonry('h19flute',['#c3bbad','#e9e5db','#e2dfd4'],18,1);
  const {deck,pitch,head}=h;
  const basement=deck-5*pitch;
  // Full through openings. Offset slabs span the complete footprint.
  shell(R,Math.min(low,basement-2),basement,0x45464b,null,'plain');
  for(let j=0;j<=5;j++){
    const y=deck-j*pitch;
    if(j<5){
      k.roof(b.ring,y,silver);
      k.roof(b.ring,y-.25,0x504e4b);
    }
    for(let i=0;i<R.length;i++){
      const e=edge(R,i);
      e.box(e.w/2,y-.18,-.09,e.w,.362,.24,j>0?0x77746f:tan);
    }
  }
  function glazedTower(e,u,w){
    const base=ground(e,u,.6),near=base-1.65;
    const r=[[u-w/2,.29],[u+w/2,.29],[u+w/2,-3.55],[u-w/2,-3.55]].map(([x,d])=>{
      const [a,,b]=e.point(x,0,d);return h.local([a,b]);
    });
    shell(r,near,head,wall,(i,q,win,door)=>{
      if(i===0){
        if(isWillow){
          for(const v of [w*.33,w*.73])win(v,2.48,base+.2,head-base-1.91,2,11);
          label(q,w*.665,head-.87,.086,9.64,1.27,'WVU Medicine',null,navyText);
        }else{
          if(base<325.18&&u<w+1)door(w/2,3.24,3.41);
          for(const v of [w*.294,w*.712]){
            win(v,1.95,base+3.41,head-base-5.15,2,5);
            for(let j=0;j<4;j++)panel(q,v-1,v+1,deck-3.29*j,deck+.51-3.29*j,0xcfb896,'plain',.014);
          }
        }
      }
      q.box(q.w/2,head+.05,0,q.w+.29,.218,.42,tan);
    },isWillow?'plain':'brick');
    e.box(u,head+.32,-1.5,w+.61,.27,4.37,cream);
  }
  function span(e,a,b,count){
    const len=b-a,p=len/count,{box}=e;
    for(let j=0;j<=count;j++){
      const u=a+p*j;
      solid(e,u,-.13,.45,.64,basement,deck+.74,wall);
      if(!isWillow){
        panel(e,u-.71,u+.71,basement,deck-1.45*pitch,0xe8b193,'brick',.241);
        box(u,deck-pitch*1.94,.29,.129,pitch*3.01,.157,cream);
      }
      if(j===count)continue;
      const x=u+p*.5;
      for(let n=0;n<5;n++){
        const y=deck-pitch*n;
        const concrete=isWillow||n<2;
        const tone=concrete?0xffffff:wall;
        const A=isWillow?1.29:n===1?1.23:1.04;
        panel(e,u,u+p,y-.24,y+A,tone,concrete?grooves:'brick',.132);
        box(x,y+A,.041,p+.021,.11,.494,tan);
        if(!concrete||n===0)box(x,y+A/2,.213,.164,A+.52,.162,silver);
        if(!isWillow&&n===3){
          solid(e,x,.034,.25,.54,y,y+pitch,0xc09881);
          panel(e,u,u+p,y+pitch-.74,y+pitch-.19,0xd39f81,'brick',.146);
        }
      }
      const y=deck-5*pitch;
      if(isWillow){
        const f=ground(e,x,.7);
        if(f>y-.7)panel(e,u,u+p,y,y+pitch-.38,0x272a2f,'plain',.045);
      }else{
        panel(e,u,u+p,low,y+pitch,0xc8967a,'brick',.116);
        panel(e,u+.74,u+p-.74,y+.35,y+pitch-.44,0xe1b67a,'plain',.164);
        if(x<19&&e.w>100){
          const n=Math.floor(p/1.35);
          for(let a=0;a<n;a++){
            const l=u+.46+(p-.92)*a/n;
            panel(e,l,l+(p-.92)/n-.08,y+.18,y+pitch-.37,glass,'pane',.192);
          }
        }
      }
      if(j%2===0){
        box(x,deck+2.18,-1.26,.083,4.53,.084,iron);
        box(x,deck+4.44,-1.26,.67,.17,.31,0xe4e3d8);
      }
    }
  }
  for(let i=0;i<R.length;i++){
    const q=edge(R,i),w=q.w;
    if(isWillow&&i===0)span(q,0,w-5.3,3);
    else if(isWillow&&i===1)span(q,9.52,w,4);
    else if(!isWillow&&i===2){
      glazedTower(q,3.72,7.48);
      glazedTower(q,w-3.72,7.48);
      span(q,7.44,w-7.44,18);
    }else span(q,0,w,Math.max(1,Math.round(w/(isWillow?15:7.4))));
  }
  const width=isWillow?52.21:35;
  for(const u of [2.23,width-2.21])for(let v=12;v<114;v+=5.12){
    const x=isWillow?u:u-.054*v;
    box(x,v,deck+.037,3.71,.096,.042,cream);
  }
  if(!isWillow)return true;
  const [a,bv]=h.shaft;
  const q=edge([[-.26,bv],[-.26,a]],0);
  glazedTower(q,q.w/2,q.w);
  // White trussed parking link over Willowdale Road. It is a model, not
  // an alternative ground crossing. Piers are off the travel lanes.
  const e=edge(h.bridge.map(h.local),0),L=e.w,Y=h.level;
  e.box(L/2,Y-.22,0,L+.45,.43,2.93,0xc6c3bc);
  for(const d of [-1.34,1.34]){
    e.box(L/2,Y+.74,d,L,.96,.11,0xdad8d2);
    for(const y of [Y+.11,Y+1.39])e.box(L/2,y,d,L+.27,.14,.253,cream);
    for(let j=0;j<20;j++){
      e.box(L*(j+.5)/20,Y+.76,d+Math.sign(d)*.102,1.81,.119,.082,cream,j%2?.751:-.751);
    }
    if(d<0)label(e.sub(L,0,Math.PI),L/2,Y+.69,1.52,9.17,1.21,'WVU Medicine',null,navyText);
    else label(e,L/2,Y+.69,1.52,9.17,1.21,'WVU Medicine',null,navyText);
  }
  for(const x of [2.92,22.22])e.box(x,Y-.51,0,.48,.32,3.24,silver);
  e.box(1,Y+2.43,0,2.18,.156,3.07,cream,-.143);
  const s=edge(h.ramp,0),A=-.71/s.w;
  e.box(L+1.27,Y-.16,0,2.91,.31,2.78,silver);
  s.box(s.w/2,Y-.495,0,s.w,.266,2.11,silver,Math.atan(A));
  for(const d of [-.97,.97]){
    for(const t of [.24,.69,1.21])s.box(s.w/2,Y-.355+t,d,s.w,.071,.081,cream,Math.atan(A));
    for(let j=0;j<=9;j++)s.box(j*s.w/9,Y+.606-.71*j/9,d,.119,1.23,.096,cream);
  }
  for(const y of [Y+.21,Y+.67,Y+1.15]){
    s.box(s.w,y-.71,0,.082,.078,2.12,cream);
    s.box(-1.28,y,0,.082,.078,2.12,cream);
  }
  return true;
}
