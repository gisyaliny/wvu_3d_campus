// Student Recreation Center. Dimensions: params/rec54.js.
import {rec,survey17} from './params/evansdale17.js';
import {level,gym,court,pool,pondWing,blocks,tan,eastHall,westHall,chiller,hoods} from './params/rec54.js';
import {walls54,steps54} from './params/rec-site54.js';
import {brickModule} from './params/finish20.js';
import {shared} from './params/lod22.js';

const brick=0x985746,joint=0x6b3529,teal=0x1f666e,tealDark=0x174c55,block=0xc4b59b,coping=0xb9b2a4;
const metal=0x98a4b1,corrugated=0xd9d8cf,white=0xf0efe9,glass=0x2f6c6e,dark=0x20363c,blue=0x3a64a8;
const lerp=(a,b,t)=>a+(b-a)*t;

function layers(k,paint){
  const tile=(w,h,draw)=>{const t=paint(w,h,draw);t.wrapS=t.wrapT=1000;return t;};
  k.layer('recGlass',{transparent:true,opacity:.74,depthWrite:false});
  // Rooms behind the glass carry their own light after dark.
  k.layer('recRoom',{emissive:0xffffff,emissiveIntensity:0,emissiveMap:tile(8,8,c=>{c.fillStyle='#6b5c40';c.fillRect(0,0,8,8);})});
  // Translucent wall panels: 24 in by 12 in grid, faintly lit from inside at night.
  const panel=(c,base,line)=>{c.fillStyle=base;c.fillRect(0,0,256,256);c.fillStyle=line;
    for(let i=0;i<4;i++){c.fillRect(i*64,0,4,256);c.fillRect(0,i*64,256,4);}};
  k.layer('recPanel',{map:tile(256,256,c=>panel(c,'#ffffff','#a9ada6')),emissive:0xffffff,emissiveIntensity:0,emissiveMap:tile(256,256,c=>panel(c,'#5a5340','#2a271f'))});
  k.layer('recRib',{map:tile(16,64,c=>{const g=c.createLinearGradient(0,0,0,64);
    g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#d2d2ce');g.addColorStop(.62,'#6f7072');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.fillRect(0,0,16,64);})});
  k.layer('recSeam',{map:tile(128,16,c=>{c.fillStyle='#dedede';c.fillRect(0,0,128,16);c.fillStyle='#ffffff';c.fillRect(0,0,9,16);c.fillStyle='#737373';c.fillRect(9,0,9,16);})});
  // Split-face block, .4 by .2 m.
  k.layer('recBlock',{map:tile(512,512,(c,w,h)=>{
    let seed=9;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
    c.fillStyle='#8b857a';c.fillRect(0,0,w,h);
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const g=212+rand()*42,x=(i+(j%2)*.5)*w/4,y=j*h/8;
      c.fillStyle=`rgb(${g},${g-3},${g-8})`;c.fillRect(x+2,y+2,w/4-4,h/8-4);
      for(let n=0;n<16;n++){c.fillStyle=n%2?'#ffffff38':'#00000022';c.fillRect(x+4+rand()*(w/4-22),y+4+rand()*(h/8-16),6+rand()*16,3+rand()*9);}
    }
  })});
  k.layer('recSign',{alphaTest:.4,map:paint(2048,128,(c,w,h)=>{
    c.fillStyle='#fff';c.font='bold 112px Arial, Helvetica, sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.fillText('STUDENT RECREATION CENTER',w/2,h/2+6,w-24);
  })});
}
const size={tonedBrick:brickModule,recBlock:[1.6,1.6],recPanel:[2.44,1.22],recRib:[1,.3],recSeam:[.45,4]};

export function recCenter(b,world,k,paint){
  layers(k,paint);k.whole('rec-center');k.band(shared);
  const p=survey17(rec),near=draw=>{k.band(0);draw();k.band(shared);};
  const grade=q=>world.heightAt(...p(...q));
  const solid=key=>key==='plain'||key==='recGlass'||key==='recRoom';
  // Wall seen from outside, from its left end: s along, d outwards.
  const wall=(a,z)=>{
    const f=k.edge([p(...z),p(...a)],0),L=f.width,at=(s,y,d=0)=>f.point(L/2-s,y,d);
    const box=(s,y,d,w,h,l,c)=>f.box(L/2-s,y,d,w,h,l,c);
    // Strip between two height functions, split so that arched tops stay smooth.
    const strip=(key,l,r,lo,hi,d,c,n=1)=>{
      if(r-l<.01)return;
      const low=typeof lo==='number'?()=>lo:lo,high=typeof hi==='number'?()=>hi:hi,[w,h]=size[key]??[1,1];
      for(let i=0;i<n;i++){
        const x=lerp(l,r,i/n),y=lerp(l,r,(i+1)/n),A=low(x),B=low(y),C=high(y),D=high(x);
        if(C-B<.01&&D-A<.01)continue;
        k.quad(key,at(x,A,d),at(y,B,d),at(y,Math.max(B,C),d),at(x,Math.max(A,D),d),c,1,1,key==='pane'?k.windowUV(4):
          key==='plain'||key==='recGlass'?null:(s,t)=>[lerp(x,y,s)/w,(t?s?C:D:s?B:A)/h]);
      }
    };
    const reveal=(l,r,lo,hi,d,c)=>{
      const q=(a,b,e,g)=>k.quad('plain',a,b,e,g,c);
      q(at(l,lo),at(l,lo,d),at(l,hi,d),at(l,hi));q(at(r,lo),at(r,lo,d),at(r,hi,d),at(r,hi));
      q(at(l,hi),at(r,hi),at(r,hi,d),at(l,hi,d));q(at(l,lo),at(r,lo),at(r,lo,d),at(l,lo,d));
    };
    // Brick or block with rectangular openings [l,r,lo,hi,columns,rows], never overlapping in s.
    const pierced=(key,l,r,lo,hi,c,holes=[],n=1,back='pane')=>{
      let s=l;
      for(const [a,z,y,t,cols=1,rows=2] of [...holes].sort((x,y)=>x[0]-y[0])){
        const steps=len=>Math.max(1,Math.round(n*len/(r-l)));
        strip(key,s,a,lo,hi,0,c,steps(a-s));strip(key,a,z,lo,y,0,c);strip(key,a,z,t,hi,0,c,steps(z-a));
        strip(back,a,z,y,t,-.17,back==='pane'?0xc9e2e2:0x6f7474);reveal(a,z,y,t,-.17,teal);
        near(()=>{
          for(let i=0;i<=cols;i++)box(lerp(a+.04,z-.04,i/cols),(y+t)/2,-.12,.08,t-y,.1,teal);
          for(let i=0;i<=rows;i++)box((a+z)/2,lerp(y+.04,t-.04,i/rows),-.12,z-a,.08,.1,teal);
        });
        s=z;
      }
      strip(key,s,r,lo,hi,0,c,Math.max(1,Math.round(n*(r-s)/(r-l))));
    };
    // Dark courses that divide the brickwork about every metre.
    const courses=(l,r,lo,hi,gap=1.02)=>near(()=>{for(let y=lo;y<hi-.15;y+=gap)strip('plain',l,r,y,y+.045,.03,joint);});
    return {L,at,box,strip,pierced,courses,post:(s,y,d,r,h,c)=>f.post(L/2-s,y,d,r,h,c)};
  };
  const cap=(ring,y,c=0x8f9092)=>k.roof(ring.map(q=>p(...q)),y,c);
  const below=(f,a,z)=>s=>grade([lerp(a[0],z[0],s/f.L),lerp(a[1],z[1],s/f.L)])-.6;
  // Square glazing bar between two points of a wall, following its lean.
  const bar=(A,B,w,out)=>{
    const d=[0,1,2].map(i=>B[i]-A[i]),l=Math.hypot(...d),s=[d[1]*out[2]-d[2]*out[1],d[2]*out[0]-d[0]*out[2],d[0]*out[1]-d[1]*out[0]].map(v=>v/l*w/2);
    const c=(q,i,j)=>q.map((v,n)=>v+s[n]*i+out[n]*(j?.09:-.1));
    k.quad('plain',c(A,-1,1),c(A,1,1),c(B,1,1),c(B,-1,1),teal);
    k.quad('plain',c(A,-1,0),c(A,-1,1),c(B,-1,1),c(B,-1,0),tealDark);
    k.quad('plain',c(A,1,1),c(A,1,0),c(B,1,0),c(B,1,1),tealDark);
  };
  // Curtain wall through four corners: lower left, lower right, upper right, upper left.
  function curtain(A,B,C,D,cols,rows,c=glass,skip=()=>false){
    const at=(s,t)=>[0,1,2].map(i=>lerp(lerp(A[i],B[i],s),lerp(D[i],C[i],s),t));
    const len=Math.hypot(B[0]-A[0],B[2]-A[2]),out=[-(B[2]-A[2])/len,0,(B[0]-A[0])/len];
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const s=(i+.5)/cols,t=(j+.5)/rows;if(skip(s,t))continue;
      k.quad('recGlass',at(i/cols,j/rows),at((i+1)/cols,j/rows),at((i+1)/cols,(j+1)/rows),at(i/cols,(j+1)/rows),(i*5+j*3)%7===0?0x3f7f7e:c);
    }
    const runs=(n,test,draw)=>{let from=0;for(let i=0;i<=n;i++)if(i===n||test(i)){if(i>from)draw(from/n,i/n);from=i+1;}};
    for(let i=0;i<=cols;i++)runs(rows,j=>skip(Math.min(.999,(i+.5)/cols),(j+.5)/rows)&&skip(Math.max(0,(i-.5)/cols),(j+.5)/rows),(a,z)=>bar(at(i/cols,a),at(i/cols,z),.085,out));
    for(let j=0;j<=rows;j++)runs(cols,i=>skip((i+.5)/cols,Math.min(.999,(j+.5)/rows))&&skip((i+.5)/cols,Math.max(0,(j-.5)/rows)),(a,z)=>bar(at(a,j/rows),at(z,j/rows),.1,out));
  }
  const pt=([u,v],y)=>{const [x,z]=p(u,v);return [x,y,z];};

  // Barrel roof over a rectangle: `at(t,s)` in plan, t across the ridge.
  function barrel(at,[t0,t1],[s0,s1],height,{over=.45,eave=1.1,flip=false,n=28}={}){
    const a=t0-eave,z=t1+eave,tone=metal;
    const q=(t,s,d=0)=>pt(at(t,s),height(t)+d);
    for(let i=0;i<n;i++){
      const t=lerp(a,z,i/n),u=lerp(a,z,(i+1)/n);
      k.quad('recSeam',q(t,s0-over),q(t,s1+over),q(u,s1+over),q(u,s0-over),tone,1,1,(x,y)=>[lerp(s0,s1,x)/.45,(y?u:t)/4]);
      // Teal fascia of the two gable ends, .5 m deep, with its soffit.
      for(const [s,w] of [[s0-over,s0],[s1+over,s1]]){
        k.quad('plain',q(t,s,.05),q(u,s,.05),q(u,s,-.52),q(t,s,-.52),teal);
        k.quad('plain',q(t,s,-.52),q(u,s,-.52),q(u,w,-.52),q(t,w,-.52),tealDark);
      }
    }
    for(const [t,w] of [[a,t0],[z,t1]]){
      k.quad('plain',q(t,s0-over,.05),q(t,s1+over,.05),q(t,s1+over,-.36),q(t,s0-over,-.36),teal);
      k.quad('plain',q(t,s0-over,-.36),q(t,s1+over,-.36),pt(at(w,s1),height(t)-.36),pt(at(w,s0),height(t)-.36),tealDark);
    }
  }

  // South gym.
  {
    const {u:[a,z],v:[n,s],crown,k:c,peak}=gym,y=v=>crown-c*(v-peak)**2;
    barrel((t,q)=>[q,t],gym.v,gym.u,y);
    const f=wall([a,s],[z,s]),top=y(s)-.05,base=level.south+1.15,pitch=f.L/16;
    f.strip('recBlock',0,f.L,level.south-1.6,base,.05,block);
    f.pierced('tonedBrick',0,f.L,base,top,brick);f.courses(0,f.L,base+.9,327.6);
    for(let i=0;i<16;i++){
      const m=(i+.5)*pitch;
      f.strip('recPanel',m-1.4,m+1.4,328.1,330.35,.05,white);
      near(()=>{for(const x of [m-1.4,m+1.4])f.box(x,329.22,.06,.07,2.3,.12,0x8f958d);for(const h of [328.1,330.35])f.box(m,h,.06,2.8,.07,.12,0x8f958d);});
      if(i%2===0)f.box(m+pitch/2,326.6,.16,.13,8.1,.16,teal);
    }
    for(const [l,r] of hoods){
      const L=l-a,R=r-a,A=[l,s+.02],B=[r,s+.02],C=[r,60.9],D=[l,60.9];
      k.quad('recSeam',pt(D,325.05),pt(C,325.05),pt(B,326.15),pt(A,326.15),0x7f8b95,1,1,(x,y)=>[(R-L)*x/.45,y]);
      for(const [q,w] of [[D,A],[C,B]])k.quad('plain',pt(q,325.07),pt(w,326.17),pt(w,325.75),pt(q,324.65),teal);
      f.box((L+R)/2,324.86,60.9-s,R-L+.1,.44,.12,teal);
      const front=wall([l+.3,60.2],[r-.3,60.2]);
      const sides=[wall([l+.3,s],[l+.3,60.2]),wall([r-.3,60.2],[r-.3,s])];
      for(const g of [front,...sides]){g.strip('recBlock',0,g.L,level.south-1.4,level.south+1.1,0,block);g.strip('tonedBrick',0,g.L,level.south+1.1,324.9,0,brick);}
      cap([[l+.3,s],[r-.3,s],[r-.3,60.2],[l+.3,60.2]],324.88,tealDark);
      front.strip('plain',front.L/2-1,front.L/2+1,level.south-.3,level.south+2.15,.03,0x8c867a);
    }
    for(const [f,flip] of [[wall([z,s],[z,n]),false],[wall([a,n],[a,s]),true]]){
      const v=x=>flip?n+x:s-x,h=x=>y(v(x))-.5,ground=flip?level.west-1:level.east-.4,base=322.7;
      const [l,r]=flip?[4,28]:[s-51,s-29.8],sill=328.7;
      f.strip('recBlock',0,f.L,ground,base,.05,block);
      f.strip('tonedBrick',0,l,base,h,0,brick,8);f.strip('tonedBrick',l,r,base,sill,0,brick);f.strip('tonedBrick',r,f.L,base,h,0,brick,8);
      f.courses(0,f.L,base+.9,sill);
      f.strip('recPanel',l,r,sill,h,-.06,white,16);
      f.box((l+r)/2,sill,0,r-l,.1,.16,0x9aa09a);
    }
    wall([z,n],[a,n]).strip('tonedBrick',0,z-a,329,y(n)-.05,0,brick);
  }

  // Central gym, taller than its neighbours on every side.
  {
    const {u:[a,z],v:[n,s],crown,k:c,peak}=court,y=u=>crown-c*(u-peak)**2,lo=316.2,base=318.85;
    barrel((t,q)=>[t,q],court.u,court.v,y);
    const high=[324.2,327.45],f=wall([z,n],[a,n]),h=x=>y(z-x)-.5;
    f.strip('recBlock',0,f.L,lo,base,.05,block);
    f.pierced('tonedBrick',0,f.L,base,328.25,brick,
      [[.8,3.9,...high,3,2],[6.1,7.4,...high],[10.5,11.8,...high],[15.2,16.5,...high],[19.4,20.7,...high],[24,25.3,...high],[27.8,30.2,...high,2,2]]);
    f.strip('tonedBrick',0,5,328.25,h,0,brick,3);f.strip('recPanel',5,26.6,328.25,h,-.06,white,16);f.strip('tonedBrick',26.6,f.L,328.25,h,0,brick,5);
    f.courses(0,f.L,base+.9,324);
    for(const x of [5.6,8.4,12.4])f.strip('plain',x,x+2,lo,319,.07,0xd9d6cb);
    const e=wall([z,s],[z,n]),side=y(z)-.06;
    e.strip('recBlock',0,e.L,lo,base,.05,block);
    e.pierced('tonedBrick',0,e.L,base,side,brick,[[e.L-14.4,e.L-13.2,...high],[e.L-10.4,e.L-9.2,...high],[e.L-6.6,e.L-5.3,...high],[e.L-3.2,e.L-.9,...high,2,2]]);
    e.courses(e.L-16.5,e.L,base+.9,324);
    for(const x of [2,4.5,8.2,11.8])e.box(e.L-x+.1,(side+base)/2,.12,.12,side-base,.14,teal);
    const w=wall([a,n],[a,s]);w.strip('tonedBrick',0,w.L,321,y(a)-.06,0,brick);
    wall([a,s],[z,s]).strip('tonedBrick',0,z-a,328.5,x=>y(a+x)-.5,0,brick,20);
  }

  // Pool hall: glass to the ponds, curved south wall.
  {
    const P=pool,NW=P.northWest,NE=P.northEast,S=P.south,SW=S[0],SE=S.at(-1);
    const y=([u,v])=>P.crown-P.k*(u-P.peak+P.skew*(v-P.mid))**2;
    const southAt=u=>{let i=1;while(i<S.length-1&&S[i][0]<u)i++;const [a,b]=S[i-1],[c,d]=S[i];return b+(d-b)*(u-a)/(c-a);};
    const n=30,edge=.5,rows=[];
    // Sections from the west eave to the east side, each from the north wall to the curved south wall.
    for(let i=0;i<=n;i++){
      const t=i/n,N=[lerp(NW[0]-1,NE[0]+edge,t),lerp(NW[1],NE[1],t)-edge],u=lerp(SW[0]-1,SE[0]+edge,t);
      rows.push([N,[u,southAt(Math.max(u,SW[0]))+edge]]);
    }
    for(let i=0;i<n;i++){
      const [A,B]=rows[i],[D,C]=rows[i+1];
      for(let j=0;j<2;j++){
        const m=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)],q=[m(A,B,j/2),m(A,B,(j+1)/2),m(D,C,(j+1)/2),m(D,C,j/2)];
        k.quad('recSeam',...q.map(w=>pt(w,y(w))),metal,1,1,(s,t)=>[(q[s?1:0][1])/.45,(i+t)/2]);
      }
      for(const [a,b,out] of [[A,D,-1],[B,C,1]]){
        k.quad('plain',pt(a,y(a)+.05),pt(b,y(b)+.05),pt(b,y(b)-.5),pt(a,y(a)-.5),teal);
        const I=([u,v])=>[u,v-out*edge];k.quad('plain',pt(a,y(a)-.5),pt(b,y(b)-.5),pt(I(b),y(b)-.5),pt(I(a),y(a)-.5),tealDark);
      }
    }
    {
      const [A,B]=rows[0];k.quad('plain',pt(A,y(A)+.05),pt(B,y(B)+.05),pt(B,y(B)-.4),pt(A,y(A)-.4),teal);
      k.quad('plain',pt(A,y(A)-.4),pt(B,y(B)-.4),pt(SW,y(SW)-.4),pt(NW,y(NW)-.4),tealDark);
      const [C,D]=rows[n];k.quad('plain',pt(C,y(C)+.05),pt(D,y(D)+.05),pt(D,y(D)-.5),pt(C,y(C)-.5),teal);
    }
    const w=wall(NW,SW),floor=level.pool,head=Math.min(y(NW),y(SW))-.45;
    w.strip('recBlock',0,w.L,floor-1.4,floor+.35,.03,block);
    // The glass follows the skewed eave: its south end stands a little higher.
    curtain(w.at(0,floor+.35),w.at(w.L,floor+.35),w.at(w.L,y(SW)-.75),w.at(0,y(NW)-.75),24,8);
    k.quad('plain',w.at(0,y(NW)-.75,.02),w.at(w.L,y(SW)-.75,.02),w.at(w.L,y(SW)-.35,.02),w.at(0,y(NW)-.35,.02),0xc9c2b4);
    for(let i=0;i<=4;i++)w.box(Math.min(w.L-.1,Math.max(.1,w.L*i/4)),(floor+head)/2,.16,.26,head-floor+.4,.22,teal);
    for(const m of [w.L*.13,w.L*.88]){
      w.box(m,floor+1.15,.08,2.1,2.3,.1,teal);
      for(const x of [-.5,.5])w.box(m+x,floor+1.2,.14,.8,1.9,.06,dark);
    }
    // Pool deck, water and tiled columns behind the glass.
    const inside=[NW,SW,...S.slice(1),NE];
    k.roof(inside.map(q=>p(...q)),floor+.02,0xcfcabb);
    k.roof([[-67,-17],[-66,-1],[-41,-.4],[-39,-14]].map(q=>p(...q)),floor+.06,0x3f9fc0);
    for(let i=0;i<5;i++){const q=[lerp(NW[0],SW[0],(i+.25)/4.6)+1.7,lerp(NW[1],SW[1],(i+.25)/4.6)],g=wall([q[0]-.35,q[1]],[q[0]+.35,q[1]]);g.box(.35,floor+3,0,.7,6,.7,0xd9ddd0);}
    const back=wall([-38,-19],[-38,16.6]);k.quad('recRoom',back.at(0,floor),back.at(back.L,floor),back.at(back.L,331),back.at(0,331),0xb9b3a2,1,1);
    // Curved wall, piece by piece between the mapped corners.
    for(let i=1;i<S.length;i++){
      const a=S[i-1],z=S[i],f=wall(a,z),uAt=s=>lerp(a[0],z[0],s/f.L),h=s=>y([uAt(s),lerp(a[1],z[1],s/f.L)])-.5;
      const mid=(a[0]+z[0])/2,ground=below(f,a,z);
      if(mid<P.glassEnd+1){
        const cols=Math.round(f.L/1.55);
        f.strip('recBlock',0,f.L,ground,P.sill,.05,block);
        k.quad('plain',f.at(0,P.sill,.1),f.at(f.L,P.sill,.1),f.at(f.L,P.sill+.12,.1),f.at(0,P.sill+.12,.1),teal);
        // Rows keep their level and the roof cuts the top one.
        f.strip('recGlass',0,f.L,P.sill+.1,h,0,glass,6);
        const out=[0,1,2].map(j=>f.at(0,0,1)[j]-f.at(0,0,0)[j]);
        for(let j=0;j<=cols;j++)bar(f.at(f.L*j/cols,P.sill),f.at(f.L*j/cols,h(f.L*j/cols)),.085,out);
        for(let q=P.sill+.86;q<h(f.L);q+=.86){let s=0;while(s<f.L&&h(s)<q)s+=.1;if(s<f.L)bar(f.at(s,q),f.at(f.L,q),.09,out);}
      }else{
        const inBrick=a[0]>P.brick[0]-3&&a[0]<P.brick[1],upper=mid>-41;
        if(upper){
          f.strip('recRib',0,f.L,328.6,h,0,corrugated,4);
          if(mid>-34)f.strip('recGlass',0,f.L,331,s=>h(s)-.05,.05,glass,4);
          f.strip('tonedBrick',0,f.L,320,328.6,-.02,brick);continue;
        }
        f.strip('recBlock',0,f.L,ground,P.strip[0]+(inBrick?1.2:0),.05,block);
        if(inBrick){
          const holes=f.L>4.4?[[.9,2.1,321.7,324.4],[3,4.2,321.7,324.4]]:[[1.4,2.6,321.7,324.4]],up=holes.map(([l,r])=>[l,r,325.9,327.7]);
          f.pierced('tonedBrick',0,f.L,P.strip[0]+1.2,325.2,brick,holes);f.pierced('tonedBrick',0,f.L,325.2,P.brick[2],brick,up);
          f.courses(0,f.L,322.4,P.brick[2]);f.strip('recRib',0,f.L,P.brick[2],h,0,corrugated,4);
        }else{
          f.strip('recGlass',0,f.L,P.strip[0],P.strip[1],-.03,glass);
          near(()=>{for(let s=0;s<f.L;s+=1.25)f.box(s,(P.strip[0]+P.strip[1])/2,0,.07,P.strip[1]-P.strip[0],.1,teal);f.box(f.L/2,321.2,0,f.L,.07,.1,teal);});
          f.strip('recRib',0,f.L,P.strip[1],h,.03,corrugated,5);
        }
      }
      if([1,2,4].includes(i))f.box(f.L,(grade(z)+h(f.L))/2,.13,.2,h(f.L)-grade(z),.2,teal);
    }
    const g=wall(NE,NW),north=s=>y([lerp(NE[0],NW[0],s/g.L),lerp(NE[1],NW[1],s/g.L)])-.5;
    g.strip('recBlock',0,g.L,floor-1.4,floor+1.9,.04,block);g.strip('tonedBrick',0,g.L,floor+1.9,north,0,brick,24);g.courses(30,g.L,floor+2.9,325);
    const e=wall(SE,NE);e.strip('tonedBrick',0,e.L,327.5,s=>y([lerp(SE[0],NE[0],s/e.L),lerp(SE[1],NE[1],s/e.L)])-.4,0,brick,6);
  }

  // Wing by the ponds.
  {
    const W=pondWing,at=(t,s)=>[W.corner[0]+W.across[0]*t+W.along[0]*s,W.corner[1]+W.across[1]*t+W.along[1]*s],y=t=>W.crown-W.k*(t-W.peak)**2;
    barrel(at,[0,W.width],[0,W.length],y,{eave:.5,n:18});
    const lo=316,base=317.95,n=wall(at(W.width,0),at(0,0)),h=s=>y(W.width-s)-.5,tall=[317.6,320.9];
    n.strip('recBlock',0,n.L,lo,317.6,.04,block);
    n.pierced('tonedBrick',0,n.L,317.6,321.6,brick,[[2.6,4.5,...tall],[9,11,...tall],[19,20.4,...tall],[23.8,25.2,...tall],[31,32.2,317.6,320.4]]);
    n.pierced('tonedBrick',0,n.L,321.6,h,brick,[[1,12.2,322.2,323.7,8,5]],20,'plain');n.courses(0,n.L,318.6,323);
    for(const [a,z] of [[at(0,0),at(0,W.length)],[at(W.width,16),at(W.width,0)]]){
      const f=wall(a,z),hi=(f.L>20?y(0):y(W.width))-.2,count=Math.floor(f.L/4);
      f.strip('recBlock',0,f.L,lo,base,.04,block);
      f.pierced('tonedBrick',0,f.L,base,hi,brick,Array.from({length:count},(_,i)=>[(i+.5)*f.L/count-.65,(i+.5)*f.L/count+.65,318.6,320.5,1,1]));
      f.courses(0,f.L,base+.6,hi);
    }
  }

  // Flat-roofed parts between the halls.
  const parapet=([ring,top],roof)=>{cap(ring,top-roof,0x87888a);
    return ring.map((a,i)=>{const z=ring[(i+1)%ring.length],f=wall(z,a);f.strip('plain',0,f.L,top-roof,top,-.25,0xa79f91);f.box(f.L/2,top+.04,-.1,f.L+.1,.09,.42,coping);return f;});};
  {
    const top=blocks.pondCurve[1];
    parapet(blocks.pondCurve,.5).slice(0,6).forEach(f=>{
      f.strip('recBlock',0,f.L,316,317.8,.04,block);
      f.pierced('tonedBrick',0,f.L,317.8,top,brick,f.L>3?[[.3,f.L-.3,318,320.9,Math.max(1,Math.round(f.L/1.5)),3]]:[]);f.courses(0,f.L,321.8,top);
    });
    const yard=blocks.yardCurve[1];
    parapet(blocks.yardCurve,.4).slice(0,6).forEach((f,i)=>{
      f.strip('recBlock',0,f.L,316,318.2,.04,block);
      f.pierced('tonedBrick',0,f.L,318.2,yard,brick,[[.12,f.L-.12,321.9,325.4,Math.max(2,Math.round(f.L/1.45)),4]]);f.courses(0,f.L,319.2,321.7);
    });
    for(const f of parapet(blocks.middle,.35))f.strip('tonedBrick',0,f.L,325,blocks.middle[1],0,brick);
    const low=blocks.low[1],tall=[320.55,323.75],openings={1:[[1.2,2.7],[4.8,6.2]],2:[[1.4,3.4],[5.3,7.3],[11.2,13.1],[14.9,16.8]],3:[[2.8,4.4],[6.2,8.1]]};
    parapet(blocks.low,.4).forEach((f,i)=>{
      f.strip('recBlock',0,f.L,319,321.65,.02,block);
      if(i===5||i===4||i===0){f.strip('tonedBrick',0,f.L,320,low,0,brick);return;}
      const holes=openings[i].map(([l,r])=>[l,r,...tall,1,3]);
      f.pierced('tonedBrick',0,f.L,321.65,low,brick,holes.map(([l,r,,t])=>[l,r,321.66,t,1,3]));
      for(const [l,r] of holes)f.strip('pane',l,r,320.55,321.66,.045,0xc9e2e2);
      f.courses(0,f.L,322.5,low);
    });
  }
  // Tan wing: plain block, bowed parapet, five louvres and a service door.
  {
    const {u:[a,z],v:[n,s],roofs,crown,k:c,peak,vents,vent,door}=tan,y=v=>crown-c*(v-peak)**2,f=wall([a,n],[a,s]);
    f.strip('recBlock',0,f.L,320.3,x=>y(n+x),0,0xbfae90,14);
    f.strip('recBlock',0,f.L,328,x=>y(n+x),-.3,0xa89a80,14);
    for(let i=0;i<14;i++){const l=f.L*i/14,r=f.L*(i+1)/14;k.quad('plain',f.at(l,y(n+l)),f.at(r,y(n+r)),f.at(r,y(n+r),-.3),f.at(l,y(n+l),-.3),coping);}
    for(const v of vents){const m=v-n+.7,[w,lo,hi]=vent;f.strip('plain',m-w/2,m+w/2,lo,hi,.02,0x6b6f6c);near(()=>{for(let h=lo+.1;h<hi;h+=.17)f.box(m,h,.05,w,.07,.07,0xd5d1c4);});}
    f.strip('plain',door[0]-n,door[1]-n,320.6,324.05,.03,0xe6e3d9);near(()=>f.box((door[0]+door[1])/2-n,322.8,.05,.04,2.4,.03,0x8b887f));
    for(const [q,t,h] of roofs)cap([[a+.3,q],[z,q],[z,t],[a+.3,t]],h,0x808284);
    const g=wall([a,s],[z,s]),hi=y(s);
    g.strip('recBlock',0,g.L,320.5,323.4,.04,block);
    g.pierced('tonedBrick',0,g.L,323.4,hi,brick);g.courses(0,g.L,324.3,hi);g.box(g.L/2,hi+.04,-.1,g.L,.09,.42,coping);
    for(const m of [3.6,8.6])g.strip('plain',m-1.45,m+1.45,321.9,325.2,.06,0xcfc8b6);
  }

  // Block walls of the grounds with a concrete coping; steps between them.
  for(const [name,line,top] of walls54)for(let i=1;i<line.length;i++){
    const A=line[i-1],B=line[i],t=name==='yard'?.3:.42,l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=[-(B[1]-A[1])/l*t/2,(B[0]-A[0])/l*t/2];
    const side=(q,s,y)=>[q[0]+n[0]*s,y,q[1]+n[1]*s],foot=(q,s)=>world.groundAt(q[0]+n[0]*s*3,q[1]+n[1]*s*3)-.5;
    for(const s of [-1,1]){
      const [a,z]=s>0?[A,B]:[B,A],lo=[foot(a,s),foot(z,s)];
      k.quad('recBlock',side(a,s,lo[0]),side(z,s,lo[1]),side(z,s,top-.1),side(a,s,top-.1),block,1,1,(x,y)=>[x*l/1.6,(y?top:lo[x?1:0])/1.6]);
      k.quad('plain',side(a,s*1.15,top-.1),side(z,s*1.15,top-.1),side(z,s*1.15,top),side(a,s*1.15,top),coping);
    }
    k.quad('plain',side(A,1.15,top),side(B,1.15,top),side(B,-1.15,top),side(A,-1.15,top),coping);
    for(const [q,s] of [[A,-1],[B,1]])k.quad('recBlock',side(q,s,foot(q,s)),side(q,-s,foot(q,-s)),side(q,-s,top),side(q,s,top),block,1,1,(x,y)=>[x*t/1.6,y*(top-319)/1.6]);
  }
  near(()=>{for(const [x,z,a,w,n,lo,hi] of steps54){
    const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),q=(u,v,y)=>[x+c*u-s*v,y,z+s*u+c*v],rise=(hi-lo)/n;
    for(let i=0;i<n;i++){
      const v=-.34*i,y=lo+rise*(i+1)+.02;
      k.quad('plain',q(-w/2,v,y-rise-.1),q(w/2,v,y-rise-.1),q(w/2,v,y),q(-w/2,v,y),0xa9a497);
      k.quad('plain',q(-w/2,v,y),q(w/2,v,y),q(w/2,v-.36,y),q(-w/2,v-.36,y),0xc4bfb2);
    }
  }});

  // Chiller court at the foot of the east gable: brick on block, open above.
  {
    const {ring,top,floor}=chiller;
    ring.slice(0,3).forEach((a,i)=>{const f=wall(ring[i+1],a);
      f.strip('recBlock',0,f.L,floor-1.6,floor+1.75,.05,block);f.strip('tonedBrick',0,f.L,floor+1.75,top,0,brick);f.strip('tonedBrick',0,f.L,floor,top,-.35,0xa9523a);
      f.box(f.L/2,top+.05,-.18,f.L+.1,.12,.5,coping);f.courses(0,f.L,floor+2.6,top);});
    cap(ring,floor+.05,0x74777a);
    for(let i=0;i<6;i++){const f=wall([67.5,39+i*2.05],[70.5,39+i*2.05]);f.box(1.5,floor+1.6,0,2.6,3.1,1.85,0xc5c9c8);f.post(1.5,floor+3.25,0,.72,.25,0x4c5254);}
  }

  // East entrance hall. The front leans over the forecourt; its roof climbs to meet it.
  const canopy=(f,s0,s1,y,d,out)=>{
    f.box((s0+s1)/2,y+.45,d-out/2+.15,s1-s0,.95,out,white);
    const w=Math.min(s1-s0-.5,8.4),m=(s0+s1)/2,q=d+.18;
    near(()=>k.quad('recSign',f.at(m-w/2,y+.18,q),f.at(m+w/2,y+.18,q),f.at(m+w/2,y+.74,q),f.at(m-w/2,y+.74,q),0x6d7074));
  };
  const doors=(f,s0,s1,y,n,d)=>{
    const w=(s1-s0)/n;
    f.strip('recGlass',s0,s1,y+.1,y+2.95,d,0x4f8284);
    for(const h of [y+.12,y+2.2,y+2.95])f.box((s0+s1)/2,h,d+.03,s1-s0,.13,.14,teal);
    for(let i=0;i<=n;i++)f.box(s0+i*w,y+1.5,d+.03,i%2?.12:.2,2.95,.16,teal);
    near(()=>{for(let i=0;i<n;i++){f.box(s0+(i+.5)*w,y+1.02,d+.03,w,.07,.1,teal);f.box(s0+(i+(i%2?.14:.86))*w,y+1.15,d+.12,.035,.42,.05,0xc8ccca);}});
  };
  {
    const H=eastHall,[n0,n1]=H.north,[s0,s1]=H.south,y=H.floor,over=q=>[q[0]+H.lean,q[1]+H.lean*(q===n1?.05:.02)];
    const top=q=>H.top(q[0]),A=s1,B=n1,TA=over(A),TB=over(B),hiA=top(TA),hiB=top(TB);
    curtain(pt(A,y),pt(B,y),pt(TB,hiB),pt(TA,hiA),6,12,glass,(s,t)=>t<.25&&s>1/6&&s<5/6);
    const f=wall(A,B);
    doors(f,f.L/6,f.L*5/6,y,6,-.55);
    for(const s of [f.L/6,f.L*5/6])k.quad('recGlass',f.at(s,y,0),f.at(s,y,-.55),f.at(s,y+3,-.55),f.at(s,y+3,.5),glass);
    canopy(f,.7,f.L-.9,y+3.12,1.55,2.1);
    // Side walls: short on the car park side, long above the low wing.
    curtain(pt(s0,y),pt(s1,y),pt(TA,hiA),pt(s0,top(s0)),8,12);
    const start=[46,13.9],low=blocks.low[1];
    curtain(pt([75.9,17.6],y),pt([75.9,17.6],low),pt([75.9,17.6],top([75.9])),pt([75.9,17.6],y+.01),1,1,glass,()=>true);
    curtain(pt(B,y),pt([75.85,17.55],y),pt([75.85,17.55],top([75.85])),pt(TB,hiB),3,12);
    curtain(pt([75.85,17.55],low),pt(start,low),pt(start,top(start)),pt([75.85,17.55],top([75.85])),18,5);
    // Roof sheet and teal rim.
    const roof=[start,TB,TA,s0,[65,22.4],[45.8,22.4]],lid=q=>pt(q,top(q));
    k.quad('plain',lid(roof[0]),lid(roof[1]),lid(roof[2]),lid(roof[3]),0x8c8e90);k.quad('plain',lid(roof[0]),lid(roof[3]),lid(roof[4]),lid(roof[5]),0x8c8e90);
    for(const [a,b] of [[start,TB],[TB,TA],[TA,s0]]){
      const P=lid(a),Q=lid(b),up=(q,d)=>[q[0],q[1]+d,q[2]];
      k.quad('plain',up(P,-.2),up(Q,-.2),up(Q,.2),up(P,.2),teal);
      const l=Math.hypot(Q[0]-P[0],Q[2]-P[2]),o=[-(Q[2]-P[2])/l*.16,(Q[0]-P[0])/l*.16];
      const side=(q,g,d)=>[q[0]+o[0]*g,q[1]+d,q[2]+o[1]*g];
      for(const g of [-1,1])k.quad('plain',side(P,g,-.2),side(Q,g,-.2),side(Q,g,.2),side(P,g,.2),teal);
      k.quad('plain',side(P,-1,.2),side(Q,-1,.2),side(Q,1,.2),side(P,1,.2),teal);
    }
    // Inside: floor, back wall with the stair, blue columns.
    cap([[52,14.7],n1,s1,s0,[52,22.4]],y+.03,0x8f8a80);
    const back=wall([58,23],[58,15.5]);k.quad('recRoom',back.at(0,y),back.at(back.L,y),back.at(back.L,329.6),back.at(0,329.6),0xa8a295,1,1);
    for(const q of [[78,20],[78,25.4],[71.5,18.9],[71.5,25.6],[66.5,18.2]]){const g=wall([q[0]-.3,q[1]],[q[0]+.3,q[1]]);g.post(.3,(y+top(q))/2,0,.3,top(q)-y-.1,blue);}
    for(let i=0;i<14;i++){const g=wall([60.5+i*.55,20],[60.5+i*.55,22.6]);g.box(1.3,y+4.1-i*.29,0,2.6,.12,.56,0x6d6a64);}
    const mez=wall([66,19],[66,22.8]);mez.box(1.9,y+4.2,-3.6,3.8,.35,7.2,0xd8d5cc);
  }
  // West entrance hall: long leaning glass to the car park, doors at both ends.
  {
    const H=westHall,y=H.floor,hi=H.top,C=H.corner,E=H.east,W=H.west;
    const TC=[C[0]-H.endLean,C[1]+H.lean],TE=[E[0],E[1]+H.lean],TW=[W[0]-H.endLean,W[1]];
    curtain(pt(C,y),pt(E,y),pt(TE,hi),pt(TC,hi),16,11,glass,(s,t)=>t<.27&&s>13/16);
    curtain(pt(W,y),pt(C,y),pt(TC,hi),pt(TW,hi),4,11,glass,(s,t)=>t<.27);
    const f=wall(C,E),g=wall(W,C);
    doors(f,f.L*13/16,f.L-.05,y,4,.05);doors(g,.05,g.L-.05,y,4,.02);canopy(g,.2,g.L-.1,y+3.1,1.7,1.9);
    k.quad('plain',pt(TW,hi),pt(TC,hi),pt(TE,hi),pt([E[0],17.6],hi),0x8c8e90);
    k.quad('plain',pt([-19.5,18],hi-.1),pt([E[0],18],hi-.1),pt([E[0],22.8],hi-.1),pt([-10.7,22.8],hi-.1),0x8c8e90);
    for(const [a,b] of [[TW,TC],[TC,TE]])k.quad('plain',pt(a,hi-.25),pt(b,hi-.25),pt(b,hi+.2),pt(a,hi+.2),teal);
    cap([W,C,E,[E[0],17.6]],y+.03,0x8f8a80);
    const back=wall([-42.3,17.4],[-23.4,18]);k.quad('recRoom',back.at(0,y),back.at(back.L,y),back.at(back.L,hi),back.at(0,hi),0x9c978b,1,1);
    for(const u of [-44.5,-40,-35,-30,-25.5]){const c=wall([u-.3,21.6],[u+.3,21.6]);c.post(.3,(y+hi)/2,0,.3,hi-y-.1,blue);}
  }
}
