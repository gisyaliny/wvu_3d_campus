import {field} from './params/field.js';
import {observed} from './params/observed.js';
import {northHigh,northGrid,villa} from './params/north-high.js';
import {notices,parking,yard} from './front-yard.js';

const ivory='#fff8e9', warm='#d6c5ac', zinc='#bcc5ca', ink='#25303c', shadow='#17212c';
const blue='#173d78', yellow='#e4b13a', brick='#daaea0', roof='#535966', metal='#56606a';

// Share the campus geometry batches. On a face, u runs left to right as
// viewed from outside, and positive depth points toward the viewer.
export function buildNorthHigh(b,world,k,paint,cvs){
  const p=b.id===villa.id?villa:northHigh[b.id];
  if(!p)return false;
  const label=notices(k,paint);
  const xy=northGrid(p), low=b.base-3;
  function face(x,z,a,c){
    const f=k.edge([xy(a,c),xy(x,z)],0), w=f.width;
    const at=(u,y,d=0)=>f.point(w/2-u,y,d);
    const ground=u=>{const [i,,j]=at(u,0,.09);return world.heightAt(i,j)};
    const box=(u,y,d,l,h,t,col,r=0)=>f.box(w/2-u,y,d,l,h,t,col,r);
    const wall=(l,r,y,h,col,d=0,type='plain',uv)=>k.quad(type,at(l,y,d),at(r,y,d),
      at(r,h,d),at(l,h,d),col,(r-l)/1.45,(h-y)/1.45,uv);
    function light(u,y,l,h,n,m,trim=ivory,d=.06,tint='#deebf3',splits=null){
      box(u,y+h/2,d-.046,l+.15,h+.15,.106,trim);
      wall(u-l/2,u+l/2,y,y+h,tint,d+.017,'pane',k.windowUV(4));
      for(let i=1;i<n;i++)box(u+l*((splits?.[i-1]??i/n)-.5),y+h/2,d+.04,.06,h,.07,trim);
      for(let i=1;i<m;i++)box(u,y+i*h/m,d+.04,l,.06,.07,trim);
      box(u,y-.058,d+.034,l+.21,.096,.17,trim);
    }
    function door(u,y,l,h,col,d=.1,n=2){
      box(u,y+h/2,d-.022,l+.18,h+.14,.125,col);
      for(let i=0;i<n;i++){
        const x=u-l/2+(i+.5)*l/n;
        wall(x-l/n/2+.04,x+l/n/2-.04,y+.17,y+h-.06,'#6c8292',d+.057,'pane',k.windowUV(4));
        box(x+(i?-.32:.32),y+1.1,d+.132,.033,.35,.04,warm);
      }
      box(u,y+.02,d+.045,l+.29,.08,.29,metal);
    }
    const rake=(u,y,d,l,r)=>f.sub(w/2-u,d,-Math.PI/2).box(0,y,0,l,.056,.056,metal,r);
    return {w,at,box,wall,ground,light,door,rake};
  }
  function block(x,z,a,c,y,col,type='plain',skip=[],floor=low){
    const q=[[x,z],[a,z],[a,c],[x,c]];
    const fs=q.map((v,i)=>{
      const f=face(...v,...q[(i+1)%4]);
      if(!skip.includes(i))f.wall(0,f.w,floor,y,col,0,type);
      return f;
    });
    k.roof(q.map(t=>xy(...t)),y,roof);
    return fs;
  }
  function pitched(x,z,a,c,y,peak,hip){
    const pt=(x,y,z)=>{const [u,v]=xy(x,z);return [u,y,v]};
    const A=pt(x,y,z),B=pt(a,y,z),C=pt(a,y,c),D=pt(x,y,c);
    const E=pt((x+a)/2,peak,z+hip),F=pt((x+a)/2,peak,c-hip);
    k.quad('slate',A,E,F,D,roof,(a-x)/4,(c-z)/2);
    k.quad('slate',B,E,F,C,roof,(a-x)/4,(c-z)/2);
    for(const [i,j,h] of [[A,B,E],[D,C,F]]){
      if(hip)k.tri('slate',i,j,h,roof,[0,0],[5,0],[2.5,2]);
      else k.tri('siding',i,j,h,ivory,[0,0],[3,0],[1.5,1.6]);
    }
  }
  function rail(f,u,d,y,l,h=.95){
    for(const dy of [.47,1])f.box(u,y+dy*h,d,l,.047,.043,metal);
    const n=Math.ceil(l/1.1);
    for(let i=0;i<=n;i++)f.box(u+l*(i/n-.5),y+h/2,d,.046,h,.046,metal);
  }
  if(p===villa){
    const [l,r,m,n,y]=p.porch;
    const [x,v,rad,top]=p.drum;
    const [side,f]=block(88,37.34,101.65,45.64,290.91,brick,'brick');
    block(85.18,38.74,89.95,44.86,289.3,brick,'brick');
    pitched(87.75,36.97,101.96,46.1,290.95,292.21,2.18);
    pitched(92.8,37.16,101.87,45.76,290.2,p.ridge,1.84);
    for(const h of [282.03,285.92,289.02])for(const u of [1.85,5.44,9.71])side.light(u,h,1.09,1.59,1,2);
    const xy1=i=>[x+rad*Math.cos(i*.31416),v+rad*Math.sin(i*.31416)];
    const cap=[];
    for(let i=-2;i<10;i++){
      const a=xy1(i),q=xy1(i+1),g=face(...a,...q);
      cap.push(xy(...a));
      g.wall(0,g.w,low,top,brick,0,'brick');
      for(const h of [top,top-.46,285.38])g.box(g.w/2,h,.074,1.39,.21,.34,ivory);
      if(i%2)for(const h of [282.05,285.98,289.3])g.light(.63,h,1,1.65,1,2);
    }
    k.roof(cap,top,metal);
    const [bay,front]=block(100.83,37.72,103.24,41.84,289.52,warm,'siding',[],285.17);
    front.light(2.06,285.66,3.86,3.48,4,2,metal);
    bay.light(1.29,285.76,1.74,3.19,2,2,metal);
    front.box(2,289.57,.19,4.91,.31,.59,metal);
    f.door(3.26,p.base,1.32,2.68,ink,.08,1);
    f.box(.71,290.13,-.86,.88,7.45,.94,'#813c2e');
    f.box(.71,293.89,-.86,1.09,.18,1.14,'#834636');
    const porch=face(r,m,r,n),w=n-m;
    porch.box(w/2,p.base-1.21,(l-r)/2,w+.34,2.35,r-l+.41,'#9e8569');
    for(const [h,c] of [[y,metal],[p.base,warm]])porch.box(w/2,h-.16,(l-r)/2,w+.48,.32,r-l+.33,c);
    for(const u of [0,2.74,4.7,w]){
      porch.box(u,283.34,0,.174,4.15,.18,ivory);
      porch.box(u,281.76,0,.46,1.33,.49,'#9f4e38');
      porch.box(u,281.09,0,.59,.55,.65,warm);
    }
    for(const x of [1.3,5.96]){
      rail(porch,x,0,p.base,2.32);
      for(let i=-6;i<=6;i++)porch.box(x+i*.152,281.88,0,.06,.91,.06,ivory);
    }
    const pt=(x,h)=>porch.at(x,y+h,.12);
    k.tri('plain',pt(1.47,0),pt(5.97,0),pt(3.72,.78),ivory);
    for(const s of [-1,1])porch.box(3.72+s*1.05,y+.36,.01,2.39,.18,.44,metal,s*.32);
    for(let i=0;i<5;i++)porch.box(3.69,281.31-i*.169,.13+i*.267,1.77,.21,.28,warm);
    for(const x of [1.31,5.98])porch.box(x,279.97,1.54,2.53,1.5,.36,'#726459');
  }else if(b.id==='way_154926978'){
    const [shop,returnFace,,side]=block(0,0,14,4.6,p.shop,blue);
    const [upper,r,back,l]=block(.7,4.6,14.35,16.2,p.eave,brick,'brick',[0]);
    upper.wall(0,upper.w,p.shop,p.eave,brick,0,'brick');
    pitched(.39,4.32,14.65,17.3,p.eave,p.ridge,6.26);
    for(const f of [upper,r,l,back]){
      f.box(f.w/2,p.eave-.045,.09,f.w+.44,.23,.45,ivory);
      for(const u of [.19,.81])f.light(f.w*u,291.72,.81,1.74,1,2);
    }
    for(const f of [l,r,back])for(const u of [.27,.69])f.light(f.w*u,288.06,.96,1.78,1,2);
    for(const u of [1.14,12.53])upper.box(u,295.12,-4.84,.68,5.12,.82,'#75352c');
    for(const sign of [-1,1]){
      const x=7.53+sign*4.4;
      const [,right,,left]=block(x-1.92,9.52,x+1.92,12.77,295.7,ivory,'siding',[],294.2);
      const h=sign<0?left:right;
      h.light(1.62,294.5,1.21,1,2,1);
      const pt=(x,y,z)=>{const [u,v]=xy(x,z);return [u,y,v]};
      for(const z of [9.42,12.87])k.quad('slate',pt(x-2,295.7,z),pt(x+2,295.7,z),
        pt(x+2,297.19,11.14),pt(x-2,297.19,11.14),roof,2,1);
      for(const dx of [-2,2])k.tri('plain',pt(x+dx,295.7,9.42),pt(x+dx,295.7,12.87),pt(x+dx,297.19,11.14),ivory);
    }
    upper.light(6.67,291.96,2.39,1.18,3,2);
    const detail=p.return29;
    // Preserve all upper openings including their reveals.
    for(const [a,b] of [[.09,upper.w*.19-.46],[upper.w*.19+.46,5.42],
                          [7.92,upper.w*.81-.46],[upper.w*.81+.46,upper.w-.09]]){
      upper.wall(a,b,detail.sill,detail.cap,detail.blue,.024);
      for(let u=a+.045;u<b;u+=detail.rib)
        upper.box(u,(detail.cap+detail.sill)/2,.052,.029,detail.cap-detail.sill,.048,'#394f73');
    }
    returnFace.box(2.3,detail.raceway,.066,4.59,.067,.09,'#182839');
    returnFace.box(2.3,p.shop-.047,.072,4.69,.129,.196,'#526489');
    returnFace.box(detail.post,288.45,.09,.106,4.49,.117,blue);
    for(let j=0;j<6;j++)returnFace.box(.22+j*.78,detail.raceway,.127,.059,.109,.068,metal);
    const [d,Y,W,H]=detail.unit;
    r.box(d,Y,.24,W,H,.47,'#babcb8');
    for(let i=-4;i<=4;i++)r.box(d,Y+i*.056,.493,W-.12,.035,.052,'#44484b');
    for(const u of [d-.31,d+.31])r.box(u,Y-H/2-.024,.25,.061,.073,.55,metal);
    r.box(d+.52,Y-.86,.055,.057,1.84,.081,'#969a9d');
    const [dormer]=block(5.82,4.13,9.18,8.19,296.53,ivory,'siding',[],294.02);
    pitched(5.67,4,9.33,8.27,296.53,p.dormer,0);
    for(const u of [1.11,2.29])dormer.light(u,294.49,.7,1.3,1,2);
    for(const side of [-1,1])dormer.box(1.68+side*.9,297.16,.17,2.4,.17,.25,ivory,side*.65);
    dormer.box(1.68,296.59,.18,3.54,.16,.33,ivory);
    dormer.box(1.68,292.65,.37,1.27,1.55,1,metal);
    for(let i=0;i<14;i++)dormer.box(1.68,292.04+i*.087,.89,1.16,.049,.055,ink);
    for(const x of [1.03,2.33])dormer.box(x,292.64,.43,.072,1.59,1.06,zinc);
    dormer.box(1.68,291.77,.43,1.51,.14,1.17,zinc);
    dormer.box(2.29,294.65,.21,.62,.29,.24,zinc);
    for(let i=0;i<5;i++)dormer.box(2.22,294.57+i*.039,.34,.44,.024,.036,ink);
    shop.door(p.door,shop.ground(p.door),.95,2.57,yellow,.11,1);
    for(const [x,w] of p.panes)shop.light(x,287.55,w,1.48,2,1,yellow);
    side.light(3,287.42,1.54,1.42,2,1,yellow);
    side.box(2.47,289.57,.08,4.39,1.05,.18,ink);
    side.box(3.41,289.57,.19,1.98,.84,.118,ivory);
    label(side,1.52,289.57,.21,1.72,.89,6);
    label(side,3.39,288.09,.13,.69,.96,3);
    l.box(4.82,289.63,.5,5.23,.18,1.74,metal);
    for(const x of [2.48,7.19])l.box(x,288.05,1.27,.082,3.18,.092,metal);
    shop.box(7,289.27,.31,14.2,.16,.86,blue);
    shop.box(7,289.99,.08,14.18,1.28,.18,'#303138');
    shop.box(7,290.65,.12,14.27,.11,.3,zinc);
    const map=paint(1024,72,c=>{
      c.fillStyle='#353336';c.fillRect(0,0,1024,72);c.textAlign='center';
      ['SUBS','CANTEEN','BREAKFAST · SUBS','FRESH','ICE COLD BEER'].forEach((s,i)=>{
        c.fillStyle=ivory;c.fillRect(i*204+23,9,152,54);
        c.fillStyle=ink;c.font='bold 24px sans-serif';c.fillText(s,i*204+99,i===1||i===2?34:44,140);
        if(i===1||i===2){c.font='bold 17px sans-serif';c.fillText(i===1?'PUB & GRILL':'SALADS & WRAPS',204*i+99,55,132)}
      });
    });
    k.layer('canteen',{map});
    shop.wall(1,13,289.71,290.51,ivory,.18,'canteen',(u,v)=>[u,v]);
    for(let i=0;i<=5;i++)shop.rake(.96+i*2.41,289.69,.48,.95,-.83);
    shop.box(13.9,289.02,.078,.11,3.28,.14,ink);
    for(const [x,y,w,h,n] of p.notices)label(shop,x,y,.19,w,h,n);
    for(const x of [1.75,4.28,6.89,9.68,12.15]){
      shop.box(x,289.42,.53,.226,.135,.238,metal);
      shop.box(x,289.45,.66,.18,.083,.042,ivory);
    }
    shop.box(2.25,288.7,.123,1.61,.65,.032,'#c6b69d');
    for(const x of [5.69,6.92])shop.box(x,288.31,.115,.079,1.47,.078,yellow);
    for(let i=0;i<4;i++)shop.box(3.74,288.18+i*.109,.2,.56,.038,.024,warm);
    for(const x of [.08,13.85])upper.box(x,292.19,.055,.122,3.69,.138,ivory);
  }else if(b.id==='way_154926998'){
    const [f,g,,alley]=block(0,0,15.53,10.46,p.roof,'#f5edea','plain',[0]);
    const [attic,,rear]=block(0,10.46,10.96,21.7,p.roof-.13,'#ded5c6','siding',[0]);
    const [,end,wing]=block(10.96,10.46,15.53,21.2,p.wing,'#ecdeda');
    pitched(-.09,5.96,11.02,21.87,p.roof,p.ridge,0);
    k.layer('stucco506',{});
    const fill=(u,v,a,b)=>f.wall(u,v,a,b,'#f0eaec',0,'stucco506');
    let last=low;
    for(const [row,[y,h,w,centers]] of p.windowRows.entries()){
      const cuts=row?[0,.5,1]:[0,...observed.seven.map((v,i)=>(v+field.seven[i])/2),1];
      const depth=p.inset,trim=p.frame,mid=y+h/2;
      fill(0,f.w,last,y);
      let start=0;
      for(const u of centers){
        const l=u-w/2,r=u+w/2;
        fill(start,l,y,y+h);
        f.wall(l,r,y,y+h,'#b7bbc5',-depth,'pane',k.windowUV(4));
        for(const x of [l,r])f.box(x,mid,-depth*.42,trim,h,depth*1.28,ivory);
        f.box(u,y+h,-depth*.44,w+.12,.088,depth*1.32,ivory);
        f.box(u,y-.017,-.023,w+.19,.092,depth*2.1,ivory);
        for(const v of cuts.slice(1,-1))f.box(l+w*v,mid,-.052,trim,h,.119,ivory);
        f.box(u,row?mid:y+h*field.sash,-.066,w,.043,.077,ivory);
        if(!row)for(const [i,fraction] of p.shades.entries()){
          const x=l+w*(cuts[i]+cuts[i+1])/2,bw=w*(cuts[i+1]-cuts[i])-trim;
          const drop=h*fraction;
          f.box(x,y+h-drop/2,-depth+.012,bw,drop,.011,i%2?'#9e7460':'#b08b71');
          for(let j=1;j<=5;j++)f.box(x,y+h-j*drop/5,-depth+.022,bw,.012,.009,'#635f60');
        }
        start=r;
      }
      fill(start,f.w,y,y+h);
      last=y+h;
    }
    fill(0,f.w,last,p.roof);
    for(const h of [f,g,end,wing,attic,rear])
      h.box(h.w/2,(h===wing||h===end?p.wing:p.roof)-.045,.12,h.w+.35,.2,.36,ivory);
    f.wall(0,15.53,low,285.86,ink,.03);
    f.box(9.69,288.13,.04,11.68,.095,.21,ivory);
    for(const [y,h,d] of p.cornice)f.box(f.w/2,p.roof-y,d*.32,f.w+d,h,d,ivory);
    const dy=f.ground(p.door),{width,head,transom,cuts}=p.portal;
    const mid=(dy+head)/2;
    f.box(p.door,mid,.043,width+.38,head-dy+.32,.13,'#ddd5cc');
    f.wall(p.door-width/2,p.door+width/2,dy+.056,head,'#798e93',.115,'pane',k.windowUV(4));
    for(const t of [0,...cuts,1])f.box(p.door+(t-.5)*width,mid,.176,.087,head-dy,.13,ivory);
    for(let i=0;i<=3;i++)f.box(p.door,transom+i*(head-transom)/3,.18,width,.057,.11,ivory);
    const entry=p.entry29;
    f.box(p.door,dy+entry.sill/2,.24,entry.step,entry.sill,.46,'#aaa7a3');
    for(const t of cuts){
      const u=p.door+(t-.5)*width;
      f.box(u,mid,.252,entry.frame,head-dy,.022,'#ccc5b8');
      f.box(u,transom,.254,.081,.064,.03,metal);
    }
    f.box(p.door,dy+.092,.175,1.02,.176,.131,ivory);
    f.box(p.door,transom-.131,.189,1.06,.203,.141,ivory);
    f.box(p.door+.401,dy+1,.307,.04,.31,.042,metal);
    f.box(p.door,dy+.008,.245,width+.3,.074,.51,metal);
    const flag=p.banner;
    f.box(flag.u,flag.y,.31,.039,.039,flag.reach,metal);
    for(let i=0;i<7;i++){
      const t=i/6;
      f.box(flag.u+(t-.5)*flag.width,flag.y-flag.drop*.5,.606+.055*Math.sin(7*t),
        flag.width/6,flag.drop-.184*t,.065,i%3?'#e6e0eb':'#c6bdcc',-.044*t);
    }
    f.box(15.43,289.2,.05,.11,8.63,.1,ivory);
    const {number,lights,conduit:[a,c,y],collars}=p.fixtures;
    const [nx,ny,nw,nh]=number;
    const numberMap=paint(256,128,ctx=>{
      ctx.fillStyle='#26252b';ctx.font='108px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('506',128,65);
    });
    k.layer('highNumber',{map:numberMap,alphaTest:.35});
    f.wall(nx-nw/2,nx+nw/2,ny-nh/2,ny+nh/2,0xffffff,.023,'highNumber');
    for(const [u,v] of lights){
      f.box(u,v,.044,.141,.18,.078,metal);
      f.box(u,v,.124,.106,.318,.109,ink);
      for(const sign of [-1,1]){
        f.box(u,v+sign*.158,.124,.11,.023,.114,metal);
        f.box(u,v+sign*.171,.126,.081,.006,.089,ivory);
      }
      f.box(u,(y+v)/2,.032,.021,y-v,.021,'#c5bdc0');
    }
    f.box((a+c)/2,y,.036,c-a,.022,.028,'#c5bdc0');
    for(const u of collars)f.box(u,y,.036,.038,.045,.049,ivory);
    f.box(c+.025,y-.027,.032,.026,.081,.027,ivory,-.65);
    for(const d of p.bins){
      const u=alley.w-d,y=alley.ground(u);
      alley.box(u,y+.53,.66,1.16,1.07,.86,'#22372e');
      alley.box(u,y+1.12,.66,1.24,.14,.96,ink);
      for(let j=-2;j<3;j++)alley.box(u+.23*j,y+.56,1.096,.039,.91,.03,'#344b39');
    }
    for(const y of [286.98,290.36])alley.box(5.23,y,.061,10.46,.07,.12,ivory);
    alley.light(8.56,291.41,2.34,.92,2,1);
    label(g,4.42,291.65,.111,2.76,1.37,11);
    for(const u of [1.06,3.91])f.box(u,288.45,.29,.16,.36,.16,ink);
    // Small street number laid out with the existing trim instances.
    for(const [i,strokes] of ['acdfg','abcdef','acdefg'].entries()){
      const x=4.85+i*.124;
      for(const ch of strokes){
        const [u,y]=[[0,1],[1,.5],[1,-.5],[0,-1],[-1,-.5],[-1,.5],[0,0]][ch.charCodeAt(0)-97];
        f.box(x+u*.041,288.87+y*.074,.026,u?.015:.095,u?.079:.015,.018,ink);
      }
    }
    for(const h of [g,end,wing])h.light(h.w/2,288.36,h.w*.54,1.12,3,2);
    for(const u of [2,6.4,8.8])rear.light(u,288.03,1.21,1.7,2,2);
    rear.light(5.46,294.3,1.52,1.14,2,1);
    rear.box(5.5,290.59,.5,10.9,.12,1.1,ink);
    rail(rear,5.5,1,290.65,10.9);
  }else if(b.id==='way_1072475263'){
    parking(k,world,paint,cvs);
    const [f,g,back]=block(0,0,27.4,11.13,p.roof,warm,'plain',[0,1,2]);
    back.wall(0,2.81,low,p.roof,warm);
    const [,tail,,north]=block(-3.95,3.5,24.6,12.55,p.roof-.07,warm,'plain',[0]);
    const stub=face(-3.95,3.5,0,3.5);
    stub.wall(0,stub.w,low,p.roof,warm);
    stub.box(1.49,285.91,1.32,4.96,.19,2.64,zinc);
    rail(stub,1.49,2.64,286,4.96);
    stub.door(2.01,stub.ground(2.01),1,2.25,metal,.09,1);
    for(const x of p.posts){
      const y=stub.ground(x);
      stub.box(x,y+.62,2.42,.098,1.44,.102,ink);
      for(let i=0;i<2;i++)stub.box(x,y+.86+i*.18,2.42,.109,.056,.112,warm);
    }
    stub.box(2,284.86,.19,.42,.28,.44,ink);
    stub.box(2,284.88,.42,.33,.19,.035,ivory);
    for(const y of [283.62,284.05])stub.box(2,y,.23,.26,.29,.08,ink);
    stub.box(.92,284.13,.097,.083,3.69,.092,zinc);
    stub.box(2.01,286.92,.086,1.02,1.82,.16,metal);
    stub.box(2.01,288.12,.15,.42,.16,.37,ink);
    f.box(.57,282.67,.14,.15,.25,.32,'#ac764e');
    label(f,.54,285.43,.165,.37,.38,7);
    const grade=north.ground(2.9),rise=286-grade;
    for(let i=0;i<18;i++){
      const u=3.07+i*.342,h=grade+rise*(i+1)/18;
      north.box(u,h-.088,.52,.35,.177,1.05,metal);
      if(i%3===0)north.box(u,h+.36,1.02,.048,1.02,.05,metal);
    }
    for(const h of [-.16,.49,.97])north.box(5.98,286-rise/2+h,1.02,Math.hypot(6.16,rise),h<0?.23:.05,.08,metal,-Math.atan2(rise,6.16));
    rail(north,10.36,1.02,286,2.63);
    const {depth,clear,sill,entry,post}=p.reveals;
    const bands=new Map([
      [f,[...p.lights.map(u=>[u-1.02,Math.min(p.portal-1.46,u+1.02),285.98,1,true]),...p.frontBands]],
      [g,[282.03,285.98].flatMap(y=>p.returnBands.map(([a,b,n])=>[a,b,y,n]))],
    ]);
    k.layer('officeStone',{});k.layer('officeMetal',{});
    // Share the opening schedule with the cladding. Behind each pane the
    // facade is open. Remaining panels only occupy the intervals between bays.
    function portal(h,u,y,half){
      const left=u-half,right=u+half;
      const slots=bands.get(h);
      for(const [a,b] of [[0,left],[right,h.w]]){
        for(const [bottom,top,kind,tone] of [[low,p.split,'officeStone','#b39383'],[p.split,p.cap,'officeMetal','#a9b6c5']]){
          const cuts=slots.filter(([l,r,v])=>l>=a&&r<=b&&v>=bottom&&v+clear<=top).sort((a,b)=>a[0]-b[0]);
          let start=a;
          for(const [l,r,v] of cuts){
            if(l>start)h.wall(start,l,bottom,top,tone,0,kind);
            h.wall(l,r,bottom,v,tone,0,kind);h.wall(l,r,v+clear,top,tone,0,kind);
            start=r;
          }
          if(b>start)h.wall(start,b,bottom,top,tone,0,kind);
        }
        for(let x=a+p.panel.width;x<b;x+=p.panel.width){
          const seams=slots.some(([l,r,v])=>x>l&&x<r&&v>p.split)?
            [[p.split,285.98],[285.98+clear,p.cap]]:[[p.split,p.cap]];
          for(const [lo,hi] of seams){
            h.box(x,(lo+hi)/2,.002,p.panel.joint,hi-lo,.013,'#69727b');
            if(hi-lo>.16)h.box(x-.042,lo+p.panel.fastener,.012,.021,.021,.012,metal);
          }
        }
        for(let row=0;p.split-.274*(row+1)>low;row++){
          const y=p.split-(row+1)*.274;
          let start=a;
          for(const [l,r,v] of slots){
            if(l<a||r>b||y<v||y>v+clear)continue;
            if(l>start)h.box((start+l)/2,y,.002,l-start,.009,.009,'#a48678');
            start=r;
          }
          if(b>start)h.box((start+b)/2,y,.002,b-start,.009,.009,'#a48678');
        }
        h.box((a+b)/2,p.split,.04,b-a,.098,.14,'#947869');
        for(const y of [285.98,285.98+clear]){
          let start=a;
          for(const [l,r,v] of slots.filter(s=>s[2]===285.98&&s[0]>=a&&s[1]<=b)){
            if(l>start)h.box((start+l)/2,y,.003,l-start,.016,.012,metal);
            start=r;
          }
          if(start<b)h.box((b+start)/2,y,.003,b-start,.016,.012,metal);
        }
        h.box((a+b)/2,p.cap,.005,b-a,.1,.31,zinc);
      }
      const top=288.35;
      for(const x of [left+.28,right-.28]){
        h.box(x,(p.pylon+low)/2,-.42,.57,p.pylon-low,1.36,'#e5d2bb');
        h.box(x,284.18,.28,.1,.14,.04,ink);
      }
      h.box(u,(p.pylon+top)/2,-.42,half*2,p.pylon-top,1.36,'#e5d2bb');
      h.box(u,p.pylon,-.48,half*2+.05,.091,1.44,metal);
      h.wall(left,right,low,top,'#29272a',-entry,'officeStone');
      h.box(u,y-.12,-.44,half*2-.9,.24,1.37,warm);
      h.door(u,y,half*2-1.35,2.61,zinc,-.95);
      h.box(u,y+3.05,-.43,half*2-.94,.22,1.3,'#827f56');
      h.box(u,y+2.76,-.88,half*2-1.13,.28,.08,ink);
      h.box(left+.599,y+1.31,.09,.045,.186,.174,ink);
      for(let j=0;j<10;j++)for(const x of [left+.28,right-.28])
        h.box(x,top-j*.68,.264,.558,.012,.019,'#ad9887');
      h.wall(left+.47,right-.47,y+3.1,top,'#827963',-.91,'officeStone');
      for(const s of [-1,1]){
        const col=u+s*(half-.34);
        h.box(col,y+1.36,.28,.058,.097,.076,metal);
        h.box(col,y+.79,-.11,.035,.189,.086,ink);
        h.box(col,top-.15,-.372,.083,.27,1.04,'#827369');
      }
    }
    portal(f,p.portal,f.ground(p.portal),1.45);
    portal(g,p.sideDoor,280.76,1.5);
    // Bent reflections in the long dark-glass bands are drawn once per facade.
    const map=paint(1024,192,(c,w,h)=>{
      const grad=c.createLinearGradient(0,0,0,h);
      ['#1a3244','#618098','#b8c4ca','#344d60','#1c2c37'].forEach((color,i)=>grad.addColorStop(i/4,color));
      c.fillStyle=grad;c.fillRect(0,0,w,h);
      c.fillStyle='#13212d99';c.beginPath();c.moveTo(0,h);
      for(const [a,b] of [[0,65],[285,10],[598,83],[816,56],[1024,114],[1024,192]])c.lineTo(a,b);
      c.fill();c.fillStyle='#c7d9ed15';
      for(let i=0;i<6;i++)c.fillRect(i*164+6,1,116,h);
    });
    k.layer('highGlass',{map,emissiveMap:map,emissive:0xa38353,emissiveIntensity:0});
    function ribbon(h,a,b,y,n,single=false){
      const top=y+clear,w=b-a,mid=(a+b)/2;
      h.wall(a,b,y,top,'#d3e0e7',-depth,'highGlass',(u,v)=>[u,v]);
      const splits=h===g&&n===3?observed.returnU:Array.from({length:n-1},(_,i)=>(i+1)/n);
      for(const x of [a,b])h.box(x,y+clear/2,-depth/2,.05,clear,depth+.068,metal);
      for(const t of splits)h.box(a+t*w,y+clear/2,-depth+.028,post,clear,.084,ink);
      for(const t of [0,1])h.box(mid,y+clear*t,-depth/2,w,sill,depth+.097,zinc);
      if(!single)for(const t of h===f?observed.ribbon:observed.corners){
        h.box(mid,y+t*clear,-.048,w,observed.rail*.76,.209,zinc);
        h.box(mid,y+t*clear-.047,.012,w,.026,.063,ink);
      }
    }
    for(const [wall,openings] of bands)for(const args of openings)ribbon(wall,...args);
    for(const u of p.lights)f.box(u-1.23,287.05,.124,.13,.39,.24,ink);
    for(const x of [2.14,5.55,10.8])g.box(x,284.59,.105,.16,.46,.18,ink);
    g.box(3.98,279.74,.73,5.46,2,1.46,warm);
    for(let i=0;i<7;i++)g.box(6.86+i*.286,280.53-i*.172,.73,.292,.31,1.46,warm);
    rail(g,4,1.43,280.74,5.4);
    for(const h of [.45,.96])g.box(7.7,280.14+h,1.43,2.37,.054,.055,metal,.54);
    g.box(8.66,280.06,1.43,.05,1.06,.05,metal);
    g.box(9.6,279.92,.34,.68,.59,.52,zinc);
    for(let i=0;i<6;i++)g.box(9.6,279.76+i*.064,.61,.55,.028,.04,metal);
    g.box(11.04,284.35,.022,.11,9.86,.17,metal);
    g.box(.92,281.11,1.47,1.65,.71,.18,metal);
    for(const y of [282.03,285.98])tail.light(8.28,y,1.28,clear,1,3,zinc);
    for(const [x,y] of p.units){
      f.box(x,(y+p.roof)/2,-6.8,2.02,y-p.roof,2.06,zinc);
      f.box(x,y-.55,-5.75,1.6,.75,.063,ink);
    }
    tail.box(tail.w/2,p.roof,0,tail.w,.35,.17,zinc);
  }else{
    const [side,f,far,rear]=block(0,0,31,12.55,p.roof[0],brick,'brick');
    const xz=(x,y,z)=>{const [a,b]=xy(x,z);return [a,y,b]};
    const [a,b]=p.roof;
    for(const z of [0,12.55]){
      k.tri('brick',xz(0,a,z),xz(31,a,z),xz(31,b,z),brick,[0,0],[20,0],[20,1]);
      k.quad('brick',xz(0,a,z),xz(31,b,z),xz(31,p.cap,z),xz(0,p.cap,z),brick,21,1);
    }
    k.quad('plain',xz(0,a,0),xz(31,b,0),xz(31,b,12.55),xz(0,a,12.55),roof,16,7);
    f.wall(0,f.w,a,p.cap,brick,0,'brick');
    for(const h of [f,rear,side,far])h.box(h.w/2,p.cap,0,h.w+.04,.12,.32,'#ac8875');
    f.wall(0,12.55,low,287.72,ivory,.047);
    for(const y of [283.2,287.72])f.box(6.28,y,.14,12.76,.33,.46,warm);
    for(let j=0;j<12;j++){
      const y=283.24+j*.366,margin=y<285.63?1.88:Math.sqrt(Math.max(0,3.33-(y-285.6)**2));
      for(const s of [-1,1]){
        f.box(6.275+s*(6.275+margin)/2,y,.055,6.275-margin,.021,.024,0xa8977d);
        for(let x=margin+.74+(j%2)*.64;x<6.24;x+=1.43)
          f.box(6.275+s*x,y+.181,.054,.019,.36,.021,0xbda98b);
      }
    }
    for(const x of p.columns){
      f.box(x,291.52,.09,.74,7.44,.24,ivory);
      f.box(x,295.3,.21,.98,.46,.4,ivory);
    }
    for(const x of [2.5,10.05]){
      f.light(x,285.68,1.17,1.31,1,1);
      f.box(x,292.13,.064,1.57,5.47,.18,ivory);
      for(const y of [289.52,292.92])f.light(x,y,1.09,1.61,1,2,ivory,.19);
    }
    for(const y of [288.88,292.29]){
      f.box(6.27,y+1.21,.067,2.89,2.79,.19,ivory);
      f.light(6.27,y+.22,2.15,1.92,4,3,ivory,.219);
      f.box(6.27,y+.1,.45,3.22,.27,1.05,warm);
      for(let i=0;i<=12;i++)f.box(4.77+i*.25,y+.58,.96,.1,.81,.12,ivory);
      f.box(6.27,y+1,.96,3.16,.146,.16,ivory);
    }
    f.door(6.27,283.1,2.47,2.33,'#8d6242',.21);
    for(const x of [4.12,8.42]){
      f.box(x,284.26,.29,.12,1.79,.12,metal);
      f.box(x,285.15,.31,.38,.49,.31,ink);
      f.box(x,285.17,.476,.24,.33,.041,'#e8c895');
      f.box(x,285.44,.31,.46,.088,.39,metal);
    }
    f.box(6.27,287.35,.25,.37,.57,.58,warm);
    for(const x of [5.19,7.35])f.box(x,285.92,.58,2.36,.134,.184,ivory,x<6?-.36:.36);
    for(const x of [2.5,10.05])f.box(x,286.37,.1,1.12,1.25,.021,'#d2c3a1');
    for(const u of [4.61,7.93])f.box(u,284.27,.33,.28,2.71,.4,warm);
    for(let i=0;i<18;i++){
      const arc=(j,r)=>f.at(6.27+r*Math.cos(j*Math.PI/18),285.54+r*Math.sin(j*Math.PI/18),.43);
      k.quad('plain',arc(i,1.44),arc(i,1.77),arc(i+1,1.77),arc(i+1,1.44),warm);
      k.tri('plain',arc(i,0),arc(i,1.44),arc(i+1,1.44),shadow);
    }
    for(let i=-5;i<=5;i++){
      const h=Math.sqrt(1.44**2-(i*.25)**2);
      f.box(6.27+i*.25,285.54+h/2,.45,.059,h,.068,ivory);
    }
    f.box(6.27,285.48,.36,3.77,.19,.49,ivory);
    for(const x of [2.36,10.19]){
      f.box(x,280.45,2.21,4.71,2.46,4.4,'#867362');
      f.wall(x-2.35,x+2.35,279.4,281.7,'#75685d',4.42,'ashlar');
      f.box(x,281.7,2.24,4.73,.15,4.48,'#9c8b74');
      for(let j=0;j<5;j++)f.box(x,279.86+j*.33,4.438,4.69,.04,.062,'#544b43');
      for(let j=-2;j<=2;j++)f.box(x+j*.91,280.81,4.426,.042,1.67,.048,'#524940');
    }
    const {shrub}=yard(f,world,k);
    for(const x of [3.83,8.71,10.94,11.72])shrub(x,1.1,1.12+x%1,.6,281.73);
    for(const x of [1.26,3.06])f.box(x,282.62,2.49,.09,1.92,.09,metal);
    f.box(2.16,282.84,2.49,1.93,1.29,.104,ivory);
    label(f,2.16,282.84,2.55,1.89,1.23,14);
    f.box(.121,288.21,.14,.11,16.22,.13,metal);
    for(let i=0;i<16;i++){
      const y=283.02-i*.19;
      f.box(6.27,y-.36,.15+i*.27,3.18,.72,.29,warm);
      if(i%4===0)f.box(6.27,y+.43,.15+i*.27,.063,.88,.063,ink);
    }
    f.rake(6.27,282.47,2.172,5.04,-.613);
    const [,,,service]=block(-3.45,3.1,0,9.74,p.service,brick,'brick');
    service.box(3.3,p.service,.06,6.94,.24,.33,ink);
    rear.wall(0,rear.w,a,p.cap,brick,0,'brick');
    rear.box(6.28,294.79,.13,12.8,.27,.46,ink);
    rear.door(11.21,288.92,1.02,2.03,warm,.12,1);
    rear.box(11.23,291.23,.41,1.85,.13,1.23,metal);
    rear.box(11.21,288.84,.56,1.85,.14,1.21,metal);
    rail(rear,11.21,1.1,288.91,1.74);
    for(const u of [3.21,9.18])for(let i=0;i<2;i++){
      rear.box(u,290.82+2.59*i,.036,1.03,1.91,.096,'#863e32');
      rear.box(u,291.82+2.59*i,.09,1.25,.109,.13,'#713124');
    }
    for(const y of [289.24,292.11])rear.light(7.43,y,1.15,1.46,1,2);
    for(const h of [far,side])for(let i=0;i<7;i++)
      h.light(2+i*4.38,292.14,1.12,1.69,1,2,ivory,.062,'#a7bac4');
  }
  return true;
}
