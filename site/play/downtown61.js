// Stewart Hall and Hodges Hall, drawn with the shared building kit.
// Plans and levels: params/downtown61.js. Openings and ornament follow street photographs, which are not shipped.
import * as T from './vendor/three.module.min.js';
import {stewart as S,hodges as H,local61} from './params/downtown61.js';

const both=[-1,1],{PI,cos,sin,atan2,hypot,max,min}=Math;
const sand=0xd2bea2,trim=0xb8a387,dusk=0x8a7763,tile=0xa9503f,iron=0x25292d;
const brick=0xe9c3b2,lime=0xd3c9b8,limeDark=0xb9af9f,bronze=0x2b3037,asphalt=0x3d434a;

function builder(k){
  // A closed path round an opening: flat or round head.
  const opening=({x,y,w,h,round},grow=0)=>{
    const r=w/2+grow,top=y+h+grow;
    const p=[[x-r,y-grow],[x+r,y-grow]];
    if(!round)return p.concat([[x+r,top],[x-r,top]]);
    for(let i=0;i<=12;i++)p.push([x+r*cos(i*PI/12),y+h-w/2+r*sin(i*PI/12)]);
    return p;
  };
  const between=(f,inner,outer,d,color,key='plain')=>inner.forEach((a,i)=>{
    const j=(i+1)%inner.length;
    k.quad(key,f.point(...a,d),f.point(...inner[j],d),f.point(...outer[j],d),f.point(...outer[i],d),color);
  });
  const reveal=(f,path,front,back,color)=>path.forEach((a,i)=>{
    const b=path[(i+1)%path.length];
    k.quad('plain',f.point(...a,front),f.point(...b,front),f.point(...b,back),f.point(...a,back),color);
  });
  function fan(key,f,path,d,color,uv){
    const P=path.map(p=>f.point(...p,d)),q=uv?path.map(p=>uv(...p)):path.map(()=>[0,0]);
    for(let i=1;i<path.length-1;i++)k.tri(key,P[0],P[i],P[i+1],color,q[0],q[i],q[i+1]);
  }
  // Wall with real openings. `outline` is a closed path in wall coordinates.
  function punch(f,outline,holes,key,color,{size=2.35,deep=.26,frame=iron,style=4}={}){
    const paths=holes.map(h=>opening(h)),v=p=>new T.Vector2(...p),all=outline.concat(...paths);
    for(const t of T.ShapeUtils.triangulateShape(outline.map(v),paths.map(p=>p.map(v)))){
      const [a,b,c]=t.map(i=>all[i]),uv=p=>[p[0]/size,p[1]/size];
      k.tri(key,f.point(...a),f.point(...b),f.point(...c),color,uv(a),uv(b),uv(c));
    }
    holes.forEach((h,i)=>{
      const back=h.deep??deep,uv=k.windowUV(style);
      reveal(f,paths[i],0,-back,h.lining??limeDark);
      if(h.open)return;
      fan('pane',f,paths[i],-back,h.dark??0xdfe8ee,(x,y)=>uv((x-h.x)/h.w+.5,(y-h.y)/h.h));
      between(f,paths[i],opening({...h,w:h.w-.14,h:h.h-.14,y:h.y+.07}),-back+.04,frame);
      for(let j=1;j<(h.lights??1);j++)f.box(h.x-h.w/2+h.w*j/h.lights,h.y+(h.h-(h.round?h.w/4:0))/2,-back+.05,.07,h.h-(h.round?h.w/4:0),.07,frame);
      for(const t of h.bars??[])f.box(h.x,h.y+h.h*t,-back+.05,h.w,.07,.07,frame);
    });
  }
  // Flat roof with a parapet cap.
  function cover(ring,y,color,cap,lift=.3){
    k.roof(ring,y-lift,color);
    ring.forEach((_,i)=>{const e=k.edge(ring,i);e.box(0,y-.03,-.14,e.width+.06,.16,.44,cap);k.quad('plain',e.point(e.width/2,y-lift,-.3),e.point(-e.width/2,y-lift,-.3),e.point(-e.width/2,y,-.3),e.point(e.width/2,y,-.3),cap);});
  }
  return {opening,between,reveal,fan,punch,cover};
}

function stewartHall(b,world,k,paint){
  const {punch,opening,between,fan}=builder(k),E=S.eaves;
  const low=min(...[[-13,-9],[-13,9],[-6,21],[6,21],[-6,-21],[6,-21]].map(p=>world.heightAt(...local61(...p))))-2;
  const edge=(a,c)=>k.edge([local61(...a),local61(...c)],0);
  const band=(f,y,h,d,color=trim,w=f.width)=>f.box(0,y,d/2,w,h,d,color);
  const hood=(f,h,t=.32,d=.12,color=trim)=>{
    const a=opening(h).slice(2),c=opening({...h},t).slice(2),n=a.length;
    for(let i=0;i<n-1;i++){
      k.quad('plain',f.point(...a[i],d),f.point(...a[i+1],d),f.point(...c[i+1],d),f.point(...c[i],d),i%2?color:sand);
      k.quad('plain',f.point(...c[i],d),f.point(...c[i+1],d),f.point(...c[i+1],0),f.point(...c[i],0),dusk);
      k.quad('plain',f.point(...a[i],d),f.point(...a[i+1],d),f.point(...a[i+1],0),f.point(...a[i],0),dusk);
    }
  };
  const shaft=(f,x,y0,y1,d=.1,r=.13)=>{f.post(x,(y0+y1)/2,d,r,y1-y0,trim);f.box(x,y1+.1,d,r*3.2,.24,r*3.2,trim);f.box(x,y0-.08,d,r*3,.2,r*3,trim);};
  // Gabled roof along one axis; the ends carry raised stone copings.
  function gable(at,width,length0,length1,eave,ridge){
    const q=(a,y,c)=>{const [x,z]=local61(...at(a,c));return [x,y,z];},s=hypot(width,ridge-eave);
    for(const e of both)k.quad('slate',q(e*(width+.35),eave-.3,length0),q(e*(width+.35),eave-.3,length1),q(0,ridge,length1),q(0,ridge,length0),tile,(length1-length0)/2.1,s/2.1);
  }
  gable((a,c)=>[c,a],S.half,S.front+.2,S.rear-.2,E,S.ridge);
  gable((a,c)=>[a,c],S.wing,-S.reach+.2,S.reach-.2,E,S.wingRidge);
  const gableEnd=(f,w,top,holes)=>{
    const a=w/2;
    punch(f,[[-a,low],[a,low],[a,E+.15],[0,top+.45],[-a,E+.15]],holes,'stone',sand);
    const t=atan2(top+.3-E,a),l=hypot(a,top+.3-E);
    for(const s of both){
      f.box(s*a/2,(E+top)/2+.42,-.18,l+.2,.26,.62,trim,-s*t);
      f.box(s*(a-.1),E+.1,.02,.75,.7,.75,trim);
    }
    f.box(0,top+.75,-.15,.5,.5,.5,trim);f.post(0,top+1.15,-.15,.1,.5,trim);f.post(0,top+1.5,-.15,.26,.36,trim);
  };

  // Entrance front on University Avenue: three broad arches, three pairs of lights, a balcony in the gable.
  {
    const f=edge([S.front,-S.half],[S.front,S.half]),w=f.width,floor=290.2,holes=[];
    for(const x of [-4.9,4.9])holes.push({x,y:floor+.35,w:2.7,h:2.75,round:true,lights:3,bars:[.48],deep:.5,lining:trim});
    holes.push({x:0,y:floor,w:2.9,h:3.1,round:true,open:true,deep:2.2,lining:dusk});
    for(const c of [-4.9,0,4.9])for(const s of both)holes.push({x:c+s*.66,y:295.75,w:.86,h:1.95,round:true,bars:[.5],lining:trim});
    for(const x of [-1.25,0,1.25])holes.push({x,y:300.75,w:.9,h:x?1.75:2.15,round:true,bars:[.5],lining:trim});
    for(const x of [-6.2,-3.4,3.4,6.2])holes.push({x,y:288.75,w:1,h:.62,lining:trim});
    gableEnd(f,w,S.ridge,holes);
    for(const h of holes)if(h.round)hood(f,h,h.w>2?.85:.2,h.w>2?.3:.13);
    for(const x of [-7.35,-2.45,2.45,7.35])shaft(f,x,floor+.3,floor+1.65,.22,.19);
    for(const c of [-4.9,0,4.9])for(const x of [c-1.25,c,c+1.25])shaft(f,x,295.8,297.1,.08,.1);
    band(f,290.05,.3,.3);band(f,295.2,.28,.26);band(f,298.85,.22,.22,trim,w*.985);
    // Balcony on corbels.
    f.box(0,300.05,.55,5,.24,1.2,trim);f.box(0,300.98,1.06,5,.14,.2,trim);
    for(let i=0;i<=12;i++)f.post(-2.35+i*4.7/12,300.52,1.06,.075,.8,sand);
    for(const x of [-2.4,-1.2,0,1.2,2.4])f.box(x,299.7,.4,.3,.5,.8,dusk);
    for(const x of [-1.87,-.62,.62,1.87])shaft(f,x,300.75,302,.1,.1);
    for(let j=0;j<5;j++)for(let i=-4+j;i<=4-j;i++)f.box(i*.5,304.1+j*.36,.03,.34,.24,.1,(i+j)%2?trim:dusk);
    // Porch: the doors stand back behind the arch.
    const d=-2.15;
    fan('plain',f,opening({x:0,y:floor,w:2.9,h:3.1,round:true}),d,0x3a2f28);
    for(const s of both){
      f.box(s*.5,floor+1.15,d+.06,.92,2.3,.1,0x5b4331);f.box(s*.5,floor+1.5,d+.12,.62,1.1,.04,0x94a9b4);
      f.box(s*.1,floor+1.05,d+.16,.05,.4,.06,0xc9a25a);
      const x=s*1.95;f.box(x,floor+2.05,.62,.12,.14,.5,iron);f.box(x,floor+2.3,.85,.3,.6,.3,0xf0dfb4);for(const t of [1.97,2.65])f.box(x,floor+t,.85,.4,.08,.4,iron);
    }
    // STEWART HALL is cut into the voussoirs, one letter after another.
    const letters='STEWART HALL',R=1.45+.47,cy=floor+3.1-1.45;
    const map=paint(64*letters.length,64,(c,W)=>{
      c.fillStyle='#a08c74';c.fillRect(0,0,W,64);c.fillStyle='#4b3f34';c.font='bold 46px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
      [...letters].forEach((t,i)=>c.fillText(t,64*i+32,34));
    });
    k.layer('stewartName',{map});
    [...letters].forEach((t,i)=>{
      const a=PI/2+(i-(letters.length-1)/2)*.185,u=[sin(a),-cos(a)],n=[cos(a),sin(a)],s=.17,N=letters.length;
      const p=(e,o)=>f.point(n[0]*(R+o*s)+u[0]*e*s*-1*-1,cy+n[1]*(R+o*s)+u[1]*e*s,.315);
      // Seen from the street the wall runs right to left.
      k.quad('stewartName',p(1,-1),p(-1,-1),p(-1,1),p(1,1),0xffffff,1,1,(x,y)=>[(i+1-x)/N,y]);
    });
    // Steps down the lawn to the landing, between stone cheeks.
    const [gx,,gz]=f.point(0,0,4.2),foot=world.heightAt(gx,gz),n=max(3,Math.round((floor-foot)/.165));
    for(let i=0;i<n;i++)f.box(0,floor-.08-i*(floor-foot)/n,.45+i*.18,3.6,.24,.9+i*.36,limeDark);
    for(const s of both){f.box(s*2.15,(floor+foot)/2+.1,1.6,.55,floor-foot+.9,3.1,sand);f.box(s*2.15,floor+.6,1.6,.7,.16,3.3,trim);}
  }
  // Three bays: round-headed windows over square ones, with half columns between.
  function bays(f,centres,{turrets=[],top=0}={}){
    const holes=centres.flatMap(x=>[{x,y:295.55,w:1.5,h:2.85,round:true,bars:[.5],lining:trim},{x,y:292.5,w:1.45,h:2.2,bars:[.5],lining:trim},
      {x,y:290.15,w:1.1,h:.7,lining:trim}]);
    if(top){for(const x of [-.95,0,.95])holes.push({x,y:300.3,w:.62,h:x?1.5:1.9,round:true,lining:trim});gableEnd(f,f.width,top,holes);}
    else punch(f,[[-f.width/2,low],[f.width/2,low],[f.width/2,E],[-f.width/2,E]],holes,'stone',sand);
    for(const h of holes)if(h.round)hood(f,h,h.w>1?.34:.16);
    for(const x of centres){f.box(x,295.1,.05,1.5,.42,.1,trim);f.box(x,292.38,.1,1.9,.2,.3,trim);f.box(x,295.42,.1,1.8,.16,.3,trim);}
    for(let i=0;i<=centres.length;i++){
      const x=i?i<centres.length?(centres[i-1]+centres[i])/2:centres.at(-1)+1.5:centres[0]-1.5;
      if(Math.abs(x)<f.width/2-.1)shaft(f,x,292.1,297.5,.1,.16);
    }
    for(const x of turrets){f.post(x,(290+E)/2,.05,.42,E-290,sand);f.post(x,E+.35,.05,.52,.7,trim);f.post(x,E+1,.05,.3,.7,tile);}
    band(f,291.85,.3,.3);band(f,E-.2,.34,.3);
  }
  const w=S.wing,R=S.reach,h=S.half;
  bays(edge([-w,h],[-w,R]),[-2.9,.4,3.7]);
  bays(edge([-w,R],[w,R]),[-3.1,0,3.1],{turrets:[-5.8,5.8],top:S.wingRidge});
  bays(edge([w,R],[w,h-.5]),[-3.7,-.4,2.9]);
  bays(edge([w,-h+.5],[w,-R]),[-2.9,.4,3.7]);
  bays(edge([w,-R],[-w,-R]),[-3.1,0,3.1],{turrets:[-5.8,5.8],top:S.wingRidge});
  bays(edge([-w,-R],[-w,-h]),[-3.7,-.6,2.5]);
  bays(edge([-w,h],[-w,h+.01]),[]);
  bays(edge([S.front,h],[-w,h]),[]);bays(edge([-w,-h],[S.front,-h]),[]);
  {const f=edge([S.rear,h],[S.rear,-h]);gableEnd(f,f.width,S.ridge,[-5,0,5].flatMap(x=>[{x,y:295.5,w:1.4,h:2.6,round:true,lining:trim},{x,y:292.4,w:1.4,h:2,lining:trim}]));}
  // Low bay with a balustrade between the tower and the south wing.
  {
    const r=[[-9.6,-14.1],[-9.6,-8],[-5.9,-8],[-5.9,-14.1]].map(p=>local61(...p)).toReversed().toReversed();
    r.forEach((_,i)=>{const f=k.edge(r,i);punch(f,[[-f.width/2,low],[f.width/2,low],[f.width/2,295.6],[-f.width/2,295.6]],[],'stone',sand);
      f.box(0,296.5,-.2,f.width,.14,.3,trim);for(let x=-f.width/2+.2;x<f.width/2;x+=.42)f.post(x,296.02,-.2,.075,.84,sand);});
    k.roof(r,295.62,0x62666b);
  }

  // Octagonal bell tower: solid to the sill, then eight pairs of open arches under a tiled spire.
  const ring=([x,z],r,n,turn=0)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n+turn;return [x+r*cos(a),z+r*sin(a)];});
  {
    const {at,r,belfry:B,eaves:e,top}=S.tower,turn=PI/8+atan2(S.u[1],S.u[0]),o=ring(at,r/cos(PI/8),8,turn);
    const foot=min(...o.map(p=>world.heightAt(...p)))-1.5;
    for(let i=0;i<8;i++){
      const f=k.edge(o,i),a=f.width/2,box=(y0,y1)=>[[-a,y0],[a,y0],[a,y1],[-a,y1]];
      punch(f,box(foot,B),i%2?[{x:0,y:291.2,w:.95,h:2.3,bars:[.5],lining:trim},{x:0,y:295.9,w:.9,h:1.9,bars:[.5],lining:trim}]:[{x:0,y:288.9,w:.9,h:1.2,lining:trim}],'stone',sand);
      const arches=both.map(s=>({x:s*.72,y:B+.55,w:1.08,h:6.6,round:true,open:true,deep:.45,lining:dusk}));
      punch(f,box(B,e),arches,'stone',sand);
      // Back of the same wall, so the lantern is solid when seen through.
      const g=f.sub(0,-.45);punch({...g},box(B,e),arches.map(h=>({...h,deep:0})),'stone',dusk);
      for(const h of arches)hood(f,h,.2,.14);
      for(const x of [-1.35,0,1.35])shaft(f,x,B+.5,B+6.5,.1,x?.16:.13);
      for(const y of [B+2.6,B+4.6])for(const h of arches)f.box(h.x,y,-.25,h.w,.14,.16,dusk);
      for(const [y,t,d] of [[290.9,.3,.3],[295.2,.25,.24],[B+.2,.36,.4],[e-.95,.18,.2],[e-.14,.34,.5]])f.box(0,y,d/2-.1,f.width+d*.6,t,d+.2,trim);
      for(let x=-a+.25;x<a;x+=.42)f.box(x,e-.5,.12,.2,.3,.3,trim);
      const p=k.edge(ring(at,(r+.35)/cos(PI/8),8,turn),i),[x,z]=at;
      k.tri('slate',p.point(-p.width/2,e,0),p.point(p.width/2,e,0),[x,top,z],tile,[0,0],[p.width/2,0],[p.width/4,3.9]);
      k.tri('plain',p.point(-p.width/2,e,0),p.point(p.width/2,e,0),[x,e,z],dusk);
      k.tri('plain',p.point(-p.width/2,B+.45,-.5),p.point(p.width/2,B+.45,-.5),[x,B+.45,z],dusk);
    }
    const c=k.edge([at,[at[0]+1,at[1]]],0);c.post(-.5,top+.2,0,.1,.9,trim);c.post(-.5,top+.75,0,.2,.3,trim);
  }
  // Stair turret beside the entrance gable.
  {
    const {at,r,eaves:e,top}=S.turret,o=ring(at,r,16);
    for(let i=0;i<16;i++){
      const f=k.edge(o,i),a=f.width/2,holes=i%2?[]:[291.4,294.2,297].map(y=>({x:0,y,w:.5,h:1.35,lining:trim}));
      punch(f,[[-a,low],[a,low],[a,e],[-a,e]],holes,'stone',sand);
      for(const [y,t] of [[291,.26],[295.2,.22],[e-.12,.3]])f.box(0,y,.06,f.width+.06,t,.24,trim);
      const p=k.edge(ring(at,r+.3,16),i);
      k.tri('slate',p.point(-p.width/2,e,0),p.point(p.width/2,e,0),[at[0],top,at[1]],tile,[0,0],[.5,0],[.25,1.6]);
    }
  }
  // Hipped rear room and the chimney.
  {
    const {ring:o,eaves:e,top}=S.annex,c=[0,1].map(i=>o.reduce((s,p)=>s+p[i],0)/4),wide=o.map(p=>p.map((v,i)=>c[i]+(v-c[i])*1.05));
    for(let i=0;i<4;i++){
      const f=k.edge(o,i),a=f.width/2,n=Math.floor(f.width/3.6);
      punch(f,[[-a,low],[a,low],[a,e],[-a,e]],Array.from({length:n},(_,j)=>({x:(j+.5)*f.width/n-a,y:291.7,w:1.3,h:2.2,bars:[.5],lining:trim})),'stone',sand);
      f.box(0,e-.1,.1,f.width+.3,.26,.4,trim);
      const q=k.edge(wide,i);
      k.tri('slate',q.point(-q.width/2,e,0),q.point(q.width/2,e,0),[c[0],top,c[1]],tile,[0,0],[f.width/2.1,0],[f.width/4.2,4]);
    }
    const [x,z,y]=S.chimney,f=k.edge([[x-.5*S.u[0],z-.5*S.u[1]],[x+.5*S.u[0],z+.5*S.u[1]]],0);
    f.box(0,(y+298)/2,0,1.7,y-298,1.5,sand);f.box(0,y,0,1.95,.3,1.75,trim);
  }
}

function hodgesHall(b,world,k,paint){
  const {punch,cover}=builder(k),ground=(f,u)=>{const [x,,z]=f.point(u,0,.8);return world.heightAt(x,z);};
  const low=min(...H.main.ring.map(p=>world.heightAt(...p)))-2,rect=(a,lo,hi)=>[[-a,lo],[a,lo],[a,hi],[-a,hi]];
  const courses=(f,top)=>{
    for(const [y,h,d] of [[267.35,.32,.2],[271.15,.34,.2],[279,.5,.34],[top-.2,.34,.24]])if(y<top)f.box(0,y,d/2-.04,f.width+.1,h,d,lime);
  };
  const window=(x,y,w,h=2.1)=>({x,y:y-h/2,w,h,lights:w>3?3:w>2?2:1,bars:[.72],lining:lime});
  // Walls stand on a limestone base; the openings thin out where the hill covers them.
  function storey(f,top,groups,rows=H.rows,plain=false){
    const a=f.width/2,holes=[],base=[];
    for(const [x,w] of groups)for(const y of rows)if(y+1.1<top&&y-1.3>ground(f,x))holes.push(window(x,y,w));
    for(const [x,w] of groups)if(267.2<top&&H.base-.9>ground(f,x)+.1)base.push(window(x,H.base,Math.min(w,2.2),1.75));
    punch(f,rect(a,low,267.2),base,'stone',lime,{frame:bronze,size:3});
    punch(f,rect(a,267.2,top),holes,'brick',brick,{size:1.36,frame:bronze,deep:.2});
    for(const h of holes)f.box(h.x,h.y-.07,.06,h.w+.16,.13,.26,lime);
    if(!plain)courses(f,top);
  }
  const even=(w,pitch=5)=>{const n=max(1,Math.round(w/pitch));return Array.from({length:n},(_,i)=>[(i+.5)*w/n-w/2,i%2?1.5:3.4]);};
  const {ring,top}=H.main,n=H.bow.length;
  for(let i=0;i<ring.length;i++){
    const f=k.edge(ring,i),a=f.width/2;
    if(i===0){
      // Beechurst front. Pairs of narrow windows below, one wide window above each pair.
      const at=H.groups.map(([d,w])=>[d-a,w]),pairs=[];
      for(let j=0;j<at.length;j++){if(at[j][1]>3)pairs.push(at[j]);else{pairs.push([(at[j][0]+at[j+1][0])/2,3.75]);j++;}}
      const door=3.1-a,y=ground(f,door);
      const holes=H.rows.flatMap((r,j)=>(j===3?pairs:at).map(([x,w])=>window(x,r,w)));
      const base=at.filter(([x,w])=>x>door+5&&w<3||w>3).filter(([x])=>x>door+4).map(([x,w])=>window(x,H.base,min(w,2.1),1.75));
      base.push({x:door,y,w:5.2,h:min(2.6,266.9-y),lights:4,bars:[.8],lining:limeDark,deep:.5});
      punch(f,rect(a,low,267.2),base,'stone',lime,{frame:bronze,size:3});
      punch(f,rect(a,267.2,top),holes,'brick',brick,{size:1.36,frame:bronze,deep:.2});
      for(const h of holes)f.box(h.x,h.y-.07,.06,h.w+.16,.13,.26,lime);
      courses(f,top);
      // Flat canopy on four rods, ramp wall with a black picket rail, and the name over the door.
      const c=min(266.95,y+2.85);
      f.box(door,c,1.05,7.4,.3,2.3,0x6b5a4c);f.box(door,c,2.22,7.5,.36,.08,bronze);
      for(const u of [-3,-1,1,3]){const s=f.sub(door+u,0,-PI/2);s.box(1.05,c+.95,0,2.55,.06,.06,0x85786b,-atan2(1.55,2));}
      for(let j=0;j<9;j++){
        const u=door-2.5+j*1.5+1,g=ground(f,u);
        f.box(u,g+.3,2.9,1.52,1.1,.25,lime);f.box(u,g+1.9,2.9,1.52,.07,.07,iron);f.box(u,g+1,2.9,1.52,.05,.06,iron);
        for(let p=-4;p<5;p++)f.box(u+p*.165,g+1.4,2.9,.03,1,.03,iron);
      }
      const map=paint(512,64,(x,w,h)=>{x.fillStyle='#8a5140';x.fillRect(0,0,w,h);x.fillStyle='#25282c';x.font='600 50px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('Hodges Hall',w/2,35);});
      k.layer('hodgesName',{map});
      const q=f.point,l=door+2.4,r=door-2.2;
      k.quad('hodgesName',q(l,271.45,.03),q(r,271.45,.03),q(r,272.02,.03),q(l,272.02,.03),0xffffff);
    }else if(i>=2&&i<n+1){
      // Bow: giant order over the stone base, one brick storey above the entablature.
      const mid=true;
      punch(f,rect(a,low,279.1),mid?[[264.9,2],[269.2,2.5],[273.1,2.5],[277,2.3]].filter(([y])=>y-1.2>ground(f,0)).map(([y,h])=>({...window(0,y,1.75,h),deep:.55})):
        [],'stone',lime,{frame:bronze,size:3});
      punch(f,rect(a,279.1,top),mid?[window(0,280.95,1.45,1.75)]:[],'brick',brick,{size:1.36,frame:bronze,deep:.2});
      if(mid)for(const y of [271.15,275.05])f.box(0,y,-.3,1.75,1.3,.3,0x39424a);
      for(const [y,h,d] of [[267.3,.4,.75],[278.75,.7,.85],[279.25,.25,1.05],[top-.2,.34,.24]])f.box(0,y,d/2-.05,f.width+.06+d*.1,h,d,lime);
    }else storey(f,top,i===1||i===n+1?[]:even(f.width));
  }
  // Six round columns in front of the bow.
  for(let i=0;i<n;i++){
    const g=k.edge(ring,min(i+2,n)),s=g.sub(i===n-1?g.width/2:-g.width/2,.3);
    s.post(0,(267.5+278.4)/2,0,.47,10.9,lime);s.box(0,267.65,0,1.15,.35,1.15,lime);s.box(0,278.25,0,1.1,.35,1.1,lime);
  }
  cover(ring,top,asphalt,limeDark,.55);
  for(const {ring:r,low:from,top:t} of H.blocks){
    for(let i=0;i<r.length;i++){
      const f=k.edge(r,i),a=f.width/2;
      if(from)punch(f,rect(a,from,t),[],'brick',brick,{size:1.36});
      else storey(f,t,f.width>4?even(f.width):[]);
    }
    cover(r,t,asphalt,limeDark);
  }
  // White canopy over the door on Campus Drive.
  const f=k.edge(ring,ring.length-1),y=ground(f,0);
  f.box(3.5,y+2.9,1,8.6,.2,2,0xe9e8e2);for(const x of [0,7])f.post(x,y+1.45,1.8,.08,2.9,bronze);
  f.box(3.5,y+1.2,.06,3.2,2.4,.1,bronze);
}

export function downtown61(b,world,k,paint){
  const build={[S.id]:stewartHall,[H.id]:hodgesHall}[b.id];
  if(!build)return false;
  build(b,world,k,paint);
  return true;
}
