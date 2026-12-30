import {alley as q,bank,south,northWall} from './params/high16.js';
import {high485} from './params/front-yard.js';

const ink='#1f2020',ash='#8f9290',porcelain='#dfded4',steel='#54575c',wood='#816047',gold='#f4c44b';
const half=Math.PI/2;

export function highDetails({at,base,bar,box,post,band,mast,bin,lantern,lamps,panel,low}){
  const frame=(p,a)=>{
    const o=base(p),v=(u,h,d=0)=>at(at(o,a,u,h),a+half,d);
    return [v,(u,h,d,l,t,w,c)=>box(...v(u,h,d),l,t,w,c,-a)];
  };
  // The two heads on opposite sides share a mast and night batch.
  const h=q.top-base(q.lamp)[1],head=base(q.lamp,h);
  mast(q.lamp,h+.1,.085,ink);
  for(const [k,r] of [[.14,.174],[.24,.119],[h-.36,.116],[h-.2,.106]])band(base(q.lamp),k,r,ink);
  for(const n of [1,-1]){
    const t=at(head,q.angle,n*.86);
    bar(head,t,.066,ink);
    box(...t,.73,.139,.36,ash,-q.angle);
    box(...at(t,q.angle,.045*n,.065),.52,.052,.3,porcelain,-q.angle);
    lamps.push([at(t,q.angle,.097*n,-.116),q.angle,.43,.097,.287]);
  }
  for(const [foot,peak,r] of [[q.wood,q.cap,.139],[q.head,q.peak,.119]]){
    const y=base(foot)[1],height=peak-y;
    if(foot===q.wood){
      mast(foot,height,r,wood);
      const o=base(foot,height-.42);
      box(...o,.26,.51,.226,'#666765');
      box(...at(o,2.15,.09),.06,.37,.19,ink);
      for(const k of [-.18,.11])band(o,k,.213);
      bar(base(foot,.1),o,.04,ink);
    }else{
      // The road overlaps the surveyed pole foot. Preserve just the upper
      // attachment outside the eave, keeping the open lane clear below.
      const o=base(foot,6.37);
      post(...base(foot,(height+6.37)/2),r,height-6.37,wood);
      for(const k of [0,.95]){
        const u=at(o,0,0,k);
        bar(u,at(u,.56,1.04),.081,steel);
        bar(u,at(u,.56,.94,.49),.043,steel);
      }
    }
    for(const b of [.36,.59,.79])band(base(foot,height),-b,r+.022,steel);
  }
  // Two service heads and separate vertical conduits on 506's side.
  for(const [site,rise] of [[q.feed,6.22],[q.riser,5.74]]){
    const [v,B]=frame(site,.578);
    B(0,rise,0,.2,.19,.34,ash);
    B(0,1.91,.032,.399,.584,.242,'#aea99f');
    B(0,1.91,.16,.318,.49,.026,steel);
    bar(v(0,2.13),v(0,rise),.062,ash);
    bar(v(0,.01),v(0,1.63),.066,ash);
    for(const k of [.78,2.62,3.92,rise-.45])B(0,k,-.064,.105,.074,.204,steel);
    B(.077,1.93,.186,.038,.115,.052,porcelain);
    B(-.031,2.042,.178,.115,.055,.011,gold);
  }
  // The payment machine is behind the service lane, not in a parking space.
  const [pay,B]=frame(q.meter,2.134),navy='#18477d';
  B(0,.039,0,2.053,.169,1.04,'#bbb6a9');
  B(0,.859,0,.41,1.56,.377,steel);
  B(0,1.39,.011,.45,.74,.396,ash);
  B(0,1.405,.221,.332,.605,.038,ink);
  B(0,1.549,.246,.25,.102,.036,'#bcc796');
  B(0,1.246,.246,.179,.065,.036,porcelain);
  if(!low)for(let i=0;i<12;i++)
    B((i%4-1.5)*.052,1.436-(i>>2)*.049,.251,.033,.035,.037,i>9?gold:ash);
  for(const s of [-.773,.773]){
    bar(pay(s,.1),pay(s,2.71),.09,porcelain);
    panel('P',pay(s,2.64,.062),3.705,.43,.319,navy,'white');
    panel('PAY HERE|UPON ARRIVAL',pay(s,2.36,.062),3.705,.43,.216,porcelain,navy);
  }
  B(0,2.161,.034,1.92,.122,.84,porcelain);
  B(0,2.062,.398,1.72,.097,.064,'#c79853');
  bin(q.bin);
  for(const [i,pt] of q.bay.entries()){
    mast(pt,2.2,.045,ink);
    panel(i?'COMPACT|CAR|ONLY':'P',base(pt,2.037),2.13,.398,.572,porcelain,navy);
    box(...base(pt,.98),.462,.108,.054,porcelain,-.56);
  }
  // Wesley's rear court. Depth increases into the alley.
  const [rack,R]=frame(bank.center,bank.angle);
  R(0,.232,.48,2.47,.58,.97,'#aca395');
  R(0,.567,.48,2.51,.1,1.014,steel);
  for(const [u,e] of bank.pipes){
    const bottom=rack(u,.63,.58),knee=rack(u,e,.58),tip=rack(u,e+.27,.37);
    bar(bottom,knee,.131,porcelain);
    bar(knee,tip,.139,porcelain);
    bar(tip,rack(u,e+.27,.19),.132,porcelain);
    band(knee,-.179,.092,ash);
    band(bottom,.051,.089,steel);
  }
  for(const u of [-.94,.87]){
    R(u,3.66,.11,.19,.332,.264,porcelain);
    bar(rack(u,.58,.32),rack(u,3.11,.32),.093,ink);
    bar(rack(u,3.11,.32),rack(u,3.44,.124),.081,ink);
    bar(rack(u,3.18),rack(u,3.18,.72),.047,ash);
    bar(rack(u,2.78),rack(u,3.17,.62),.04,ash);
  }
  for(const u of [-.96,.96])R(u,1.173,.336,.048,.042,.736,steel);
  R(0,1.173,.702,1.972,.046,.062,steel);
  panel('NO PARKING|CHURCH STAFF',rack(1.927,1.07,.06),bank.angle+half,1.11,.386,'#ac9982',ink);
  for(const p of bank.lanterns){
    const rise=280.72-base(p)[1];
    lantern(p,2.14+rise);
  }

  // Thin freestanding posts outside the lower CVS wing.
  bin(south.bin);
  lantern(south.lamp,4.28);
  for(const [i,p] of south.meters.entries()){
    const [v,F]=frame(p,south.angle);
    mast(p,1.23,.038,ink);
    for(const u of [-.098,.098]){
      F(u,1.257,0,.18,.286,.155,steel);
      post(...v(u,1.41),.098,.067,ink);
      F(u,1.314,.081,.153,.077,.025,'#b8c855');
      F(u,1.211,.084,.092,.026,.027,ink);
    }
    if(i){
      bar(v(0,1.4),v(0,2.86),.051,ink);
      panel('NO|PARKING',v(0,2.58,.049),south.angle+half,.317,.462,porcelain,'#b2362d');
    }
  }
  // Hanging basket on the south lamp. The one on 485 is already in high485.js.
  const basket=base(south.lamp,south.basket);
  post(...basket,.258,.252,'#7a4d35');
  band(basket,.115,.301,ink);
  for(let i=0;i<(low?8:19);i++){
    const a=i*2.4,k=at(basket,a,.34,.18),tip=at(k,a,.047,-.16-.19*Math.sin(i*.82));
    const col=i%2?'#627c24':'#4b612d';
    bar(at(basket,a,.06,.11),k,.119,col);
    bar(k,tip,.088,col);
    if(i%3===0)post(...at(k,0,0,.062),.06,.054,i%2?'#a64261':porcelain);
  }
  // Side conduit, twin camera bracket and meter ring on 485.
  const [facade,F]=frame(south.shop,south.front),[x,y]=south.security;
  const wires=[[-.057,.51,-3.76],[-.057,4.42,-3.76],[-.057,4.53,-3.61],[-.057,3.96,.072],[x,3.96,.069],[x,y,.069]];
  for(let i=1;i<wires.length;i++)bar(facade(...wires[i-1]),facade(...wires[i]),.041,ink);
  F(x,y,.065,.183,.293,.168,ash);
  for(const s of [-1,1]){
    const a=facade(x,y+.098*s,.18),b=at(a,south.front+half+.65*s,.23,-.065);
    bar(a,b,.102,porcelain);
    bar(b,at(b,south.front+half+.65*s,.033,-.011),.084,ink);
  }
  const [u,v]=high485.lamps[1];
  const m=facade(u,0,v),dy=base([m[0],m[2]])[1]-m[1];
  const ring=i=>facade(u+.155*Math.cos(i*Math.PI/8),dy+.54+.155*Math.sin(i*Math.PI/8),v);
  for(let i=0;i<16;i++)bar(ring(i),ring(i+1),.028,ink);
  const {hook,height,cleat,corner}=northWall;
  const contact=base(hook,height);
  box(...contact,.253,.129,.232,ash);
  const [pole,clamp]=frame(northWall.band,bank.angle);
  clamp(0,2.26,0,.155,.274,.212,porcelain);
  clamp(0,2.217,-.123,.094,.073,.069,steel);
  bar(pole(0,2.32),pole(0,6.04),.029,ash);
  bar(pole(0,6.04),contact,.031,ink);
  const tie=(p,y)=>[p[0],y,p[1]];
  for(const p of [cleat,corner])box(...tie(p,290.4),.096,.133,.204,ash,-2.15);
  const tip=tie(cleat,290.4),root=tie(corner,290.4),mid=root.map((v,i)=>(v+tip[i])/2);
  mid[1]-=.062;
  bar(root,mid,.019,ink);
  bar(mid,tip,.019,ink);
}
