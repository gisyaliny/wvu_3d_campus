// Ticket office, offices, hillside walls and the WVU Medicine building round the ballpark in Granville.
// Data: params/ballpark71.js. Facade layouts follow photographs taken from a distance; window counts are estimates.
import * as T from './vendor/three.module.min.js';
import {solid62} from './evansdale62.js';
import {masonry} from './corner68.js';
import {walls71,behind,LEDGE,stairs71,fences71,gate71,lamps71,lights71,flags71,shrubs71,tables71,trucks71,meadow71,bushes71,plant71,base71} from './params/ballpark71.js';

const pale=0xccd4d8,dark=0x2b3036,base=0x5b4239,glassTint=0xc3d4dc,white=0xe7e8e4,medBrick=0x9f6e5d,ballBrick=0x9a7162,concrete=0xc4beb1,navy='#1b3a72';

/** Outer walls cut round panels and windows. `face` lays out one side as seen from outside: u runs from the viewer's left. */
function shell(k,ring,lo,top,{tint,roof,coping=white,parapet=.45,mat='tonedBrick',face}){
  const turn=ring.reduce((s,[a,b],i)=>{const [u,v]=ring.at(i-1);return s+u*b-a*v;},0);
  if(turn<0)ring=ring.slice().reverse();
  k.roof(ring,top-parapet,roof);
  ring.forEach((_,i)=>{
    const f=k.edge(ring,i),w=f.width,p=(u,y,d=0)=>f.point(w/2-u,y,d),out=f.point(0,0,1),o=f.point(0,0,0),nx=out[0]-o[0],nz=out[2]-o[2];
    const cells=[],later=[];
    const pane=(a,b,y,t,d,color,m='plain')=>k.quad(m,p(b,y,d),p(a,y,d),p(a,t,d),p(b,t,d),color,(b-a)/1.4,(t-y)/1.5,m==='pane'?k.windowUV(4):null);
    const api={w,nx,nz,side:Math.abs(nx)>Math.abs(nz)?nx>0?'e':'w':nz>0?'s':'n',p,
      box:(u,y,d,a,h,l,c)=>f.box(w/2-u,y,d,a,h,l,c),
      zone:(a,b,y,t,color,m='plain')=>cells.push({a:Math.max(0,a),b:Math.min(w,b),y,t,color,m}),
      win(a,b,y,t,n=1,rows=1,frame=dark){
        if(a<.05||b>w-.05||b-a<.2||t>top)return;
        cells.push({a,b,y,t,hole:true});
        later.push(()=>{
          const D=-.16;
          for(let j=0;j<n;j++)for(let r=0;r<rows;r++)pane(a+(b-a)*j/n,a+(b-a)*(j+1)/n,y+(t-y)*r/rows,y+(t-y)*(r+1)/rows,D,glassTint,'pane');
          for(let j=0;j<=n;j++){const u=a+(b-a)*j/n;pane(Math.max(a,u-.035),Math.min(b,u+.035),y,t,D+.04,frame);}
          for(let r=0;r<=rows;r++){const v=y+(t-y)*r/rows;pane(a,b,Math.max(y,v-.035),Math.min(t,v+.035),D+.045,frame);}
          for(const u of [a,b])k.quad('plain',p(u,y,D),p(u,y),p(u,t),p(u,t,D),frame);
          for(const v of [y,t])k.quad('plain',p(a,v,D),p(a,v),p(b,v),p(b,v,D),v===y?0xb9b4a8:frame);
        });
      },
      door(u,width,y,h,color=0x59636b){cells.push({a:u-width/2,b:u+width/2,y,t:y+h,color,m:'plain'});later.push(()=>{f.box(w/2-u,y+h+.06,.04,width+.2,.12,.14,dark);f.box(w/2-u+width*.32,y+1.05,.05,.05,.3,.06,0xd6d2c6);});}};
    face?.(api);
    const xs=[...new Set([0,w,...cells.flatMap(c=>[c.a,c.b])])].sort((a,b)=>a-b),ys=[...new Set([lo,top,...cells.flatMap(c=>[c.y,c.t])])].filter(y=>y>=lo&&y<=top).sort((a,b)=>a-b);
    const wall={color:tint,m:mat};
    for(let j=1;j<ys.length;j++){
      const y=(ys[j-1]+ys[j])/2;let from=0,was=null;
      for(let i=1;i<=xs.length;i++){
        const u=i<xs.length&&(xs[i-1]+xs[i])/2;
        const c=i<xs.length?cells.findLast(c=>c.a<u&&c.b>u&&c.y<y&&c.t>y)??wall:null;
        if(c===was)continue;
        if(was&&!was.hole)pane(from,xs[i-1],ys[j-1],ys[j],0,was.color,was.m);
        was=c;from=xs[i-1];
      }
    }
    later.forEach(f=>f());
    f.box(0,top+.04,-.14,w+.06,.14,.42,coping);
  });
}
/** Text on a wall, upright for a viewer outside. */
function words(k,paint,f,u,y,w,h,text,bg,ink){
  if(!paint)return;
  const key='b71'+text;
  k.layer(key,{map:paint(768,Math.round(768*h/w),g=>{const H=768*h/w;g.fillStyle=bg;g.fillRect(0,0,768,H);g.font=`bold ${Math.round(H*.62)}px Arial`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;g.fillText(text,384,H*.53,720);})});
  k.quad(key,f.p(u-w/2,y-h/2,.09),f.p(u+w/2,y-h/2,.09),f.p(u+w/2,y+h/2,.09),f.p(u-w/2,y+h/2,.09),0xffffff);
}

// Brick with a dark foot; grey metal bays hold ribbons of glass, narrow windows stand in the brick.
function medical(f,y,floors,bays,narrow=[]){
  const H=4.45;
  f.zone(0,f.w,y-2,y+.95,base,'tonedBrick');
  for(const [a,b] of bays){
    const n=Math.max(1,Math.round((b-a-.8)/1.75)),top=y+floors*H-(floors>1?.95:.6);
    f.zone(a,b,y+.95,top,pale);
    for(let q=0;q<floors;q++)f.win(a+.4,b-.4,y+H*q+(q?1:1.05),y+H*q+3.35,n,1,0x6b757c);
    for(let q=1;q<floors;q++)f.zone(a,b,y+H*q-.12,y+H*q,0x98a3aa);
  }
  for(const u of narrow)for(let q=0;q<floors;q++)f.win(u-.45,u+.45,y+H*q+1.1,y+H*q+3.35,1,1);
}
const roofWhite=0xe4e6e3,gravel=0xa3978a;
const halls={
  hospital_1:f=>{
    if(f.side==='e')medical(f,base71,3,[[10.5,26.5]],[1.6,3.2,29.2]);
    if(f.side==='n'){medical(f,base71,3,[[6,20],[34,48]],[2,4,23.2,30.8,50]);f.win(24.6,29.4,base71+.1,base71+12,4,7,0x7d878d);}
    if(f.side==='s')medical(f,base71,3,[[18,32]],[36,39,42,45]);
  },
  hospital_2:f=>{f.zone(0,f.w,base71-2,base71+.95,base,'tonedBrick');if(f.side==='e'||f.side==='n')f.win(1,f.w-1,base71+1,base71+12.8,f.side==='e'?2:4,7,0x7d878d);},
  hospital_3:f=>{if(f.side==='e')f.win(.5,f.w-.5,base71+.2,base71+12.4,5,8,0x8d979c);},
  hospital_4:f=>{if(f.side==='e')medical(f,base71,3,[[5,21],[26,37]],[2,23.5,39.3]);if(f.side==='s'){for(const u of [3,7,11])for(const q of [1,2])f.win(u-.5,u+.5,base71+4.45*q+1.1,base71+4.45*q+3.3);}},
  hospital_5:f=>{f.zone(0,f.w,base71-2,base71+.95,base,'tonedBrick');if(f.side==='e'){f.door(5,3.2,base71,3.3,0x8d9498);f.door(10.5,3.2,base71,3.3,0x8d9498);f.door(16,1.1,base71,2.3);}},
  hospital_6:f=>{if(f.side==='e')medical(f,base71,2,[[7,24],[29,40]],[2,4,26.5,42.5]);if(f.side==='s')medical(f,base71,2,[],[3,6,9]);},
  way_1292975267:f=>{const y=base71;f.zone(0,f.w,y-2,y+.8,base,'tonedBrick');if(f.side==='s'){f.door(4,3,y,3,0x8d9498);f.door(9,3,y,3,0x8d9498);}if(f.side==='e')f.door(f.w/2,1.1,y,2.3);},
};
const gate=355.8,terrace=361.1;
Object.assign(halls,{
  // Ticket office: service side with a wide door towards the lot, counters and sign on the higher block.
  ballpark_8:f=>{
    if(f.side==='s'){f.door(4.6,3.4,gate,3.1,0x30363c);f.door(8.4,1,gate,2.3);f.win(10.4,12.2,gate+1.1,gate+2.5,2);f.win(13.4,15.2,gate+1.1,gate+2.5,2);}
    if(f.side==='n'){f.win(3,5,gate+1.4,gate+2.9,2);f.win(8,10,gate+1.4,gate+2.9,2);f.door(13,1,gate+.1,2.3);}
  },
  ballpark_9:(f,k,paint)=>{
    const y=357.15;
    if(f.side==='s'){f.win(.6,2.2,y+1,y+2.3);f.win(2.9,4.5,y+1,y+2.3);f.box(f.w/2,y+.93,.16,4.4,.08,.4,concrete);f.box(f.w/2,y+2.75,.55,4.7,.14,1.1,dark);words(k,paint,f,f.w/2,361.9,4.2,1.35,'BALLPARK',navy,'#f2f2ec');words(k,paint,f,f.w/2,y+3.2,2.6,.5,'TICKETS','#15243f','#e7b02c');}
    if(f.side==='e'){f.win(1,2.7,y+1,y+2.3);f.win(3.4,5.1,y+1,y+2.3);f.box(3.05,y+.93,.16,4.5,.08,.4,concrete);f.door(6.9,1,y,2.2);}
    if(f.side==='w')words(k,paint,f,f.w/2,362.15,5,1.5,'BALLPARK',navy,'#f2f2ec');
  },
  ballpark_10:(f,k,paint)=>{if(f.side==='n')words(k,paint,f,f.w/2,364.7,4.2,1.7,'PARTY DECK','#1d4e8c','#f2f2ec');else if(f.side==='e'){f.door(2,1,361.9,2.3,0x9aa1a5);f.win(4,8,363,364.5,3);f.box(6,362.95,.2,4.3,.08,.45,concrete);}else if(f.side==='s')f.door(4,2,361.2,2.4,0x9aa1a5);},
  ballpark_11:()=>{},
  ballpark_1:f=>{
    if(f.side==='e')for(let i=0;i<5;i++){const u=4+i*6.4;f.door(u,3.6,363.25,1.55,0x394149);f.box(u,363.2,.2,3.9,.08,.5,concrete);f.box(u,365.05,.5,4.2,.1,1.1,0x2f3b52);}
    if(f.side==='w')for(let i=0;i<5;i++)f.zone(3.5+i*6.5,4.3+i*6.5,364,364.35,0x6b6f72);
  },
  ballpark_2:f=>{for(const y of [366.2,370])if(f.side==='e')f.win(1,f.w-1,y,y+1.9,3);if(f.side==='s')for(const y of [362.3,366.4,370.1])f.door(f.w/2,1,y,2.2,0x8d9498);},
  ballpark_3:f=>{if(f.side==='s'){f.door(3,1,362.1,2.3);f.door(10.5,1,362.1,2.3);f.win(5,8.5,363.1,364.7,3);}},
  // Offices. Upper storey opens onto the terrace; the lower one looks at the drive and the parking lot.
  ballpark_4:f=>{if(f.side==='w')for(let u=5;u<f.w-3;u+=5.5)f.win(u,u+1.3,f.w>20?359.3:358.9,360.4,1);},
  ballpark_5:f=>{
    const y=terrace+.15;
    if(f.side==='n'){f.win(1.2,13.4,y+.15,y+2.75,8,1,0x3a4046);f.box(7.3,y+3.05,1.7,12.9,.16,3.4,0x3b4046);for(const u of [16.5,21,24.2,31.5])f.win(u,u+1.5,y+.9,y+2.6,2);f.win(27.4,29.4,y,y+2.5,2);f.win(3,5,357,358.7,2);f.win(7,9,357,358.7,2);}
    if(f.side==='e'){f.win(2,3.4,y+.8,y+2.5,2);f.win(8.8,11.6,y+.8,y+2.5,4);f.win(3,4.4,357,358.6,2);f.door(9,1,356,2.3);}
    if(f.side==='w')f.win(4,7,y+.8,y+2.5,4);
  },
  ballpark_6:f=>{
    const y=356;
    if(f.side==='e'){f.zone(f.w*.42,f.w,y-1,361.2,0xe4e5e2);f.win(f.w-5.2,f.w-2.2,y,y+2.9,3);for(const d of [7,8.3,9.6])f.win(f.w-d-.7,f.w-d,y+1,y+2,1);f.box(f.w-3.7,y+3.1,.5,3.8,.14,1.2,dark);f.win(1.5,2.9,y+1,y+2.7,2);f.win(4.5,5.9,y+1,y+2.7,2);}
    if(f.side==='s')for(let u=2.5;u<f.w-3;u+=4.6)f.win(u,u+1.4,y+1,y+2.7,2);
    if(f.side==='w')for(let u=3;u<f.w-3;u+=5)f.win(u,u+1.4,y+1,y+2.7,2);
  },
  // Training hall: brick ends and piers, blue-grey glazed bays between them along the practice turf.
  ballpark_7:f=>{
    const y=355.8;
    if(f.side==='e')for(const [a,b] of [[6,27],[32,53]]){f.zone(a,b,y-1,y+6,0x8397a5);f.win(a+.5,b-.5,y+.5,y+3.4,12,1,0x59666f);f.zone(a,b,y+3.7,y+3.95,0xe2e6e6);}
    if(f.side==='w')for(const [a,b] of [[5,26],[31,52]]){f.zone(a,b,y-1,y+6,0x8397a5);f.win(a+.5,b-.5,y+4,y+5.5,12,1,0x59666f);}
    if(f.side==='n'){f.door(5,3.4,y,3.4,0x4c5459);f.win(9,15,y+3.8,y+5.2,5);}
    if(f.side==='s'){f.door(4,1.1,y,2.3);f.win(7,13,y+3.8,y+5.2,5);}
  },
  // Hotel across the street: tan brick, green middle part, four rows of windows.
  way_898543990:(f,k,paint,b)=>{
    const y=b.base,H=3.45,long=f.w>30;
    f.zone(0,f.w,y-2,y+3.5,0xb08a68,'tonedBrick');
    if(long)f.zone(f.w*.5,f.w*.72,y-2,y+b.height,0x7f9478);
    for(let q=0;q<4;q++)for(let u=2;u<f.w-2.4;u+=long?3.55:4.2)f.win(u,u+1.45,y+H*q+.85,y+H*q+2.55,2);
    if(long)words(k,paint,f,f.w*.42,y+13.6,7,.9,'COURTYARD','#5d4a3a','#f2efe6');
  },
  // Furniture store: beige stucco, tan stone middle with its own parapet, dark shop windows under metal awnings.
  way_898543992:(f,k,paint,b)=>{
    const y=b.base;
    f.zone(0,f.w,y+b.height-.9,y+b.height,0xa89a80);
    if(f.w<60)return;
    const m=f.w/2;f.zone(m-9,m+9,y-2,y+b.height,0xa88a63,'stone');
    for(let u=5;u<f.w-8;u+=8.2)if(Math.abs(u+2.2-m)>11){f.win(u,u+4.4,y+.5,y+3.4,3);f.box(u+2.2,y+3.7,.5,5,.12,1,0x54493d);}
    f.win(m-4,m+4,y+.1,y+4,5,2);f.box(m,y+b.height+.5,-.5,18,1.6,1.4,0xa88a63);
    words(k,paint,f,m,y+5.6,8,1.1,'FURNITURE','#a88a63','#3a2f25');
  },
  way_1535120791:(f,k,paint,b)=>{const y=b.base;if(f.w>7){f.zone(.5,f.w-.5,y+.6,y+b.height-.8,0x9aa7af);f.win(1,f.w-1,y+.8,y+3.2,Math.max(2,Math.round(f.w/1.8)));f.win(1,f.w-1,y+4,y+6.2,Math.max(2,Math.round(f.w/1.8)));}},
});
const looks={way_898543990:{tint:0xc69c72,roof:0x4b5058,coping:0xd8cdb8},way_898543992:{tint:0xd3c7ae,mat:'stucco',roof:0x43494f,coping:0xb9ab90},way_1535120791:{tint:0xc3c8ca,mat:'plain',roof:0xe3e5e2}};
export const detailed71=Object.keys(halls);
export function hall71(b,world,k,paint){
  const face=halls[b.id];if(!face)return false;
  const lo=Math.min(b.base,...b.ring.map(p=>world.groundAt(...p)))-1.5,med=b.id.startsWith('hospital')||b.id==='way_1292975267';
  const look=looks[b.id]??(med?{tint:medBrick,roof:roofWhite}:b.id==='ballpark_7'?{tint:ballBrick,roof:0x87939b}:{tint:ballBrick,roof:gravel,coping:0x494b4e});
  shell(k,b.ring,lo,b.base+b.height,{...look,face:f=>face(f,k,paint,b)});
  return true;
}

export function buildBallpark71(scene,world,{box,post,leaf},low){
  const g=world.groundAt,S=solid62(low),soft=solid62(low),{quad,tube,extrude}=S,brick=masonry(scene,'Ballpark / retaining walls'),mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
  const meshes=[];   // black chain link: [p, q, foot, foot, height]
  const fence=(line,h,at)=>{for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/2.4));for(let j=0;j<n;j++){
    const a=mix(p,q,j/n),b=mix(p,q,(j+1)/n),y=at?at(a):g(a[0],a[1]),z=at?at(b):g(b[0],b[1]);post(a[0],y+h/2,a[1],.035,h,0x1d2125);tube([a[0],y+h,a[1]],[b[0],z+h,b[1]],.025,0x1d2125);meshes.push([a,b,y,z,h]);}}};
  // Walls with a coping, the surface right behind them, and rails where people walk.
  for(const {line,strip,color,rail} of walls71){
    const cap=behind(line,.35),inner=behind(line,LEDGE+.35);
    for(let i=1;i<line.length;i++){
      const n=Math.max(1,Math.round(Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1])/1.2));
      for(let j=0;j<n;j++){
        const [p,q]=[j/n,(j+1)/n].map(t=>mix(line[i-1],line[i],t)),[c,d]=[j/n,(j+1)/n].map(t=>mix(cap[i-1],cap[i],t)),[e,f]=[j/n,(j+1)/n].map(t=>mix(inner[i-1],inner[i],t));
        brick.panel(p,q,Math.min(g(p[0],p[1]),g(q[0],q[1]))-.9,p[2]+.18,color,undefined,q[2]+.18);
        const v=(r,y)=>[r[0],y,r[1]],soil=strip==='soil';
        soft.quad(v(d,q[2]+.2),v(c,p[2]+.2),v(p,p[2]+.2),v(q,q[2]+.2),0xd2ccbe);quad(v(p,p[2]+.02),v(q,q[2]+.02),v(q,q[2]+.2),v(p,p[2]+.2),0xd2ccbe);quad(v(c,p[2]-.05),v(d,q[2]-.05),v(d,q[2]+.2),v(c,p[2]+.2),0xbdb7a9);
        soft.quad(v(f,g(f[0],f[1])+.05),v(e,g(e[0],e[1])+.05),v(c,p[2]+.05),v(d,q[2]+.05),soil?0x75804a:0xaba69c);
      }
    }
    if(rail)fence(behind(line,.18),1.1,p=>p[2]+.2);
  }
  // Stairs to the bullpen in two flights.
  {
    const {from:p,to:q,half,flights}=stairs71,l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],yaw=-Math.atan2(d[1],d[0]);
    const slab=(a,b,y)=>{const m=(a+b)/2*l,x=p[0]+d[0]*m,z=p[1]+d[1]*m,lo=355.2;box(x,(y+lo)/2,z,(b-a)*l+.01,y-lo,half*2,concrete,yaw);};
    for(const [a,b,top,foot] of flights){const n=Math.round((top-foot)/.165);for(let i=0;i<n;i++)slab(a+(b-a)*i/n,a+(b-a)*(i+1)/n,top-(top-foot)*(i+1)/n+.03);}
    slab(flights[0][1],flights[1][0],flights[0][3]+.03);
    for(const s of [-1,1]){const P=(t,y)=>[p[0]+d[0]*t*l-d[1]*s*(half-.1),y,p[1]+d[1]*t*l+d[0]*s*(half-.1)];for(const [a,b,top,foot] of flights){tube(P(a,top+.95),P(b,foot+.95),.025,0x1d2125);for(let i=0;i<=4;i++){const y=top+(foot-top)*i/4,t=a+(b-a)*i/4;tube(P(t,y),P(t,y+.95),.02,0x1d2125);}}}
  }
  fences71.forEach(([line,h])=>fence(line,h));
  // Gate A between the ticket office and the street.
  {
    const {ring,under,top,posts}=gate71;extrude(ring,under,top,0x41464c,0x5c5852);
    for(const [x,z] of posts){const y=g(x,z);box(x,(y+under)/2,z,.55,under-y,.55,0x9a5a43,0);}
    const z=-918.2;for(let i=0;i<4;i++){const x=-3443.4+i*1.2,y=g(x,z);box(x,y+.55,z,.16,1.1,.7,0x8b9399,0);if(i<3)tube([x+.1,y+.85,z],[x+.75,y+.85,z],.02,0xc4c9cc);}
  }
  // Open steel stair tower beside the press box.
  {
    const [x0,z0,x1,z1]=[-3611.8,-966.4,-3606.4,-961.4],lo=g(-3609,-964);
    for(const x of [x0,x1])for(const z of [z0,z1])box(x,(lo+373.7)/2,z,.28,373.7-lo,.28,0x8d9498,0);
    box((x0+x1)/2,373.85,(z0+z1)/2,6.8,.35,6.2,0xcac5b8,0);
    for(const y of [366.1,369.9]){box((x0+x1)/2,y,z0+1.1,5.4,.18,2.2,0x9aa0a3,0);tube([x0,y+1,z0+2.2],[x1,y+1,z0+2.2],.03,0x8d9498);}
    [[362.3,366.1],[366.1,369.9]].forEach(([a,b],i)=>{for(const o of [0,1.2])tube([i?x1:x0,a,z1-.4-o],[i?x0:x1,b,z1-.4-o],.09,0x8d9498);for(let j=1;j<16;j++){const t=j/16,x=i?x1+(x0-x1)*t:x0+(x1-x0)*t;box(x,a+(b-a)*t+.05,z1-1,.3,.04,1.2,0xa9aeb0,0);}});
  }
  for(const [x0,z0,x1,z1,y,top] of plant71)box((x0+x1)/2,(y+top)/2,(z0+z1)/2,x1-x0,top-y,z1-z0,0xd3d6d4,0);
  for(const [x,z,w,d,y,h] of [[-3565.5,-837.2,6,3,360.7,2],[-3591.5,-869,2.6,4,361.1,1.8]])box(x,y+h/2,z,w,h,d,0xe6e8e6,.15);
  // Steel canopy on brick piers in front of the rehabilitation centre.
  {
    const y=g(-3716,-744);for(const x of [-3721,-3716.4,-3711.8])for(const z of [-745.4,-741]){box(x,y+1.1,z,.95,2.2,.95,0x9c5a42,0);post(x,y+3.1,z,.13,1.9,0xc6cbcd);}
    extrude([[-3722,-747.4],[-3710.6,-747.4],[-3710.6,-740],[-3722,-740]],y+4.05,y+4.3,0xd9dcdb,0xc3c8c9);
  }
  for(const [x,z] of lamps71){const y=g(x,z);post(x,y+.2,z,.14,.4,0x23282d);post(x,y+2.1,z,.055,4.2,0x23282d);post(x,y+4.3,z,.3,.1,0x23282d);post(x,y+4.1,z,.2,.3,0xf0e9d2);}
  for(const [x,z] of lights71){const y=g(x,z);post(x,y+.4,z,.3,.9,concrete);post(x,y+4.8,z,.09,8.2,0x555b60);for(const s of [-1,1])box(x+s*.6,y+8.9,z,.8,.14,.36,0x555b60,0);}
  flags71.forEach(([x,z,i])=>{const y=g(x,z);post(x,y+5.5,z,.06,11,0xe2e5e6);quad([x,y+9.5,z],[x+1.9,y+9.3,z+.4],[x+1.9,y+10.5,z+.4],[x,y+10.7,z],[0xe0aa2c,0xb8434a,0x1b2f5c][i]);});
  // Short pole that holds the net behind the left-field fence.
  post(-3498.6,361.2,-976.4,.16,9,0x9aa1a5);
  for(const [x,z] of tables71){const y=g(x,z);post(x,y+.38,z,.06,.76,0x23282d);post(x,y+.77,z,.55,.05,0x23282d);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;post(x+.85*Math.cos(a),y+.24,z+.85*Math.sin(a),.2,.46,0x23282d);}}
  for(const [x,z,l,w,h,yaw,c] of trucks71){const y=g(x,z);box(x,y+.95+(h-.95)/2,z,l,h-.95,w,c,yaw);box(x,y+.7,z,l*.96,.3,w*.8,0x2a2d30,yaw);const a=l>w?yaw:yaw+Math.PI/2,L=Math.max(l,w),W=Math.min(l,w);for(const t of [-.36,-.26,.34])for(const s of [-1,1])box(x+Math.cos(a)*L*t+Math.sin(a)*s*(W/2-.2),y+.45,z-Math.sin(a)*L*t+Math.cos(a)*s*(W/2-.2),.9,.9,.3,0x1c1e20,a);}
  // Round clipped shrubs, bushes along the track, flowering slope.
  shrubs71.forEach(([x,z],i)=>{const y=g(x,z);for(let j=0;j<(low?3:6);j++)leaf(x+.22*Math.cos(j*2.1),y+.42+.16*(j%3),z+.22*Math.sin(j*2.1),1.05,.8,1,[0x49602f,0x566f37,0x3f5529][(i+j)%3],j*1.05);});
  bushes71.forEach(([x,z,t],i)=>{const y=g(x,z);for(let j=0;j<(low?4:9);j++)leaf(x+.7*Math.cos(j*2.4),y+.5+.28*(j%4),z+.7*Math.sin(j*2.4),1.5,1.15,1.3,[[0x6f8a3e,0x8a4a33,0x9a8438],[0x56733a,0x67823e,0x4b6632],[0x8b7a3c,0x6f8a3e,0xa2543a]][t][j%3],i+j*.9);});
  for(const [x,z,t] of meadow71(low)){const y=g(x,z);leaf(x,y+.2,z,.95,.5,.8,t===0?0xe3a9c4:t===1?0xd7c9d9:t===2?0x86a04c:0x9aa851,x*3+z);if(t<2)leaf(x+.35,y+.28,z+.3,.6,.35,.5,0xeab6ce,x+z);}
  soft.mesh(scene,'Ballpark / paving behind walls');scene.children.at(-1).castShadow=false;S.mesh(scene,'Ballpark / terrace and fences');brick.finish();
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=32;const c=canvas.getContext('2d');c.strokeStyle='#15181b';c.lineWidth=3.2;c.beginPath();c.moveTo(0,0);c.lineTo(32,32);c.moveTo(32,0);c.lineTo(0,32);c.stroke();
  const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;
  const pos=[],uv=[];let s=0;
  for(const [a,b,y,z,h] of meshes){const e=s+Math.hypot(b[0]-a[0],b[1]-a[1]);for(const [r,u,v,t] of [[a,s,y,0],[b,e,z,0],[b,e,z+h,h],[a,s,y,0],[b,e,z+h,h],[a,s,y+h,h]]){pos.push(r[0],v,r[1]);uv.push(u*6,t*6);}s=e;}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide}));m.name='Ballpark / chain link';scene.add(m);
}
