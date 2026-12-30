import {notices,yard} from './front-yard.js';
import {high485 as P} from './params/front-yard.js';

export function highStreetFront(k,f,world,paint,low){
  const width=f.width,m=width/2,ink=0x29262a,rail=0x363638,lip=0xc5a574;
  const at=(u,h,d)=>f.point(m-u,h,d);
  const box=(u,h,d,w,t,l,c,angle=0)=>f.box(m-u,h,d,w,t,l,c,angle);
  const post=(u,h,d,r,t,c)=>f.post(m-u,h,d,r,t,c);
  const sign=notices(k,paint),frame={at,box};
  const {arch,roof,storeTop,split}=P;
  const {ground,bed}=yard(frame,world,k);
  function panel(key,l,r,b,t,d,c,uv){
    k.quad(key,at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d),c,1,1,uv);
  }
  // Use the small procedural tan masonry atlas shared with the opposite shop.
  function wall(l,r,b,t){
    const n=Math.ceil((r-l)/5);
    for(let i=0;i<n;i++)panel('frontSigns',l+(r-l)*i/n,l+(r-l)*(i+1)/n,b,t,0,
      0xffeaba,(u,v)=>[.002+u*(r-l)/n*.066,.004+v*(t-b)*.025]);
  }
  function glass(l,r,b,t,n,rows,d=-.087){
    const x=(l+r)/2;
    panel('pane',l,r,b,t,d,0xd1d7d4,k.windowUV(4));
    for(let i=0;i<=n;i++)box(l+(r-l)*i/n,(b+t)/2,d+.03,.064,t-b,.13,ink);
    for(let i=0;i<=rows;i++)box(x,b+(t-b)*i/rows,d+.038,r-l,.077,.13,ink);
  }
  function fan(x,y,rad,rise,d){
    const path=(i,s=1)=>at(x+rad*s*Math.cos(i*Math.PI/16),y+rise*s*Math.sin(i*Math.PI/16),d);
    for(let i=0;i<16;i++){
      k.tri('plain',at(x,y,d),path(i),path(i+1),0x43434a);
      k.quad('plain',path(i),path(i+1),path(i+1,1.25),path(i,1.25),i%2?lip:0xd4b789);
    }
    box(x,y+rise+.061,d+.05,.165,.226,.13,lip);
  }
  function balcony(x,w,b,d){
    box(x,b-.087,d/2,w+.22,.174,d+.14,rail);
    box(x,b+.95,d,w,.078,.084,ink);
    box(x,b+.128,d,w,.075,.082,rail);
    const n=Math.ceil(w/.13);
    for(let j=0;j<=n;j++)box(x-w/2+w*j/n,b+.49,d,.032,.946,.044,ink);
    for(const a of [-1,1]){
      box(x+w*.5*a,b+.95,d/2,.064,.073,d,ink);
      box(x+w*.41*a,b-.26,d*.47,.126,.41,d*.77,rail);
    }
  }
  // Recessed upper gallery spans two storeys, between three piers.
  const L=arch-1.04,R=arch+1.04;
  wall(0,L,low,split);wall(R,width,low,split);
  panel('plain',L,R,low,roof,-1.07,0x584334);
  for(const a of [L,R]){
    k.quad('plain',at(a,low,0),at(a,low,-1.07),at(a,roof,-1.07),at(a,roof,0),lip);
    box(a,(roof+low)/2,.058,.203,roof-low,.217,lip);
  }
  box(arch,ground(arch,.07)-.052,-.47,2.05,.13,1.19,lip);
  for(const [a,b,n] of P.panes){
    const y=ground((a+b)/2,.1)+P.displaySill;
    const top=a<arch?P.displayHead:storeTop;
    glass(a,b,y,top,n,4,.043);
    if(a<arch){
      panel('plain',a,b,low,y,.025,0xd1bfa3);
      for(let i=0;i<4;i++)for(let j=0;j<n;j++){
        const dx=(b-a)/n,dh=(top-y)/4;
        panel('plain',a+j*dx,a+(j+1)*dx,y+i*dh,y+(i+1)*dh,.054,
          [0xd6c6a6,0xe2d5bd,0xcabca3,0xdbcdb7][(i+3*j)%4]);
      }
    }
    box((a+b)/2,y-.061,.08,b-a+.12,.14,.226,rail);
  }
  for(const [a,b,t] of [[.63,6.69,P.displayHead],[9.88,width-.3,storeTop]]){
    panel('plain',a,b,t,split-.16,.056,0xc5a685);
    box((a+b)/2,t,.115,b-a,.084,.116,ink);
  }
  for(const a of [.34,R+.33]){
    box(a,280.44,.112,.14,.422,.186,ink);
    box(a,280.52,.204,.115,.16,.024,0x63544e);
  }
  const first=ground(3.4,.17);
  glass(2.65,4.16,first,279.89,2,2,.06);
  box(3.405,280.21,.161,1.675,.706,.123,ink);
  sign(frame,3.405,280.21,.226,1.64,.661,19);
  const h=ground(arch,.08);
  glass(L+.2,R-.2,h,279.91,2,2,-.94);
  fan(arch,279.94,.86,.78,.073);
  for(const x of [arch-.22,arch+.22])box(x,h+1.07,-.78,.034,.45,.087,lip);
  sign(frame,R+.43,h+1.84,.17,.42,.27,7);
  for(const y of [split-.13,split,split+.153,roof-.18,roof]){
    box(m,y,.18,width+.44,.145,y>roof-1?.96:.62,rail);
  }
  for(let i=0;i<2;i++){
    const [sill,head]=P.levels[i],base=i?284.95:split+.229,top=i?roof:284.95;
    for(const [l,r] of [[0,L],[R,width]]){
      let start=l;
      for(const x of P.upper.filter(x=>x>l&&x<r)){
        const a=x-.493,b=x+.493;
        wall(start,a,base,top);wall(a,b,base,sill);wall(a,b,head,top);
        glass(a,b,sill,head,1,i?2:3);
        box(x,sill-.046,.015,1.186,.105,.265,lip);
        if(i)fan(x,head,.489,.39,.044);
        else {
          box(x,head+.058,.056,1.24,.125,.209,lip);
          box(x,head+.145,.106,.15,.282,.186,lip);
        }
        start=b;
      }
      wall(start,r,base,top);
    }
    glass(L+.36,R-.36,base,head,2,2,-1.03);
    balcony(arch,1.93,base+.088,.145);
    if(!i)for(const x of [3.64,13.15])balcony(x,3.41,sill-.036,.867);
  }
  fan(arch,287.42,1.01,.85,.125);
  wall(L,R,288.44,roof);
  for(let u=.2;u<width;u+=.522)box(u,roof-.323,.23,.131,.24,.515,rail);
  const [[lamp,d],[meter,v]]=P.lamps,b=ground(lamp,d),y=ground(meter,v);
  const top=b+P.lantern,pot=b+P.planter;
  post(lamp,b+P.lantern/2,d,.049,P.lantern,ink);
  post(lamp,b+.31,d,.098,.63,ink);
  post(lamp,top-.08,d,.11,.213,0xffe8af);
  post(lamp,top+.058,d,.162,.07,ink);
  for(const [h,r] of [[b+.66,.11],[top-.232,.089],[pot-.26,.103]])post(lamp,h,d,r,.074,rail);
  post(lamp,pot-.12,d,.241,.189,0x805339);
  post(lamp,pot-.012,d,.283,.068,0x644431);
  // Drooping stems and small blooms share the facade's untextured batch.
  for(let i=0;i<45;i++){
    const phi=i*2.4,cs=Math.cos(phi),sn=Math.sin(phi),r=.17+.23*(i%7)/6;
    const leaf=(q,h,w)=>at(lamp+q*cs-w*sn,pot+h,d+q*sn+w*cs);
    const len=i%8===0?.66:.085+(i%9)*.031;
    const green=[0x596b30,0x788140,0x909550][i%3],z=.094+.055*Math.sin(i);
    k.tri('plain',leaf(.07,-.038,0),leaf(r,z,-.096),leaf(r,z,.096),green);
    k.tri('plain',leaf(r,z,-.065),leaf(r+.04,-len,0),leaf(r,z,.065),green);
    const flower=i%5===0?0xb7515c:0xf7e4c7;
    k.quad('plain',leaf(r,z,-.027),leaf(r,z,.027),leaf(r+.012,z+.049,.027),leaf(r+.012,z+.049,-.027),flower);
  }
  post(meter,y+.56,v,.045,1.15,rail);
  for(const s of [-1,1]){
    box(meter+.08*s,y+1.14,v,.149,.245,.141,0xbb3035);
    box(meter+.08*s,y+1.17,v+.075,.09,.074,.022,0x493e3d);
  }
  const [u,g]=P.tree,Y=ground(u,g);
  bed(u-1,u+1,g-.49,g+.49,0x645242);
  for(const s of [-1,1]){
    box(u,Y+.56,g+s*.52,2,.05,.052,ink);
    for(let j=-1;j<=1;j++)post(u+j,Y+.28,g+s*.52,.036,.56,ink);
  }
}
