import {lot,northGrid,parkingLocal} from './params/north-high.js';
import {pharmacy,apron} from './params/front-yard.js';

const cream='#faf2d7',ink='#252427',red='#b24846',gold='#efbc59',iron='#403d41';
const atlases=new WeakSet();
// One small atlas per kit, not one material per shop. Plain typesetting and
// simplified display cards, with no photo pixels or branded graphics.
export function notices({quad,layer},paint){
  if(!atlases.has(layer)){
    const map=paint(1024,896,c=>{
      c.textAlign='center';c.textBaseline='middle';
      [
        ['#1b2847',cream,'Area 20','Faculty Parking','PERMIT'],[cream,ink,'WESLEY','UNITED METHODIST','CHURCH'],
        [ink,cream,'WESLEY','UNITED METHODIST CHURCH'],[cream,'#87512b','DRAFTS','ON TAP'],
        [ink,gold,'CANTEEN','PUB & GRILL'],['#207396',cream,'CANTEEN','BREAKFAST','SUBS  /  WRAPS'],
        [ink,cream,'CANTEEN','PUB & GRILL'],[red,cream,'FDC'],[ink,'#f3c3c0','Cupcakerie'],
        [red,cream,'OPTICAL'],[ink,cream,'OPTICAL 101'],['#ede6df','#473735','Χ Ω'],[cream,red,'P'],
        [cream,'#a53832',"MARANEY'S",'HAIR','CENTER'],[cream,'#446591','◆'],['#222128','#f76462','OPEN'],
        [cream,'#aa2525','CVS pharmacy'],['#294472',cream,'P'],[cream,'#304564','Cash','or Card'],
        ['#28252a',cream,'485','HIGH STREET'],
      ].forEach(([bg,fg,...words],i)=>{
        const x=i%4*256,y=(i>>2)*128;
        c.fillStyle=bg;c.fillRect(x,y,256,128);c.strokeStyle=fg;c.lineWidth=2;
        if(i!==16)c.strokeRect(x+6,y+6,244,116);
        c.fillStyle=fg;
        words.forEach((w,j)=>{
          c.font='bold '+(words.length===1?74:j?30:44)+'px serif';
          c.fillText(w,x+128,y+64+(j-(words.length-1)/2)*36,222);
        });
      });
      c.fillStyle='#b4a086';c.fillRect(0,640,1024,256);
      for(let j=0;j<64;j++)for(let i=0;i<65;i++){
        c.fillStyle=['#bc9174','#c69b79','#b48a6b'][(i*7+j*11+i*j)%3];
        c.fillRect(i*16-j%2*8,640+j*4,15.2,3.5);
      }
    });
    atlases.add(layer);layer('frontSigns',{map});
  }
  return (f,u,y,d,w,h,i)=>{
    const at=f.at||((a,b,d)=>f.point(-a,b,d));
    if(!f.at)u=-u;
    const p=(x,t)=>at(u+x*w/2,y+t*h/2,d);
    quad('frontSigns',p(-1,-1),p(1,-1),p(1,1),p(-1,1),'#fff',1,1,
      (s,t)=>[(i%4+.009+.982*s)/4,1-((i>>2)+.992-.984*t)/7]);
  };
}

export function yard(f,world,{quad,tri}){
  const point=f.at||f.point,ground=(u,d)=>{
    const [x,,z]=point(u,0,d);return world.heightAt(x,z);
  };
  // Subdivide long surfaces to follow the four-metre terrain triangles.
  function bed(a,b,c,d,col,key='plain',lift=.035){
    const n=Math.ceil(b-a),m=Math.ceil(Math.abs(d-c));
    const pos=(i,j)=>{
      const u=a+(b-a)*i/n,v=c+(d-c)*j/m;
      return point(u,ground(u,v)+lift,v);
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      quad(key,pos(i,j),pos(i+1,j),pos(i+1,j+1),pos(i,j+1),col,1,1,key==='plain'?null:(s,t)=>[(s+i)/n,(t+j)/m]);
  }
  let seed=986;
  const r=()=>((seed=seed*16807%2147483647)/2147483647);
  function shrub(u,d,h,w,y=ground(u,d),leaf=false){
    const p=(x,t,z)=>point(u+x*w,y+h*t,d+z*w);
    for(let i=0;i<55;i++){
      const a=r()*6.28,x=Math.cos(a),z=Math.sin(a),k=r(),l=.4+.6*r();
      const tint=leaf===2?['#668034','#4c611e','#858a47']:leaf?['#c4ac32','#90802a','#ae9824']:['#75523b','#614533','#8d7457'];
      const A=p(.06*x,0,.06*z),B=p(.56*x,k*.52+.1,.56*z),C=p(x*l,l,z*l);
      tri('plain',A,p(.16*x+.08,.01,.16*z),B,tint[i%3]);
      tri('plain',B,p(.5*x+.045,k*.52+.1,.5*z),C,tint[i%3]);
      if(leaf)tri('plain',p(x*.26,.04,z*.26),p(x-z*.55,.52,z+x*.55),p(x*.62,l,z*.62),tint[i%3]);
    }
  }
  return {ground,bed,shrub};
}

export function parking(k,world,paint,cvs){
  const xy=northGrid({axis:[0,0,0]}),f=k.edge([xy(-1,0),xy(1,0)],0);
  const [a,b,c,d]=lot.pad,[l,,v]=lot.row,[i,j,m,t]=lot.wall;
  const {bed,ground}=yard(f,world,k);
  const map=paint(1024,1024,(ctx,w,h)=>{
    ctx.fillStyle='#66666c';ctx.fillRect(0,0,w,h);
    // CanvasTexture flips V. Match the UVs of the elevated apron.
    ctx.scale(w/(b-a),-h/(d-c));ctx.translate(-a,-d);
    ctx.lineWidth=.092;ctx.strokeStyle='#e1be70';ctx.beginPath();
    const line=(a,c,b,d)=>{ctx.moveTo(a,c);ctx.lineTo(b,d)};
    for(const [start,end] of lot.measured)line(...parkingLocal(start),...parkingLocal(end));
    for(let q=0;q<8;q++)line(l+q*1.3,c,l+q*1.3,v+q*.65);
    for(let q=0;q<11;q++)line(a,c+q*2.89,a+1.52,c+q*2.89);
    for(let q=0;q<13;q++)line(b,c+q*2.83,b-5.18,c+q*2.83+2.68);
    ctx.stroke();
    ctx.strokeStyle='#bfd9e1';ctx.beginPath();
    for(const y of [40.03,42.6])line(l,y,50.76,y);
    for(let q=0;q<6;q++)line(l+q*.78,42.6,l+q*.78+.67,43.54);
    ctx.stroke();ctx.fillStyle='#83adc3';ctx.fillRect(47.34,40.53,1.38,1.42);
    ctx.strokeStyle=cream;ctx.beginPath();ctx.arc(47.9,41.43,.35,.42,4.32);
    ctx.moveTo(47.86,40.92);ctx.lineTo(47.92,41.34);ctx.lineTo(48.27,41.34);
    ctx.lineTo(48.48,41.72);ctx.lineTo(48.6,41.67);ctx.stroke();
    ctx.fillStyle=cream;ctx.beginPath();ctx.arc(47.82,40.78,.121,0,6.29);ctx.fill();
  });
  k.layer('highParking',{map});
  bed(a,b,c,d,'#fff','highParking',.048);
  // The old asphalt apron sits above the alley behind the office.
  const panel=(g,u,d,w,mesh)=>{
    const y=ground(...(g===f?[u,d]:[j,u]));
    g.box(u,y+.23,d,w,.84,.24,'#827967');
    g.box(u,y+.65,d,w,.095,.29,'#b0a38b');
    if(!mesh)return;
    g.post(u-w/2,y+1.38,d,.042,1.56,iron);
    for(const h of [.76,2.03])g.box(u,y+h,d,w,.04,.05,iron);
    for(const sign of [-1,1])for(let q=-2;q<=2;q++)
      g.box(u+q*.27,y+1.38,d,1.33,.022,.02,iron,sign*1.21);
  };
  for(let q=0;q<4;q++)panel(f,i+(q+.5)*(j-i)/4,m,(j-i)/4,q>0);
  const g=f.sub(j,0,-Math.PI/2);
  for(let q=0;q<9;q++)panel(g,m+(q+.5)*(t-m)/9,0,(t-m)/9,true);
  for(const s of [i+.3,j+.8,j+1.22]){
    const u=s>j?s:i+.3,v=s>j?m+.82:m+.4;
    f.post(u,ground(u,v)+.57,v,.079,1.16,s>j?ink:cream);
  }
  for(const z of [m+.1,m+2.3])f.box(i,ground(i,z)+1.06,z,.09,2.14,.09,cream);
  f.box(i,ground(i,m+1.2)+2.06,m+1.2,.12,.13,2.37,cream);
  const [a0,b0,z]=apron.kerb,[s,q]=apron.head;
  f.box((a0+b0)/2,ground(b0,z)+.1,z,b0-a0,.69,.26,iron);
  // In the city the curb signs and payment station use the surveyed lot poles.
  if(!cvs)for(const h of [q-3,q-.32]){
    const g=f.sub(s,h,Math.PI/2),y=ground(s,h);
    g.post(0,y+.94,0,.038,2.03,iron);
    g.box(0,y+1.79,0,.54,.52,.052,ink);
    notices(k,paint)(g,0,y+1.79,.037,.52,.49,h===q-3?17:18);
  }
  if(cvs)pharmacyWing(k,world,paint,cvs);
}

function pharmacyWing(k,world,paint,{ring,id}){
  const {roof,low,lips,step,plant,display,upper,shrubs}=pharmacy;
  if(id!==pharmacy.id||ring[3][0]!==108.4||ring[2][1]!==377.8)throw Error('CVS ring');
  const e=k.edge(ring,2),h=e.sub(e.width/2,0),n=k.edge(ring,3),w=n.sub(-n.width/2,0);
  const pt=([u,v])=>{const [x,,z]=h.point(-u,0,-v);return [x,z]};
  const trim='#493b33',cap='#747373',glass='#c6d2db',red='#a73939';
  function shell(plan,y,t,col){
    k.roof(plan,t,cap);
    for(let i=0;i<plan.length;i++){
      const f=k.edge(plan,i),p=f.point,a=f.width/2;
      k.quad('brick',p(-a,y),p(a,y),p(a,t),p(-a,t),col,a*1.5,(t-y)/1.35);
      if(t===roof)f.box(0,t,.01,a*2,.094,.22,trim);
    }
  }
  shell(ring,274,low,'#d2b6aa');
  shell([ring[3],ring[4],...step.map(pt)],low,roof,'#b38b7e');
  const [u,v,y]=plant;
  h.box(-u,(y+roof)/2,-v,6.95,y-roof,2.81,cap);
  for(let i=0;i<8;i++)h.box(-u,y-.28-i*.24,-v+1.42,6.6,.082,.091,iron);
  for(const [f,a,b,t] of [[h,-25.51,-34.1,lips[0]],[h,-34.1,-e.width,lips[1]],
    [k.edge(ring,1),-2.53,2.53,lips[1]],[k.edge(ring,0),7.2,13.95,lips[1]]]){
    f.box((a+b)/2,(low+t)/2,-.13,Math.abs(a-b),t-low,.31,'#956654');
    f.box((a+b)/2,t,-.11,Math.abs(a-b),.087,.42,trim);
  }
  const sign=notices(k,paint);
  const g=k.edge(ring,1),[left,right]=pharmacy.stone;
  function stone(f,a,b,t){
    const p=f.point;
    k.quad('frontSigns',p(a,276,.051),p(b,276,.051),p(b,t,.051),p(a,t,.051),'#fff',1,1,
      (s,u)=>[.007+s*.98*(b-a)/15,.003+.28*u]);
  }
  stone(h,-right,-left,lips[0]);
  stone(h,-e.width,-right,lips[1]);
  stone(g,-g.width/2,g.width/2,lips[1]);
  function bay(f,x,b,t,l,m,r,c=glass){
    const j=t-b,a=x-l/2,d=x+l/2,p=f.point;
    k.quad('pane',p(a,b,.084),p(d,b,.084),p(d,t,.084),p(a,t,.084),c,1,1,
      (u,v)=>[(Math.abs(Math.round(x))%8+.01+.98*u)/8,(1.01+.98*v)/6]);
    for(let i=0;i<=m;i++)f.box(a+i*l/m,b+j/2,.12,.061,j,.124,ink);
    for(let i=0;i<=r;i++)f.box(x,b+i*j/r,.12,l,.066,.126,ink);
    f.box(x,b-.071,.103,l+.16,.125,.27,trim);
  }
  for(const f of [h,w])for(const x of upper){
    const a=f===h?-x:x;
    bay(f,a,281.82,287.97,2.69,1,3);
    f.box(a,286.96,.17,2.58,1.93,.057,'#807972');
  }
  bay(w,18.13,279.76,288.49,3.39,3,5);
  bay(h,-21.89,283.62,288.7,4.32,4,2);
  bay(h,-17.72,277.39,280.12,2.8,3,2);
  const [l,r,b,t]=display;
  bay(h,-(l+r)/2,b,t,r-l,12,3,'#ff9090');
  for(let i=0;i<12;i++){
    const x=l+(i+.5)*(r-l)/12;
    if(i!==2)h.box(-x,279.41,.1,1.08,2.13,.02,i===4?cream:i%3?'#c63838':'#8a3030');
  }
  for(let i=0;i<3;i++)sign(h,-22.33-4.37*i,279.22,.144,.97,.24,16);
  bay(h,-35.28,276.64,281.13,2.02,2,5);
  h.box(-26.04,282.16,.064,8.98,1.44,.101,cream);
  sign(h,-26.04,282.16,.128,8.57,1.32,16);
  h.box(-17.74,280.58,.62,4.61,.237,1.3,trim);
  bay(g,0,276.51,281.93,3.53,3,4);
  const fan=(i,r)=>g.point(Math.cos(i*Math.PI/20)*r,281.93+Math.sin(i*Math.PI/20)*r,.126);
  for(let i=0;i<20;i++){
    k.tri('plain',fan(i,0),fan(i,1.76),fan(i+1,1.76),'#647a83');
    k.quad('plain',fan(i,1.76),fan(i+1,1.76),fan(i+1,1.89),fan(i,1.89),cream);
    if(i%4===2){
      const a=i*Math.PI/20;
      g.box(.87*Math.cos(a),281.93+.87*Math.sin(a),.16,1.76,.065,.068,ink,a);
    }
  }
  for(const x of [-.1,.1])g.box(x,277.51,.22,.042,.64,.105,cream);
  g.box(0,279.52,.67,3.88,.38,1.37,red);
  sign(g,0,279.52,1.37,1.63,.36,16);
  for(const x of [16.02,19.52]){
    h.box(-x,280.72,.58,.051,.054,1.26,ink);
    h.sub(-x,0,-Math.PI/2).box(.571,280.94,0,1.37,.043,.051,ink,-.42);
  }
  h.box(-18.59,278.59,.2,.058,.55,.09,cream);
  h.box(-19.31,279.14,.11,.35,.51,.211,ink);
  sign(h,-19.31,279.14,.23,.295,.429,16);
  const {bed,shrub,ground}=yard(h,world,k);
  bed(-33.41,-19.47,0,.91,'#634834');
  for(const x of shrubs)shrub(-x,.46,.81,.58,undefined,2);
  bed(-16.04,-.54,0,.69,'#594535');
  yard(w,world,k).bed(.51,16.13,0,.69,'#594535');
  const [a,d]=pharmacy.lamp,base=ground(-a,d);
  for(const [r,b,t] of [[.164,0,.13],[.124,.1,.51],[.074,.5,1.11],[.05,1,5.61],[.14,5.53,5.73],[.21,6.11,6.23]])
    h.post(-a,base+(b+t)/2,d,r,t-b,ink);
  h.post(-a,base+5.92,d,.177,.4,cream);
  const [x,z]=pharmacy.tree,o=ground(-x,z);
  h.post(-x,o+2.57,z,.168,5.34,trim);
  for(let i=0;i<7;i++){
    const a=i*2.15;
    shrub(-x+Math.sin(a)*1.09,z+Math.cos(a)*.89,3.8,1.86,o+3.39+i*.36,2);
  }
  bed(-x-1.22,-x+1.22,z-.57,z+.57,'#594535');
  for(const a of [-1,1]){
    const u=-x+a*1.22;
    for(const d of [z-.57,z+.57])h.post(u,o+.29,d,.038,.72,iron);
    for(const b of [.13,.61]){
      h.box(u,o+b,z,.042,.042,1.13,iron);
      h.box(-x,o+b,z+.57,2.46,.042,.042,iron);
    }
    for(let i=1;i<9;i++)h.post(u,o+.37,z-.57+i*.127,.012,.48,iron);
  }
}
