// Yard front of the Health Sciences Center; guardrails and hedge at the lot west of Evansdale Library.
// Data: params/yards66.js.
import * as T from './vendor/three.module.min.js';
import {southLoop,rowPoint,BOARD} from './stadium59.js';
import {stairTower as towerRing,terraces} from './gates60.js';
import {yard66 as Y,guardrails66,hedge66,lamp66,openings66} from './params/yards66.js';

const metal=0xaeb0aa,pale=0xd9dcda,bar=0xd6d5cc,glassy=0x8fb0ab,teal=0x2a6458,pink=0xcfbdb0,cloudy=0xc4cdc4,
  galv=0x8f979b,steel=0x5d6a73,dark=0x24282c,yellow=0xe0b135;

const near=(a,b,e)=>Math.abs(a-b)<e;
/** Which walls of the building are drawn here: 'own' entirely, 'blank' without openings, 'single' small windows. */
export function yardWall(u,v,base){
  if(u>111&&u<152.4&&v>89&&v<92&&base<355||u>119.7&&u<123.6&&v>89.2&&v<132.5&&base<356)return 'own';
  if(u>101.9&&u<111.4&&v>90&&v<124.2)return 'blank';
  return u>100&&u<153&&v>80&&v<172?'single':null;
}
/** Small square windows, four panes in a white frame. */
export function singles66({panel,beam},from,to,lo,hi){
  const n=Math.floor((to-from)/2.95);
  for(const y of Y.singles)for(let i=0;i<n;i++){
    if(y-.7<lo+.6||y+.7>hi-.5)continue;
    const x=(from+to)/2+(i-(n-1)/2)*2.95;
    pane66({panel,beam},x,y,1.36,1.3);
  }
}
function pane66({panel,beam},x,y,w,h){
  panel(2,x-w/2-.1,x+w/2+.1,y-h/2-.1,y+h/2+.1,.05,0xe6e6e1);
  panel(1,x-w/2,x+w/2,y-h/2,y+h/2,.075,0xd6dfdc);
  panel(2,x-.03,x+.03,y-h/2,y+h/2,.09,0xe6e6e1);panel(2,x-w/2,x+w/2,y-.03,y+.03,.09,0xe6e6e1);
}

export function hscYard({face,box,brick}){
  // North wall, seen from the yard: x runs west from u=152.
  {
    // The laser survey has this wall at v = 90.3, a metre in front of the mapped footprint.
    const {line:[u0,u1],step,v:front,tops:[west,east]}=Y.front;
    const skin=(p,q,lo,hi)=>{const g=face(p,q);g.panel(0,0,g.w,lo,hi,0,brick);};
    for(const [a,b,lo,hi] of [[u0,119.9,351.4,west],[119.9,step,342.4,west],[step,u1,342.4,east]])skin([b,front],[a,front],lo,hi);
    skin([u1,89.2],[u1,front],342.4,east);skin([step,89.2],[step,front],east,west);skin([u0,front],[u0,89.2],351.4,west);
    for(const [a,b,t] of [[u0,step,west],[step,u1,east]])box((a+b)/2,t+.05,(89.2+front)/2,b-a+.1,.14,front-89.1,0xc9c6bd);
    singles66(face([113.6,front],[u0,front]),.3,113.3-u0,355.2,west);
    const f=face([152,front],[113.9,front]),{panel,beam}=f,X=u=>152-u,C=Y.curtain,[y0,y1,y2,y3,y4]=C.rows;
    const rect=(a,b,lo,hi,out,color,layer=2)=>panel(layer,X(b),X(a),lo,hi,out,color);
    const line=(a,b,lo,hi)=>rect(a,b,lo,hi,.17,bar);
    // One bay: `wide` bays carry coloured panels round a cross, the others four panes.
    const bay=(a,b,wide,k,low)=>{
      const w=b-a,m=(a+b)/2,flip=k%2;
      const grid=(lo,hi)=>{rect(a,b,lo,hi,.13,k%3?0xd6e2df:0xb7c4c6,1);line(m-.025,m+.025,lo,hi);line(a,b,(lo+hi)/2-.02,(lo+hi)/2+.02);};
      const mixed=(lo,hi)=>{
        const h=(lo+hi)/2;
        rect(a,b,lo,hi,.12,flip?cloudy:pink);rect(a,a+w*.5,h,hi-.04,.14,teal);rect(b-w*.5,b,lo+.04,h,.14,teal);
        rect(m+.05,m+w*.24,h+.05,hi-.06,.14,cloudy);line(a,b,h-.02,h+.02);line(m-.02,m+.02,lo,hi);
      };
      const tall=(lo,hi)=>{
        const h=(lo+hi)/2;
        if(!wide){rect(a,b,lo,hi,.12,glassy);line(m-.025,m+.025,lo,hi);}
        else{
          rect(a,b,lo,hi,.12,flip?pink:0xdcd2c6);rect(m-.07,m+.07,lo,hi,.15,teal);
          for(const s of [-1,1])for(const t of [-1,1]){
            const e=m+s*.13,g=m+s*.43,c=h+t*.14,d=h+t*(hi-lo)*.33;
            rect(Math.min(e,g),Math.max(e,g),Math.min(c,d),Math.max(c,d),.145,flip?teal:bar);
            rect(Math.min(e,g)+.05,Math.max(e,g)-.05,Math.min(c,d)+.05,Math.max(c,d)-.05,.155,cloudy);
          }
        }
        rect(a,b,h-.06,h+.06,.16,teal);if(wide)rect(m-.14,m+.14,h-.05,h+.05,.165,0x4a2c2a);
      };
      if(!low)tall(y0,y1);
      if(!low)(wide?mixed:grid)(y1,y2);
      tall(y2,y3);(wide?mixed:grid)(y3,y4);
      for(const y of low?[y2,y3,y4]:[y0,y1,y2,y3,y4])line(a,b,y-.035,y+.035);
    };
    let right=C.to,k=0;
    while(right>C.upperFrom+.6){
      const mid=Math.max(C.upperFrom,right-C.narrow),left=Math.max(C.upperFrom,right-C.pitch);
      for(const [a,b,wide] of [[mid,right,false],[left,mid,true]]){
        if(b-a<.3)continue;
        const low=a<C.from-.2;
        bay(a,b,wide,k,low);rect(b-.045,b+.045,low?y2:y0,y4,.19,bar);
        if(!low){
          // Strip of plain windows and panels under the frame.
          const [lo,hi]=C.strip,m=(a+b)/2,h=(lo+hi)/2;
          if(wide){rect(a,b,lo,hi,.06,0xb3a798);rect(m,b,h,hi,.075,0x6f8f8b);rect(a,m,lo,h,.075,0x6f8f8b);rect(m-.07,m+.07,lo,hi,.08,0x2f5f55);}
          else rect(a,b,lo,hi,.07,0xa9b3b2,1);
          rect(m-.025,m+.025,lo,hi,.09,metal);rect(b-.04,b+.04,lo,hi,.1,metal);rect(a,b,h-.02,h+.02,.09,metal);
        }
      }
      right=left;k++;
    }
    // Projecting frame round the coloured panels.
    const frame=(u0,u1,lo,hi)=>beam(X((u0+u1)/2),(lo+hi)/2,.3,u1-u0,hi-lo,.6,metal);
    frame(C.to,C.to+.35,y0-.35,y4+.35);frame(C.from-.3,C.from,y0-.35,y2);frame(C.upperFrom-.3,C.upperFrom,y2-.3,y4+.35);
    frame(C.upperFrom-.3,C.to+.35,y4,y4+.35);frame(C.from-.3,C.to+.35,y0-.35,y0);frame(C.upperFrom-.3,C.from,y2-.3,y2);
    rect(C.upperFrom,C.from,352.25,y2-.3,.05,0x6d9f88);
    rect(C.from,C.to+.1,C.strip[0]-.12,C.strip[0],.14,metal);
    for(let i=0;i<9;i++)pane66(f,X(115.9+2.885*i),360.45,1.3,1.3);
    for(const y of Y.singles.slice(1))pane66(f,X(150.25),y,1.36,1.3);
    for(const u of [126.4,130.7,135.1,139.5])pane66(f,X(u),346.35,1.4,1.3);
  }
  // Ground storey under the east part of the canopy, with a roller door.
  {
    const f=face([152.03,91.66],[142.97,91.66]),x=152.03-148.05;
    const {panel,beam}=f;
    for(let i=0;i<8;i++)panel(2,x-1.48,x+1.48,343.2+i*.36,343.53+i*.36,.06,i%2?0xcfc9b6:0xd8d2c0);
    beam(x,346.2,.08,3.2,.16,.2,metal);
    for(const e of [-1.75,1.75])beam(x+e,344,.45,.24,1.1,.24,yellow);
  }
  // Recessed wall of the loading dock: x runs south from v=0.
  {
    const f=face([119.9,89.3],[119.9,124]),{panel,beam}=f,V=v=>v-89.3;
    const put=(a,b,lo,hi,out,color,layer=2)=>panel(layer,V(a),V(b),lo,hi,out,color);
    put(120.2,122.4,344.1,346.6,.06,0xb7b2a4);for(let i=1;i<7;i++)put(120.2,122.4,344.1+i*.36,344.13+i*.36,.07,0x8f8b80);
    put(118.6,119.7,344.1,346.45,.05,metal);put(118.7,119.6,344.15,346.35,.08,0xe4e5e1);put(118.95,119.35,345.3,346,.1,0x31414a);
    put(115.3,118.3,345.3,346.95,.05,pale);put(115.4,118.2,345.4,346.85,.07,0xe6efe9,1);for(let i=1;i<9;i++)put(115.4+i*.31,115.43+i*.31,345.4,346.85,.08,pale);
    for(const v of [113.35,110.75,108.2,103.25])pane66(f,V(v),346.3,1.05,1.25);
    const louvre=(a,b,lo,hi)=>{put(a,b,lo,hi,.05,pale);for(let y=lo+.08;y<hi-.05;y+=.13)put(a+.06,b-.06,y,y+.06,.07,0x50585c);};
    louvre(105.1,106.1,345.5,346.9);louvre(110.5,112.2,348.5,349.8);louvre(107.2,107.9,349.1,349.55);louvre(121.6,122.2,349.1,349.55);louvre(97.4,98.1,349.1,349.55);
    beam(f.w/2,351.95,-.3,f.w,.7,.5,brick);
    for(const h of [352.75,353.2])beam(f.w/2,h,-.3,f.w,.05,.05,steel);
    for(let x=.3;x<f.w;x+=2.4)beam(x,352.8,-.3,.05,.9,.05,steel);
    // Lattice screen at the north end of the dock.
    for(const [a,b,d] of [[90,102.2,2.6]]){
      beam(V((a+b)/2),345.5,d,b-a,.06,.06,0x8b8f92);beam(V((a+b)/2),346.9,d,b-a,.06,.06,0x8b8f92);beam(V((a+b)/2),344.3,d,b-a,.06,.06,0x8b8f92);
      for(let v=a;v<=b;v+=.28)beam(V(v),345.55,d,.05,2.7,.04,0xb9bcbc);
    }
    // Goods waiting on the dock.
    for(const [v,w,h,c] of [[112.2,1,1.9,0x3c4044],[109.4,1.2,1.5,0x9c958a],[106.9,1.9,1.25,0xb9bcba],[104.2,.7,1.05,0x23272b],[114.3,1.5,.9,0x2c3033]])beam(V(v),344.1+h/2,.9,w,h,.9,c);
  }
  // Dock edge: concrete face, yellow nosing and rubber bumpers.
  {
    const f=face([123.15,89.4],[123.08,132.2]),{beam}=f;
    beam(f.w/2,343.4,.03,f.w,1.35,.12,0xa9a79f);beam(f.w/2,344.07,.05,f.w,.1,.2,yellow);
    for(let v=103.5;v<130;v+=1.75)beam(v-89.4,343.78,.2,.75,.36,.24,dark);
  }
  // Steps at the south end, where a parked trailer hides the dock in the photograph (estimated).
  {
    const [a,b,c,d]=Y.steps,n=6,run=(c-a)/n,rise=(Y.dock-Y.floor)/n;
    for(let i=0;i<n;i++)box(a+(i+.5)*run,Y.dock-(i+1)*rise-.35,(b+d)/2,run+.02,.7,d-b,i%2?0xa9a79f:0xb3b1a9);
    for(const v of [b+.05,d-.05]){
      for(const u of [a+.1,c-.2])box(u,Y.dock-(u-a)/(c-a)*(Y.dock-Y.floor)+.45,v,.05,.95,.05,yellow);
      box((a+c)/2,(Y.dock+Y.floor)/2+.92,v,c-a-.2,.05,.05,yellow,0,-Math.atan2(Y.dock-Y.floor,c-a));
    }
  }
  // Upper wall behind the narrow south part of the dock.
  for(const [u0,v0,u1,v1,top] of Y.roofs){
    const w=u1-u0,d=v1-v0;
    box((u0+u1)/2,top-.08,(v0+v1)/2,w-.3,.22,d-.3,0x3f454a);
    for(const [k,e] of [[0,0],[1,.06],[2,.12]])box((u0+u1)/2,top-.05-k*.13,(v0+v1)/2,w+.1-e,.11,d+.1-e,k%2?0xc3c8c8:pale);
  }
  for(let v=93.5;v<132;v+=1.48)box(122.6,347.35,v,5.2,.16,.1,0x8b9094);
  for(const v of Y.posts){box(122.85,345.75,v,.15,3.3,.15,0x8fa0ac);box(122.85,344.85,v,.19,1.5,.19,yellow);}

  const g=Y.floor,body=([a,b,c,d,top],lo,color,grow=0)=>box((a+c)/2,(lo+top)/2,(b+d)/2,c-a+grow,top-lo,d-b+grow,color);
  // White plant shed on a red base with steps, door leaves and a railed landing.
  {
    const q=Y.shed,[a,b,c,d]=q,m=(a+c)/2;
    body(q,g+.5,0xe2e4e6);body([a,b,c,d,g+.85],g,0x8f2f33,.06);box(m,q[4]+.03,(b+d)/2,c-a+.3,.14,d-b+.3,0xcfd3d6);
    for(let v=b+.3;v<d;v+=.45)for(const u of [a-.01,c+.01])box(u,g+2.15,v,.04,2.5,.05,0xcdd1d4);
    for(let u=a+.3;u<c;u+=.45)box(u,g+2.15,d+.01,.05,2.5,.04,0xcdd1d4);
    for(const e of [-.9,0,.9])box(m+e-.3,g+1.95,d+.03,.84,2.3,.05,0xeceef0);
    box(m-.2,g+.62,d+.75,c-a-.4,.12,1.4,0x2b2e31);for(let i=0;i<3;i++)box(a-.35-i*.3,g+.5-i*.17,d+.75,.3,.06,1.2,0x2b2e31);
    for(const h of [1.15,1.65])box(m,g+h,d+1.42,c-a-.6,.05,.05,dark);for(const e of [-1.9,-.6,.7,1.9])box(m+e,g+1,d+1.42,.06,1.3,.06,dark);
    box(m+.6,g+1.45,d+1.47,1.1,.42,.03,0xe8e6de);box(c+.03,g+2.85,d-1.3,.05,.7,.8,0x8b9296);
  }
  // Generator: a pale louvred housing over a black tank.
  {
    const q=Y.generator,[a,b,c,d,top]=q,m=(a+c)/2;
    body([a-.3,b,c+.3,d+.5,g+.85],g,0x22262a);body(q,g+.85,0xcbc6b6);
    for(let i=0;i<11;i++)box(m,g+1.15+i*.3,d+.06,c-a-.3,.15,.14,0xe0dccd);
    for(let i=0;i<11;i++)box(m,g+1.03+i*.3,d+.02,c-a-.34,.11,.06,0x3a3a35);
    for(const u of [a+.08,c-.08])box(u,(g+.85+top)/2,d+.08,.16,top-g-.85,.16,0xd8d3c4);
  }
  {
    const q=Y.cabinet,[a,b,c,d,top]=q;
    body([a-.08,b,c+.08,d+.1,g+.75],g,0x23272b);body(q,g+.75,0x1e8a72);box((a+c)/2,(g+top)/2+.3,d+.01,.03,top-g-1,.04,0x136a57);box((a+c)/2,g+1.85,d+.01,c-a,.03,.04,0x136a57);
  }
  for(const q of Y.boxes)body(q,g+.3,q[5]);
  for(const q of Y.skips){
    const [a,b,c,d,top,color]=q;
    body(q,g+.18,color);box((a+c)/2,top+.01,(b+d)/2,c-a-.3,.04,d-b-.3,0x3a3632);
    for(let u=a+.3;u<c;u+=.75)for(const v of [b-.03,d+.03])box(u,(g+.25+top)/2,v,.12,top-g-.3,.08,color);
  }
  {
    const q=Y.trailer,[a,b,c,d]=q;
    body([a,b,c,d,q[4]],g+1.15,0xeceeee);for(const u of [a+1.1,a+2.3])for(const v of [b+.25,d-.25])box(u,g+.5,v,1,1,.3,0x1c1e20);
    for(const u of [a+.12,c-.12])box(u,g+2.7,d+.02,.2,3.1,.06,0xc9cdcf);box(c-2.4,g+.6,(b+d)/2,.14,1.2,2,0x33373a);
  }
  // Retaining wall of the upper terrace: brick, a roller door, pipes along its top.
  {
    const T=Y.terrace,m=(T.from+T.to)/2,w=T.to-T.from,[a,b]=T.door;
    box(m,(g-.4+T.top)/2,T.v,w,T.top-g+.4,.45,0xbfb29c);box(m,T.top+.06,T.v,w+.1,.16,.6,0xc9c6bd);
    for(let i=0;i<9;i++)box((a+b)/2,g+.2+i*.37,T.v-.25,b-a,.34,.06,i%2?0xd5d2c9:0xdedbd2);
    for(const [k,h] of [[0,-.35],[1,-.62],[2,-.89]])box(m,T.top+h,T.v-.36,w,.17,.17,k%2?0xb9bec0:0xced2d3);
    for(let u=T.from+1;u<T.to;u+=3)box(u,T.top-.62,T.v-.3,.1,.9,.2,steel);
  }
  // Glazed corridor to the next building on piers, open below.
  {
    const [a,b,c,d,lo,hi]=Y.link,rows=5,h=(hi-.3-lo)/rows;
    for(const [p,q,n] of [[[c,d],[a,d],4],[[c,b],[c,d],28]]){
      const {panel,beam,w}=face(p,q);
      for(let i=0;i<n;i++)for(let j=0;j<rows;j++)panel(1,i*w/n,(i+1)*w/n,lo+j*h,lo+(j+1)*h,.02,(i*3+j)%4?0x8fb6d2:0xa9c8dc);
      for(let i=0;i<=n;i++)beam(i*w/n,(lo+hi-.3)/2,.05,.07,hi-.3-lo,.1,0x46525b);
      for(let j=0;j<=rows;j++)beam(w/2,lo+j*h,.05,w,.07,.1,0x46525b);
    }
    box((a+c)/2,hi-.14,(b+d)/2,c-a+.2,.3,d-b+.2,0x3c4a66);box((a+c)/2,lo-.15,(b+d)/2,c-a,.3,d-b,0xb9bab4);
    for(let v=d-1;v>b;v-=7.4)box(c-.5,(g+lo)/2,v,.7,lo-g,.7,brick);
  }
  for(const [u,v] of Y.guards)box(u,g+.75,v,.15,1.5,.15,0xa5aaac);
}

/** Two-rail W-beam on posts with turned ends, following the ground. */
function guardrail(g,box,line,low){
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/(low?3.8:1.9))),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
    const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    for(let k=0;k<n;k++){
      const p=at(k/n),q=at((k+1)/n),c=at((k+.5)/n),y=g(...p),v=g(...q),tilt=Math.atan2(v-y,l/n);
      box(p[0],y+.3,p[1],.13,.85,.16,galv,yaw);
      for(const [h,w,d,color] of [[.49,.09,.11,0xa9b0b3],[.57,.1,.05,0x7f878b],[.65,.09,.11,0xb7bdc0]])box(c[0],(y+v)/2+h,c[1],l/n+.03,w,d,color,yaw,tilt);
    }
  }
  for(const [x,z] of [line[0],line.at(-1)])box(x,g(x,z)+.57,z,.3,.32,.3,0xaab1b4);
}

export function buildYards66(world,{box,post,leaf},low){
  const g=world.groundAt;
  for(const line of guardrails66)guardrail(g,box,line,low);
  for(const [i,[x,z]] of hedge66.entries()){
    const y=g(x,z),tall=2.6+1.2*((i*7)%5)/5;
    for(const [h,w] of low?[[.45,3]]:[[.22,3],[.45,3.1],[.7,2.6],[.95,1.6]])leaf(x,y+tall*h,z,w,tall*.55,w,[0x66804a,0x718b52,0x849a5c][i%3],i*1.7);
  }
  {
    const [x,z]=lamp66,y=g(x,z);
    post(x,y+.35,z,.36,.8,0xa9a59a);post(x,y+4.6,z,.08,8.6,dark);box(x,y+8.9,z,.75,.16,.42,dark);
  }
}

// South concourse of the stadium in the field coordinates of stadium59.js, elevations above sea level:
// split-face block wall under a navy ribbed band, openings to the seats, two huts and a mansard along the
// Puskar Center, parapets with a pipe rail, the two stair towers and the columns of the video board.
const DECK=337.2,LEVEL=327.35,navy='#1f3557',ochre='#d9a72c',sand='#cdbb98';
export function blockMap(){
  // Blocks of 40 by 20 cm, 8 courses by 4 in a tile of 1.6 m; the split face is a grain of narrow ribs.
  const n=128,data=new Uint8Array(n*n*4);let s=7;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    s=s*16807%2147483647;
    const joint=y%16<1||x%32<1,rib=(x%4<1?-22:x%4===2?9:0),v=Math.min(255,Math.max(0,(joint?128:222)+(joint?0:rib)+(s%23-11)));
    data.set([v,v,joint?v+6:v,255],(y*n+x)*4);
  }
  const map=new T.DataTexture(data,n,n);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=8;map.needsUpdate=true;
  return map;
}
export function concourse66(root,{batch,paint},ground){
  const {quad,box,finish}=batch(root,'South concourse'),Y=e=>e-LEVEL,at=[],uv=[],index=[];
  // Wall panel from p to q (outside on the right), with block courses in metres.
  const block=(p,q,lo,hi,hi2=hi)=>{
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),k=at.length/3;
    at.push(p[0],Y(lo),p[1],q[0],Y(lo),q[1],q[0],Y(hi2),q[1],p[0],Y(hi),p[1]);
    uv.push(0,(lo-DECK)/1.6,l/1.6,(lo-DECK)/1.6,l/1.6,(hi2-DECK)/1.6,0,(hi-DECK)/1.6);index.push(k,k+1,k+2,k,k+2,k+3);
  };
  const upright=(p,q,out,t0,t1,lo,hi,color)=>{
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l,(q[0]-p[0])/l],s=t=>[p[0]+(q[0]-p[0])*t/l+n[0]*out*side,p[1]+(q[1]-p[1])*t/l+n[1]*out*side],a=s(t0),b=s(t1);
    box((a[0]+b[0])/2,Y((lo+hi)/2),(a[1]+b[1])/2,Math.abs(t1-t0),hi-lo,.08,color,-Math.atan2(q[1]-p[1],q[0]-p[0]));
  };
  // Straight part of the wall with real recesses. Doors and passages near x = 20 and 16 are read from two
  // panoramas (about 1 m), the bays nearer the middle are estimated and mirrored.
  const openWall=z=>{
    let from=-24.5;
    for(const {x0,x1,head,deep,kind} of openings66){
      if(x0>from)block([from,z],[x0,z],DECK-.3,340.6);
      if(head<340.6)block([x0,z],[x1,z],head,340.6);
      const back=z-deep,c=(x0+x1)/2,w=x1-x0,h=Math.min(head,340.6)-DECK,tone=kind==='passage'?'#1d2126':'#b99f7c';
      for(const x of [x0,x1])block([x,back],[x,z],DECK-.1,DECK+h);
      box(c,Y(DECK+h/2),back,w,h,.06,tone);box(c,Y(DECK-.02),z-deep/2,w,.06,deep,'#aeb4b7');box(c,Y(DECK+h),z-deep/2,w,.06,deep,'#8f8672');
      if(kind==='door')box(c-Math.sign(c)*w*.18,Y(DECK+1.07),back+.06,1.05,2.14,.06,'#2b2624');
      if(kind==='bay')box(c,Y(DECK+1.35),back+.05,w-.3,2.2,.05,'#4a4540');
      from=x1;
    }
    block([from,z],[24.5,z],DECK-.3,340.6);
    for(const [x,text] of [[-18.3,'WOMEN'],[18.3,'MEN'],[-13.7,'133 | 134'],[13.7,'97 | 98']]){
      box(x,Y(340.05),z+.55,.07,.78,.95,ochre);box(x,Y(340.02),z+.53,.09,.66,.85,'#17243c');
      // The face towards the middle of the concourse and the one towards its end.
      for(const s of [-1,1])paint(root,text,.8,.32,x+s*.06,Y(340),z+.53,s*Math.PI/2,'#17243c','#f4f4f0');
    }
  };
  let side=1;
  southLoop.slice(1).forEach((b,i)=>{
    const p=rowPoint(southLoop[i],41),q=rowPoint(b,41),l=Math.hypot(q[0]-p[0],q[1]-p[1]),m=l/2;
    // The loop runs from the west corner to the east one; outwards is away from the field.
    side=Math.sign((-(q[1]-p[1]))*(p[0]+q[0])/2+(q[0]-p[0])*((p[1]+q[1])/2-60))||1;
    const straight=p[1]===q[1]&&Math.abs(p[0])<25&&Math.abs(q[0])<25;
    if(!straight)block(p,q,DECK-.3,340.6);
    else if(i===9)openWall(p[1]);
    quad([p[0],Y(340.6),p[1]],[q[0],Y(340.6),q[1]],[q[0],Y(341.5),q[1]],[p[0],Y(341.5),p[1]],navy);
    for(let t=.3;t<l;t+=.6)upright(p,q,.03,t-.025,t+.025,340.6,341.5,'#22395f');
    if(i%3===1)for(let k=0;k<5;k++)upright(p,q,.06,m-1.3,m+1.3,340.72+k*.15,340.8+k*.15,'#0b0f16');
    if(straight)return;
    const passage=[4,18].includes(i);
    if(passage)upright(p,q,.02,m-1.25,m+1.25,DECK,339.9,'#23262a');
    else if(i%2)upright(p,q,.02,l*.72-.55,l*.72+.55,DECK,339.35,'#2b2a29');
    if(passage||i%2){
      // Flag sign standing out from the wall.
      const t=passage?m-1.7:l*.72-.95,n=[-(q[1]-p[1])/l*side,(q[0]-p[0])/l*side],x=p[0]+(q[0]-p[0])*t/l+n[0]*.5,z=p[1]+(q[1]-p[1])*t/l+n[1]*.5,yaw=-Math.atan2(n[1],n[0]);
      box(x,Y(340.15),z,.9,.72,.07,ochre,yaw);box(x,Y(340.15),z,.8,.62,.09,'#17243c',yaw);
    }
  });
  // Terraces: concrete front with a rail, and the corner stairs beside them laid on the slope of the ground.
  for(const [p,q] of terraces){
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),yaw=-Math.atan2(q[1]-p[1],q[0]-p[0]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],top=p[0]<0?342.5:342.3;
    box(m[0],Y((336.4+top)/2),m[1],l,top-336.4,.35,'#cfcfc9',yaw);
    // Edge slab over the last metres, where the 1 m ground already falls away.
    const back=p[1]===q[1]?[0,-1.05]:[Math.sign(p[0])*1.05,0];
    box(m[0]+back[0],Y(top-.1),m[1]+back[1],l,.2,2.3,'#c9c9c3',yaw);
    for(const h of [.5,.85,1.15])box(m[0],Y(top+h),m[1],l,.04,.04,'#aab1b5',yaw);
    for(let t=.3;t<l;t+=1.8)box(p[0]+(q[0]-p[0])*t/l,Y(top+.58),p[1]+(q[1]-p[1])*t/l,.05,1.16,.05,'#aab1b5',yaw);
  }
  for(const s of [-1,1]){
    const x0=60.6,x1=74.1,z0=86,z1=99.4,n=26,y=(x,z)=>ground(s*x,z),run=(z1-z0)/n;
    for(let i=0;i<n;i++){const z=z0+(i+.5)*run;for(const [a,b] of [[x0,(x0+x1)/2],[(x0+x1)/2,x1]])box(s*(a+b)/2,y((a+b)/2,z)-.02,z,b-a,.16,run+.02,i%2?'#b9bab5':'#c3c4bf');}
    for(const x of [63.5,66.9,70.3])for(let i=0;i<8;i++){
      const a=z0+.5+i*1.6,b=a+1.6,p=y(x,a),q=y(x,b);
      box(s*x,p+.5,a,.05,1,.05,'#a4acb1');for(const h of [0,.06])quad([s*x-.03,p+.95+h,a],[s*x+.03,p+.95+h,a],[s*x+.03,q+.95+h,b],[s*x-.03,q+.95+h,b],'#a4acb1');
    }
  }
  // Two block huts with navy metal hoods at the ends of the Puskar Center, seen from the concourse; the
  // hoods are level with its roof in the laser survey. Between them runs a brown metal mansard.
  for(const s of [-1,1]){
    const [a,b]=s<0?[-27.3,-18.8]:[18.8,26.6],m=(a+b)/2,w=b-a,front=112.9,back=115.3,eave=339.52;
    box(m,Y(339.93),113.95,w+.55,.82,2.9,navy);box(m,Y(340.38),113.95,w+.65,.08,3,'#1c3157');
    for(let x=a-.2;x<b+.25;x+=.34)box(x,Y(339.93),112.49,.04,.8,.03,'#16294a');
    for(const x of [a,b])block([x,front],[x,back],DECK-.3,eave);
    block([a,back],[b,back],DECK-.3,eave);
    if(s>0){
      block([a,front],[b,front],DECK-.3,eave);
      for(const [x,d] of [[24.98,1.85],[22.47,.85],[20.32,1.85]]){
        box(x,Y(DECK+1.08),front-.02,d+.12,2.18,.06,'#3f362f');
        for(const e of d>1?[-d/4,d/4]:[0])box(x+e,Y(DECK+1.06),front-.05,d>1?d/2-.02:d,2.1,.05,'#50463d');
        box(x+(d>1?.1:d/2-.12),Y(DECK+1),front-.1,.06,.12,.06,'#b9bcbd');
      }
      // It stands over the service yard on concrete.
      box(m+2,Y(332.4),113.95,w-4,9.2,2.5,'#a8a598');
    }else{
      const pier=(c,d)=>{for(const [p,q] of [[[c,front],[d,front]],[[c,113.9],[c,front]],[[d,front],[d,113.9]]])block(p,q,DECK-.3,eave);};
      pier(a,a+.55);pier(-23.6,-22.5);pier(-21.3,-20.2);
      // Open corner with a low counter, the glazed door of the ATM room and a plain return.
      block([a,113.75],[-23.6,113.75],DECK-.3,338.15);box(-25.3,Y(338.2),113.9,3.5,.1,.55,'#a9a08c');box(-25.3,Y(338.9),115.2,3.4,1.3,.06,'#b08d62');
      box(-25.2,Y(339),115.1,1.3,.8,.1,'#17191b');
      box(-21.9,Y(338.35),113.1,1.2,2.3,.05,'#8fa3a6');for(const e of [-.57,0,.57])box(-21.9+e,Y(338.35),113.06,.07,2.3,.07,'#39332d');box(-21.9,Y(339.3),113.06,1.2,.08,.07,'#39332d');
      box(-19.5,Y(338.35),113.5,1.4,2.3,.06,'#4b4138');
      box(-22.3,Y(339.95),112.3,.07,.72,.95,ochre);box(-22.3,Y(339.95),112.3,.09,.62,.85,'#17243c');
      for(const e of [-1,1])paint(root,'ATM',.8,.4,-22.3+e*.06,Y(339.95),112.3,e*Math.PI/2,'#17243c','#f4f4f0');
    }
    // Picket gate in the gap beside the hut.
    const g=s<0?-27.62:27;
    for(let e=-.3;e<=.31;e+=.12)box(g+e,Y(338.25),113.05,.035,2.1,.035,'#15181b');
    for(const h of [337.45,339.1])box(g,Y(h),113.05,.72,.05,.05,'#15181b');
  }
  {
    const [a,b]=[-18.8,18.8],l=b-a;
    box(0,Y(DECK+.45),112.75,l,1.4,.5,'#b7aa90');box(0,Y(338.3),112.62,l,.12,.3,'#3c332c');
    quad([a,Y(338.3),112.62],[b,Y(338.3),112.62],[b,Y(340.1),113.05],[a,Y(340.1),113.05],'#8a7c6a');
    for(let x=a+.35;x<b;x+=.72)quad([x-.05,Y(338.3),112.55],[x+.05,Y(338.3),112.55],[x+.05,Y(340.1),112.98],[x-.05,Y(340.1),112.98],'#41372f');
    box(0,Y(340.22),113.3,l,.3,.75,'#4b4037');box(0,Y(340.39),113.3,l,.05,.85,'#6b5f52');
  }
  // Columns of the video board: thick round shafts on flanged bases that stand in the yards.
  for(const s of [-1,1]){
    const tube=(r,lo,hi,color)=>{
      const n=20,p=(i,y)=>[s*BOARD.x+Math.cos(i*Math.PI*2/n)*r,Y(y),BOARD.z+Math.sin(i*Math.PI*2/n)*r];
      for(let i=0;i<n;i++){quad(p(i,lo),p(i,hi),p(i+1,hi),p(i+1,lo),color);quad(p(i,hi),[s*BOARD.x,Y(hi),BOARD.z],[s*BOARD.x,Y(hi),BOARD.z],p(i+1,hi),color);}
    };
    tube(1.28,327.5,338.45,'#202b40');tube(1.4,338.45,338.62,'#26334a');tube(.98,338.62,352.6,'#1d2b47');tube(.5,352.6,355.5,'#1d2b47');
    for(let i=0;i<8;i++){const t=i*Math.PI/4+.2;box(s*BOARD.x+Math.cos(t)*1.13,Y(338.95),BOARD.z+Math.sin(t)*1.13,.3,.66,.06,'#26334a',-t);}
  }
  for(let x=-25;x<27;x+=4.6)box(x,Y(DECK+.035),111.55,4.1,.03,.32,'#4a403a');
  // Parapets over the yards, a drain in front of them and a rail on brackets.
  for(const s of [-1,1]){
    const from=s<0?28:27.4,to=57.3,m=s*(from+to)/2,w=to-from;
    box(m,Y(DECK+.5),112.3,w,1.2,.3,'#b3a78f');box(m,Y(DECK+1.13),112.3,w,.07,.36,'#c2b8a2');
    box(m,Y(DECK+1.32),112.12,w,.06,.06,'#c9cdd0');
    for(let x=from+.6;x<to;x+=2.2)box(s*x,Y(DECK+1.22),112.14,.06,.2,.1,'#aeb3b6');
    for(let x=from+1;x<to-4;x+=4.6)box(s*(x+2),Y(DECK+.035),111.55,4.1,.03,.32,'#4a403a');
    box(s*from,Y(DECK+.5),113.3,.3,1.2,1.9,'#b3a78f');box(s*(from+.16),Y(DECK+1.32),113.1,.06,.06,1.9,'#c9cdd0');
    // Stair tower: block walls under a navy metal roof that falls away from the concourse.
    const ring=towerRing.map(([x,z])=>[s*x,z]),top=z=>341.1-(z-112.3)*.42,o=ring.map(([x,z])=>[x,Y(top(z)),z]);
    ring.forEach((p,i)=>{const q=ring[(i+1)%5];block(p,q,DECK-.3,top(p[1]),top(q[1]));});
    const grow=([x,y,z],e)=>[x+Math.sign(x-s*47.5)*.3,y+e,z+(z<115?-.35:.25)];
    for(const e of [.02,.3]){const [a,b,c,d,f]=o.map(p=>grow(p,e));quad(a,b,c,d,navy);quad(a,d,f,f,navy);}
    o.forEach((p,i)=>{const q=o[(i+1)%5],[a,b,c,d]=[grow(p,.02),grow(q,.02),grow(q,.3),grow(p,.3)];quad(a,b,c,d,'#1c3157');});
    box(s*47.4,Y(338.35),112.2,1.2,2.3,.12,'#5a5047');
  }
  finish();
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(at,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(index);geometry.computeVertexNormals();
  const walls=new T.Mesh(geometry,new T.MeshLambertMaterial({map:blockMap(),color:sand,side:T.DoubleSide}));
  walls.name='South concourse block walls';walls.castShadow=walls.receiveShadow=true;root.add(walls);
}
