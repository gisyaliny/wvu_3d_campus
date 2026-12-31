// Street furniture and planting round the Rec Center. Positions: tools/site54.py.
// Sizes follow the photographs. Walls, steps and the patio are in rec54.js.
import {streetKit} from './scenery-assets.js';
import {lamps54,benches54,tables54,shrubs54,trees54,kayaks54,walls54,fences54,hoops54,nets54,goals54} from './params/rec-site54.js';

const bronze=0x4a423b,concrete=0xb7b1a5,black=0x25282b,both=[-1,1];

export function buildRecSite(scene,world,{box,post,leaf},low,library){
  const kit=streetKit(scene,library,world.groundAt,low),g=world.groundAt;
  let seed=5417;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  // Square bronze shoebox lights on concrete footings; pairs over the north lot.
  const centre=[-1350,-1428];
  for(const [kind,x,z] of lamps54){
    const y=g(x,z),twin=kind!=='post',h=kind==='flood'?10.5:twin?8.9:4.6;
    const a=kind==='flood'?(z<-1500?-.92:.62):Math.atan2(centre[1]-z,centre[0]-x);
    post(x,y+.3,z,.29,.95,concrete);
    box(x,y+.75+h/2,z,.14,h,.14,bronze,-a);box(x,y+.8,z,.3,.07,.3,bronze,-a);
    for(const s of twin?both:[1]){
      const c=Math.cos(a)*s,d=Math.sin(a)*s,top=y+.72+h;
      box(x+c*.25,top-.03,z+d*.25,.5,.08,.09,bronze,-a);
      box(x+c*.72,top,z+d*.72,.66,.17,.36,bronze,-a);
      box(x+c*.72,top-.095,z+d*.72,.5,.03,.27,0xf4ecd2,-a);
    }
  }
  // Black strap-metal benches with looped end frames; `a` is the direction of the seat's length.
  for(const [x,z,deg] of benches54){
    const a=deg*Math.PI/180,y=g(x,z),c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
    const part=(u,h,v,w,t,d,tilt=0)=>{const [p,q]=at(u,v);box(p,y+h,q,w,t,d,black,-a,tilt);};
    for(let i=0;i<4;i++)part(0,.45,-.18+i*.12,1.8,.025,.1);
    for(let i=0;i<4;i++)part(0,.53+i*.1,-.26-i*.025,1.8,.085,.025);
    for(const e of both){part(e*.9,.23,.2,.05,.46,.05);part(e*.9,.45,-.27,.05,.9,.05);part(e*.9,.62,-.02,.05,.05,.5);part(e*.9,.02,-.03,.05,.04,.5);}
  }
  if(kit.bins)for(const [x,z] of [[-1293.7,-1444.6],[-1299.6,-1444.2],[-1425.5,-1383.9]])kit.add('bin',x,g(x,z),z,0,.6,1.05,.6);
  // Square mesh tables with four attached seats.
  for(const [i,[x,z]] of tables54.entries()){
    const y=g(x,z),yaw=.46;
    box(x,y+.74,z,1.12,.05,1.12,black,yaw);post(x,y+.37,z,.06,.72,black);
    for(let k=0;k<4;k++){
      const a=k*Math.PI/2-yaw,u=x+Math.cos(a)*.88,v=z+Math.sin(a)*.88;
      box(u,y+.45,v,.38,.05,.9,black,-a);box(x+Math.cos(a)*.45,y+.22,z+Math.sin(a)*.45,.9,.05,.05,black,-a);
    }
    if(i>2){
      // Blue and white umbrellas on the two outer tables.
      post(x,y+1.55,z,.025,1.7,0xd8dadb);
      for(let k=0;k<8;k++){const a=k*Math.PI/4;box(x+Math.cos(a)*.56,y+2.28,z+Math.sin(a)*.56,1.16,.03,.84,k%2?0xf1efe8:0x1f3c63,-a,-.32);}
    }
  }
  const shrub=(x,z,r,h,tones)=>{
    const y=g(x,z);
    for(let j=0;j<(low?6:15);j++){
      const a=j*2.399,d=Math.sqrt((j+.5)/15)*r,s=.75+rnd()*.5;
      leaf(x+Math.cos(a)*d,y+h*(.62-.3*d/r)*s,z+Math.sin(a)*d,r*.95,h*.62*s,1,tones[j%tones.length],a,.7-rnd()*1.4);
    }
  };
  // Golden false cypress mounds in the plaza beds.
  for(const [x,z,r,h] of shrubs54)if(r)shrub(x,z,r,h,[0x3f6a4a,0x4f7a58,0x365c43]); // spreading junipers
  else shrub(x,z,.85,.95,[0xa9a93c,0x8d9a35,0xbdb648]);
  for(const [x,z,h,r] of trees54){
    const y=g(x,z),tone=h>7?[0xc9702c,0xb9582a,0xd18a3a]:h>6?[0xb5262b,0xc93a30,0x9e2029]:[0xc58a3d,0xa9743a,0xb8602e];
    post(x,y+h*.24,z,.05+h*.008,h*.5,0x5c4a3c);
    for(let j=0;j<5;j++){const a=j*2.4;box(x+Math.cos(a)*r*.25,y+h*.52,z+Math.sin(a)*r*.25,.05,h*.34,.05,0x5c4a3c,-a,-.45);}
    for(let j=0;j<(low?16:44);j++){
      const a=j*2.399,t=(j+.5)/(low?16:44),e=Math.sqrt(1-(2*t-1)**2)*r*(.55+.5*rnd());
      leaf(x+Math.cos(a)*e,y+h*(.4+.58*t),z+Math.sin(a)*e,r*.8,h*.2,1,tone[j%3],a,.9-rnd()*1.8);
    }
  }
  // Narrow arborvitae and a mulch strip between the two service hoods.
  for(let i=0;i<9;i++){
    const u=17.5+i*2.45,v=58.1,x=-1390+.8877*u+.4604*v,z=-1425-.4604*u+.8877*v,y=g(x,z);
    for(let j=0;j<(low?5:12);j++){const t=j/12;leaf(x,y+.25+2.6*t,z,.95*(1.1-t),.75,1,j%2?0x3c5a34:0x31502f,j*2.4,.2);}
  }
  // Racks of hire boats beside the outdoor rental door.
  {
    const [x0,z0,x1,z1]=kayaks54,dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,a=Math.atan2(uz,ux);
    const y=(g(x0,z0)+g(x1,z1))/2,at=(s,d)=>[x0+ux*s-uz*d,z0+uz*s+ux*d];
    for(let bay=0;bay<4;bay++){
      const s=bay*l/3;
      for(const d of [-1.1,1.1]){const [x,z]=at(s,d);box(x,y+1.05,z,.07,2.1,.07,0x8b8f90,-a);}
      for(const h of [.35,1.05,1.75]){const [x,z]=at(s,0);box(x,y+h,z,.06,.06,2.3,0x8b8f90,-a);}
    }
    const tones=[0xd9512c,0x2f6fb5,0xe0672f,0xf0c02c,0xf0c02c,0xe9b829];
    for(let i=0;i<6;i++)for(const h of [.55,1.25,1.95]){
      const [x,z]=at((i+.5)*l/6,((i*7)%3-1)*.18);
      box(x,y+h,z,.62,.26,2.3,tones[i],-a);
      for(const e of both){const [p,q]=[x-uz*e*1.45,z+ux*e*1.45];box(p,y+h+.04,q,.36,.2,.75,tones[i],-a);}
    }
  }
  // Pay station shelter and donation box at the west entrance, emergency post on the plaza.
  {
    const x=-1445.6,z=-1378.6,y=g(x,z),a=.468;
    for(const s of both)for(const t of both)box(x+Math.cos(-a)*s*1.35-Math.sin(-a)*t*.7,y+1.2,z+Math.sin(-a)*s*1.35+Math.cos(-a)*t*.7,.08,2.4,.08,bronze,a);
    box(x,y+2.45,z,3.2,.12,1.9,0xe6e6e1,a);box(x+.3,y+.85,z,.55,1.55,.45,0x2d4f86,a);
    box(-1449.3,g(-1449.3,-1377.1)+.85,-1377.1,1.3,1.65,1.1,0x2f62ad,a);
  }
  {
    const x=-1284.9,z=-1430.8,y=g(x,z);
    box(x,y+1.45,z,.32,2.9,.32,0x1f4fa3);box(x,y+2.98,z,.22,.18,.22,0x8fd0ff);
    box(x,y+1.35,z-.17,.2,.34,.03,0xd9dde0);
  }
  // Rails on both sides of the plaza stair and the north ramp.
  for(const [x,z,dx,dz,y0,y1] of [[-1284,-1432.1,0,3.1,320.36,321.2],[-1281.3,-1432.1,0,3.1,320.36,321.2],[-1314.4,-1460.6,.6,4,319.9,320.47],[-1312.1,-1461,.6,4,319.9,320.47]]){
    const l=Math.hypot(dx,dz),a=-Math.atan2(dz,dx);
    for(const t of [0,.5,1])post(x+dx*t,(y0+(y1-y0)*t)+.47,z+dz*t,.025,.95,black);
    box(x+dx/2,(y0+y1)/2+.95,z+dz/2,Math.hypot(l,y1-y0),.05,.05,black,a,Math.atan2(y1-y0,l));
  }
  // Railing with crossed braces and mesh round the pool patio.
  const teal=0x1f666e;
  for(const [,ring,top] of walls54.filter(w=>w[0]==='patio'))for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[u,v]=ring[i],l=Math.hypot(u-x,v-z),a=-Math.atan2(v-z,u-x),n=Math.max(1,Math.round(l/2.2));
    for(let k=0;k<n;k++){
      const m=(k+.5)/n,w=l/n-.12,cx=x+(u-x)*m,cz=z+(v-z)*m,y=top+.06;
      for(const s of both)box(cx+(u-x)/l*w/2*s,y+.52,cz+(v-z)/l*w/2*s,.06,1.04,.06,teal,a);
      for(const e of [.14,1])box(cx,y+e,cz,w,.05,.05,teal,a);
      for(const s of both)box(cx,y+.57,cz,Math.hypot(w,.86),.04,.035,teal,a,s*Math.atan2(.86,w));
      if(!low)for(let j=1;j<6;j++)box(cx,y+.14+j*.143,cz,w,.012,.012,teal,a);
    }
  }
  // Chain-link fences: posts, top rail and a light mesh.
  const steel=0x6f7577;
  for(const [line,h] of fences54)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],l=Math.hypot(u-x,v-z),a=-Math.atan2(v-z,u-x),n=Math.max(1,Math.round(l/3));
    for(let k=0;k<n;k++){
      const m=(k+.5)/n,cx=x+(u-x)*m,cz=z+(v-z)*m,px=x+(u-x)*k/n,pz=z+(v-z)*k/n,y=g(px,pz),q=g(x+(u-x)*(k+1)/n,z+(v-z)*(k+1)/n);
      const tilt=Math.atan2(q-y,l/n),c=(y+q)/2,w=l/n;
      post(px,y+h/2,pz,.035,h,steel);
      for(const e of [.06,h])box(cx,c+e,cz,w,.045,.045,steel,a,tilt);
      if(low)continue;
      for(let j=1;j<h/.3;j++)box(cx,c+j*.3,cz,w,.01,.01,steel,a,tilt);
      for(let j=1;j<w/.3;j++)box(px+(u-x)/l*j*.3,c+h/2,pz+(v-z)/l*j*.3,.01,h,.01,steel,a);
    }
  }
  // Basketball goals: bent pole outside the baseline, white board, orange ring.
  for(const [x,z,tx,tz] of hoops54){
    const l=Math.hypot(tx-x,tz-z),dx=(tx-x)/l,dz=(tz-z)/l,a=-Math.atan2(dz,dx),y=g(x,z);
    post(x,y+1.45,z,.075,2.9,steel);box(x+dx*.6,y+3.12,z+dz*.6,1.35,.12,.12,steel,a,.34);
    box(x+dx*1.25,y+3.4,z+dz*1.25,.05,1.05,1.75,0xf1f1ee,a);box(x+dx*1.29,y+3.25,z+dz*1.29,.02,.46,.6,0xd8572b,a);
    for(let k=0;k<10;k++){const t=k*Math.PI/5;box(x+dx*1.6+Math.cos(t)*.225,y+3.05,z+dz*1.6+Math.sin(t)*.225,.03,.03,.15,0xd8572b,-t);}
  }
  for(const [x,z,u,v] of goals54){
    const l=Math.hypot(u-x,v-z),a=-Math.atan2(v-z,u-x),y=g(x,z);
    for(const [p,q] of [[x,z],[u,v]])post(p,y+1.22,q,.06,2.44,0xf1f1ee);
    box((x+u)/2,y+2.44,(z+v)/2,l,.12,.12,0xf1f1ee,a);
  }
  for(const [kind,x,z,u,v] of nets54){
    const l=Math.hypot(u-x,v-z),a=-Math.atan2(v-z,u-x),cx=(x+u)/2,cz=(z+v)/2,y=g(cx,cz),volley=kind==='volley';
    const top=volley?2.43:.95,h=volley?1:.86;
    for(const [p,q] of [[x,z],[u,v]])post(p,y+(top+.1)/2,q,.045,top+.1,volley?0x8c7a5e:black);
    box(cx,y+top,cz,l,.07,.03,0xf1f1ee,a);
    for(let j=1;j<(low?3:9);j++)box(cx,y+top-h*j/(low?3:8.5),cz,l,.012,.012,black,a);
    if(!low)for(let s=.25;s<l;s+=.25)box(x+(u-x)*s/l,y+top-h/2,z+(v-z)*s/l,.01,h,.01,black,a);
  }
  kit.finish();
}
