import * as T from './vendor/three.module.min.js';
import {wesley,corner,salon,salonBlock} from './params/wesley.js';
import {yard,notices} from './front-yard.js';

const trim='#b9a992',joint='#847660',dark='#332e2b',edgeColor='#665547',iron='#252629';
const both=[-1,1],pi=Math.PI;

// Short courses and split stone faces, separate from the limestone at Woodburn.
// This and the leaded glass pattern are generated, never cropped from a photo.
function materials(layer,paint){
  let seed=7046;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const blocks=paint(768,768,(c,w,h)=>{
    c.fillStyle='#594f42';c.fillRect(0,0,w,h);
    let y=0;
    for(const row of [58,44,78,52,46,64,55,84,54,70,47,52,64]){
      const n=4+Math.floor(rnd()*5),offset=rnd()*150;
      let start=-offset;
      for(let j=0;j<n;j++){
        const end=(j+1)*w/n-offset+(j===n-1?0:rnd()*38-19);
        const base=54+21*rnd();
        for(const dx of [0,w]){
          const a=start+dx,b=end+dx;
          if(a>w||b<0)continue;
          const fill=(value)=>c.fillStyle='hsl(34 19% '+value+'%)';
          fill(base-22);c.fillRect(a+1,y+1,b-a-2,row-2);
          fill(base+12);c.fillRect(a+2,y+1,b-a-5,row-6);
          fill(base);c.fillRect(a+4,y+5,b-a-9,row-11);
          for(let k=0;k<145;k++){
            const x=a+2+rnd()*(b-a-15),v=y+2+rnd()*(row-10);
            fill(base+(rnd()-.5)*44);
            c.fillRect(x,v,1+rnd()*10,1+rnd()*6);
          }
        }
        start=end;
      }
      y+=row;
    }
  });
  blocks.wrapS=blocks.wrapT=T.RepeatWrapping;
  layer('wesleyStone',{map:blocks});
  const lead=paint(384,576,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,64,h);
    for(const [y,col] of [[0,'#263548'],[.26,'#52627a'],[.57,'#3b4d64'],[1,'#19212e']])g.addColorStop(y,col);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let j=0;j<17;j++)for(let i=-1;i<13;i++){
      const x=i*32+16*(j%2),y=j*36;
      c.strokeStyle='#172332';c.lineWidth=2.4;
      c.fillStyle=['#baa88150','#7da3b332','#39576c44','#18263933'][Math.floor(4*rnd())];
      c.beginPath();c.moveTo(x,y-36);c.lineTo(x+16,y);c.lineTo(x,y+36);c.lineTo(x-16,y);c.closePath();
      c.fill();c.stroke();
      c.strokeStyle='#b2b49d80';c.lineWidth=1.5;c.beginPath();c.arc(x,y,4,0,2*pi);c.stroke();
    }
  });
  layer('leaded',{map:lead,emissiveMap:lead,emissive:0xe0b876,emissiveIntensity:0});
}

export function church(b,low,{wall,quad,tri,edge,layer,paint,arch,ring,face,pyramid,pitchedFront,world}){
  materials(layer,paint);
  const base=edge(b.sourceRing??b.ring,1),root=base.sub(-base.width/2,0);
  const stone='wesleyStone',tint='#f6eedf';
  const {bed,ground,shrub}=yard(root,world,{quad,tri}),label=notices({quad,layer},paint);
  function bar(f,x,y,w,h,d=.01,color=iron){f.box(x,y,d,w,h,.07,color)}
  function border(f,x,y,w,h,r,k,d,color){
    const a=arch(x,y,w,h,r,18),o=arch(x,y-k,w+2*k,h+2*k,r+k,18);
    ring(f,a,o,d,color,-.018);
  }
  function tracery(f,a,y,w,h,r,count,light=true){
    a.cut(0,y,w,h,r,-.18);
    const p=arch(0,y,w,h,r,18);
    const pos=i=>f.point(...p[i],-.176);
    const uv=i=>[p[i][0]/w+.5,(p[i][1]-y)/h];
    for(let i=1;i<p.length-1;i++)tri('leaded',pos(0),pos(i),pos(i+1),light?'#dfedff':'#828895',uv(0),uv(i),uv(i+1));
    const col=light?'#8e847b':dark;
    border(f,0,y,w,h,r,.085,.006,col);
    const inner=arch(0,y,w+.18,h+.09,r+.09,18),outer=arch(0,y,w+.82,h+.41,r+.41,18);
    for(let j=2;j<inner.length-1;j++){
      const q=(p,k)=>f.point(...p[k],.06);
      quad('plain',q(inner,j),q(inner,j+1),q(outer,j+1),q(outer,j),[trim,'#a4937b','#ccbda7',joint][j%4]);
    }
    const div=w/count,top=y+h-r;
    for(let j=0;j<count;j++){
      const x=(j-(count-1)/2)*div,up=top+(j===1&&count===3?.44:0);
      const rim=arch(x,y,div-.09,up-y+div*.42,div*.42,14);
      ring(f,rim,arch(x,y-.056,div+.022,up-y+div*.42+.112,div*.42+.056,14),-.065,col,-.12);
      if(j>0){
        const u=x-div/2;
        const ht=h-r+r*Math.sqrt(1-(2*u/w)**2);
        f.box(u,y+ht/2,-.082,.093,ht,.156,col);
      }
    }
    for(let j=1;j<4;j++)bar(f,0,y+(top-y)*j/3,w,.062,-.133);
    if(count===2){
      for(const v of [1.09,2.27,3.72,4.43])bar(f,0,y+v,w,.117,-.07);
      for(const s of both){
        bar(f,s*.65,y+3.01,1.04,1.16,-.115,'#312d2e');
        bar(f,s*.65,y+1.56,.15,.26,-.105,'#af8245');
        bar(f,s*.65,y+1.56,.084,.17,-.083,'#f0bf61');
      }
    }
    f.box(0,y-.135,.05,w+.51,.217,.34,trim);
  }
  function portal(f,a,y,w,h,r,modern,court=false){
    a.cut(0,y,w,h,r,-.47,.12);
    face(f,arch(0,y,w,h,r),-.45,'#1b2026');
    for(let i=0;i<3;i++)border(f,0,y,w+i*.32,h+i*.16,r+i*.16,.16,.07+.07*i,modern?trim:[edgeColor,joint,trim][i]);
    for(const s of both){
      const x=s*w*.237;
      f.box(x,y+1.27,-.387,w*.458,2.54,.09,modern?iron:'#65322a');
      if(modern)bar(f,x,y+1.39,w*.387,1.88,-.32,'#536478');
      else for(const v of [.61,1.8])bar(f,x,y+v,w*.324,.91,-.32,'#522820');
      f.box(s*.105,y+1.23,-.265,.035,.47,.13,'#ccad6f');
    }
    if(modern){
      for(const v of [2.64,3.78,4.99])bar(f,0,y+v,w,.108,-.34,joint);
      for(const u of [-.74,0,.74])bar(f,u,y+4.35,.067,3.48,-.33,joint);
      f.box(0,y+2.95,.87,w+1.43,.12,1.78,iron);
    }
    f.box(0,y-.07,-.25,w,.15,.54,trim);
    if(court)return;
    const [x,,z]=f.point(0,0,1.32);
    const n=Math.max(1,Math.round((y-world.heightAt(x,z))/.17));
    for(let i=0;i<n;i++){
      const len=.48+i*.254;
      const width=w+.74+i*.069;
      f.box(0,y-.096-i*.168,len/2,width,.184,len,'#615d57');
      f.box(0,y-.028-i*.168,len,width+.032,.046,.086,'#979187');
    }
    if(n>1)for(const s of both){
      const u=s*(w/2+.24),len=(n-1)*.254;
      for(const i of [0,n-1])f.post(u,y+.46-i*.168,.41+i*.254,.03,.93,iron);
      const rail=f.sub(u,.41,-pi/2);
      rail.box(len/2,y+.92-(n-1)*.084,0,Math.hypot(len,.168*(n-1))+.18,.054,.066,iron,-Math.atan2(.168,.254));
    }
  }
  for(const [i,[l,r,n,t,e,h]] of wesley.blocks.entries()){
    const x=(l+r)/2,z=-(n+t)/2,w=r-l,d=t-n,f=root.sub(x,-n);
    const annex=i===0,tower=i===5;
    for(let j=0;j<4;j++){
      const span=j%2?d:w,length=j%2?w:d;
      const side=root.sub(x,z,j*pi/2).sub(0,length/2);
      const a=wall(side,span,low,e,annex?'#e8d5cf':tint,annex?'brick':stone);
      if(annex){
        const positions=j===0?wesley.annex.map(q=>q-x):j===3?[-8.71,-.31,3.82,7.34]:[];
        for(const u of positions)for(const y of wesley.sills){
          if(j===3&&y<290)continue;
          const width=j===3&&u>0?1.13:2.96;
          if(j)a.window(u,y,width,1.99,0,3);
          else{
            a.cut(u,y,width,1.99,0,-.16);
            const p=(x,v)=>side.point(u+x,y+v,-.153);
            quad('pane',p(-1.48,0),p(1.48,0),p(1.48,2),p(-1.48,2),'#f6ffff',1,1,
              (s,t)=>[(1+Math.floor((u+15)/6)+s*.97)/8,(1+t*.98)/6]);
            for(const v of [-1.45,-.49,.49,1.45])bar(side,u+v,y+.99,.07,2,-.084);
            for(const v of [.035,.99,1.94])bar(side,u,y+v,width,.062,-.087);
            side.box(u,y-.04,0,3.01,.079,.32,joint);
          }
        }
        side.box(0,e+.07,0,span+.12,.16,.39,edgeColor);
      }
      if(i===1&&!j){
        for(const u of [31.86,34.27])for(const y of [283.78,287.38])
          a.window(u-x,y,1.1,1.75,0,5);
      }
      if(i===2||i===4){
        const big=i===4;
        if(j===0||j===2&&big){
          const [,sill,width,height,rise]=wesley.arches[+big];
          tracery(side,a,sill,width,height,rise,big?3:2,big);
          if(big){
            for(const u of [-2.1,0,2.1])a.window(u,280.84,1.64,.67,0,3);
            for(const s of both){
              side.box(s*(w/2-.53),(e+low)/2,.19,.78,e-low,.63,joint);
              side.box(s*(w/2-.53),e+.12,.19,.97,.28,.8,trim);
            }
            for(const y of [281.89,281.55])bar(side,0,y,7.2,.041,.9);
            for(let k=-2;k<=2;k++)side.post(k*1.78,281.41,.9,.035,1.04,iron);
          }
        }
      }
      if(i===3&&!j||i===6&&!j){
        const modern=i===6;
        portal(side,a,...wesley.doors[modern?0:1].slice(1),modern);
        const pos=modern?[-1.81,0,1.81]:[-1.12,0,1.12];
        for(const u of pos)a.window(u,modern?291.07:289.16,modern?.96:.68,1.49,0,4);
        for(const s of both){
          const u=s*(w/2-.28);
          side.box(u,(low+e)/2,.13,.54,e-low,.53,modern?'#d9c7a7':joint);
          side.box(u,e+.12,.14,.71,.27,.72,trim);
          if(!modern)pyramid(side,u,.13,e+.24,.77,.77,1.64,.045,.045);
        }
        if(!modern)for(let k=0;k<4;k++)side.box((k-1.5)*1.11,e+.27,0,.75,.52,.52,joint);
      }
      if(tower){
        if(j===1)portal(side,a,280.87,2.33,4.38,1.21,false,true);
        else tracery(side,a,282.95,2.35,3.73,1.14,1,false);
        for(const u of [-1.13,0,1.13])a.window(u,289.01,.64,1.62,0,4);
        for(const y of [288.49,296.3,303.39])side.box(0,y,.12,4.11,.25,.52,joint);
        for(const s of both){
          a.window(s*.77,296.64,1.39,4.86,.68,4);
          for(let k=0;k<20;k++)bar(side,s*.77,296.74+k*.211,1.32,.089,.015,'#302c29');
          for(const [bottom,top,wd] of [[low,288.22,1.01],[288.22,296.52,.83],[296.52,e,.71]]){
            side.box(s*2.74,(bottom+top)/2,.097,wd,top-bottom,.59,joint);
            side.box(s*2.74,top-.08,.15,wd+.08,.18,.67,trim);
          }
        }
      }
      a.finish();
    }
    if(i===1)pitchedFront(root.sub(r,z,pi/2),d,e,h,w,pewterColor,true,stone);
    else if(tower){
      pyramid(root,x,z,e,w,d,h,.12,.12,'#b4bcbf');
      for(const s of both)for(const q of both)pyramid(root,x+s*2.76,z+q*2.76,e,1,1,2.54,.06,.06);
    }else if(h){
      pitchedFront(f,w,e,h,d,pewterColor,true,stone);
      if(i===4){
        for(const side of [f,root.sub(x,-t,pi)]){
          side.box(0,e+1.85,.17,.71,1.42,.14,joint);
          side.box(0,e+1.85,.27,.48,1.29,.14,'#271e18');
        }
      }
    }else quad('plain',root.point(l,e,-n),root.point(r,e,-n),root.point(r,e,-t),root.point(l,e,-t),iron);
  }
  const [x,z,...dims]=wesley.spine;
  pyramid(root,x,-z,...dims);
  // Area 20, next to the north wall of the brick wing.
  const [a,b1,d]=wesley.guard;
  bed(a-10.32,b1,d,-24,'#716e70');
  for(let i=0;i<6;i++){
    const w=(b1-a)/6,u=a+(i+.5)*w,y=ground(u,d);
    root.box(u,y+.193,d,w+.02,.58,.32,'#a4998a');
    root.box(u,y+.889,d,w+.02,.235,.092,'#9a8571',-.054);
    root.post(u-w/2,y+.797,d,.033,.91,iron);
    root.box(-6.55,ground(-6.55,-3-i*2.91)+.073,-3-i*2.91,4.96,.041,.089,'#dbb865');
    root.post(-5.75,y+.75,-3-i*2.91,.028,1.53,iron);
    label(root.sub(-5.75,-3-i*2.91,-pi/2),0,y+1.42,.03,.24,.34,12);
  }
  root.post(b1,ground(b1,d)+.81,d,.032,.86,iron);
  const sign=ground(a,-.28)+1.73;
  root.post(a,sign-.82,-.28,.047,2.06,iron);
  root.box(a,sign,-.28,.91,.98,.075,iron);
  label(root,a,sign,-.23,.87,.92,0);
  const [u,v]=wesley.utility,h=ground(u,-v);
  for(const s of both)root.post(u+.68*s,h+.69,-v,.112,1.41,'#f6cc56');
  root.box(u,h+.58,-v,1.36,.154,.157,'#f6cc56');
  for(const x of [-.19,.19])root.post(u+x,h+.38,-v-.22,.054,.82,iron);
  root.box(u,h+.86,-v-.22,.52,.25,.24,joint);
  for(const [a,b,n,m] of wesley.beds)bed(a,b,-n,-m,a>=48&&a<64?'#759039':'#6b4c38');
  for(const u of wesley.stems)shrub(u,u<36?.18:u<41?.92:.72,.58+u%1*.42,.41);
  const [bu,bv]=wesley.board,by=ground(bu,-bv);
  for(const s of both){
    root.post(bu+s*.734,by+1.33,-bv,.042,2.73,iron);
    root.box(bu+s*.37,by+2.78,-bv,.81,.084,.19,iron,-s*.34);
  }
  root.box(bu,by+1.75,-bv,1.46,1.86,.14,iron);
  label(root,bu,by+1.75,-bv+.08,1.38,1.74,1);
  root.box(bu,by+.083,.83,1.78,.142,.48,trim);
  for(const u of wesley.pipes){
    const y=ground(u,-.54),top=290.17;
    root.post(u,(y+top)/2,-.54,.082,top-y,edgeColor);
    for(let j=1;j<9;j+=2)root.box(u,y+j,-.54,.19,.056,.19,joint);
  }
  root.box(57.22,280.48,.38,8.24,.93,.24,joint);
  root.box(57.22,280.95,.38,8.36,.106,.32,trim);
  for(const u of [65.96,68.37])root.box(u,281.03,.128,1.24,1.18,.098,dark);
  for(const [u,w,d] of [[57.24,9.21,-.28],[67.18,5.66,.21]])root.box(u,282.36,d,w,.12,.31,joint);
  const [left,right,n,m]=wesley.court,top=280.76;
  root.box((left+right)/2,top-.68,-(m+n)/2,right-left,1.23,m-n,'#726455');
  root.box((left+right)/2,top-.057,-(m+n)/2,right-left,.11,m-n,'#799642');
  const [start,end,v0,door]=wesley.steps;
  const front=root.sub(right,-n,pi/2);
  const len=m-n,q=(a,y)=>front.point(a,y,.024);
  quad(stone,q(0,279.04),q(len,279.04),q(len,top),q(0,top),tint,7,.79);
  front.box(len/2,top,.02,len+.33,.16,.46,trim);
  root.box((left+right)/2,top,-n,right-left,.17,.43,trim);
  for(let i=0;i<5;i++)shrub(70.68,-(n+1.71+i*2.54),1.64,1.47,top,true);
  const plaque=front.sub(7.7,-3.42);
  plaque.box(0,top+.27,0,3.73,.54,.71,joint);
  plaque.box(0,top+.66,0,3.36,.58,.36,iron);
  label(plaque,0,top+.66,.192,3.27,.53,2);
  const stairs=root.sub(start,-v0,pi/2);
  for(let i=0;i<9;i++){
    const len=(end-start)*(i+1)/9;
    stairs.box(0,door-.095-i*.165,len/2,5.82,.19,len,'#8f897b');
    if(i%2===0)for(const s of [-1,0,1])stairs.post(s*2.64,door+.44-i*.165,len,.036,.93,iron);
  }
  for(const s of [-1,0,1])root.box((end+start)/2+.59,door+.25,-v0+s*2.64,end-start,.058,.064,iron,-.246);
  // Compact, clipped boxwood crowns. A perturbed skin hides the ground
  // under the foliage and lets the silhouette break up at walking height.
  let seed=331;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(const [u,v,height] of wesley.hedges){
    const [x,,z]=root.point(u,0,-v),y=world.heightAt(x,z);
    const w=Math.min(.76,height*.43);
    const pos=(a,t,r)=>root.point(u+w*r*Math.cos(a),y+height*t,-v+w*.89*r*Math.sin(a));
    const colors=u<32?['#344e48','#829b80','#87998c','#648168','#576e5f','#456354']:
      ['#273415','#424e20','#314224','#536134','#39411e','#1f2814'];
    const rows=[[-.12,.75],[.07,.91],[.28,.95],[.57,.975],[.8,1],[.94,.86],[.99,.54],[1,0]];
    if(u<32)for(const q of rows)q[1]*=1-.82*Math.max(0,q[0]-.16);
    let prev;
    for(const [t,r] of rows){
      const q=Array.from({length:19},(_,k)=>pos(k*2*pi/19,t+random()*.03,r*(.9+random()*.16)));
      if(prev)for(let k=0;k<19;k++){
        const l=(k+1)%19;
        quad('plain',prev[k],prev[l],q[l],q[k],colors[t>.8?1:0]);
      }
      prev=q;
    }
    for(let k=0;k<570;k++){
      const a=2*pi*random(),i=1+Math.floor(6*random()),t=random();
      const y0=rows[i][0]+(rows[i+1][0]-rows[i][0])*t;
      const r=rows[i][1]+(rows[i+1][1]-rows[i][1])*t;
      tri('plain',pos(a,y0,r-.031),pos(a+.118,y0+.058,r+.061),pos(a-.092,y0+.021,r+.075),
        colors[Math.floor(random()*colors.length)]);
    }
  }
}
const pewterColor='#a1acb2';

// The first-floor shop wraps the intersection. The clapboard house steps
// back above it, leaving a small porch exposed on the western half.
export function shopCorner(b,low,{wall,quad,tri,edge,layer,paint,pyramid,pitchedFront,world}){
  const {store,awning,eave,ridge,upper:[l,r,n,t],gable:[a,c,q],porch}=corner;
  const f=edge(b.ring,2),D=edge(b.ring,3).width;
  const cover='#eee2cc',wine='#863425';
  const label=notices({layer,quad},paint);
  const corrugation=paint(128,128,(c,w,h)=>{
    c.fillStyle='#c18c7c';c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=8){
      c.fillStyle='#522522';c.fillRect(i,0,2,h);
      c.fillStyle='#efc6b1';c.fillRect(i+2,0,2,h);
    }
  });
  corrugation.wrapS=T.RepeatWrapping;
  layer('awning',{map:corrugation});
  function building(origin,width,depth,y,top,material,decorate){
    for(let j=0;j<4;j++){
      const h=j%2?depth:width;
      const g=origin.sub(0,-depth/2,j*pi/2).sub(0,(j%2?width:depth)/2);
      const w=wall(g,h,y,top,material==='brick'?'#e4c6ae':cover,material);
      decorate(g,w,j,h);
      w.finish();
    }
  }
  building(f,f.width,D,low,store,'brick',(g,w,j,h)=>{
    const [x,,z]=g.point(0,0,.7),y=world.heightAt(x,z);
    const panes=j===0?corner.front:j===1?[[-3,2.45],[1.82,2.67]]:[];
    for(const [u,width] of panes){
      const entry=width<1.6;
      w.window(u,entry?y+.08:y+.69,width,entry?2.39:1.83,0,entry?5:4);
      if(j){
        if(u<0)label(g,u,y+1.58,-.046,1.71,.56,10);
        else for(const s of both)label(g,u+s*.56,y+1.58,-.05,.97,1.39,9);
      }
      if(entry){
        g.box(u+.36,y+1.17,.02,.045,.41,.17,iron);
        g.box(u,y+.11,.12,width+.14,.16,.39,joint);
        if(u>-3)g.box(u,y+1.24,-.115,width-.11,2.24,.068,'#cabb9b');
        else{
          label(g,u,y+1.88,-.077,.76,.25,8);
          for(let i=0;i<6;i++)g.box(u+.33*(i%2?1:-1),y+1.18+i*.09,-.068,.09,.081,.015,cover);
          g.box(u,y+1.41,-.067,.32,.35,.026,cover);
        }
        g.box(u,y+1.19,-.022,width,.046,.05,trim);
      }else{
        g.box(u,y+2.21,-.05,width,.038,.061,trim);
        for(const k of both)g.box(u+k*width*.416,y+1.54,-.08,.043,1.68,.051,edgeColor);
        if(!j&&u>5){
          for(const x of both)for(const h of both)label(g,u+x*.78,y+1.61+h*.39,-.037,1.26,.69,9);
        }else if(!j){
          if(u<0){
            label(g,u,y+1.83,-.027,2.58,.58,8);
            for(const k of both){
              const p=(x,t)=>g.point(u+k*x,y+t,-.019);
              quad('plain',p(1.69,2.48),p(.57,2.48),p(1.58,1.67),p(1.69,1.04),cover);
            }
          }
          for(const h of u<0?[.78]:[1.12,1.68]){
            g.box(u,y+h,-.015,2.71,.065,.087,cover);
            for(let k=-3;k<=3;k++){
              g.box(u+k*.33,y+h+.136,-.053,.23,.21,.156,k%2?'#db9c8c':cover);
              g.box(u+k*.33,y+h+.262,-.058,.26,.041,.177,wine);
            }
          }
        }
      }
    }
    const p=g.point;
    quad('awning',p(-h/2-.54,store,.54),p(h/2+.54,store,.54),
      p(h/2,awning,0),p(-h/2,awning,0),wine,h/1.35,1);
    g.box(0,store-.01,.52,h+1.17,.12,.17,trim);
    g.box(0,awning,.02,h+.08,.127,.106,dark);
  });
  const [xx,,zz]=f.point(0,0,.7),z0=world.heightAt(xx,zz);
  for(const [u,h,w,d] of corner.placards)label(f,u,z0+h,.058,w,d,u<0?8:10);
  for(const x of both)f.box(corner.ladder+x*.24,284.96,-1,.028,2.29,.043,iron);
  for(let i=0;i<7;i++)f.box(corner.ladder,284.03+i*.29,-1,.47,.024,.046,iron);
  f.box(-1.84,286.94,-1.04,.089,6.23,.11,trim);
  f.box(0,awning-.09,-D/2,f.width,.18,D,edgeColor);
  const m=f.sub((l+r)/2,-n);
  building(m,r-l,t-n,awning-.1,eave,'siding',(g,w,j,h)=>{
    for(let k=-1;k<2;k++)for(const y of [284.57,287.18])w.window(k*h*.31,y,1.23,1.45,0,2);
    g.box(0,eave,.18,h+.47,.23,.6,cover);
  });
  pyramid(m,0,-(t-n)/2,eave,r-l+.55,t-n+.52,ridge-eave,6,.11);
  const g=f.sub((a+c)/2,-q);
  building(g,c-a,n-q+.05,awning-.1,eave,'siding',(side,w,j,h)=>{
    if(!j)for(const y of [284.31,287.14])w.window(0,y,1.77,1.57,0,2);
    side.box(0,eave,.125,h+.33,.204,.42,cover);
  });
  pitchedFront(g,c-a,eave,ridge-eave,n-q+2.82,pewterColor);
  g.box(0,eave+.81,.179,1.04,.56,.072,iron);
  f.box(-4.34,porch,-2.28,4.96,.17,3.34,edgeColor);
  for(const x of [-6.67,-4.34,-2])f.box(x,(porch+awning)/2,-.72,.127,porch-awning,.127,cover);
  const [hx,,hz]=f.point(8.06,0,1.42),y=world.heightAt(hx,hz);
  f.post(8.06,y+.42,1.42,.15,.84,'#dfa528');
  f.box(8.06,y+.58,1.42,.48,.17,.18,'#dca11c');
  for(const h of [.21,.79,.87])f.post(8.06,y+h,1.42,.179,.067,'#e8ac1c');
  f.post(8.06,y+.95,1.42,.063,.13,'#e6ae25');

  const {w,d,cornice,ridge:peak,doors,glass}=salon;
  const face=edge(salonBlock.ring,0),[sx,,sz]=face.point(0,0,.21);
  const floor=world.heightAt(sx,sz)+.19;
  building(face,w,d,low,cornice,'brick',(g,a,j)=>{
    if(j)return;
    for(const u of doors){
      const x=w/2-u;
      a.window(x,floor,1.04,2.41,0,4);
      g.box(x,floor+1.21,.011,1.01,.042,.087,trim);
      g.box(x,floor+.05,.092,1.09,.17,.21,wine);
      g.box(x+.32,floor+1.1,.05,.052,.32,.092,edgeColor);
      g.box(x,floor+1.59,-.078,.49,.24,.047,u<4?wine:'#e4ba49');
    }
    for(const [u,l] of glass){
      a.window(w/2-u,floor+.58,l,1.52,0,4);
      if(u<2)label(g,w/2-u,floor+1.43,-.067,.75,.36,15);
      else{
        label(g,w/2-u+.51,floor+1.31,-.06,.98,.88,13);
        for(let i=0;i<6;i++)g.box(w/2-u-.54,floor+.92+i*.16,-.055,.81,.068,.041,cover);
      }
    }
    g.box(0,floor-.12,.19,2.89,.22,.46,'#413f5a');
    for(let i=0;i<11;i++)g.box(.038,floor+.51+i*.097,.089,.17,.082,.084,i%2?wine:cover,.31);
    const p=(s,z,d)=>g.point(s*w*.52,z,d);
    quad('slate',p(-1,cornice-.89,.67),p(1,cornice-.89,.67),p(1,cornice,0),p(-1,cornice,0),dark,3,.47);
    g.box(0,cornice-.88,.65,w+.41,.086,.086,cover);
  });
  const roof=face.sub(-.24,-.97);
  building(roof,6.56,11.85,cornice-.02,286.27,'siding',g=>{});
  const pt=(u,y)=>roof.point(u,y,.149);
  pitchedFront(roof,6.7,286.27,peak-286.27,11.88,dark);
  tri('siding',pt(-3.26,286.25),pt(3.26,286.25),pt(0,peak),edgeColor,[0,0],[4,0],[2,1]);
  roof.box(0,284.92,.08,6.56,2.45,.103,'#774635');
  for(let i=-11;i<=11;i++)roof.box(i*.283,284.92,.14,.024,2.41,.023,'#583627');
  roof.box(0,287.18,.19,1,.76,.13,cover);
  for(const i of both)roof.box(0,287.18+i*.17,.27,.88,.284,.053,edgeColor);
  for(const i of both){
    const g=face.sub(-.67+i*.97,.62,i*.55);
    g.box(0,284.19,0,2.32,1.83,.21,joint);
    label(g,0,284.19,.115,2.27,1.74,13);
    g.box(0,283.42,-.69,.1,.1,1.43,iron);
  }
  pyramid(roof,1.22,-5.74,286.25,5.17,8.2,3.88,1.33,1.72,edgeColor);
  // The sloping metal canopy over the next storefront returns around
  // the salon side. Leave the public walking strip clear beneath it.
  const [[i,j],[n1,t1]]=salon.next;
  const p=(u,v)=>face.point(v-salon.axis[1]-w/2,0,salon.axis[0]-u);
  const next=edge([p(i,j),p(n1,t1)].map(([x,,z])=>[x,z]),0);
  const [sill,peak2,depth]=salon.awning,span=next.width;
  next.box(0,281.52,.17,span,4.48,.31,edgeColor);
  next.box(0,sill,depth/2,span+.24,.115,depth,iron);
  const canopy=(x,y,z)=>next.point(span*x/2,y,z);
  quad('plain',canopy(-1,sill,depth),canopy(1,sill,depth),canopy(1,peak2,.54),canopy(-1,peak2,.54),'#786e53');
  for(const x of both)tri('plain',canopy(x,sill,.46),canopy(x,sill,depth),canopy(x,peak2,.54),edgeColor);
  for(let x=0;x<40;x++){
    const strip=next.sub(span*(x/40-.5),0,-pi/2);
    strip.box((depth+.54)/2,(sill+peak2)/2,0,Math.hypot(depth-.54,peak2-sill),.039,.044,edgeColor,-.77);
  }
  for(let x=0;x<5;x++){
    const u=4.83-1.68*x;
    next.box(u,281.81,.35,1.66,2.69,.11,iron);
    next.box(u,281.82,.42,1.52,2.53,.047,x<4?'#488537':'#2a3842');
    if(x<4)for(let v=0;v<3;v++)next.box(u,281.18+v*.73,.45,1.08,.088,.03,'#cee08b');
  }
}
