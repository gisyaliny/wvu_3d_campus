// Walls, stairs, planters, lamps and planting of the Downtown plaza. Positions: params/plaza61.js.
import * as T from './vendor/three.module.min.js';
import {walls61,stairs61,objects61 as O,beds61} from './params/plaza61.js';
import {streetKit} from './scenery-assets.js';

const concrete=0xb9b2a3,cap=0xcac3b4,rubble=0x9a8669,ledge=0xb3a083,iron=0x24292f,white=0xe9e9e4,both=[-1,1];

export function buildPlaza61(scene,world,{box,post,leaf},low,library){
  const g=world.groundAt,kit=streetKit(scene,library,g,low);
  let seed=6101;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const run=(line,step,draw)=>{
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i],l=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(l/step)),dx=(c-a)/l,dz=(d-b)/l;
      for(let k=0;k<n;k++){const t=(k+.5)/n;draw(a+(c-a)*t,b+(d-b)*t,l/n,-Math.atan2(dz,dx),dx,dz);}
    }
  };
  // A wall follows the higher ground beside it; its foot stays under the lower.
  const wall=(line,thick,over,color,top,least,lawn)=>run(line,1,(x,z,w,yaw,dx,dz)=>{
    // The cap levels out small bumps of the survey over 3 m.
    const s=[g(x-dz*.9,z+dx*.9),g(x+dz*.9,z-dx*.9),g(x,z)],lo=Math.min(...s)-.35,ends=[-1.5,-.75,0,.75,1.5].map(t=>Math.max(...both.map(e=>g(x+dx*t+e*dz*1.3,z+dz*t-e*dx*1.3))));
    const hi=Math.max(ends.reduce((a,b)=>a+b)/5+over,Math.min(...s)+least);
    box(x,(lo+hi)/2,z,w+.04,hi-lo,thick,color,yaw);box(x,hi+.04,z,w+.06,.1,thick+.1,top,yaw);
    // The 1 m ground climbs behind the face; close the gap on the lawn side.
    if(lawn){const e=s[0]>s[1]?1:-1;box(x-dz*e*.8,hi-.35,z+dx*e*.8,w+.1,.5,1.3,lawn,yaw);}
  });
  for(const line of walls61.seat)wall(line,.38,.06,concrete,cap,.48);
  for(const line of walls61.curb)wall(line,.45,.3,0xa98f78,cap,.4);
  for(const line of walls61.stone){
    wall(line,.5,.12,rubble,ledge,.5,0x58752f);
    if(!low)run(line,.62,(x,z,w,yaw,dx,dz)=>{
      // A few proud stones on the street face break up the flat wall.
      for(const s of both){const y=g(x+s*dz*.5,z-s*dx*.5);box(x+s*dz*.25,y+.12+rnd()*.35,z-s*dx*.25,.3+rnd()*.28,.16+rnd()*.12,.06,rnd()<.5?0xa8957a:0x85735a,yaw);}
    });
  }
  // Tan stucco front of the parking terrace on Prospect Street: level top, white rail, a door at the low end.
  {
    const {line,top,door}=walls61.terrace;
    run(line,1.6,(x,z,w,yaw,dx,dz)=>{
      const lo=Math.min(g(x,z),g(x-dz*1.2,z+dx*1.2))-.4;
      if(lo>top-.5)return;
      box(x,(lo+top)/2,z,w+.05,top-lo,.45,0xd9bf94,yaw);box(x,top+.05,z,w+.07,.14,.62,0xa89376,yaw);
      const e=g(x-dz*1.6,z+dx*1.6)>g(x+dz*1.6,z-dx*1.6)?1:-1;box(x-dz*e*.85,top-.45,z+dx*e*.85,w+.1,.4,1.5,0x8b8a86,yaw);
      for(const h of [.5,1.15])box(x,top+h,z,w+.04,.05,.05,0xd9d6cc,yaw);
      for(let k=0;k<(low?3:7);k++){const t=((k+.5)/(low?3:7)-.5)*w;box(x+dx*t,top+.62,z+dz*t,.035,1.1,.035,0xd9d6cc,yaw);}
    });
    const [x,z]=door,y=g(x,z);box(x,y+1.2,z,1.5,2.4,.12,0xe7dfcd,1.16);box(x,y+1.25,z,1.1,2,.16,0x33434c,1.16);
  }
  for(const {from:[x,z],to:[u,v],width,rails} of stairs61){
    const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,lo=g(x-dx*.4,z-dz*.4),hi=g(u+dx*.5,v+dz*.5),n=Math.max(3,Math.round((hi-lo)/.16)),yaw=-Math.atan2(dz,dx);
    for(let i=0;i<n;i++){const t=(i+.5)/n,y=lo+(hi-lo)*(i+1)/n;box(x+(u-x)*t,y-.3,z+(v-z)*t,l/n+.05,.6,width,i%2?0xa79f91:0xb0a899,yaw);}
    const tilt=Math.atan2(hi-lo,l),mid=[(x+u)/2,(z+v)/2],len=Math.hypot(l,hi-lo)+.7;
    for(let i=0;i<rails;i++){
      const s=(i/(rails-1)-.5)*(width-.5),px=-dz*s,pz=dx*s;
      for(const h of [.55,.95])box(mid[0]+px,(lo+hi)/2+h+.05,mid[1]+pz,len,.05,.05,iron,yaw,tilt);
      for(const t of [-.1,.5,1.1]){const y=lo+(hi-lo)*Math.max(0,Math.min(1,t));box(x+(u-x)*t+px,y+.47,z+(v-z)*t+pz,.05,1,.05,iron,yaw);}
    }
  }
  for(const [[x,z],[u,v]] of O.rails)run([[x,z],[u,v]],1.5,(a,b,w,yaw,dx,dz)=>{
    const y=g(a,b),t=Math.atan2(g(a+dx,b+dz)-g(a-dx,b-dz),2);
    for(const h of [.5,.95])box(a,y+h,b,w+.02,.05,.05,iron,yaw,t);box(a,y+.47,b,.05,.95,.05,iron,yaw);
  });
  // Planting: clipped hedges are a dark core with a leafy shell.
  const bush=(x,z,w,h,tones)=>{
    const y=g(x,z);
    for(let i=0;i<(low?5:11);i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*w*.42;leaf(x+Math.cos(a)*r,y+h*(.3+.5*rnd()),z+Math.sin(a)*r,w*.72,h*.62,1,tones[i%tones.length],a,rnd()*.8-.4);}
  };
  const hedge=(line,h)=>run(line,.8,(x,z,w,yaw,dx,dz)=>{
    const y=g(x,z);box(x,y+h*.45,z,w+.02,h*.9,.85,0x2c4420,yaw);
    for(let i=0;i<(low?5:13);i++){const s=rnd()-.5,e=rnd()-.5,t=rnd();leaf(x+dx*s-dz*e*1.05,y+(t<.45?h*.95:h*rnd()),z+dz*s+dx*e*1.05,.62,.46,1,rnd()<.5?0x4c6b2c:0x5f7d35,yaw+rnd()*.9,t<.45?1.3:.2);}
  });
  hedge([[76.9,17.1],[80.6,11.8],[83.1,8]],1.25);hedge([[69.9,30.4],[63.3,40.8],[57.6,49.8]],1.25);
  hedge([[68.4,-15],[65.3,-7.5],[62.9,-3]].map(([x,z])=>[x-1.1,z-.8]),.7);
  const inside=(p,[x,z])=>{let w=false;p.forEach(([a,b],i)=>{const [c,d]=p[(i+1)%p.length];if(b>z!==d>z&&x<a+(c-a)*(z-b)/(d-b))w=!w;});return w;};
  const greens=[0x55722f,0x66823a,0x46602a],reds=[0x8d3f33,0xa64c36,0x6f3a30],bloom=[0xc04a72,0xd98a9c,0x5c7a36];
  const scatter={a:[3,greens],b:[4,greens],c:[3,greens],g:[9,reds],h:[9,greens],d:[20,bloom],e:[30,greens],j:[7,greens],o:[22,greens],p:[7,greens]};
  for(const [key,[n,tones]] of Object.entries(scatter)){
    const p=beds61[key],xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),z0=Math.min(...zs);
    for(let i=0,k=0;k<n&&i<n*12;i++){
      const q=[x0+rnd()*(Math.max(...xs)-x0),z0+rnd()*(Math.max(...zs)-z0)];
      if(!both.every(s=>inside(p,[q[0]+s*.7,q[1]])&&inside(p,[q[0],q[1]+s*.7])))continue;
      const big=rnd()<.25;bush(...q,big?1.9:1.1,big?1.35:.7,tones);k++;
    }
  }
  // Clipped balls in rows on the lower terrace.
  {const [p,q,,s]=beds61.i;for(let i=0;i<7;i++)for(let j=0;j<3;j++){const t=.08+i*.14,r=.07+j*.14;bush(p[0]+(q[0]-p[0])*t+(s[0]-p[0])*r,p[1]+(q[1]-p[1])*t+(s[1]-p[1])*r,.85,.75,[0x35552a,0x44652f]);}}
  for(const [x,z] of O.planters){
    const y=g(x,z);
    post(x,y+.42,z,.82,.9,concrete);post(x,y+.84,z,.9,.14,cap);post(x,y+.9,z,.72,.06,0x4a382c);bush(x,z,1.5,2,[0x55722f,0xb98a2c,0x66823a]);
  }
  const lantern=(x,z)=>{
    const y=g(x,z);
    post(x,y+.3,z,.26,.6,cap);post(x,y+.8,z,.13,.5,iron);post(x,y+2.4,z,.06,3.4,iron);post(x,y+4.1,z,.17,.1,iron);post(x,y+4.42,z,.19,.55,0xf0e6c8);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;box(x+Math.cos(a)*.2,y+4.42,z+Math.sin(a)*.2,.03,.58,.03,iron,a);}
    post(x,y+4.76,z,.27,.14,iron);post(x,y+4.92,z,.1,.22,iron);
  };
  for(const p of O.lanterns)lantern(...p);
  for(const [x,z] of O.globes){
    const y=g(x,z);post(x,y+.5,z,.16,1,iron);post(x,y+2.3,z,.075,4,iron);
    for(let i=0;i<5;i++){
      const a=i*Math.PI/2+.3,r=i<4?.62:0,h=i<4?4.15:4.75,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
      if(r)box(x+Math.cos(a)*r/2,y+4,z+Math.sin(a)*r/2,r,.06,.06,iron,-a);
      post(u,y+h+.25,v,.2,.5,0xf3ead2);post(u,y+h+.55,v,.24,.12,iron);post(u,y+h-.02,v,.11,.12,iron);
    }
  }
  const draw=(w,h,f)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
  };
  // The WV drawn as two strokes, as at midfield of the stadium.
  const mark=(c,x,y,s,ink,width=2.1)=>{
    c.save();c.translate(x,y);c.rotate(-Math.PI/2);c.scale(s,s);c.strokeStyle=ink;c.lineWidth=width;c.lineJoin='miter';
    for(const q of [[5.6,-5.9,5.4,-4.3,.8,-1.9,4.8,.2,.9,1.9,5.4,4.3,5.5,6.4],[-.9,-.5,-4.5,1.9,-.3,3.9,-.2,6.4]]){c.beginPath();for(let i=0;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.stroke();}
    c.restore();
  };
  const banner=typeof document!=='undefined'&&new T.MeshLambertMaterial({map:draw(256,160,(c,w,h)=>{
    c.fillStyle='#eaaa00';c.fillRect(0,0,w,h);c.fillStyle='#24292f';c.fillRect(w/2-4,0,8,h);mark(c,64,80,7,'#002855');
    c.fillStyle='#fff';c.font='bold 30px Arial';c.textAlign='center';c.fillText("Let’s go",194,90);
  })});
  for(const [x,z] of O.banners){
    const y=g(x,z),a=.27;post(x,y+2.6,z,.08,5.2,iron);post(x,y+.3,z,.17,.6,iron);
    for(const h of [2.5,4.42])box(x,y+h,z,2.9,.05,.05,iron,-a);
    for(const s of both){const u=x+Math.cos(a)*s*1.35,v=z+Math.sin(a)*s*1.35;post(u,y+4.75,v,.17,.5,0xf3ead2);post(u,y+5.05,v,.2,.1,iron);}
    if(banner)for(const turn of [0,Math.PI]){const m=new T.Mesh(new T.PlaneGeometry(2.8,1.85),banner);m.position.set(x,y+3.46,z);m.rotation.y=-a+turn;m.translateZ(.1);m.name='Avenue banner';scene.add(m);}
  }
  for(const [x,z] of O.bollards){const y=g(x,z);post(x,y+.45,z,.12,.95,iron);post(x,y+.95,z,.15,.12,iron);}
  for(const [x,z,deg] of O.benches){
    const a=deg*Math.PI/180;
    if(kit.benches!==false&&library)kit.add('bench',x,g(x,z),z,-a,1.7,.49,.55);
  }
  for(const [x,z] of O.bins){const y=g(x,z);if(kit.bins)kit.add('bin',x,y,z,0,.62,1.05,.62);else post(x,y+.5,z,.3,1,iron);}
  kit.finish();
 if(banner)for(const [x,z,a,text] of O.signs){
    const y=g(x,z),yaw=a,f=[Math.sin(a),Math.cos(a)];
    box(x,y+.05,z,2.9,.3,.9,cap,yaw);box(x,y+.5,z,2.5,.8,.6,0xb08a68,yaw);box(x,y+.95,z,2.75,.12,.75,cap,yaw);box(x,y+1.65,z,2.5,1.3,.34,0x1c2d5e,yaw);
    for(let i=0;i<(low?0:22);i++)box(x+Math.cos(a)*(rnd()-.5)*2.2+f[0]*.3,y+.22+rnd()*.55,z-Math.sin(a)*(rnd()-.5)*2.2+f[1]*.3,.3+rnd()*.3,.14,.06,[0xc09a76,0x9c7457,0xcbb08c][i%3],yaw);
    const map=draw(512,256,(c,w,h)=>{c.fillStyle='#1c2d5e';c.fillRect(0,0,w,h);mark(c,90,118,10,'#eaaa00');c.fillStyle='#fff';c.textAlign='left';text.forEach((t,i)=>{c.font='bold '+(t.length>8?38:54)+'px Arial';c.fillText(t,180,110+i*58,310);});});
    for(const s of both){const m=new T.Mesh(new T.PlaneGeometry(2.42,1.21),new T.MeshLambertMaterial({map}));m.position.set(x+f[0]*.18*s,y+1.65,z+f[1]*.18*s);m.rotation.y=a+(s<0?Math.PI:0);m.name='Name board '+text[0];scene.add(m);}
  }
  // Mast of the battleship West Virginia on Oglebay Plaza, with its fire-control top, and two flagstaffs.
  {
    const [x,z]=O.mast,y=g(x,z);
    post(x,y+.25,z,1.1,.5,cap);post(x,y+5.6,z,.3,11.2,white);post(x,y+11,z,1.25,.95,white);post(x,y+11.55,z,1.33,.1,0xcfd2d0);post(x,y+12.7,z,.09,2.4,white);
    box(x,y+8.9,z,4.4,.12,.12,white,.6);for(const s of both)box(x+s*.55,y+10.2,z,.07,1.3,.07,white,0,s*.55);
  }
  for(const [i,[x,z,h]] of O.poles.entries()){
    const y=g(x,z);post(x,y+h/2,z,.06,h,0xd6d8d8);post(x,y+h+.08,z,.12,.16,0xd0a63c);
    if(i){box(x+.85,y+h-.75,z,1.6,1,.03,white);box(x+.85,y+h-.75,z,1.45,.84,.04,0x1f3f77);box(x+.85,y+h-.75,z,.4,.5,.05,0xdba82e);}
    else{for(let k=0;k<7;k++)box(x+.95,y+h-.42-k*.15,z,1.8,.15,.03,k%2?0xf2f0ea:0xa9283a);box(x+.42,y+h-.57,z,.75,.5,.045,0x24386b);}
  }
  // Flying WV in the paving at the foot of the stairs.
  if(banner){
    const [x,z]=O.disc,map=draw(512,512,(c,w)=>{c.fillStyle='#8996a0';c.beginPath();c.arc(w/2,w/2,w/2-2,0,7);c.fill();mark(c,w/2,w/2,27,'#a58d6b',2.3);});
    const m=new T.Mesh(new T.CircleGeometry(2.05,40),new T.MeshLambertMaterial({map,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));
    const n=new T.Vector3(g(x-1.5,z)-g(x+1.5,z),3,g(x,z-1.5)-g(x,z+1.5)).normalize(),up=new T.Vector3(.852,0,.523);
    up.addScaledVector(n,-up.dot(n)).normalize();
    m.matrixAutoUpdate=false;m.matrix.makeBasis(up.clone().cross(n),up,n).setPosition(x,g(x,z)+.035,z);
    m.receiveShadow=true;m.name='Flying WV paving';scene.add(m);
  }
}
