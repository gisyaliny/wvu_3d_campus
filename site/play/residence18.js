import {townhomes,seneca,axes,grantFlights,grantCourt} from './params/residence18.js';

const ivory=0xece7da,ink=0x2a3035,stone=0xaca396,brick=0xc9a29a,rail=0xe6e6e4;
const siding=[0x506d87,0x9dabb7,0xbdb9a9,0x858d70,0xc6c7c5,0x657891];
export function residence18(b,world,k,paint){
  const row=townhomes[b.id],tower=b.id===seneca.id;
  if(!row&&!tower)return false;
  const ground=world.groundAt;
  const slab=(f,l,r,y,t,d,tint,key='plain',uv=null)=>{
    if(t<=y||r<=l)return;
    const p=f.point;
    k.quad(key,p(l,y,d),p(r,y,d),p(r,t,d),p(l,t,d),tint,(r-l)/1.71,(t-y)/1.93,uv);
  };
  // Windows are cut into four wall strips, with deep jambs and an inset pane.
  function opening(f,l,r,bottom,top,lo,hi,y,t,key,tone,d,style,trim,bar=true){
    slab(f,l,r,bottom,y,d,tone,key);slab(f,l,r,t,top,d,tone,key);
    slab(f,l,lo,y,t,d,tone,key);slab(f,hi,r,y,t,d,tone,key);
    const p=f.point,F=d+.026,B=d-.132;
    for(const a of [lo,hi]){
      k.quad('plain',p(a,y,F),p(a,t,F),p(a,t,B),p(a,y,B),stone);
      slab(f,a-.052,a+.052,y-.05,t+.05,F,trim);
    }
    for(const a of [y,t]){
      k.quad('plain',p(lo,a,F),p(hi,a,F),p(hi,a,B),p(lo,a,B),stone);
      slab(f,lo-.05,hi+.05,a-.047,a+.047,F,trim);
    }
    slab(f,lo,hi,y,t,B,0xe3ebed,'pane',k.windowUV(style));
    if(bar)slab(f,lo,hi,(y+t)/2-.022,(y+t)/2+.022,B+.05,trim);
  }
  function lamp(f,u,d){
    const [x,,z]=f.point(u,0,d),y=ground(x,z);
    for(const [r,h,H,c] of [[.21,-.19,.18,ink],[.13,.18,.6,ink],[.062,.6,3.45,ink],[.142,3.38,3.56,ink],
      [.187,3.56,4.04,0xece4c5],[.251,4.04,4.115,ink],[.17,4.115,4.23,ink],[.06,4.23,4.35,ink]]){
      f.post(u,y+(h+H)/2,d,r,H-h,c);
    }
    for(const side of [-1,1])f.box(u+side*.177,y+3.8,d,.033,.49,.042,ink);
  }
  if(tower){
    const {top,crown,cap,upper,storeys}=seneca,fh=(top-upper)/storeys;
    k.roof(b.ring,top,0x848888);k.roof(cap,crown,0x878a8c);
    for(let j=0;j<4;j++){
      const f=k.edge(cap,j);slab(f,-f.width/2,f.width/2,top,crown,0,0x795951,'brick');
      f.box(0,crown,0,f.width+.16,.16,.21,ink);
    }
    for(let j=0;j<b.ring.length;j++){
      const f=k.edge(b.ring,j),w=f.width,a=w/2;
      const east=seneca.east[j],corner=[16,25,27,34,47].includes(j);
      const dark=[18,22,29,38,49,53,6].includes(j),south=j>=27&&j<=34;
      const bottom=b.base-2;
      slab(f,-a,a,bottom,upper,0,stone);
      if(w>.88)f.box(0,upper-.29,.055,w+.035,.57,.235,0xb7afa3);
      const n=east?.length??(w<2.1?0:Math.floor((w+.6)/2.94));
      if(!n){slab(f,-a,a,upper,top,0,brick,'brick');continue;}
      const bays=east?east.map(t=>t*w-a):Array.from({length:n},(_,i)=>w*(i+.5)/n-a);
      for(let i=0;i<n;i++){
        const u=bays[i],l=i?(u+bays[i-1])/2:-a,r=i<n-1?(u+bays[i+1])/2:a;
        const middle=east&&i>=2&&i<6;
        const width=Math.min((u-l)*1.89,(r-u)*1.89,middle?1.03:dark?.92:1.18);
        for(let floor=0;floor<storeys;floor++){
          const y=upper+floor*fh;
          const band=dark||middle&&floor!==2||east&&floor>=4&&i<2||corner&&floor>1;
          const tone=band?(dark?0x53545a:floor>5?0xa8aba9:0xbac2c7):brick;
          opening(f,l,r,y,y+fh,u-width/2,u+width/2,y+.83,y+2.42,band?'siding':'brick',tone,0,4,ivory);
          if(!middle&&w>5&&i%3===1)slab(f,l+.108,l+.359,y+1.16,y+1.33,.02,ink);
        }
      }
      f.box(0,top-.13,0,w+.02,.26,.29,0xacafb1);
      const grade=u=>{const [x,,z]=f.point(u,0,.19);return ground(x,z)};
      const sill=south?295.45:Math.min(298.67,Math.max(295.15,grade(0)+.22));
      const front=east||j===16||j===25||j===27;
      if(!front){
        slab(f,-a,a,seneca.brickBreak-12.25,upper-.6,.024,brick,'brick');
        if(!south&&w>5)for(let u=-a+1.66;u<a-.89;u+=3.33)
          slab(f,u-.69,u+.69,298.51,300.17,.042,0xe0e2de,'pane',k.windowUV(1));
        continue;
      }
      const street=j===27||j===25;
      const count=east?4:street?Math.max(1,Math.round(w/3.47)):2;
      const span=w/count;
      for(let i=0;i<count;i++){
        const l=-a+i*span,r=l+span,u=(l+r)/2,margin=street?.08:.53;
        const door=(j===16&&i===0)||(j===24&&i===3);
        const s=door?grade(u)+.09:sill;
        slab(f,l,r,sill+.29,upper-.61,.028,brick,'brick');
        slab(f,l+margin,r-margin,s,upper-.68,.061,0xbac8ce,'pane',k.windowUV(3));
        for(let m=0;m<=3;m++)f.box(l+margin+(span-2*margin)*m/3,(s+upper-.68)/2,.105,.077,upper-.68-s,.115,ink);
        for(const y of [s+.075,s+1.13,s+2.22,upper-1.39,upper-.692])
          f.box(u,y,.1,span-2*margin+.1,.086,.137,ink);
        if(!street&&!door){
          for(let m=0;m<8;m++)slab(f,l+margin,r-margin,upper-1.31+m*.076,upper-1.27+m*.076,.09,ink);
          f.box(l+.16,300.3,.165,.123,.76,.22,0xfff0d5);
        }
        if(door)for(const side of [-1,1])f.box(u+.15*side,s+1.12,.237,.051,.61,.081,ivory);
      }
      if(street){
        f.box(0,299.67,.79,w+.11,.23,1.68,ink);
        for(const side of [-1,1])f.box(side*a*.68,300.34,.78,.065,1.99,.074,ink,.19);
      }
      if(j===20){
        const map=paint(768,96,(c,W,H)=>{
          c.fillStyle='#b7afa3';c.fillRect(0,0,W,H);c.textAlign='center';
          c.fillStyle='#4e4944';c.font='bold 56px Georgia';c.fillText('SENECA HALL',W*.5,68,W-28);
        });
        k.layer('senecaName',{map});
        const p=f.point;
        k.quad('senecaName',p(6.66,upper-.545,.18),p(2.31,upper-.545,.18),
          p(2.31,upper-.053,.18),p(6.66,upper-.053,.18),0xffffff);
      }
    }
    for(const [i,u,w] of seneca.planterRuns){
      const f=k.edge(b.ring,i),N=16;
      for(let j=0;j<N;j++){
        const x=u+w*((j+.5)/N-.5),[a,,b]=f.point(x,0,1.38),y=ground(a,b);
        f.box(x,y-.11,1.65,w/N+.024,.37,1.6,0xb7a693);
        f.box(x,y+.13,2.37,w/N+.015,.48,.196,0xbcaf99);
        if(j%3===1)for(let m=-1;m<=1;m++)f.post(x+.216*m,y+.29,1.61+.174*m,.289,.55+.14*Math.cos(j+m),m?0x647842:0x596536);
      }
    }
    for(const [x,z] of seneca.lights)lamp(k.edge([[x-.5,z],[x+.5,z]],0),0,0);
    return true;
  }
  const frame=axes(row),w=frame.w,z=row.depth;
  const f=k.edge([row.a,row.b],0).sub(-w/2,0),p=f.point;
  const flights=grantFlights(row);
  function stairs(st,fp){
    const {u,start,run,count,y,half,court}=st,end=start+run*count;
    const toe=ground(...st.frame.point(u,end)),rise=(y-toe)/count;
    const shade=court?0x9d9a98:0x9f7359;
    const railing=court?0x758084:rail;
    for(let i=0;i<count;i++){
      const d=start+(i+.5)*run,h=y-i*rise;
      fp.box(u,h-.102,d,half*2,.205,run+.018,shade);
      fp.box(u,h-rise/2-.034,d+run*.5,half*2+.014,rise+.008,.041,court?stone:ivory);
      fp.box(u,h-.014,d+run*.5,half*2+.027,.041,.088,shade);
      for(const s of [-1,1]){
        fp.box(u+s*half,h+.418,d,.048,.923,.044,railing);
        fp.box(u+s*half,h+.443,d-run*.44,.034,.897,.038,railing);
      }
    }
    for(const side of [-half,half]){
      const a=fp.sub(u+side,start,-Math.PI/2);
      for(const h of [-.158,.126,.93])
        a.box((end-start)/2,(y+toe)/2+h,0,Math.hypot(end-start,y-toe)+.1,.076,.092,railing,-Math.atan2(y-toe,end-start));
      for(const d of [start,end])fp.box(u+side,(d===start?y:toe)+.45,d,.093,1.12,.095,railing);
    }
  }
  for(const [i,st] of flights.entries()){
    const l=row.bays[i],r=row.bays[i+1],u=(l+r)/2,W=r-l;
    const y=st.y,hi=row.eave[i],peak=row.ridge[i];
    const ridge=-6.38;
    // Each roof steps with the grade. Close the gables at the party walls.
    for(const [d,H] of [[.29,hi],[-z-.28,peak-(z-6.38)*.548]]){
      k.quad('slate',p(l,H,d),p(r,H,d),p(r,peak,ridge),p(l,peak,ridge),0x927d71,W/2.4,2.7);
      f.box(u,H-.07,d,W+.01,.162,.205,ivory);
    }
    f.box(u,peak,ridge,W+.03,.116,.25,ink);
    for(const x of [l,r]){
      const q=d=>p(x,hi-.26,d);
      k.tri('siding',q(0),p(x,peak,ridge),q(-z),0xb6b3a9,[0,0],[2.8,1.65],[5,0]);
      for(const [d,H] of [[0,hi],[-z,peak-(z-6.38)*.548]]){
        k.tri('plain',q(d),p(x,H,d),p(x,peak,ridge),0xa89e89);
      }
    }
    for(const side of [false,true]){
      const face=side?f.sub(r,-z,Math.PI):f.sub(l,0);
      slab(face,0,W,285,y+.04,0,stone);
      slab(face,-.015,W+.015,285,side?peak-(z-6.38)*.548:hi,-.16,0x696d69);
      const paneW=(W-.06)/4;
      const eave=side?peak-(z-6.38)*.548:hi;
      for(let j=0;j<4;j++){
        const L=.03+j*paneW,R=L+paneW,U=(L+R)/2;
        for(let m=0;m<3;m++){
          const base=y+m*(eave-y)/3,top=y+(m+1)*(eave-y)/3;
          const tint=siding[(i*2+Math.floor(j/2)+(m?2:0))%siding.length];
          const door=m===0&&!side&&(j===1||j===2);
          const center=door?W/2+(j===1?-.645:.645):U;
          const depth=!side&&m>0&&j===(i%2?0:3)?.145:0;
          opening(face,L,R,base,top,center-.492,center+.492,
            door?y+.039:base+.804,door?y+2.136:top-.423,'siding',tint,depth,4,ivory);
          if(door){
            face.box(center,y+1.087,.021,.96,2.095,.097,0xe4e1dc);
            for(const d of [-.2,0,.2])face.box(center+d,y+1.842,.08,.143,.24,.025,ink);
            face.box(center+.343,y+1.04,.131,.081,.086,.109,ink);
          }
        }
      }
      face.box(.014,(y+eave)*.5,.083,.108,eave-y,.27,rail);
      face.box(W/2,(y+eave)*.5,.062,.077,eave-y,.204,ivory);
      face.box(W/2,y+(eave-y)/3,.066,W,.145,.184,ivory);
    }
    // Canopy and front stoop serving the paired entrances.
    f.box(u,y-.65,.73,2.82,1.3,1.48,0x998267);
    f.box(u,y-.047,.74,2.94,.11,1.48,stone);
    const canopy=f.sub(u,.62,-Math.PI/2);
    canopy.box(0,y+2.374,0,1.45,.108,3.15,0x524743,-.245);
    f.box(u,y+2.18,1.322,3.19,.115,.098,ivory);
    for(const s of [-1,1]){
      f.box(u+s*1.29,y+.921,.73,.065,.079,1.52,rail);
      for(let j=0;j<=7;j++)f.box(u+s*1.29,y+.45,.17*j+.14,.047,.914,.049,rail);
      const x=u+s*2.59,[A,,B]=p(x,0,.56),Y=ground(A,B)+(row.turf?.37:.041);
      f.box(x,Y+.41,.56,.76,.77,.68,0x40484a);
      f.post(x,Y+.817,.56,.289,.062,ink);
      for(let v=0;v<6;v++)f.box(x,Y+.175+v*.093,.914,.682,.033,.024,ink);
    }
    stairs(st,f);
  }
  for(const [side,i] of [[false,0],[true,4]]){
    const F=side?f.sub(w,0,Math.PI/2):f.sub(0,-z,-Math.PI/2);
    for(let m=0;m<3;m++)for(let j=0;j<3;j++){
      const L=j*z/3,R=L+z/3,u=(L+R)/2,h=row.porch[i]+m*2.76;
      opening(F,L,R,m?h:285,m<2?h+2.76:row.eave[i]-.25,u-.46,u+.46,h+.81,h+2.23,'siding',m?0xb4b3a6:0x586e7c,0,4,ivory);
    }
  }
  // Graded sidewalk and yellow curb parallel to Grant, with spur walks at the stoops.
  const at=(x,d,h)=>p(x,ground(...frame.point(x,d))+h,d);
  const curb=u=>row.curb[0]+(row.curb[1]-row.curb[0])*u/w;
  const grass=row.turf;
  // The north row has raised turf either side of the stairs. The south
  // row has a stone apron. Exclude the access paths from the planting.
  for(let t=0;t<Math.ceil(w);t++){
    const a=t,b=Math.min(t+1,w),D=curb(a),E=curb(b);
    for(const [left,right,h,color] of [[-1.71,-.16,.127,0xb5b2aa],[-.16,.015,.146,0xeab343]]){
      k.quad('plain',at(a,D+left,h),at(a,D+right,h),at(b,E+right,h),at(b,E+left,h),color);
    }
    for(const d of [0,1,2,3]){
      const A=Math.min(d+1,D-1.72),B=Math.min(d+1,E-1.72);
      const H=q=>.053+(grass?Math.max(0,1-q/3.5)*.47:0);
      if(flights.some(s=>a<s.u+1.13&&b>s.u-1.13))continue;
      k.quad('plain',at(a,d,H(d)),at(a,A,H(A)),at(b,B,H(B)),at(b,d,H(d)),
        grass?(t%3?0x728344:0x6f8141):0xb0a594);
    }
  }
  for(const s of flights){
    const a=s.u-.95,b=s.u+.95,d=s.start+s.run*s.count;
    k.quad('plain',at(a,d,.046),at(b,d,.046),at(b,curb(b)-1.69,.076),at(a,curb(a)-1.69,.076),0xc2beb5);
  }
  for(const u of row.lamps)lamp(f,u,curb(u)-1.45);
  if(row.mail){
    const x=row.mail,y=ground(...frame.point(x,row.mailDepth)),d=row.mailDepth;
    for(const v of [-.77,0,.77]){
      f.box(x+v,y+.68,d,.118,1.49,.135,stone);
      f.box(x+v,y+1.03,d,.762,1.19,.465,0xab9f8c);
      for(let i=0;i<6;i++)for(const s of [-1,1]){
        f.box(x+v+s*.181,y+.55+i*.179,d+.25,.344,.165,.037,0xd0c3ae);
        f.box(x+v+s*.109,y+.55+i*.179,d+.282,.065,.021,.019,ink);
      }
    }
    const st=grantCourt,{point,w}=st.frame,fp=k.edge([point(0,0),point(w,0)],0).sub(-w/2,0);
    stairs(st,fp);
    fp.box(st.u,st.y-.84,-5.75,2*st.half,1.68,8.5,stone);
    for(const side of [-1,1]){
      const a=st.u+side*st.half;
      fp.box(a,st.y+.91,-5.75,.068,.074,8.5,0x73787c);
      for(let i=0;i<40;i++)fp.box(a,st.y+.453,-1.6-i*.211,.05,.922,.056,0x73787c);
    }
    const end=u=>{const [x,z]=point(u,-13);return fp.point(u,ground(x,z)+.056,-13)};
    const l=st.u-st.half,r=st.u+st.half;
    k.quad('plain',end(l),end(r),fp.point(r,st.y,-10),fp.point(l,st.y,-10),stone);
  }
  return true;
}
