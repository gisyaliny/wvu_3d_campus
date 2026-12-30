import {health18Site,health18Ring,family,executive,kids} from './params/health18.js';

const cream=0xf5f0e3,iron=0x474d52,brown=0x53362e,glass=0xc5d7db,
  red=0xf0c3a6,navy=0x205591,silver=0xb8babc,roof=0x77787c;
export function health18(b,world,k,paint){
  const h=health18Site(b);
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
  const trim=h===family?cream:h===kids?silver:brown;
  function panel(e,a,b,y,t,c,mat='plain',d=0){
    if(b-a<=.0001||t-y<=.0001)return;
    const p=e.point;
    k.quad(mat,p(a,y,d),p(b,y,d),p(b,t,d),p(a,t,d),c,(b-a)/1.4,(t-y)/1.5,
      mat==='pane'?k.windowUV(4):null);
  }
  function label(e,u,y,d,w,H,text,bg,ink){
    if(!paint)return;
    const key='h18'+text;
    const map=paint(768,112,g=>{
      if(bg){g.fillStyle=bg;g.fillRect(0,0,768,112)}
      g.font='bold 84px Arial';g.textAlign='center';g.fillStyle=ink;
      if(ink)g.fillText(text,384,86,744);
      else [...text].forEach((c,i)=>{
        g.fillStyle='#'+kids.accents[i%6].toString(16);
        g.fillText(c,(i+.5)*768/text.length,83,76);
      });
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
      k.quad('slate',p(x+dx,y),p(x+dx,y,depth),p(x,peak,depth),p(x,peak),color,depth/3,width/2);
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
  const low=b.base-1.92;
  for(const [u,v] of h.posts){
    const Y=world.heightAt(...h.point([u,v]));
    if(h===kids){axis.post(u,Y+.73,-v,.086,1.64,0xe8b12f);continue}
    const a=h===family?.51:.191;
    const t=h===family?336.67:u<0?322.18:319.34;
    box(u,v,(Y+t)/2-.05,a,a,t-Y+.10,h===family?0xa38873:brown);
    box(u,v,t-.11,a+.086,a+.086,.19,trim);
    box(u,v,Y+.13,a+.088,a+.09,.32,iron);
  }
  if(h===family){
    const stone=masonry('h18rock',['#705f56','#aa978a','#766354','#aca298','#837066','#695f54','#c7b7a4'],4,11);
    const front=[[0,0],[20.92,0],[20.92,4],[55.28,4],[55.28,22],[20.92,22],[20.92,37],[1.91,37]];
    const base=[...R.slice(0,4),[20.92,0],[20.92,4.44],[55.31,4.44],...R.slice(5)];
    shell(base,low,h.garden,red,(i,e,win,door)=>{
      if(i===2){
        win(e.w-4.42,2.44,332.73,2.84,3);
        for(const v of [4.42,14.13,23.55,32.46])win(e.w-v,1.78,336.81,1.81,2);
        // Close-set treads track the walkable hillside, with a wall handrail.
        const [a,b,w,n]=h.stair,L=(b-a)/n;
        for(let j=0;j<n;j++){
          const u=e.w-a-L*(j+.5),Y=ground(e,u,w/2);
          e.box(u,Y-.064,w/2,L+.018,.284,w,0xbab1a4);
          const rise=ground(e,u+L/2,.22)-ground(e,u-L/2,.22);
          e.box(u,Y+.94,.23,Math.hypot(L,rise)+.025,.052,.058,iron,Math.atan(rise/L));
          if(j%3===0)e.box(u,Y+.68,.17,.06,.51,.073,iron);
        }
      }
      if(i!==3)return;
      const x=h.front;
      const y=door(x,4.22,5);
      for(const u of [5.88,17.88])win(u,2.41,y+.47,2.49,3);
      for(const u of [5.88,x,17.88])win(u,2,336.77,1.84,2);
      e.box(x,336.38,1.42,6.34,1.12,2.92,cream);
      for(const s of [335.87,336.66,336.99])e.box(x,s,1.42,6.44,.083,3,0xbbbfc2);
      for(const u of h.blueBays){
        panel(e,u-1.52,u+1.52,335.82,h.garden,cream,'plain',.072);
        for(const d of [-.5,.5])e.box(u+d,337.46,.083,.048,3.14,.042,silver);
        e.box(u-2.33,336.43,.24,.24,.87,.29,iron);
        e.box(u-2.33,336.43,.39,.18,.69,.05,cream);
      }
    });
    // The stone half of the north frontage ends at a railed blue terrace.
    const blue=[[20.92,-.026],[55.25,-.026],[55.25,4.44],[20.92,4.44]];
    // A dedicated facing with cut openings replaces the brick behind it.
    shell(blue,low,h.garden,0xffffff,(i,a,win)=>{
      if(!i)for(const u of h.blueBays)win(u-20.92,2.86,332.93,2.84,3);
    },stone);
    shell(blue,h.garden,h.walk,navy,(i,a,win)=>{
      if(i)return;
      for(const u of h.blueBays)win(u-20.92,2.83,339.45,2.36,3);
      a.box(a.w/2,342.53,.061,a.w,.95,.16,cream);
      label(a,3.88,342.5,.158,7.12,.77,'WVU Medicine',null,'#13356e');
      a.box(a.w/2,343.82,0,a.w,.082,.115,cream);
      for(let u=0;u<a.w;u+=.215)panel(a,u,u+.04,343,343.83,cream,'plain',.03);
    },'siding');
    shell(front,h.garden,h.eave,0xb1a99d,(i,e,win)=>{
      const bays=i===0?[4.86,8.46,12.09,15.78,19.21]:i===7?h.westBays.map(v=>e.w-v):
        Array.from({length:Math.floor(e.w/4)},(_,j)=>2.2+j*4.07);
      for(const y of [341.14,346.16])for(const u of bays){
        if(i===2&&y<343)continue;
        win(u,1.42,y,1.92);
      }
      if(i===0||i===7){
        e.box(e.w/2,339.35,.08,e.w,.43,.17,cream);
        for(const s of (i===7?[.3,7.68,15.14,22.51,29.49,36.42]:[.3,e.w-.26]))
          e.box(s,344.96,.14,.095,11.47,.107,cream);
      }
    },'siding');
    // Cross-gabled wings with two independently measured ridge directions.
    for(const [r,w] of [[h.gable,9.05],[h.cross,9.04]]){
      const a=edge(r,0);
      const e=a.sub(a.w,0,-Math.PI/2);
      gable(e,0,h.eave,h.ridge,w,a.w,0xc7ccd4,navy);
      if(r===h.gable)for(let i=0;i<32;i++){
        const p=(n,R)=>e.point(R*Math.cos(n*Math.PI/16),355.02+R*Math.sin(n*Math.PI/16),a.w+.05);
        k.tri('plain',p(i,0),p(i,.73),p(i+1,.73),iron);
        k.quad('plain',p(i,.73),p(i+1,.73),p(i+1,.81),p(i,.81),cream);
      }
    }
    return true;
  }
  if(h===executive){
    const buff=masonry('h18buff',['#ad9985','#dbc5ab','#d7c3a6','#decbb3','#d7c4ae','#cebcaa'],5,14);
    shell(R,low,h.roof,0xffffff,(i,e,win,door)=>{
      const {w,box}=e,west=i===2,east=i===0;
      const doors=west?h.west.map(v=>w-v):east?h.east.map(v=>v-15.7):[];
      for(const y of [318.68,322.38,326.48])box(w/2,y,.014,w,.139,.085,0x795e51);
      const n=Math.round(w/4.25);
      for(let j=0;j<n;j++){
        const u=(j+.5)*w/n;
        win(u,1.47,323.43,1.65);
        if(doors.some(x=>Math.abs(u-x)<3.25))continue;
        if(west&&j%5===2)win(u,1.46,318.6,1.79);
        if(!west){
          win(u,1.45,319.66,1.79);
          if(ground(e,u,.35)<316.68)win(u,1.38,316.19,1.69);
        }
      }
      for(const [j,u] of doors.entries()){
        const big=west&&j===3;
        const y=west?322.18:319.34,W=big?4.22:2.89;
        door(u,big?4.77:3.49,4.25);
        gable(e,u,y,big?324.54:west?323.62:320.82,W,3.12,0x96635a,cream);
        box(u,y-.09,1.55,W*2,.21,3.11,brown);
        for(const dx of [-1,1])box(u+dx*(W-.53),y-.31,2.62,.113,.58,.11,brown,dx*.69);
      }
    },buff);
    for(const [u,v] of h.plant){
      box(u,v,327.81,3.24,10.42,1.99,0x898b86);
      box(u,v,328.82,3.39,10.53,.15,0xb3b4ac);
      for(let a=-4;a<5;a+=2)axis.post(u,328.95,-v-a,.79,.16,iron);
    }
    for(const u of [24.63,31])box(u,112,327.37,1.24,32.4,1.06,silver);
    return true;
  }
  // Children's. Keep the original south edge above the covered walk.
  const south=health18Ring(b).map(h.local);
  function ambulance(e,win,door){
    const x=h.entrance;
    door(x,3.95,5);
    panel(e,4.62,24.2,337.17,338.13,0xa6a9a8,'plain',.026);
    for(let p=12.63;p<22;p+=3.36)win(p,1.36,336.43,.65);
    e.box(14.55,h.canopy,2.34,19.52,.93,4.84,0x21688b);
    e.box(15.52,h.canopy,3.1,17.96,.89,6.36,0xbfc3c4);
    e.box(15.52,h.canopy-.47,3.11,18.11,.08,6.41,iron);
    for(let p=7;p<23;p+=2.2)e.box(p,h.canopy-.52,4.2,.57,.04,.19,cream);
    label(e,14.52,h.canopy,6.304,9.37,.81,'AMBULANCE ENTRANCE',null,'#b62426');
    for(let p=11.2;p<23.1;p+=2.06)panel(e,p,p+.038,334,338,iron,'plain',.032);
    e.box(2.87,335.53,.02,1.39,2.43,.14,iron);
  }
  shell(south,low,h.clearance,red,(i,e,win,door)=>{
    if(i===11){
      ambulance(e,win,door);
      win(25.94,4.01,334.61,5.46,3,2);
    }
    if(i===12)win(e.w/2,e.w-.15,334.61,5.46,3,2);
    if(i===15){
      door(15.41,5.47,4.45);
      win(6.51,10.81,334.67,5.19,7,2);
      win(25.64,13.36,334.9,4.96,8,2);
      e.box(15.41,338.04,2.84,11.22,.34,5.73,silver);
      label(e,15.41,338.04,5.726,4.24,.31,'MAIN ENTRANCE','#1c3957','#ffffff');
    }
    if(i===14)win(12.32,21.55,334.38,5.55,13,2);
  });
  // Keep the soffit only on the projecting bay.
  k.roof(coords([R[15],R[16],R[17],R[18],R[19],R[20],R[21],h.lobby]),h.clearance-.03,silver);
  shell(R,h.clearance,h.podium,red,(i,e,win)=>{
    if(i===11){
      for(const y of [340.37,344.07])win(14.5,16.15,y,1.41,12);
      label(e,10.07,347.69,.082,12.44,2.46,"Children's");
      for(let j=0;j<4;j++){
        const x=1.55+j*1.09,y=347.18+(j%2)*.25,c=h.accents[j+1];
        e.box(x,y,.176,.42,.91,.136,c);
        e.box(x,y+.74,.176,.414,.414,.13,c);
        for(const d of [-1,1]){
          e.box(x+d*.39,y+.32,.18,.61,.153,.13,c,d*.66);
          e.box(x+d*.184,y-.626,.18,.54,.178,.14,c,-d*1.04);
        }
      }
      e.box(12,349.23,0,24.04,.76,.32,iron);
      win(25.94,4.01,340.31,8.72,3,3);
    }
    if(i===12)win(e.w/2,e.w-.13,340.31,8.72,3,3);
    if([14,16,17].includes(i))win(e.w/2,e.w-.55,340.64,8.17,Math.ceil(e.w/1.75),2);
    if(i<8&&e.w>6)win(e.w/2,e.w-2.4,347,1.32,Math.ceil(e.w/2));
  });
  shell(h.ward,h.podium,h.top,0xd8dad7,(i,e,win)=>{
    const {w}=e;
    if([5,6,1].includes(i)){
      panel(e,0,w,h.podium,h.top,red,'brick',.032);
      if(i===6)label(e,w/2,373.3,.05,9.75,1.28,'WVU Medicine',null,'#1c354b');
      return;
    }
    const n=Math.max(3,Math.round(w/1.62)),p=w/n;
    for(let j=0;j<6;j++){
      const y=h.podium+4.44*j;
      for(let m=0;m<n;m++){
        const q=(17*m+j*7+3*i)%19;
        const left=p*m;
        if(m%3===j%2||q===5){
          win(left+p/2,p-.21,y+.61,2.49);
        }else{
          const c=q<4?h.accents[(i+j+m)%6]:q%2?0xadb3b2:0xc9cecc;
          panel(e,left+.026,left+p-.026,y+.07,y+3.21,c,'plain',.041);
        }
        panel(e,left+.026,left+p-.026,y+3.25,y+4.41,q%3?0xe7e8e4:0xb4b8bb,'plain',.042);
      }
    }
    if(i===9){
      e.box(w*.73,358.21,.43,w*.54,.41,.87,0xcaa342);
      e.box(w*.35,353.91,.43,11.14,.41,.87,0xcaa342,.889);
    }
    e.box(w/2,h.top+.35,0,w,.097,.134,silver);
  },'plain');
  box(-47,0,378.65,15,39,2.58,0x9ba2a5);
  box(-47,0,380.02,15.42,39.34,.17,silver);
  return true;
}
