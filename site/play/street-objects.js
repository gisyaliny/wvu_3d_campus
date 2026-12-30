import * as T from './vendor/three.module.min.js';
import {paint} from './architecture.js';
import {streetMetal} from './street-surface.js';
import {fittings29,poles,spans,feeds,meters,cans,lanterns,signs,lotLight,bluePost} from './params/high-street.js';
import {downtownObjects} from './params/downtown-objects.js';
import {campusObjects} from './params/campus-objects.js';
import {highDetails} from './high16.js';
import {alley} from './params/high16.js';
import {makeBenches} from './bench23.js';
import {buildSlopeBench} from './slope23.js';

const iron='#29282a',dark='#201c1b',tin='#acaaa2',chrome='#d8d7ca',oak='#684834',black='#151419';
const pi=Math.PI,cos=Math.cos,sin=Math.sin;
const at=([x,y,z],a,d,h=0)=>[x+d*cos(a),y+h,z+d*sin(a)];
const spacing=p=>p===poles.shop||p===poles.blue?.74:1.11;
const pos=(p,g,h)=>[p[0],g(p[0],p[1])+h,p[1]];

// Shared by insulators, service drops and the visual regression tests.
export function overhead(ground){
  const result=[];
  const add=(a,b,sag,width,tint)=>result.push({a,b,sag,width,tint});
  for(const [start,end,sag,count] of spans){
    function hook(key,dist,height){
      const p=poles[key];
      return at(pos(p,ground,p[2]+height),p[3],dist);
    }
    for(const dx of [-1,0,1])
      add(hook(start,dx*spacing(poles[start]),-.14),hook(end,dx*spacing(poles[end]),-.14),sag,.021,'#393639');
    for(let j=0;j<count;j++){
      const drop=[-2.92,-3.54,-4.02,-4.32,-4.4][j];
      const offset=j===0?-.17:.18;
      add(hook(start,offset,drop),hook(end,offset,drop),sag*(j===1?1.45:1.1),
        j===count-1?.058:.031,j===count-1?black:'#353036');
    }
  }
  const anchor=ref=>Array.isArray(ref)?ref:poles[ref];
  for(const [u,v,h,k,s] of feeds)add(pos(anchor(u),ground,h),pos(anchor(v),ground,k),s,.027,iron);
  return result;
}

export function buildStreetObjects(scene,world,{box,post},low){
  const ground=world.groundAt,lamps=[],panels=new Map();
  streetMetal(world,{box,post});
  const base=(pt,h=0)=>pos(pt,ground,h);
  function bar(a,b,w,c,d=w){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,
        Math.hypot(dx,dy,dz)+.004,w,d,c,-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)));
  }
  function cable({a,b,sag,width,tint}){
    let prev=a;
    const n=low?7:14;
    for(let i=1;i<=n;i++){
      const f=i/n,p=a.map((u,j)=>u+(b[j]-u)*f);
      p[1]-=4*sag*f*(1-f);
      bar(prev,p,width,tint);
      prev=p;
    }
  }
  function loop(o,angle,r,w){
    let prev=at(o,angle,r);
    for(let i=1;i<=24;i++){
      const t=pi*i/12,p=at(o,angle,cos(t)*r,sin(t)*r);
      bar(prev,p,w,black);
      prev=p;
    }
  }
  function band([x,y,z],h,r,color=tin){
    post(x,y+h,z,r,.058,color);
  }
  function mast(p,h,r,c){
    const [x,y,z]=base(p);
    post(x,y+h/2-.09,z,r,h+.18,c);
  }
  function cobra(p,h,a,reach=2.74){
    const m=base(p,h),k=at(m,a,.74,.47),q=at(m,a,reach-.32,.77);
    bar(m,k,.091,tin);bar(k,q,.086,tin);
    bar(at(m,a,0,-.54),k,.041,tin);
    const v=at(q,a,.26,-.012);
    box(...v,.776,.145,.39,'#8d9091',-a);
    box(...at(v,a,.086,.081),.475,.067,.34,tin,-a);
    lamps.push([at(v,a,.074,-.1),a,.54,.081,.31]);
  }
  for(const [id,p] of Object.entries(poles)){
    const [x,z,h,a,t,boom]=p;
    const b=base(p),top=base(p,h);
    const wood=id==='east'||id==='wesley'?'#85816a':id==='blue'?'#896148':oak;
    mast(p,h,.208,wood);
    post(x,b[1]+.32,z,.209,.78,'#4e4037');
    for(const k of [-.58,-2.92,-3.54,-4.02])band(top,k,.185,k< -2?iron:tin);
    if(id!=='wesley'){
      const twin=['shop','blue','east','west','terminal'].includes(id);
      for(const j of twin?[0,-.48]:[0]){
        const v=at(top,a,0,j-.37);
        bar(at(v,a,-1.37),at(v,a,1.37),.134,'#846954',.17);
        for(const u of [-spacing(p),0,spacing(p)]){
          const ins=at(v,a,u,.155);
          post(...ins,.079,.199,iron);
          if(!low)for(const d of [-.045,.026,.077])band(ins,d,.11,'#536568');
        }
        for(const u of [-1,1])bar(at(v,a,0,-.53),at(v,a,u*.81),.037,tin);
      }
      if(t)bar(at(top,a,-.92,-1.62),at(top,a,.92,-1.62),.135,iron);
      for(let i=0;i<t;i++){
        const u=(i-(t-1)/2)*.735;
        const v=at(at(top,a,u,-1.27),a+pi/2,.42);
        post(...v,.349,.87,'#b5b6af');
        band(v,-.394,.333,'#747471');band(v,.442,.367,chrome);
        for(const l of [-1,1]){
          const head=at(v,a,l*.136,.557);
          post(...head,.061,.2,iron);
          cable({a:head,b:at(top,a,u+l*.17,-.18),width:.026,tint:black,sag:.2});
        }
        bar(v,at(top,a,u,-1.57),.114,iron);
      }
      for(const d of [-2.92,-3.54,-4.02,-4.32]){
        if(!low)bar(at(top,a,-.23,d),at(top,a,.245,d),.075,iron);
      }
    }
    if(boom!==null)cobra(p,h-(id==='wesley'?1.33:1.95),boom,id==='wesley'?1.63:2.74);
    const plate=at(b,a+pi/2,.187,1.66);
    box(...plate,.107,.234,.024,'#eadfc2',-a);
    if(!low){
      for(const u of [-.056,0,.044])box(...at(plate,a+pi/2,.014,u),.074,.014,.012,iron,-a);
      for(let i=0;i<6;i++){
        const angle=i*pi/3;
        bar(at(b,angle,.204,.35),at(b,angle,.16,h-.7),.017,i%2?'#5a4234':'#997653');
      }
    }
  }
  const wires=overhead(ground);
  for(const s of wires)cable(s);
  // Terminate the existing service drops on both sides of North High.
  // Use the same parabolic span as the cable, keeping sleeves concentric.
  if(!low)for(const {a,b,sag} of wires.slice(-feeds.length)){
    if(a[2]>300)continue;
    const point=t=>a.map((v,i)=>v+(b[i]-v)*t-(i===1?4*sag*t*(1-t):0));
    const width=fittings29.brace/Math.max(1,Math.hypot(a[0]-b[0],a[2]-b[2]));
    for(const t of fittings29.cleats){
      bar(point(t-width/2),point(t+width/2),.066,black);
      bar(point(t-width*.28),point(t-width*.16),.072,tin);
    }
  }
  const coil=at(base(poles.loop,6.33),.572,-.88);
  for(const r of [.49,.45])loop(coil,.572,r,.036);
  bar(at(coil,.572,.42),base(poles.loop,6.05),.042,black);
  loop(at(base(poles.loop,6.07),.572,.34),.572,.247,.042);
  const cap=base(poles.south,7.25);
  bar(cap,at(cap,.58,1.41,-.24),.066,black);
  bar(at(cap,.58,.55,-.103),at(cap,.58,1.22,-.217),.18,iron);
  // Guy wires terminate in the yellow sleeves along the Canteen side.
  for(const p of [[161.37,237.81],[161.94,238.2]]){
    const a=base(p),b=base(poles.shop,7.63),q=a.map((u,j)=>u+(b[j]-u)*.38);
    bar(a,b,.029,iron);bar(at(a,0,0,.26),q,.065,'#ddac47');
  }
  mast(lotLight,7.76,.112,iron);
  for(const a of [-2.56,.58]){
    const b=base(lotLight,7.7),q=at(b,a,.47);
    bar(b,q,.056,iron);box(...q,.56,.124,.4,iron,-a);
    lamps.push([at(q,a,0,-.067),a,.423,.038,.343]);
  }
  function panel(label,o,angle,w,h,bg,ink){
    if(!panels.has(label)){
      const map=paint(256,256,c=>{
        c.fillStyle=bg;c.fillRect(0,0,256,256);
        c.strokeStyle=ink;c.lineWidth=6;c.strokeRect(8,8,240,240);
        const lines=label.split('|'),step=213/lines.length;
        c.fillStyle=ink;c.font='bold '+Math.round(step*.79)+'px Arial';
        c.textAlign='center';c.textBaseline='middle';
        lines.forEach((s,j)=>c.fillText(s,128,128+(j-(lines.length-1)/2)*step,212));
      });
      panels.set(label,{m:new T.MeshLambertMaterial({map}),points:[]});
    }
    panels.get(label).points.push([at(o,angle,.025),angle,w,h]);
    box(...o,.037,h,w,'#9e9f97',-angle);
  }
  function bin(p){
    const o=base(p);
    box(...at(o,0,0,.01),.77,.15,.77,'#746f65',-.57);
    post(...at(o,0,0,.453),.35,.81,iron);
    for(const h of [.147,.77,.869])band(o,h,.366,black);
    post(...at(o,0,0,.917),.269,.045,'#0f0f13');
    if(!low)for(let j=0;j<14;j++){
      const a=j*pi/7;
      bar(at(o,a,.332,.15),at(o,a,.297,.816),.032,'#494443');
    }
  }
  function lantern(p,h){
    const o=base(p);
    mast(p,h,.088,iron);
    post(...at(o,0,0,.34),.201,.715,iron);
    for(const y of [.157,.65,h-.18,h+.41])band(o,y,y<h-.2?.211:.258,iron);
    post(...at(o,0,0,h+.473),.387,.106,iron);
    post(...at(o,0,0,h+.57),.115,.173,iron);
    lamps.push([at(o,0,0,h+.112),0,.344,.54,.344]);
    for(const a of [0,1.57,3.14,4.71])bar(at(o,a,.133,h-.16),at(o,a,.257,h+.427),.038,iron);
  }
  for(const p of meters){
    mast(p,1.27,.055,iron);
    if(!low){
      band(base(p),.042,fittings29.foot);
      band(base(p),1.088,.076);
      bar(at(base(p,1.14),2.137,-.145),at(base(p,1.14),2.137,.145),.068,iron);
    }
    for(const side of [-1,1]){
      const o=at(base(p,1.27),2.137,fittings29.spacing*side);
      box(...o,.184,.325,.167,'#363838',-2.137);
      post(...at(o,0,0,.186),.104,.095,iron);
      if(!low){
        box(...at(o,.566,-.092,.121),.168,.017,.052,iron,-2.137);
        box(...at(o,.566,-.087,-.019),fittings29.socket,.023,.025,chrome,-2.137);
        box(...at(o,.566,-.105,-.021),.07,.011,.013,black,-2.137);
      }
      box(...at(o,.566,-.089,.052),.14,.107,.025,'#b7bba2',-2.137);
      box(...at(o,.566,-.1,-.083),.054,.044,.02,tin,-2.137);
    }
  }
  for(const p of cans)bin(p);
  for(const p of lanterns)lantern(p,4.56);
  mast(bluePost,3.08,.178,'#163968');
  panel('HELP',base(bluePost,2.354),-2.57,.29,.177,'#155f9c','white');
  for(const [label,x,z,a] of signs){
    const p=[x,z],o=base(p,2.485);
    mast(p,2.86,.046,iron);
    if(label==='STOP'){
      const disc=new T.Mesh(new T.CircleGeometry(.421,8,pi/8),new T.MeshLambertMaterial({color:'#b52523',side:T.DoubleSide}));
      disc.position.set(...o);disc.rotation.y=pi/2-a;scene.add(disc);
      panel('STOP',o,a,.629,.267,'#b52523','white');
      panel('North High St',base(p,3.095),a,1.57,.326,'#115b46','white');
      panel('Prospect St',base(p,2.888),a+pi/2,1.31,.274,'#116149','white');
      bar(base(p,2.78),base(p,3.148),.065,iron);
    }else if(label==='P')panel('P',o,a,.47,.514,'#1a5688','white');
    else if(label==='119')panel('US|119|↑',o,a,.62,.765,'#eeeae2',iron);
    else if(label==='ONE WAY')panel('ONE|→|WAY',o,a,.486,.757,'#eeeae2',iron);
    else panel('DO NOT|BLOCK|INTERSECTION',o,a,.715,.936,'#f1ede3',iron);
  }
  const benches=[];
  for(const [k,x,z,a,h] of [...downtownObjects,...campusObjects]){
    const p=[x,z],o=base(p);
    if(k==='l'&&x===alley.old[0]&&z===alley.old[1])continue;
    if(k==='w')bin(p);
    if(k==='l'){
      if(h<6.5)lantern(p,h-.51);
      else{mast(p,h,.132,'#696965');cobra(p,h-1,a);}
    }
    if(k==='u'){
      mast(p,h,.16,oak);
      for(const d of [.44,.94,1.68])band(o,h-d,.151,iron);
    }
    if(k==='b')benches.push([...o,pi/2-a,1.78,.49,.56]);
    if(k==='s'||k==='p'){
      mast(p,2.79,.05,iron);
      if(k==='s')panel('BUS|STOP',base(p,2.52),a,.54,.674,'#1c4680','white');
      else panel('PED|XING',base(p,2.52),a,.67,.67,'#edce46',iron);
    }
    if(k==='d')mast(p,1,.112,iron);
    if(k==='f'){
      mast(p,.91,.145,'#34554e');
      post(...base(p,.946),.245,.10,chrome);
      post(...base(p,1.001),.197,.016,'#575f61');
      post(...at(o,a,-.133,1.047),.031,.097,tin);
      bar(at(o,a,-.133,1.092),at(o,a,-.071,1.073),.038,chrome);
    }
    if(k==='m'){
      const navy='#24446c';
      box(...base(p,.663),.49,.835,.586,navy,-a);
      for(const side of [-1,1]){
        const foot=at(o,a+pi/2,side*.23);
        box(...at(foot,a,0,.101),.424,.357,.066,navy,-a);
      }
      box(...base(p,1.133),.392,.11,.556,navy,-a);
      box(...at(o,a,.254,.92),.026,.092,.465,black,-a);
      box(...at(o,a,.28,.857),.113,.046,.493,navy,-a);
      box(...at(o,a,.25,.665),.012,.177,.268,'#d7d7d4',-a);
    }
  }
  makeBenches(scene,benches,ground,low);
  buildSlopeBench(scene,ground,low);
  highDetails({at,base,bar,box,post,band,mast,bin,lantern,lamps,panel,low});
  function pack(geometry,material,pts){
    const obj=new T.InstancedMesh(geometry,material,pts.length),m=new T.Object3D();
    pts.forEach(([[x,y,z],a,w,h,d],i)=>{
      m.position.set(x,y,z);m.rotation.y=d?-a:pi/2-a;m.scale.set(w,h,d??1);
      m.updateMatrix();obj.setMatrixAt(i,m.matrix);
    });
    scene.add(obj);
  }
  for(const {m,points} of panels.values())pack(new T.PlaneGeometry(),m,points);
  const glow=new T.MeshBasicMaterial();
  pack(new T.BoxGeometry(),glow,lamps);
  return night=>glow.color.setRGB(.7+.3*night,.68+.16*night,.634-.16*night);
}
