import {yard21 as a} from './params/honors21.js';

const steel=0x949995,iron=0x373a3a,white=0xe4e1d4,brass=0xe7b454;

// u along 1st St, v outward. The local axis post() convention is -v.
export function honorsStreet({k,p,axis,point,slab,side,ground,paint,lamp}){
  const Y=(u,v)=>ground(...p(u,v));
  const post=(u,v,b,t,r,c)=>axis.post(u,(t+b)/2,-v,r,t-b,c);
  function span([u,v,y],[s,t,z],r,c){
    const frame=side([u,v],[s,t]);
    const d=Math.hypot(s-u,t-v);
    frame.box(0,(y+z)*.5,0,Math.hypot(d,z-y)+.012,r,r,c,Math.atan2(z-y,d));
  }
  // Open lantern bracket, stem collars and a shallow spun metal cap.
  for(const [u,v,y] of [lamp,...a.lights]){
    const b=Y(u,v);
    post(u,v,b-.24,b+.11,.173,0xb9ad98);
    post(u,v,b+.09,b+1,.089,steel);
    post(u,v,b+.98,y-.35,.063,0xbac0bb);
    post(u,v,y-.45,y-.32,.091,steel);
    post(u,v,y-.31,y-.14,.155,0xf3f0dd);
    for(const s of [-1,1])span([u,v,y-.37],[u+s*.293,v,y-.086],.031,steel);
    post(u,v,y-.15,y-.086,.232,0xd7d5c5);
    post(u,v,y-.09,y-.039,.33,steel);
    post(u,v,y-.04,y,.241,0xb2b6b0);
    post(u,v,y,y+.035,.082,steel);
  }
  const wood=0x594234;
  for(const [u,v,t] of a.poles){
    const y=Y(u,v);
    const step=(t-.41-y)/3;
    for(let j=0;j<3;j++)post(u,v,y+step*j-(j?.018:.44),y+step*(j+1),.17-j*.016,wood);
    post(u,v,t-.54,t+.081,.128,wood);
    slab(u,v,t-.23,.159,3.69,.141,wood);
    slab(u,v,t-2.1,.57,.38,.16,iron);
    for(const s of [-1,1])span([u+.11,v,t-1.2],[u+.11,v+s*1.07,t-.24],.071,iron);
    for(const [d,h] of a.cables){
      const e=t-h;
      post(u,v+d,e-.23,e,.04,iron);
      for(let j=0;j<3;j++)post(u,v+d,e-.17+j*.056,e-.141+j*.056,.088,0x726759);
    }
    for(let j=0;j<4;j++)post(u,v,t-2.3-j*.34,t-2.23-j*.34,.169,iron);
    slab(u+.14,v,y+1.74,.092,.15,.26,0xc89e53);
  }
  for(let i=0;i<2;i++){
    const [u,v,t]=a.poles[i],[x,z,y]=a.poles[i+1];
    for(const [d,h,s0,s1,r] of a.cables){
      const pos=f=>[u+(x-u)*f,v+d+(z-v)*f,t-h+(y-t)*f-4*f*(1-f)*(i?s1:s0)];
      for(let j=0;j<12;j++)span(pos(j/12),pos((j+1)/12),2*r,0x292b30);
    }
  }
  // The front blade runs in the McLane direction. Both sides read upright.
  const [u,v,t]=a.sign,ink=0x21554d;
  post(u,v,Y(u,v)-.24,t+.43,.039,iron);
  const map=paint(1024,320,c=>{
    c.fillStyle='#165949';c.fillRect(0,0,1024,320);
    c.strokeStyle='#e4e6d8';c.lineWidth=5;c.fillStyle='#f8f6eb';
    c.font='bold 122px Arial';c.textAlign='center';c.textBaseline='middle';
    for(const [i,name] of ['McLane Ave','1st St'].entries()){
      c.strokeRect(4,i*160+5,1016,150);
      c.fillText(name,512,i*160+87,920);
    }
  });
  k.layer('honorsSign',{map});
  for(const j of [0,1]){
    const f=axis.sub(u,-v,j?0:Math.PI/2),z=t+.27*j,w=j?.53:.724;
    f.box(0,z,0,2*w,.24,.044,ink);
    for(const s of [-1,1]){
      const P=(sign,h)=>f.point(sign*w*s,z+h,s*.026);
      k.quad('honorsSign',P(-1,-.12),P(1,-.12),P(1,.12),P(-1,.12),0xffffff,1,1,(x,y)=>[1-x,(1-j+y)/2]);
    }
  }
  const [m,n]=a.hydrant,g=Y(m,n);
  post(m,n,g-.18,g+.71,.113,brass);
  for(const dh of [.08,.49,.74])post(m,n,g+dh-.047,g+dh+.023,.145,0xd09d4b);
  post(m,n,g+.75,g+.85,.089,brass);
  post(m,n,g+.85,g+.89,.043,iron);
  slab(m,n,g+.579,.42,.151,.156,brass);
  slab(m,n+.11,g+.59,.168,.19,.171,0xb99462);

  // Rounded paint return at the corner. Match the road height along the run.
  for(let j=1;j<a.curb.length;j++){
    const [x,z]=a.curb[j-1],[X,Z]=a.curb[j];
    const length=Math.hypot(X-x,Z-z),count=Math.ceil(length/1.3);
    const f=side([x,z],[X,Z]);
    for(let l=0;l<count;l++){
      const at=t=>Y(x+(X-x)*t,z+(Z-z)*t);
      const b=at(l/count),e=at((l+1)/count),w=length/count;
      const alpha=Math.atan2(e-b,w),off=w*(l+.5)-length/2;
      f.box(off,(b+e)/2+.034,0,w+.013,.18,.173,0xe3ad45,alpha);
      const front=x+(X-x)*(l+.5)/count;
      const width=front>8&&front<12.6||front>25.3&&front<31.5?.18:.51;
      f.box(off,(b+e)/2+.055,.08+width/2,w-.009,.084,width,0xb9af9f,alpha);
    }
  }
  for(const [x,z,r] of a.shades){
    const y=Y(x,z);
    const pt=(i,j)=>{
      const rad=r*[1,.95,.64,.14][j]*(1+.15*Math.sin(i*4+j*3+x));
      return point([x+rad*Math.sin(i*Math.PI/6),z+rad*Math.cos(i*Math.PI/6)],y+r*[-.14,.35,.68,.87][j]);
    };
    for(let i=0;i<12;i++)for(let j=0;j<3;j++)
      k.quad('plain',pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),[0x354533,0x435432,0x506336,0x69794a][j+i%2]);
  }
}

export function honorsDoors(f,X){
  const [center,y,w,leaves,b]=a.lobby,x=X(center);
  f.win(x,y,w,3.17,4,white,4,true);
  // Aluminium transom, dark kick panels, pull bars, gold decals, card reader.
  const rail=(u,h,width,height,d,c=0xc4c6be)=>f.box(x+u,h,d,width,height,.056,c);
  rail(0,b,w,.106,-.048);
  rail(0,y+.095,w,.175,-.048);
  for(const s of [-1,1]){
    const m=s*leaves/4;
    rail(s*leaves/2,y+1.18,.083,2.36,-.027);
    rail(m,y+.174,leaves/2,.26,-.072);
    rail(m,y+1.12,leaves/2,.09,-.055);
    rail(s*.053,y+1.16,.088,2.32,-.038);
    rail(s*.14,y+1.06,.035,.36,.031,iron);
    rail(s*.14,y+1.06,.025,.29,.057,steel);
    for(const sign of [-1,1])f.box(x+m+sign*.042,y+1.56,-.12,.032,.125,.016,0xcba854,sign*.57);
    rail(m,y+1.414,.39,.032,-.105,0xc0b7a6);
  }
  rail(-w*.5-.21,y+1.31,.117,.186,.035,iron);
  const [v,z,W,H]=a.service;
  const r=f.sub(X(30.5),v+3.22,Math.PI/2);
  r.box(0,z+H/2,.083,W,H,.052,0xaaa195);
  r.box(0,z+H+.047,.105,W+.093,.093,.111,0x706862);
  r.box(-W*.35,z+.95,.151,.15,.038,.12,steel);
}
