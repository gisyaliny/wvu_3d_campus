// Statler College corner (params/statler69.js): block wing on its round column, white brick tower, sign wall and planting.
import * as T from './vendor/three.module.min.js';
import {solid62} from './evansdale62.js';
import {masonry} from './corner68.js';
import {flying} from './flying69.js';
import {roofs,base,soffit,emerge,column69,lights,tower69,signWall,signTop,walk69} from './params/statler69.js';

const tan=0xa9a19a,joint=0x746c65,coping=0xa9b4bc,roof=0xdcdfde,glass=0x40556a,pale=0x5a7088,frame=0x9aa3a8,red=0x7a2430,silver=0xd6dadd;
const toward=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return {l,d:[(q[0]-p[0])/l,(q[1]-p[1])/l]};};

export function buildStatler69(scene,world,{box,post,leaf},low){
  const g=world.groundAt,S=solid62(low),{quad,extrude,tube}=S,stone=masonry(scene,'Statler / block');
  // A wall from p to q with openings cut out. out is +1 when the outside lies to the left of p -> q as seen from above.
  const wall=(p,q,lo,hi,color,out,holes=[])=>{
    const {l,d}=toward(p,q),n=[d[1]*out,-d[0]*out],at=(s,y,o=0)=>[p[0]+d[0]*s+n[0]*o,y,p[1]+d[1]*s+n[1]*o],xz=s=>[p[0]+d[0]*s,p[1]+d[1]*s];
    const cuts=[...new Set([0,l,...holes.flatMap(h=>[Math.max(0,h[0]),Math.min(l,h[1])])])].sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i++){
      const [a,b]=[cuts[i-1],cuts[i]],m=(a+b)/2;let y=lo;
      for(const h of holes.filter(h=>h[0]<m&&h[1]>m).sort((u,v)=>u[2]-v[2])){if(h[2]>y)stone.panel(xz(a),xz(b),y,h[2],color);y=h[3];}
      if(hi>y)stone.panel(xz(a),xz(b),y,hi,color);
    }
    const bar=(a,b,y0,y1,o,c)=>quad(at(a,y0,o),at(b,y0,o),at(b,y1,o),at(a,y1,o),c);
    return {l,at,bar,
      // Recessed panes between mullions; rows are the heights of the horizontal bars, with their colour.
      glaze([a,b,y0,y1],n,rows,w=.05){
        const e=-.14,c=(u,v,o,p)=>quad(at(u,v[0],0),at(o,v[1],0),at(o,v[1],e),at(u,v[0],e),p);
        bar(a,b,y0,y1,e,glass);
        for(const y of [y0,y1])c(a,[y,y],b,frame);for(const s of [a,b])quad(at(s,y0),at(s,y1),at(s,y1,e),at(s,y0,e),frame);
        for(let i=0;i<=n;i++){const s=a+(b-a)*i/n;bar(Math.max(a,s-w/2),Math.min(b,s+w/2),y0,y1,e+.05,n>4?0x39424a:frame);}
        for(const [y,c,h=.07] of rows)bar(a,b,y-h/2,y+h/2,c===red?.03:e+.06,c);
      }};
  };
  const pane=(w,h)=>w.glaze(h,2,[[h[2]+.03,frame],[h[2]+(h[3]-h[2])*.5,frame],[h[2]+(h[3]-h[2])*.8,frame],[h[3]-.03,frame]],.07);
  const lines=(w,a=0,b=w.l)=>{for(const y of [352.6,351.95,348.35,347.7])w.bar(a,b,y-.02,y+.02,.012,joint);};
  const lid=(ring,y,c)=>{for(const t of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){const q=t.map(i=>[ring[i][0],y,ring[i][1]]);quad(q[0],q[1],q[2],q[2],c);}};
  const edge=(ring,y,c=coping,h=.3)=>ring.forEach((p,i)=>{
    const q=ring[(i+1)%ring.length],{l,d}=toward(p,q);box((p[0]+q[0])/2,y-h/2+.08,(p[1]+q[1])/2,l+.16,h,.24,c,-Math.atan2(d[1],d[0]));
  });

  // Upper storeys.
  for(const {name,top,low:y0,ring} of roofs){
    if(name==='lobby'){
      // Metal fascia over a band of glass, on a low block wall.
      ring.slice(0,4).forEach((p,i)=>{const q=ring[i+1],w=wall(p,q,y0,341.1,tan,1,[]);w.bar(0,w.l,341.1,343,0,glass);w.bar(0,w.l,343,top,.06,coping);for(let s=0;s<w.l;s+=1.3)w.bar(s,s+.06,341.1,343,.03,frame);});
      lid(ring,top,roof);continue;
    }
    lid(ring,top,roof);edge(ring,top);
    ring.forEach((p,i)=>{
      const q=ring[(i+1)%ring.length];
      if(name!=='main'){wall(p,q,y0,top,name==='plant'?0xc3c2ba:tan,1);return;}
      const holes=i===0?lights.front:i===2?lights.rear:[];
      if(i===7){                                               // east front, from its far end to the corner
        const {l}=toward(q,p),w=wall(q,p,y0,top,tan,-1,[...lights.side.filter(h=>h[2]>soffit),[lights.stair[0],lights.stair[1],soffit,353.4]]);
        lights.side.filter(h=>h[2]>soffit).forEach(h=>pane(w,h));lines(w,0,lights.stair[0]);lines(w,lights.stair[1],l);
        return;
      }
      const w=wall(p,q,y0,top,tan,1,holes);holes.forEach(h=>pane(w,h));lines(w);
    });
  }
  const [corner]=roofs[0].ring,far=roofs[0].ring[7];
  // Glazed strip through all storeys, panel at its head, red bars at the floors.
  {
    const w=wall(corner,far,0,0,tan,-1),[a,b,y0,y1]=lights.stair;
    w.glaze([a,b,y0,y1-1.2],4,[[352.15,red,.08],[351.5,red,.06],[349.7,frame],[347.75,red,.08],[347.05,red,.06],[345,frame],[343.3,red,.08],[342.6,red,.06],[341.2,frame]]);
    w.bar(a,b,y1-1.2,y1,.02,coping);for(let s=a+.3;s<b;s+=.3)w.bar(s,s+.03,y1-1.2,y1-.1,.035,0x87929a);
    const d=a+.35;w.bar(d,d+1.05,340.3,342.5,-.03,frame);w.bar(d+.12,d+.93,340.45,342.4,0,pale);w.bar(d+.8,d+.86,341.1,341.6,.06,silver);
  }
  // Lower storeys with the band of windows; its metal fascia ends where the overhang begins.
  {
    const r=base.ring,holes=lights.ribbon,street=wall(r[1],r[0],base.low,soffit,tan,-1,[holes]),run=toward(r[1],emerge).l;
    street.glaze(holes,14,[[343.95,red,.07],[343.25,red,.06],[341.35,frame],[340.53,red,.07]]);
    street.bar(0,run,soffit,base.top,.05,coping);for(let s=.3;s<run;s+=.3)street.bar(s,s+.03,soffit,base.top-.08,.065,0x87929a);
    street.bar(1,2.7,337.4,339,.03,0xe2e4e1);for(let y=337.5;y<339;y+=.16)street.bar(1,2.7,y,y+.04,.045,0x8c9294);
    street.bar(0,street.l,339.35,339.39,.012,joint);
    wall(r[1],r[2],base.low,base.top,tan,1);wall(r[2],r[3],base.low,soffit,tan,1);wall(r[3],r[4],base.low,353.3,tan,1);
    const upper=lights.side.filter(h=>h[2]<soffit).map(([a,b,c,d])=>[a-6.1,b-6.1,c,d]),[a,b,c,d]=lights.stair,side=wall(r[0],r[6],base.low,soffit,tan,-1,[...upper,[a-6.1,b-6.1,c,d]]);
    upper.forEach(h=>pane(side,h));
    lid([r[1],emerge,roofs[0].ring[1],r[2]],base.top,roof);
    lid([emerge,corner,r[0]],soffit,0x5d6063);
    const [x,z]=column69,y=g(x,z)-.6;post(x,(y+soffit)/2,z,.62,soffit-y,0xbdbab1);
  }

  // Tower: brick piers, pairs of strips either side of a black post, louvres under the dark fascia.
  {
    const t=tower69,white=0xf3f3ef,c=t.ring.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);
    lid(t.ring,t.top-.1,0x3d4046);edge(t.ring,t.top+.15,0x23272d,.95);
    t.ring.forEach((p,i)=>{
      const q=t.ring[(i+1)%4],{l}=toward(p,q),n=t.pairs[i],gap=l/n,w=wall(p,q,t.low,t.top,white,1);
      for(let k=0;k<n;k++){
        const m=gap*(k+.5);
        w.bar(m-.2,m+.2,t.low+2,t.top-.5,.1,0x15181c);
        for(const s of [-1,1]){
          const a=m+s*.85-.6,b=a+1.2;w.bar(a-.06,b+.06,t.low+2,t.top-.5,.03,0xb9bdbf);w.bar(a,b,t.top-2.1,t.top-.5,.05,0x34373a);
          for(let y=t.top-2.15;y-t.storey>t.low;y-=t.storey){                // window with its blind, then the violet panel
            w.bar(a,b,y-1.95,y-.05,.05,0x2b3640);if((k*5+i*3+Math.round(y)+s)%3)w.bar(a+.05,b-.05,y-.75,y-.1,.06,0xd3d8d4);
            w.bar(a,b,y-1.06,y-.99,.07,0xc3c8ca);w.bar(a,b,y-t.storey+.02,y-2.05,.05,0x8d8fa3);
          }
        }
      }
      tube([p[0],t.low,p[1]],[p[0],t.top,p[1]],.28,0x1b1f25);
    });
    const {at:[x,z],size:[a,b],top}=t.plant,yaw=-.651;
    box(x,(t.top+top)/2,z,a,top-t.top,b,0xaab2b5,yaw);
    // Fume stacks on the south-east part of the plant room, where the laser survey has returns at 388 to 391 m.
    for(const [u,v] of [[-1589.5,-1165.2],[-1586.9,-1166.6],[-1584.3,-1168],[-1581.7,-1169.4]]){post(u,top+1.5,v,.62,3,0xb7bbb8);post(u,top+3.2,v,.95,.5,0xa5aaa8);post(u,top+3.8,v,.5,.7,0xb7bbb8);}
  }

  // Sign wall with its coping. The lot behind it is level; the step of the ground lies under a strip of paving.
  {
    const n=signWall.length,mid=[-1555.2,-1093];
    for(let i=1;i<n;i++){
      const p=signWall[i-1],q=signWall[i],{l,d}=toward(p,q),e=[d[1],-d[0]],s=Math.sign(e[0]*(mid[0]-p[0])+e[1]*(mid[1]-p[1])),back=r=>[r[0]+e[0]*s*.4,r[1]+e[1]*s*.4];
      stone.panel(p,q,335,signTop-.1,tan);stone.panel(back(p),back(q),339,signTop-.1,tan);
      box((p[0]+q[0])/2+e[0]*s*.2,signTop-.05,(p[1]+q[1])/2+e[1]*s*.2,l+.1,.1,.52,0x9a9184,-Math.atan2(d[1],d[0]));
      const m=Math.ceil(l);
      for(let k=0;k<m;k++){
        const on=(t,o)=>[p[0]+(q[0]-p[0])*t+e[0]*s*o,p[1]+(q[1]-p[1])*t+e[1]*s*o],[a,b,c,f]=[on(k/m,.3),on((k+1)/m,.3),on((k+1)/m,2.3),on(k/m,2.3)],h=r=>Math.max(g(...r)+.03,340.12);
        quad([a[0],340.14,a[1]],[b[0],340.14,b[1]],[c[0],h(c),c[1]],[f[0],h(f),f[1]],0x66676a);
      }
    }
    const [,p,q]=signWall,{d}=toward(p,q),yaw=-Math.atan2(d[1],d[0]),at=(s,y,o)=>[p[0]+d[0]*s-d[1]*o,y,p[1]+d[1]*s+d[0]*o];
    flying(quad,(u,v,o)=>at(2.5+u,339.5+v,o+.03),1.85,.09,silver,0x8d9397);
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas'),W=6.9,H=2.2,k=170;canvas.width=W*k;canvas.height=H*k;
      const ink=canvas.getContext('2d');ink.font=`bold ${.62*k}px "Arial Narrow",Arial,sans-serif`;ink.textBaseline='middle';
      ['BENJAMIN M. STATLER','COLLEGE of ENGINEERING','and MINERAL RESOURCES'].forEach((t,i)=>{
        const y=(.38+.72*i)*k;ink.fillStyle='#5b5146';ink.fillText(t,.05*k,y+.035*k,(W-.1)*k);ink.fillStyle='#e9ecee';ink.fillText(t,.02*k,y,(W-.1)*k);
      });
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
      const m=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshLambertMaterial({map,transparent:true,alphaTest:.3}));
      m.position.set(...at(4+W/2,339.5,.06));m.rotation.y=yaw;m.name='Statler / sign';scene.add(m);
    }
    // Ground cover at the foot of the wall, floodlights in the grass.
    const step=low?1.5:.8;
    for(let s=-.5;s<15.5;s+=step)for(let o=.7;o<3.1;o+=step){const [x,,z]=at(s+.3*Math.sin(o*9+s*4),0,o+.2*Math.cos(s*7)),f=Math.abs(Math.sin(s*3.1+o*5));leaf(x,g(x,z)+.13,z,1,.42,.9,f>.6?0x8d9a45:0x6c8138,s*2.3+o);}
    for(const s of [1.6,4.6,7.6,10.6]){const [x,,z]=at(s,0,4);box(x,g(x,z)+.14,z,.09,.3,.09,0x3d4043);box(x,g(x,z)+.4,z,.42,.3,.34,0x4c4f52,yaw);}
  }
  // Golden shrub by the column, darker ones behind it; rail of the landing; lamp; crossing sign.
  {
    const [x,z]=walk69.shrub;
    for(let i=0;i<(low?5:11);i++){const a=i*2.4,r=.35+.09*i,u=x+r*Math.cos(a),v=z+r*Math.sin(a);leaf(u,g(u,v)+.85+.5*Math.sin(i*1.7),v,1.7,1.5,1.6,[0xb8ad35,0xa89f33,0xc6bb47][i%3],a);}
    for(const [u,v] of [[-1.9,1.3],[-2.8,.4],[1.7,-2]])leaf(x+u,g(x+u,z+v)+.45,z+v,1.5,1,1.4,0x4a3a35,u);
    const [p,q]=walk69.rail,{l}=toward(p,q),n=Math.round(l/1.5),r=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],y=t=>Math.max(g(...r(t)),340.2);
    for(let i=0;i<=n;i++){const t=i/n,[a,b]=r(t);tube([a,y(t)-.3,b],[a,y(t)+1.05,b],.025,silver);if(i)for(const h of [.55,1.05]){const u=(i-1)/n,[c,e]=r(u);tube([c,y(u)+h,e],[a,y(t)+h,b],.025,silver);}}
    const [a,b]=walk69.lamp,e=g(a,b);post(a,e+4.4,b,.09,8.8,0x5a5148);box(a,e+8.95,b,.62,.4,.62,0x6a655c,.65);
    const [c,f]=walk69.ped,h=g(c,f),yaw=.65;post(c,h+1.35,f,.035,2.7,0x8d9397);
    const turn=(u,v,o)=>[c+Math.cos(yaw)*u+Math.sin(yaw)*o,h+2.45+v,f-Math.sin(yaw)*u+Math.cos(yaw)*o],dia=(r,o,k)=>quad(turn(0,-r,o),turn(r,0,o),turn(0,r,o),turn(-r,0,o),k);
    dia(.54,.05,0x15171a);dia(.5,.06,0xe8d820);
    for(const [u0,v0,u1,v1,w] of [[0,.1,0,-.06,.07],[0,-.05,-.1,-.24,.03],[0,-.05,.1,-.24,.03],[0,.08,.12,-.02,.025],[0,.08,-.11,-.03,.025]]){const m=Math.hypot(u1-u0,v1-v0),i=-(v1-v0)/m*w,j=(u1-u0)/m*w;quad(turn(u0-i,v0-j,.07),turn(u0+i,v0+j,.07),turn(u1+i,v1+j,.07),turn(u1-i,v1-j,.07),0x15171a);}
    quad(turn(-.05,.14,.07),turn(.05,.14,.07),turn(.05,.23,.07),turn(-.05,.23,.07),0x15171a);
    quad(turn(-.3,-.8,.06),turn(.3,-.8,.06),turn(.3,-.58,.06),turn(-.3,-.58,.06),0xe8d820);
  }
  S.mesh(scene,'Statler / trim');stone.finish();
}
