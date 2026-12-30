import {summit19 as s,summitPoint} from './params/summit19.js';
import {wallV,parkingY} from './params/courts20.js';

export function summitHall(b,world,k,paint){
  if(b.id!==s.id)return false;
  const pt=([u,v])=>summitPoint(u,v);
  const brick=0xf9d6c5,alum=0xbebbb2,dark=0x402e28;
  const ground=world.groundAt||world.heightAt;
  const low=Math.min(...s.base.map(q=>ground(...pt(q))))-.65;
  const ring=s.tower.map(pt);
  function sheet(f,l,r,y,t,d,key,col,uv){
    if(r-l<.001||t-y<.001)return;
    const p=f.point;
    k.quad(key,p(l,y,d),p(r,y,d),p(r,t,d),p(l,t,d),col,(r-l)/1.42,(t-y)/1.42,uv);
  }
  function roofPlant([l,r,n,o,t],y){
    const shape=[[l,n],[l,o],[r,o],[r,n]].map(pt);
    k.roof(shape,t,0x868489);
    for(let i=0;i<4;i++){
      const f=k.edge(shape,i),w=f.width;
      sheet(f,-w/2,w/2,y,t,0,'plain',0x9a9790);
      if(i%2)for(let yy=t-.18;yy>y+.1;yy-=.26)f.box(0,yy,.037,w-.09,.052,.09,0x5c6164);
    }
  }
  const base=s.base.map(q=>pt(q)),project=(u,v,y)=>{const [x,z]=summitPoint(u,v);return [x,y,z]};
  const finish=0xc6bdae,bronze=0x3d3732;
  k.roof(base,s.podium,0x8a8785);
  function openings(f,j,w){
    const a=w/2,p=f.point,head=s.podium-.91;
    const paintBrick=(l,r,b,t,d=0)=>sheet(f,l,r,b,t,d,'brick',brick);
    const face=(l,r,b,t,d,c)=>sheet(f,l,r,b,t,d,'plain',c);
    const {center,width,depth,sill}=s.vestibule;
    const x=center-(s.tower[3][0]+s.tower[4][0])/2;
    const doors=j===3?[[x,width,sill,depth]]:j===1?[[1.5,1.35,286.41,.21]]:
      j===5?[[.06,1.76,286.41,.19],[-5.2,1.24,286.43,.16]].reverse():[];
    const vent=(u,y,w,h)=>{
      f.box(u,y,.056,w,h,.1,finish);
      for(let k=0;k<6;k++)f.box(u,y+h*(k-2.5)/7,.116,w-.12,h/11,.049,0x67483e);
    };
    let prev=-a;
    for(const [cx,W,y,d] of doors){
      const l=cx-W/2,r=cx+W/2,h=y+2.41;
      paintBrick(prev,l,low,head);paintBrick(l,r,low,y);
      const roof=j===3?head:h;
      if(j!==3)paintBrick(l,r,roof,head);
      for(const u of [l,r])k.quad('brick',p(u,y),p(u,y,-d),p(u,roof,-d),p(u,roof),brick,d/1.4,(roof-y)/1.4);
      k.quad('plain',p(l,roof),p(r,roof),p(r,roof,-d),p(l,roof,-d),finish);
      f.box(cx,y-.29,-d/2,W,.58,d+.02,0xbab5ac);
      if(j===3){
        const leaves=1.94;
        paintBrick(l,cx-leaves/2,y,roof,-d);paintBrick(cx+leaves/2,r,y,roof,-d);
        paintBrick(cx-leaves/2,cx+leaves/2,h,roof,-d);
        sheet(f,cx-leaves/2,cx+leaves/2,y,h,-d,'pane',0xa3978c,k.windowUV(4));
        for(const u of [-.97,0,.97])f.box(cx+u,y+1.21,-d+.055,.099,2.43,.104,finish);
        for(const a of [.14,1.09,2.34])f.box(cx,y+a,-d+.069,leaves,.118,.133,finish);
        for(const side of [-1,1]){
          const u=cx+side*1.064;
          f.box(u,(y+head)/2,-.24,.54,head-y,.48,0x974f3d);
          const q=side<0?l+.42:r-.42;
          f.box(q,head-.05,-.78,.29,.08,.31,0xe5daab);
        }
        f.box(cx+1.064,y+1.72,.023,.195,.214,.043,0x3d5d93);
      }else{
        face(l,r,y,h,-d,0x473f37);
        f.box(cx,y+1,-d+.065,W*.88,.065,.08,alum);
        f.box(l+.11,h-.34,.019,.16,.19,.056,0x395686);
      }
      prev=r;
    }
    paintBrick(prev,a,low,head);
    if(j===3)vent(-4.76,288.46,1.55,.58);
    if(j===5)for(const u of [3.53,5.58])vent(u,287.43,.92,1.66);
    // Precast fluted fascia and continuous cap above the lower doors.
    f.box(0,head+.454,.037,w+.06,.916,.224,finish);
    f.box(0,s.podium-.036,.091,w+.18,.074,.315,0x83817d);
    if([1,3,5].includes(j))for(let x=-a+.17;x<a-.1;x+=.235)
      f.box(x,head+.444,.152,.049,.68,.034,0x9d9387);
  }
  for(let i=0;i<base.length;i++){
    const f=k.edge(base,i);
    openings(f,i,f.width);
  }
  // #7286: exposed western gallery between the projecting brick returns.
  // The door colours and rear depth cannot be independently measured.
  function gallery(f,a,base,top){
    const p=f.point,{width,center,recess:d,glazed,landings}=s.well;
    const x=center-(s.tower[3][0]+s.tower[4][0])/2,l=x-width/2,r=x+width/2;
    sheet(f,-a,l,base,top,0,'brick',brick);
    sheet(f,r,a,base,top,0,'brick',brick);
    for(const u of [l,r]){
      k.quad('brick',p(u,base),p(u,top),p(u,top,-d),p(u,base,-d),0xb37f66,(top-base)/1.38,d/1.38);
      f.box(u,(base+top)/2,.007,.082,top-base,.064,0xa7634f);
    }
    sheet(f,l,r,base,glazed,-.115,'pane',0xc2c8c1,k.windowUV(4));
    for(const i of [l,x,r])f.box(i,(base+glazed)/2,-.038,.052,glazed-base,.13,finish);
    for(const y of [base+.41,glazed-.58])f.box(x,y,-.046,width,.061,.14,finish);
    const pitch=(top-glazed)/landings;
    for(let i=0;i<landings;i++){
      const y=glazed+i*pitch;
      sheet(f,l,r,y,y+pitch,-d,'plain',0x452e28);
      f.box(x,y+1.14,-d+.034,1.02,2.21,.068,0x58453c);
      f.box(x,y-.066,-d/2,width+.03,.197,d-.086,0xa99f90);
      f.box(x,y+.087,-.167,width,.053,.055,bronze);
      f.box(x,y+.96,-.167,width,.06,.066,bronze);
      for(let k=0;k<8;k++)f.box(l+(k+.5)*width/8,y+.48,-.167,.038,.95,.044,0x594a40);
    }
    k.quad('plain',p(l,top),p(l,top,-d),p(r,top,-d),p(r,top),bronze);
    for(const dx of [-1.27,1.52]){
      f.box(x+dx,glazed-.41,.12,.339,.184,.245,bronze);
      f.box(x+dx,glazed-.46,.249,.255,.072,.019,0xd8d1bd);
    }
  }
  function court(){
    const {wall:[[lo],[hi]],wallWidth:w,crest}=s;
    const g=(u,v)=>ground(...summitPoint(u,v));
    const road=(u,v)=>project(u,v,parkingY(u,v,ground)+.019);
    // Separate the top of the lot from the sidewalk. End bays fall back
    // smoothly onto the common street terrain, leaving both approaches open.
    const xs=[-.8,1,3,lo,7,8.3,12,16,20,24,28,31.5,33,35,38.5,hi,42,43.5,45];
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i];
      const edge=(u,j)=>road(u,30+(wallV(u)-30)*j/18);
      for(let j=0;j<18;j++)
        k.quad('plain',edge(a,j),edge(a,j+1),edge(b,j+1),edge(b,j),0x666566);
    }
    const f=k.edge(s.wall.map(pt),0),L=f.width;
    const bottom=Math.min(...xs.map(u=>g(u,wallV(u))))-.22;
    f.box(0,(crest+bottom)/2,0,L,crest-bottom,w-.075,0x645447);
    f.box(0,crest-.03,0,L+.02,.066,w+.019,0xa1917b);
    const palettes=[0x938571,0x796959,0x827261,0x9b8a74,0x807261,0x877b6d];
    for(let i=0;i<7;i++){
      const y=crest-.063-.295*(i+.5);
      let x=-L/2,j=0;
      while(x<L/2-.018){
        const size=Math.min(L/2-x,j===0&&i%2?.38:.72+.13*Math.sin(i*2.7+j*1.39));
        const tone=palettes[(i*5+3*j+Math.floor(j/3))%palettes.length];
        f.box(x+size*.5,y,0,size-.009,.282,w+.015*Math.sin(i+j),tone);
        x+=size;j++;
      }
    }
    // Pavement control joint at the deep-set entrance.
    const face=k.edge(base,3),C=s.vestibule.center-22.9,H=s.vestibule.sill;
    face.box(C,H-.17,.61,5.04,.34,1.24,0xbab2a5);
    for(let i=-1;i<=1;i++)face.box(C+1.26*i,H+.003,.61,.012,.006,1.2,0x877e74);
    // Ventilated equipment enclosure visible behind the short northern podium.
    const edge=k.edge(base,5);
    edge.box(0,290.39,-2.06,3.24,.34,2.02,0x858784);
    edge.box(0,291.07,-2.05,2.93,1.05,1.87,0xb9bdb4);
    for(let i=-7;i<=7;i++)edge.box(i*.177,291.11,-1.108,.096,.78,.031,0x5c655f);
    edge.box(0,291.64,-2.05,3.02,.091,1.96,0xb8b9b5);
    for(let i=-2;i<=2;i++)edge.box(i*1.21,290.68,-.46,.042,.99,.042,bronze);
    for(const y of [290.65,291.16])edge.box(0,y,-.46,4.9,.038,.047,bronze);
    // Low yellow parking guard and dark meter visible across the west court.
    const [U,V]=s.guard,[q,d]=s.meter;
    const bar=k.edge([pt([U-1.25,V]),pt([U+1.25,V])],0),H0=parkingY(U,V,ground);
    bar.box(0,H0+.64,0,2.6,.124,.132,0xd7ac52);
    for(const x of [-1.16,0,1.16])bar.box(x,H0+.31,0,.102,.68,.11,0xc69943,-.16);
    const Y=ground(...summitPoint(q,wallV(q)+d));
    const meter=k.edge([pt([q-1,wallV(q)+d]),pt([q+1,wallV(q)+d])],0);
    meter.post(0,Y+.56,0,.048,1.14,bronze);
    meter.box(0,Y+1.22,0,.238,.312,.145,bronze);
    meter.box(0,Y+1.295,.079,.162,.066,.019,0x808784);
  }
  court();
  function northLanding(){
    const {u,width:W,foot:A,top:B,end:C,n,level:Y}=s.north;
    const f=k.edge([pt([u,1]),pt([u,-1])],0),metal=0x363836;
    const G=ground(...summitPoint(u+W/2,A)),run=(B-A)/n,rise=(Y-G)/n;
    const fill=(a,b,y)=>f.box(-(a+b)/2,(y+G-.45)/2,W/2,b-a,y-G+.45,W,0xb5b1a7);
    fill(B,C,Y);
    for(let j=0;j<n;j++){
      const t=G+(j+.5)*rise,v=A+j*run;
      fill(v,v+run,t);
      f.box(-v-.015,t+.008,W/2,.032,.018,W,0xe4ddd1);
    }
    const slope=Math.atan2(Y-G,B-A),L=Math.hypot(Y-G,B-A);
    for(const d of [.084,W-.084]){
      const off=d<W/2?0:.25;
      if(off)f.box(-(B+A)/2,(Y+G)/2-.07,d,L,.67,.167,finish,-slope);
      for(const z of [off+.16,1.07])
        f.box(-(B+A)/2,(Y+G)/2+z,d,L,.058,.05,metal,-slope);
      for(let j=0;j<=26;j++)f.box(-A-(B-A)*j/26,G+(Y-G)*j/26+.52,d,.034,1.14,.035,metal);
    }
    for(const [g,D] of [[f.sub(-(B+C)/2,W-.084),C-B],[f.sub(-C+.055,W/2,-Math.PI/2),W]]){
      for(let j=0;j<=20;j++)g.box((j/20-.5)*D,Y+.51,0,.031,1.09,.031,metal);
      for(const h of [.13,1.065])g.box(0,Y+h,0,D,.055,.056,metal);
    }
    const Z=-(B+C)/2;
    f.box(Z,Y+1.19,.08,1.98,2.38,.16,metal);
    for(const t of [-.48,.48]){
      f.box(Z+t,Y+1.14,.174,.85,2.18,.054,0x64453e);
      f.box(Z+t,Y+1.07,.224,.73,.053,.063,alum);
    }
    f.box(Z+1.41,Y+1.78,.16,.25,.174,.34,metal);
    // Furnishings on the corner bed are estimated from the north panorama.
    const place=([a,b])=>[k.edge([pt([a-1,b]),pt([a+1,b])],0),ground(...summitPoint(a,b))];
    // Clip the corner planting to the inside of the stair approach.
    const {extent:[left,right,front,rear],shrubs}=s.bed28;
    const bed=(u,v,dy)=>project(u,v,ground(...summitPoint(u,v))+dy);
    for(let i=0;i<12;i++)for(let j=0;j<5;j++){
      const a=left+(right-left)*i/12,b=a+(right-left)/12;
      const c=front+(rear-front)*j/5,d=c+(rear-front)/5;
      k.quad('plain',bed(a,c,.028),bed(a,d,.028),bed(b,d,.028),bed(b,c,.028),
        [0x684738,0x6a483a,0x624536][(i+j*2)%3]);
    }
    for(const [u,v,r] of shrubs){
      const H=ground(...summitPoint(u,v));
      const leaf=(i,h)=>{
        const a=i*Math.PI/6,R=r*[1,.91,.62,.14][h]*(1+.093*Math.cos(i*31+u));
        return project(u+R*Math.cos(a),v+R*.84*Math.sin(a),H+r*[-.12,.38,.74,.91][h]);
      };
      for(let i=0;i<12;i++)for(let j=0;j<3;j++)
        k.quad('plain',leaf(i,j),leaf(i+1,j),leaf(i+1,j+1),leaf(i,j+1),
          [0x394628,0x45552d,0x556531,0x687744][j+i%2]);
      for(let i=0;i<93;i++){
        const a=i*2.39996,b=i/93,R=r*Math.sqrt(1-b*b);
        const x=u+R*Math.cos(a),z=v+.84*R*Math.sin(a),h=H+r*b;
        k.tri('plain',project(x-.065,z,h),project(x+.065,z,h+.03),
          project(x+.09*Math.sin(a),z+.106*Math.cos(a),h+.102),
          [0x526632,0x788544,0x47572b,0x657534][i%4]);
      }
    }
    const [sign,y]=place(s.sign),M=sign.sub(0,0,Math.PI/2);
    for(const i of [-.72,.72])M.post(i,y+.72,0,.039,1.56,alum);
    M.box(0,y+1.12,0,1.41,.86,.095,0x112f63);
    const map=paint(384,216,c=>{
      c.fillStyle='#143164';c.fillRect(0,0,384,216);c.fillStyle='#ffcc3f';
      c.font='bold 39px sans-serif';c.fillText('WVU',14,118);
      c.fillStyle='#fff';c.font='bold 36px sans-serif';c.fillText('Summit Hall',122,118);
    });
    k.layer('summitSign',{map});
    const P=(x,h)=>M.point(x,y+h,.054);
    k.quad('summitSign',P(.702,.696),P(-.702,.696),P(-.702,1.545),P(.702,1.545),0xffffff);
    const [bench,h]=place(s.bench);
    k.bench(bench,0,h,0,2.04,-1,ground);
    const [lamp,t]=place(s.lamp);
    lamp.post(0,t+.44,0,.15,.94,metal);
    lamp.post(0,t+2.45,0,.072,3.55,metal);
    lamp.box(0,t+3.85,0,1.24,.052,.077,metal);
    for(const x of [-.55,.55]){
      lamp.post(x,t+4.14,0,.15,.47,0xf0e4c9);
      for(const sign of [-1,1])for(const d of [-.109,.109])
        lamp.post(x+sign*.109,t+4.17,d,.016,.49,metal);
      lamp.post(x,t+4.51,0,.145,.116,metal);
      lamp.post(x,t+4.65,0,.042,.184,metal);
      lamp.box(x/2,t+3.69,0,.63,.047,.05,metal,Math.sign(x)*.59);
      for(const y of [3.92,4.42])lamp.post(x,t+y,0,.21,.095,metal);
    }
  }
  northLanding();
  k.roof(ring,s.roof,0x93928b);
  s.plant.forEach(q=>roofPlant(q,s.roof));
  s.services.forEach(q=>roofPlant(q,s.podium));
  const sign=paint(128,768,c=>{
    c.fillStyle='#42251b';c.font='bold 88px sans-serif';c.textAlign='center';
    for(const [i,t] of [...'SUMMIT'].entries())c.fillText(t,68,94+i*121);
    c.fillStyle='#372f28';
    for(const [i,t] of [...'SUMMIT'].entries())c.fillText(t,64,90+i*121);
  });
  k.layer('summitLetters',{map:sign,alphaTest:.38});
  ring.forEach((_,j)=>{
    const f=k.edge(ring,j),a=f.width/2,p=f.point;
    const top=s.roof-.34,base=s.podium-.07,h=(top-base)/s.levels;
    const count=s.pairs[j];
    const centers=j===3?[]:count?Array.from({length:count},(_,n)=>(n+.5)*f.width/count-a).flatMap(u=>[u-.92,u+.92]):[0];
    let prev=-a;
    for(const u of centers){
      const half=count?.443:.571,l=u-half,r=u+half;
      sheet(f,prev,l,base,top,0,'brick',brick);
      for(const dx of [l,r]){
        f.box(dx,(top+base)/2,.032,.085,top-base,.114,count?alum:0x734e44);
        k.quad('plain',p(dx,base),p(dx,base,-.168),p(dx,top,-.168),p(dx,top),dark);
      }
      for(let m=0;m<s.levels;m++){
        const y=base+m*h;
        sheet(f,l,r,y,y+.96,-.167,'plain',count?0x817b71:dark);
        sheet(f,l,r,y+.96,y+h,-.167,'pane',0xb3c5d3,k.windowUV(count?4:5));
        f.box(u,y+.96,-.038,2*half+.035,.089,.271,alum);
        f.box(u,y+h-.055,-.04,2*half,.078,.26,alum);
        if(count)f.box(u,y+1.93,-.12,2*half,.044,.07,0xbbb9b5);
      }
      prev=r;
    }
    if(j===3)gallery(f,a,base,top);
    else sheet(f,prev,a,base,top,0,'brick',brick);
    f.box(0,s.roof-.19,0,f.width+.21,.39,.41,alum);
    if(j===3)k.quad('summitLetters',p(a-1.44,top-6.3,.048),p(a-2.64,top-6.3,.048),
      p(a-2.64,top-.48,.048),p(a-1.44,top-.48,.048),0xffffff);
  });
  return true;
}
