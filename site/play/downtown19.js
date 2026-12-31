import {halls19,frame19,honorsFront} from './params/downtown19.js';
import {stairTop,stairFoot,railStart} from './params/courts20.js';
import {yard21} from './params/honors21.js';
import {honorsStreet,honorsDoors} from './honors21.js';

const limestone=0xd3c7b6,ivory=0xe7e2d6,brick=0xf4d1c1,iron=0x383c3e,slate=0x555862;
const series=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n);

export function downtown19(b,world,k,paint){
  const h=halls19[b.id];
  if(!h)return false;
  const {ring:q,rows,deck,crest}=h,p=frame19(h),plan=r=>r.map(a=>p(...a));
  const floor=Math.min(b.base,...plan(q).map(a=>world.heightAt(...a)))-1.4;
  const side=(a,b)=>k.edge(plan([a,b]),0),axis=side([-1,0],[1,0]);
  const slab=(u,v,y,w,d,t,c)=>axis.box(u,y,-v,w,t,d,c);
  const point=([u,v],y)=>axis.point(u,y,-v);
  const shingle=h.key==='BoremanSouth'?0x76828d:0xb3acaa;
  const top=(r,y,c=slate)=>k.roof(plan(r),y,c);
  const rect=(l,r,a,b)=>[[l,a],[r,a],[r,b],[l,b]];
  const shift=([x,z],[a,b],f)=>[x+(a-x)*f,z+(b-z)*f];

  // Assemble the opaque courses between the openings, preserving true reveals.
  function wall(r,i,t,y=floor,color=brick,key='brick',stoneTop=y){
    const f=side(r[i],r[(i+1)%r.length]),m=f.point,w=f.width/2,holes=[];
    function panel(l,a,z,T,c=ivory,d=.016,type='plain',uv){
      if(a>l+.001&&T>z+.001)k.quad(type,m(l,z,d),m(a,z,d),m(a,T,d),m(l,T,d),c,(a-l)/1.45,(T-z)/1.45,uv);
    }
    function band(z,h=.14,c=limestone,depth=.16){
      f.box(0,z,depth*.29,2*w+.04,h,depth,c);
    }
    function win(x,z,W,H,n=1,c=ivory,style=1,door=false){
      const l=x-W/2,a=x+W/2,T=z+H,d=door?-.22:-.115;
      if(l< -w+.02||a>w-.02||T>t||z<y)return;
      holes.push({l,a,z,T});
      panel(l,a,z,T,style===3?0xa6c1b9:0xbfc8c8,d,'pane',k.windowUV(style));
      for(const u of [l,a]){
        k.quad('plain',m(u,z),m(u,T),m(u,T,d),m(u,z,d),0x75685f);
        panel(u-.049,u+.049,z,T,c);
      }
      for(const Y of [z,T]){
        k.quad('plain',m(l,Y),m(a,Y),m(a,Y,d),m(l,Y,d),limestone);
        panel(l-.05,a+.05,Y-.045,Y+.045,c);
      }
      for(let j=1;j<n;j++){
        const u=l+j*W/n;
        panel(u-.035,u+.035,z,T,c,d+.051);
      }
      if(door){
        for(const dx of [-.09,.09])f.box(x+dx,z+1,-.067,.032,.52,.045,limestone);
      }else{
        const Y=z+H*(style===1?.51:.62);
        panel(l,a,Y-.029,Y+.029,c,d+.043);
        if(style===1)panel(l-.12,a+.12,z-.125,z-.046,limestone,.048);
      }
    }
    const row=(n,z,W,H,...a)=>series(-w+.42,w-.42,n).forEach(x=>win(x,z,W,H,...a));
    function close(){
      const levels=[...new Set([y,stoneTop,t,...holes.flatMap(a=>[a.z,a.T])])].sort((a,b)=>a-b);
      holes.sort((a,b)=>a.l-b.l);
      for(let j=1;j<levels.length;j++){
        const z=levels[j-1],T=levels[j];let l=-w;
        const course=a=>panel(l,a,z,T,T<=stoneTop?0xc4a991:color,0,T<=stoneTop?'plain':key);
        for(const h of holes)if(h.z<=z&&h.T>=T){
          course(h.l);
          l=Math.max(h.a,l);
        }
        course(w);
      }
    }
    return {...f,m,w,panel,band,win,row,close};
  }
  function solid(r,z,t,c=brick){
    for(let j=0;j<r.length;j++)wall(r,j,t,z,c).close();
    top(r,t);
  }
  function fan(f,x,y,R,c,round=false){
    const a=(i,r,d)=>f.m(x+Math.cos(i*Math.PI/12)*r,y+Math.sin(i*Math.PI/12)*r,d);
    for(let i=0;i<(round?24:12);i++){
      k.quad('plain',a(i,R,.07),a(i+1,R,.07),a(i+1,R+.115,.07),a(i,R+.115,.07),c);
      k.tri('plain',f.m(x,y,.026),a(i,R,.026),a(i+1,R,.026),0x3e5459);
      if(i%3===0)k.tri('plain',f.m(x,y,.047),a(i,R,.047),a(i+.24,R,.047),c);
    }
  }
  // Sloped faces and exposed gables of a quadrilateral. Hips use inset ridge ends.
  function pitched(r,e,t,inset=0){
    const [A,B,C,D]=r,mid=(a,b)=>shift(a,b,.5);
    const a=mid(A,D),b=mid(B,C),P=point(shift(a,b,inset),t),Q=point(shift(b,a,inset),t);
    const [L,R,S,T]=r.map(x=>point(x,e));
    const span=side(a,b).width/2;
    k.quad('slate',L,R,Q,P,shingle,span,3);
    k.quad('slate',T,S,Q,P,shingle,span,3);
    for(const [x,y,z] of [[L,T,P],[R,S,Q]])k.tri(inset?'slate':'brick',x,y,z,inset?0xaaa9a8:brick,[0,0],[6,0],[3,2]);
  }
  function doorstep(f,x,y,w,depth=.86,n=2){
    for(let j=0;j<n;j++)f.box(x,y-.15*j-.68,depth/2+.15*j,w,1.36,depth+.3*j,limestone);
  }
  function eiesland(){
    top(q,deck);
    for(let i=0;i<q.length;i++){
      const west=i===13,side=i===2;
      const f=wall(q,i,deck,floor,west?0xceb59c:brick,west?'plain':'brick');
      if(west||side){
        const n=west?7:4;
        for(const [j,x] of series(-f.w+1,f.w-1,n).entries()){
          for(const z of rows)if(i!==2||z>268){
            f.win(x,z,3.26,2.17,4,ivory,4);
            f.box(x,z-.09,.07,3.48,.16,.22,0x83513d);
            if(west&&(j+Math.round(z))%4===1)f.box(x+.77,z+.29,.22,.73,.48,.54,0xbcbdb2);
          }
        }
        for(const x of [-f.w+.45,f.w-.45])f.box(x,(deck+263)/2,.07,.77,deck-263,.29,0x874b3d);
      }
      if(i===12||i===0||i===10){
        const y=i===12?263.76:i===10?266.26:265.37;
        f.win(0,y,2.72,2.55,4,iron,4,true);
        f.box(0,y+2.85,.85,4.15,.19,1.98,limestone);
        doorstep(f,0,y,3.55);
      }
      f.band(deck-.32,.5,iron,.42);f.band(deck,.15,ivory,.58);f.close();
    }
    solid(h.upper,deck,h.theatre);
    top(h.tower,crest);
    for(let i=0;i<4;i++){
      const f=wall(h.tower,i,crest,deck);
      if(i%2===0){
        for(const z of [278.1,281.75,285.46])f.row(3,z,3.37,1.65,4,ivory,4);
      }else{
        f.panel(-f.w+1.2,f.w-1.2,277.2,286.71,0xc9ae93);
        for(let j=-3;j<=3;j++)f.box(j*2.1,282.02,.1,.19,9.66,.25,limestone);
        f.row(5,287.37,3.24,1.77,3,ivory,4);
      }
      f.band(crest-.25,.42,iron,.48);f.band(crest,.1,ivory,.56);f.close();
    }
  }

  function stalnaker(){
    const [u,y,w,d]=h.entry;
    top(q,deck);
    const sections=[[0,1,16,17],[4,5,14,15],[9,10,11,12]];
    for(const [j,ids] of sections.entries()){
      const r=ids.map(i=>q[i]),[e,t]=j===1?h.central:[h.eaves,crest];
      pitched(r,e,t,j===1?.103:.152);
      for(const a of [1,3])if(!(!j&&a===3||j===2&&a===1))wall(r,a,e,deck).close();
    }
    for(let i=0;i<q.length;i++){
      const center=i===4||i===14;
      const end=[0,9,10,11,15,16,17].includes(i);
      const t=center?h.central[0]:end?h.eaves:deck;
      const f=wall(q,i,t);
      if(f.w>3){
        const n=i===17?6:Math.round((2*f.w-.5)/2.4);
        for(const x of series(-f.w+.6,f.w-.6,n)){
          if(i===4&&Math.abs(x)<2.2)continue;
          for(const [a,z] of rows.entries()){
            const H=a===1?2.26:a===3?1.43:1.95;
            if(z+H>t-.13)continue;
            f.win(x,z,1.07,H);
            if(a===1)f.panel(x-.16,x+.16,z+H+.01,z+H+.27,limestone);
          }
        }
        if(i===4){
          f.win(0,y,2.45,3.03,4,iron,4,true);
          f.box(0,y+3.37,.12,3.14,.26,.36,limestone);
          for(const x of [-1.39,1.39])f.box(x,y+1.64,.1,.29,3.26,.37,ivory);
          fan(f,0,y+3.56,1.26,limestone);
          f.win(0,y+5.95,1.89,2,3);
        }
        for(const x of [-f.w+.3,f.w-.3])for(let j=0;j<12;j++)f.panel(x-.28,x+.28,311+j*.46,311.13+j*.46,0x874e3f);
        for(const z of [310.31,310.72,t-.25])f.band(z,.15);
      }
      f.band(t,.21,ivory,.42);f.close();
    }
    const port=side([u-1,5],[u+1,5]);
    solid(rect(u-w/2,u+w/2,5-d,4.99),floor,y-.21);
    port.box(0,y-.13,d/2,w+.26,.27,d+.3,limestone);
    for(const x of [-5.42,-1.85,1.85,5.42]){
      port.post(x,y+4.39,d-.59,.372,8.84,ivory);
      for(const z of [.15,8.74]){
        port.box(x,y+z,d-.59,.99,.3,.99,limestone);
        port.post(x,y+(z<1?.44:8.48),d-.59,.452,.2,ivory);
      }
    }
    const Y=320.62;
    port.box(0,Y-.5,d/2,w+.56,1.02,d+.66,limestone);
    port.box(0,Y,d/2,w+.87,.24,d+.87,ivory);
    pitched([[u+6.48,.34],[u+6.48,8.4],[u-6.48,8.4],[u-6.48,.34]],Y,323.66);
    const tympanum=side([u-6,.31],[u+6,.31]);
    k.tri('plain',tympanum.point(-6.41,Y),tympanum.point(6.41,Y),tympanum.point(0,323.61),0xc4bcac);
    fan({...tympanum,m:tympanum.point},0,Y+1.14,.59,ivory,true);
    for(let j=-14;j<=14;j++)port.box(.42*j,Y-.26,4.62,.17,.22,.18,ivory);
    for(const s of [-1,1])port.box(s*3.24,Y+1.5,4.69,7.28,.24,.41,ivory,-s*.432);
    for(let j=0;j<17;j++)for(const sign of [-1,1]){
      const x=sign*(6.28+.31*j);
      port.box(x,y-.18*j-2,2.69,.34,4,2.25,limestone);
      if(j%2===0)port.box(x,y-.18*j+.49,3.71,.05,1.02,.05,iron);
    }
    for(const s of [-1,1])port.box(s*8.75,310.45,3.71,6,.067,.065,iron,-s*.526);
    const fire=side([103,20.07],[101,20.07]),rust=0x683e35;
    for(let j=0;j<=3;j++){
      const z=307.16+j*3.14;
      fire.box(0,z,1.55,5.82,.17,3.21,rust);
      if(!j)continue;
      const s=j%2?1:-1;
      fire.box(0,z+1,3.1,5.82,.08,.079,rust);
      for(const x of series(-2.95,2.95,22))fire.box(x,z+.51,3.1,.03,.99,.03,rust);
      for(let a=0;a<17;a++)fire.box(s*(-2+.25*a),z-a*.184,1.65,.29,.085,1.4,rust);
      fire.box(0,z-.48,2.36,5.18,.061,.057,rust,-s*.634);
    }
    for(const x of [-2.85,2.85])fire.box(x,312.2,3,.14,10.88,.14,rust);
  }

  function dadisman(){
    top(q,h.entry);
    for(let i=0;i<q.length;i++){
      const cap=[1,2,3,5,6,7].includes(i),arc=i===4;
      const t=cap?h.entry:arc?crest:i>=9&&i<=11?h.wing:deck;
      const f=wall(q,i,t,floor,0xfec7b2);
      if(cap){
        if(i===2||i===6){
          f.win(0,315.12,2.3,2.86,4,iron,4,true);
          for(const x of [-3.63,3.63])f.win(x,315.78,2.14,2.22,3,iron,3);
          f.box(0,318.33,.8,3.87,.21,1.89,ivory);doorstep(f,0,315.19,3.35,.74,1);
        }
      }else{
        const n=i===10?2:Math.max(2,Math.round(2*f.w/4.9));
        for(const x of series(-f.w+.82,f.w-.82,n)){
          if(arc){
            for(const z of [319.08,322.2,325.3])f.win(x,z,2.1,1.35,2,ivory,4);
          }else{
            for(const z of rows)f.win(x,z,2.11,1.4,2,ivory,4);
            if(i===9||i===10||i===11){
              for(const z of [306.71,309.84,312.97])f.win(x,z,2.16,1.44,2,ivory,4);
            }
          }
        }
        if(arc){
          for(const x of series(-f.w+.57,f.w-.57,11)){
            f.win(x,315.23,1.39,1.74,2,iron,3); fan(f,x,316.97,.695,0xb48169);
          }
          for(let a=0;a<4;a++)for(const x of series(-f.w+.57,f.w-.57,11).slice(0,-1))f.panel(x+.81,x+2.36,315.4+.79*a,315.48+.79*a,0xc4937f);
          f.band(318.2,.21,limestone);
          for(const x of series(-f.w,f.w,63))f.box(x,315.67,.78,.034,.97,.034,iron);
          f.box(0,316.17,.78,f.w*2,.07,.07,iron);
        }
      }
      f.band(t-.07,.15,limestone,.23);f.close();
    }
    // Main long wing, parapet break above the arcade, and oblique residential wing.
    const back=[[83.55,15.46],[47.2,15.49]];
    for(const r of [[q[0],q[1],[35.4,5.96],[47.2,5.96],back[1],q[14]],
       [q[5],[83.55,5.96],[94.7,5.96],...q.slice(8,10),q[12],q[13],back[0]]]){
      top(r,deck);
      for(const i of r[0]===q[0]?[1,2,3]:[0,1,2])wall(r,i,deck,h.entry).close();
    }
    const upper=[q[4],q[5],...back],wing=q.slice(9,13);
    top(upper,crest);top(wing,h.wing);
    for(const j of [1,2,3])wall(upper,j,crest,deck).close();
    wall(wing,3,h.wing,deck).close();
    const end=side(q[10],q[11]);
    for(const [x,d,w,l,t] of h.stacks){
      end.box(x,(h.wing+t)/2,d,w,t-h.wing,l,0x9a5342);
      end.box(x,t,d,w+.23,.13,l+.25,limestone);
    }
  }

  function terrace(){
    const a=honorsFront,{west,east,sill:y,back,lip,edge}=a;
    const shell=(l,r,s,t,z,c=0xb7ac9d)=>{
      if(!(r>l&&t>s))return;
      slab((l+r)/2,(s+t)/2,(floor+z)/2,r-l,t-s,z-floor,c);
    };
    // The pod under each column extends into the bank. Only the top course is exposed.
    const x0=a.stair[0][1],x1=a.stair[1][0];
    shell(x0,east,back,lip,y-.076);
    for(const u of series(x0,east,10)){
      const step=(east-x0)/10;
      slab(u,(lip+back)/2,y-.042,step-.009,lip-back,.086,0xd3c6b4);
    }
    for(const u of a.pillars){
      axis.post(u,(a.cap+y-.51)/2,-a.v,a.radius,a.cap-y-.49,ivory);
      axis.post(u,y+.064,-a.v,.37,.128,limestone);
      axis.post(u,a.cap-.585,-a.v,.34,.087,0xdad3c5);
    }

    // The western and eastern sidewalk approaches rise by different amounts.
    for(const [i,[L,R,bottom,n]] of a.stair.entries()){
      const top=stairTop(i),edge=stairFoot(i),start=railStart(i),rise=(y-bottom)/n,run=(edge-top)/n;
      shell(L,R,back,top,y,limestone);
      for(let j=0;j<n;j++){
        const z=top+j*run,t=y-(j+.5)*rise;
        shell(L,R,z,z+run,t,0xb9ae9f);
        slab((L+R)/2,z+run-.026,t+.004,R-L-.031,.05,.011,0x9d9487);
      }
      for(const u of [L+.06,R-.06]){
        const f=axis.sub(u,0,Math.PI/2);
        for(const [v,t] of [[start,y],[top,y],[edge,bottom]])
          f.post(v,t+.398,0,.026,.954,0x929490);
        for(const [hh,r] of [[.435,.031],[.863,.049]]){
          f.box((start+top)/2,y+hh,0,top-start+.01,r,r,0xb1b1a8);
          f.box((top+edge)/2,(y+bottom)/2+hh,0,Math.hypot(edge-top,y-bottom),r,r,0xb1b1a8,
            Math.atan2(bottom-y,edge-top));
        }
      }
    }
    // Bark bed with varied low poly foliage. No photographs are loaded in the game.
    const ground=world.groundAt||world.heightAt;
    const soil=(u,v)=>{
      const f=(v-lip)/(edge-lip);
      return (1-f)*(y-.02)+f*(ground(...p(u,edge))+.04)+.075*Math.sin(Math.PI*f);
    };
    let seed=3101;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const texture=paint(1536,192,c=>{
      c.fillStyle='#744935';c.fillRect(0,0,1536,192);
      const palette=['#512f25','#91624e','#72402a','#65402f','#9e7360','#614136','#8a503d'];
      c.lineCap='round';
      for(let j=0;j<48000;j++){
        const x=rand()*1536,y=rand()*192,a=rand()*6.28,R=1+rand()*5;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);
        c.strokeStyle=palette[Math.floor(rand()*7)];c.lineWidth=.61+rand()*1.78;c.stroke();
      }
    });
    k.layer('honorsBed',{map:texture});
    for(let j=0;j<27;j++)for(let i=0;i<4;i++){
      const m=(l,z)=>{
        const u=x0+(x1-x0)*l/27,v=lip+(edge-lip)*z/4;
        return point([u,v],soil(u,v));
      };
      k.quad('honorsBed',m(j,i),m(j+1,i),m(j+1,i+1),m(j,i+1),0xffffff,1,1,(x,y)=>[(j+x)/27,(i+y)/4]);
    }
    for(const [u,v,r] of a.shrubs){
      const base=soil(u,v)+r*.22;
      const pos=(i,j)=>{
        i%=8;
        const ang=i*Math.PI/4+.23*j,R=r*[1,.8,.41][j]*(1+.1*Math.sin(i+j+v));
        return point([u+R*Math.cos(ang),v+R*.62*Math.sin(ang)],base+r*[-.71,.23,.68][j]+r*.126*Math.sin(5*i));
      };
      for(let i=0;i<8;i++){
        for(let j=0;j<2;j++)k.quad('plain',pos(i,j),pos(i+1,j),pos(i+1,j+1),pos(i,j+1),
          [0x5e662e,0x75843c,0x636e35,0x82904d][(i+3*j)%4]);
        k.tri('plain',pos(i,2),pos(i+1,2),point([u,v],base+r*.87),0x8d984b);
      }
      // Small leaf sprays follow the slope. A few light tips echo the
      // flowering clumps in the reference without a fixed planting grid.
      for(let i=0;i<205;i++){
        const a=rand()*6.28,b=rand()*2.02-.42,R=r*(.89+.27*rand());
        const dx=Math.cos(a)*Math.cos(b),dz=Math.sin(a)*Math.cos(b);
        const U=u+dx*R,V=v+dz*R*.72,Y=base+Math.sin(b)*R;
        for(let q=0;q<3;q++){
          const w=.02+.021*rand(),t=a+q*2.094;
          const stem=point([U,V],Y),tip=point([U+2*w*Math.cos(t),V+2*w*Math.sin(t)],Y+.1*rand()+.027);
          const flank=s=>point([U+w*Math.cos(t)+w*Math.sin(t)*s,V+w*Math.sin(t)-w*Math.cos(t)*s],Y+.037);
          const c=b>.03&&rand()<.235?0xeabdb1:[0x525432,0x797440,0x586330,0x8a8354,0x7b6041][Math.floor(rand()*5)];
          k.quad('plain',stem,flank(-1),tip,flank(1),c);
        }
      }
    }
    honorsStreet({k,p,axis,point,slab,side,ground,paint,lamp:a.lamp});
    // Banded brick equipment enclosure and ribbed gate seen from the west.
    const [a0,b0,V,H]=a.screen;
    const wall=(x,X,z,Z)=>{
      shell(x,X,z,Z,H,0xc6aa89);
      slab((x+X)/2,(z+Z)/2,H+.035,X-x+.038,Z-z+.04,.086,limestone);
      for(const dy of [.32,.85,1.38])
        slab((x+X)/2,(z+Z)/2,H-dy,X-x+.015,Z-z+.021,.071,0x945c46);
    };
    wall(a0,7.45,V-.14,V+.14);
    wall(a0,a0+.19,-1.16,V);
    for(let j=0;j<15;j++)slab(7.53+j*.143,V-.03,H-.84,.139,.052,1.67,j%2?0xb1a589:0xbbad91);
    for(let j=0;j<21;j++)slab(a0+.07,-1.18-.097*j,H-1,.112,.091,2.02,0xad9980);
    slab(7.46,-.72,286.46,2.9,1.45,2.31,0x717860);
    slab(7.46,-.72,287.63,2.95,1.49,.069,0x838a78);
  }
  function honors(){
    terrace();
    top(q,deck,0x818389);
    top(h.bay,deck+.14);
    wall(h.bay,3,deck+.14,deck).close();
    for(let i=0;i<3;i++){
      const f=wall(h.bay,i,deck+.14,floor,0xffd5b1);
      for(const y of rows)f.row(i===1?2:1,y,1.56,1.63,2,ivory,4);
      f.close();
    }
    const [,z,cap]=h.entry;
    for(let i=0;i<q.length;i++){
      const stair=i===12,main=i===14,base=i===15||i===9;
      const f=wall(q,i,deck,floor,0xffd5b1,'brick',base?293.62:floor);
      if(stair){
        f.win(0,287.22,3.6,16.16,4,ivory,4);
        for(let j=1;j<10;j++)f.panel(-1.84,1.84,z+1.6*j,z+1.6*j+.06,ivory,.02);
        for(const x of [-2.08,2.08])f.box(x,295.8,.05,.45,17.32,.22,0x985341);
      }else if(main){
        const X=u=>(q[14][0]+q[15][0])/2-u;
        honorsDoors(f,X);
        for(const [j,u] of honorsFront.bays.entries()){
          const x=X(u),w=honorsFront.widths[j];
          f.win(x,z,w,3.15,4,ivory,4);
          f.panel(x-w/2,x+w/2,z+.94,z+1.01,ivory,-.064);
        }
        for(const u of [12.5,14.65,21.63,23.78])for(const y of rows){
          const x=X(u);
          f.win(x,y,1.66,1.64,2,ivory,4);
          if(y<301)f.panel(x-.84,x+.84,y+1.68,y+3.17,limestone);
        }
        const [middle,width,height]=yard21.window;
        for(const y of rows){
          const x=X(middle);
          f.win(x,y-.31,width,height,4,ivory,4);
          f.panel(x-width/2,x+width/2,y+.39,y+.44,ivory,-.063);
        }
        const fascia=yard21.fascia28;
        for(let a=0;a<fascia.count;a++){
          const {depth,curve,first,pitch,height}=fascia;
          const d=depth+curve*Math.sin(a*.35),u=X(first+pitch*a);
          f.box(u,cap-height/2,d*.5,pitch-.008,height,d,limestone);
          f.box(u,cap+.035,d*.5,pitch+.002,.076,d+.066,ivory);
          f.box(u,cap-height+.015,d+.008,pitch,.03,.05,0x887462);
          f.box(u,cap-height-.012,d*.5,pitch-.012,.022,d-.12,0xac9e88);
          f.box(u+pitch/2-.012,cap-height/2,d+.005,.017,height-.04,.012,0x918370);
          f.post(u,cap-height-.031,1.2,.114,.025,0x615950);
          f.post(u,cap-height-.047,1.2,.081,.012,0xe8dec6);
        }
        for(let j=0;j<10;j++){
          f.panel(X(9.4),X(2.56),286.76+j*.46,287.14+j*.46,0xc3a889,.034);
        }
      }else if(f.w>4){
        const n=Math.max(1,Math.round(f.w/3.75));
        for(const x of series(-f.w+.62,f.w-.62,n)){
          if(base){
            f.win(x,287.61,1.54,2.11,2,ivory,4);
            f.win(x,291.39,1.54,1.84,2,ivory,4);
          }
          for(const y of rows){
            if(base&&y<294)continue;
            const w=base?1.56:1.95;
            for(const s of [-1,1])f.win(x+s*w,y,w-.12,1.64,2,ivory,4);
            f.panel(x-w/2,x+w/2,y-.04,y+1.7,limestone);
            if(y+3.18<deck)f.panel(x-w*1.5,x+w*1.5,y+1.7,y+3.14,0xd6c9b5);
          }
        }
        if(base){
          // Stone coursing stops at the two lower rows of window openings.
          for(let j=0;j<17;j++){
            const z=285.2+j*.47;
            if(z<287.5||z>289.8&&z<291.3)f.band(z,.066,0xab9183,.087);
            else for(const x of series(-f.w+.62,f.w-.62,n)){
              const pitch=(2*f.w-1.24)/n;
              f.panel(x-pitch/2,x-.84,z,z+.052,0xaa8c7a,.012);
              f.panel(x+.84,x+pitch/2,z,z+.052,0xaa8c7a,.012);
            }
          }
          f.band(293.62,.25,limestone);
        }
      }
      f.band(deck-.06,.16,ivory);f.close();
    }
    solid(rect(30.5,38.6,-11.25,-.94),deck,crest,0xffd5b1);
  }

  function north(){
    top(q,deck,0x747575);
    const green=0x3a5450;
    for(let i=0;i<q.length;i++){
      const f=wall(q,i,deck,floor,0xecc5b3);
      const end=[1,5,7,11].includes(i),galleria=i===9||i===3;
      if(end||galleria){
        const span=end?3.5:7.92;
        for(const [j,z] of rows.entries()){
          if(j===0&&end&&i!==7)continue;
          const door=end?(i===7?j===0:j===1):j===1;
          const y=door?z-.9:z,hh=door?2.52:1.74;
          f.win(0,y,span,hh,end?4:8,green,3,door);
          if(!door&&z<305&&j>0)f.panel(-span/2,span/2,z+hh+.04,z+3.03,green);
          if(door){
            if(end){
              for(const x of [-3.05,3.05])f.win(x,y+.78,1.04,1.63,2,green,3);
              f.box(0,y+2.73,.26,4.15,.19,.67,limestone);
            }else{
              f.box(0,y+2.85,1.61,9.21,.23,3.6,limestone);
              for(const x of [-3.94,3.94])f.post(x,y+1.35,2.82,.089,2.91,green);
              for(let j=0;j<7;j++)f.box(0,300+j*.155,.17,8.85,.081,.37,green);
            }
            doorstep(f,0,y,end?4.02:7.9,end?.86:2,2);
          }
          for(const x of [-span/2,span/2])f.box(x,z+1.15,.03,.112,3.14,.24,green);
        }
      }else{
        const n=Math.round(f.w*.43);
        for(const z of rows)f.row(n,z,2.95,1.65,4,green,3);
      }
      f.band(deck-.06,.16,limestone,.19);
      f.close();
    }
  }

  function south(){
    const back=rect(48.9,59.6,-1.35,50.6),e=301.18;
    pitched([back[1],back[2],back[3],back[0]],e,h.back);
    for(const [i,[,t,T,y]] of h.wings.entries()){
      const j=[11,7,3][i],end=q[j][0],a=q[(j+1)%q.length][1],b=q[j][1];
      for(const [l,r,R,E] of [[end,h.join,t,t-3.92],[h.join,59.6,T,T-4]]){
        const base=rect(l,r,a,b);
        pitched(base,E,R);
        top(base,E-.015);
        const front=l===end;
        for(const index of [0,2]){
          const f=wall(base,index,E);
          for(let z=E-2.51;z>y-.9;z-=3.25)f.row(front?8:10,z,1.17,1.89);
          f.band(E-.03,.19,ivory,.31);
          f.band(E-5.96,.11,limestone);
          f.band(y+.21,.28,limestone);
          f.close();
        }
        if(front){
          const f=wall(base,3,E);
          f.win(0,y,1.68,2.52,2,iron,4,true);
          for(const x of [-3.04,3.04])for(let j=0;j<3;j++)f.win(x,y+.86+3.22*j,1.19,1.87);
          for(let j=0;j<2;j++)f.win(0,y+3.36+j*3.12,1.18,1.83);
          for(const x of [-1,1])f.box(x,y+1.42,.11,.3,2.86,.34,limestone);
          f.box(0,y+2.89,.13,2.59,.38,.42,ivory);
          doorstep(f,0,y,2.68);
          fan(f,0,E+1.58,.57,ivory,true);
          f.band(y+.2,.24,limestone);
          f.band(E-5.96,.12,limestone);f.close();
        }else{
          wall(base,3,E,t-3.92).close();
          const f=wall(base,1,E);
          for(let z=E-2.35;z>y;z-=3.25)f.row(3,z,1.11,1.84);
          f.close();
        }
      }
    }
    for(const [a,b] of [[8.92,19.35],[29.45,40.45]]){
      const r=rect(48.9,59.6,a,b);
      for(const i of [1,3]){
        const f=wall(r,i,e);
        for(const z of [291.6,294.83,298.06])f.row(3,z,1.2,1.9);
        f.band(e,.2);f.close();
      }
    }
    // Triangular end of the rear roof over the long wings.
    wall(back,2,e,300.76).close();
  }

  ({Eiesland:eiesland,Stalnaker:stalnaker,Dadisman:dadisman,Honors:honors,BoremanNorth:north,BoremanSouth:south})[h.key]();
  for(const [l,r,a,b,t] of h.plant||[]){
    solid(rect(l,r,a,b),deck-.01,t);
    slab((l+r)/2,(a+b)/2,t,r-l+.28,b-a+.28,.14,limestone);
    for(let j=0;j<6;j++)slab((l+r)/2,b+.028,t-.35-j*.14,(r-l)*.67,.088,.076,iron);
  }
  return true;
}
