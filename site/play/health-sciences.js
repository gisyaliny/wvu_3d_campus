import {sight} from './params/lens.js';
import * as T from './vendor/three.module.min.js';
import {rubyFront} from './ruby-front.js';
import {hscYard,singles66,yardWall} from './yards66.js';
import {roofProfile} from './roof-chamfer.js';

import {healthSites,healthLocal,healthRoofZones,matchesHealthFootprint} from './params/health-sciences.js';
import {yard66} from './params/yards66.js';

const pale=0xe4ded0, steel=0x465a60, blue=0x153d5a, zinc=0xb3bfc3, graphite=0x384147;
const legends=[...new Set(healthSites.flatMap(site=>[
  ...site.entrances.map(e=>e.sign[0]),...(site.highSigns??[]).map(s=>s[5])
]))];
function texture(w,h,paint) {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d'));
  const t=new T.CanvasTexture(canvas);
  t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=4;
  return t;
}

function materials(){
  let seed=81;
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
  const brick=texture(512,512,c=>{
    c.fillStyle='#a2a29e';c.fillRect(0,0,512,512);
    for(let i=0;i<32;i++)for(let k=-1;k<13;k++){
      const v=205+Math.floor(rnd()*49);
      c.fillStyle='rgb('+v+','+v+','+v+')';
      c.fillRect((k+i%2*.5)*512/13,i*16,38.4,14.9);
    }
  });
  const glass=glow=>texture(1024,640,c=>{
    c.fillStyle='#000';c.fillRect(0,0,1024,512);
    for(let i=0;i<32;i++){
      const x=i%8*128,y=Math.floor(i/8)*128;
      if(glow&&(i%3===0||i%7===0))continue;
      const g=c.createLinearGradient(x,y,x+16,y+120);
      g.addColorStop(0,glow?'#fff5c9':'#314a58');
      g.addColorStop(.22,glow?'#ffeaae':['#88beca','#9db7bf','#80b2bc','#7ba5b0'][i%4]);
      g.addColorStop(1,glow?i%4?'#a47447':'#7798aa':'#2c4a55');
      c.fillStyle=g;c.fillRect(x,y,128,128);
      if(!glow&&i%4===1){
        const drop=18+rnd()*73;
        c.fillStyle='#c4c3ae80'; c.fillRect(x,y,128,drop);
        c.fillStyle='#25354244';for(let k=3;k<drop;k+=4)c.fillRect(x,y+k,128,1);
      }
      c.fillStyle=glow?'#000':'#233e4b';
      for(const u of i%3?[0,62,124]:[0,38,88,124])c.fillRect(x+u,y,4,128);
      for(const v of i%5?[0,33,124]:[0,86,124])c.fillRect(x,y+v,128,4);
      c.fillStyle=glow?'#080806a0':'#27323442';
      for(let j=0;j<6;j++)c.fillRect(x+j*22,y+95+rnd()*19,22,34);
      c.fillStyle=glow?'#fefcf2':'#ffffff32';
      c.fillRect(x+15,y+11,37,2);
    }
    // Top of the UV atlas is inverted by CanvasTexture. Reserve a fifth
    // row for the narrower, reflective panes on the original south wards.
    for(let i=0;i<8;i++){
      const x=i*128;
      const g=c.createLinearGradient(x,512,x+7,640);
      g.addColorStop(0,glow?(i%3?'#000':'#fde8b5'):'#cbebe8');
      g.addColorStop(1,glow?(i%3?'#000':'#a78452'):['#52908e','#62888b','#78a19f','#72a4a6'][i%4]);
      c.fillStyle=g;c.fillRect(x,512,128,128);
      if(!glow){
        c.fillStyle='#365e6542';c.fillRect(x,512,128,8+i%4*11);
        c.fillStyle='#335858';c.fillRect(x,512,3,128);
      }
    }
  });
  const labels=texture(1536,512,c=>{
    c.textAlign='center';c.textBaseline='middle';
    legends.forEach((s,i)=>{
      const y=i*100;
      c.fillStyle=i===1?'#254b54':'#123756';c.fillRect(0,y,1536,100);
      c.fillStyle='#e6be58';c.fillRect(0,y+92,1536,3);
      c.fillStyle='#fffdfa';c.font='600 74px Arial';c.fillText(s,768,y+48,1450);
    });
  });
  if(labels){
    const c=labels.image.getContext('2d');
    c.clearRect(0,400,1536,112);
    c.fillStyle='#fffef4';c.font='600 90px Arial';c.textAlign='center';c.textBaseline='middle';
    c.shadowColor='#422e23';c.shadowOffsetX=5;c.shadowOffsetY=5;
    c.fillText('J.W. Ruby Memorial Hospital',768,450,1490);
  }
  return [
    new T.MeshLambertMaterial({vertexColors:true,map:brick}),
    new T.MeshLambertMaterial({vertexColors:true,map:glass(false),emissiveMap:glass(true),emissive:0xffffff,emissiveIntensity:0}),
    new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),
    new T.MeshBasicMaterial({map:labels,alphaTest:.35}),
  ];
}

// Clip a horizontal terrace to the original footprint. No raised block can
// project beyond the ground collision outline.
function terrace(ring,[a,b,c,d]){
  let polygon=ring;
  for(const [axis,v,side] of [[0,a,1],[1,b,1],[0,c,-1],[1,d,-1]]){
    if(!polygon.length)break;
    const out=[];let p=polygon.at(-1);
    for(const q of polygon){
      const i=(p[axis]-v)*side>=0,j=(q[axis]-v)*side>=0;
      if(i!==j){
        const t=(v-p[axis])/(q[axis]-p[axis]);
        out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
      }
      if(j)out.push(q);
      p=q;
    }
    polygon=out;
  }
  return polygon;
}


// Partition the OSM boundary at every roof step. Inside the footprint sweep
// each distinct split plane once. Only the *difference* between neighbouring
// heights produces a wall. Equal-height neighbours have no internal facades.
function exposedWalls(ring,zones,foundation,profile,screen,draw){
  function emit(p,q,base,top,edge,start){
    if(screen&&top===screen.top&&base<screen.base){
      draw(p,q,base,screen.base,edge,start);
      draw(p,q,screen.base,top,-1,start);
    }else draw(p,q,base,top,edge,start);
  }
  const cuts=[0,1].map(k=>[...new Set(zones.flatMap(r=>[r[k],r[k+2]]))].sort((a,b)=>a-b));
  function sample(x,z){
    let inside=false,[a,b]=ring.at(-1);
    for(const [u,v] of ring){
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside;
      a=u;b=v;
    }
    if(!inside)return null;
    return profile.height(x,z);
  }
  function trace(p,q,edge){
    const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);
    const breaks=[0,1];
    for(const [axis,step] of [[0,dx],[1,dz]]){
      if(Math.abs(step)<1e-9)continue;
      for(const cut of cuts[axis]){
        const t=(cut-p[axis])/step;
        if(t>0&&t<1)breaks.push(t);
      }
    }
    if(edge<0){
      // Intersections with the outline clip an internal split to valid spans,
      // including disconnected wings of concave buildings.
      let [a,b]=ring.at(-1);
      for(const [u,v] of ring){
        const t=dx?(p[1]-b)/(v-b):(p[0]-a)/(u-a);
        if(t>=0&&t<=1){
          const k=dx?(a+(u-a)*t-p[0])/dx:(b+(v-b)*t-p[1])/dz;
          if(k>0&&k<1)breaks.push(k);
        }
        a=u;b=v;
      }
    }
    const point=t=>[p[0]+dx*t,p[1]+dz*t];
    const nx=dz/len*.0001,nz=-dx/len*.0001;
    breaks.sort((a,b)=>a-b);
    let active;
    const flush=()=>{
      if(!active)return;
      const {a,b,h,k}=active;
      if((b-a)*len>.001)emit(point(h>k?a:b),point(h>k?b:a),Math.min(h,k),Math.max(h,k),edge,a*len);
      active=null;
    };
    for(let i=1;i<breaks.length;i++){
      const a=breaks[i-1],b=breaks[i];
      if(b-a<1e-9)continue;
      const [x,z]=point((a+b)/2);
      const h=sample(x-nx,z-nz),k=edge>=0?foundation:sample(x+nx,z+nz);
      if(h==null||k==null||h===k){flush();continue;}
      if(active&&active.h===h&&active.k===k)active.b=b;
      else {flush();active={a,b,h,k};}
    }
    flush();
  }
  ring.forEach((p,i)=>trace(p,ring[(i+1)%ring.length],i));
  const [xs,zs]=cuts;
  for(const x of xs.slice(1,-1))trace([x,zs[0]],[x,zs.at(-1)],-1);
  for(const z of zs.slice(1,-1))trace([xs[0],z],[xs.at(-1),z],-1);
  profile.seams(emit);
}

function build(scene,b,site,world,mats) {
  const root=new T.Group(), theta=site.frame.angle*Math.PI/180;
  const [x0,z0]=site.frame.origin, cs=Math.cos(theta), sn=Math.sin(theta);
  const ring=b.ring.map(([x,z])=>healthLocal(site,x,z));
  const hospital=!!site.facade.ward;
  const zones=healthRoofZones(site);
  const profile=roofProfile(zones,site.chamfers);
  const grade=(x,z)=>world.heightAt(x0+x*cs+z*sn,z0+z*cs-x*sn);
  root.position.set(x0,0,z0);root.rotation.y=theta;root.name=site.name;
  const layers=mats.map(()=>({vertices:[],uv:[],colors:[],index:[]}));
  const frames=[], transform=new T.Object3D(), tint=new T.Color();
  let seed=hospital?3871:8329;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  function box(x,y,z,w,h,d,color,angle=0){
    if(w<=0||h<=0||d<=0)return;
    transform.position.set(x,y,z);
    transform.rotation.y=-angle;
    transform.scale.set(w,h,d);
    transform.updateMatrix();
    frames.push([transform.matrix.clone(),new T.Color(color)]);
  }
  function face(p,q){
    const w=Math.hypot(q[0]-p[0],q[1]-p[1]);
    const dx=(q[0]-p[0])/w,dz=(q[1]-p[1])/w;
    const pt=(x,y,out)=>[p[0]+dx*x+dz*out,y,p[1]+dz*x-dx*out];
    const beam=(x,y,out,width,h,d,color)=>box(...pt(x,y,out),width,h,d,color,Math.atan2(dz,dx));
    function panel(layer,left,right,lo,hi,out,color=0xffffff,label=0){
      if(hi<=lo||right<=left)return;
      const {vertices,colors,uv,index}=layers[layer], i=vertices.length/3;
      vertices.push(...pt(right,lo,out),...pt(left,lo,out),...pt(left,hi,out),...pt(right,hi,out));
      tint.set(color);
      for(let k=0;k<4;k++)colors.push(tint.r,tint.g,tint.b);
      let u=0,v=0,du=1,dv=1;
      if(layer===0){du=(right-left)/3.1;dv=(hi-lo)/3.1;}
      if(layer===1){
        const pane=label==='ward'?Math.floor(random()*8)+32:Math.floor(random()*32);
        u=(pane%8*128+1)/1024;v=(4-Math.floor(pane/8))*128/640+1/640;
        du=126/1024;dv=126/640;
      }
      if(layer===3){v=1-(label*100+98)/512;dv=96/512;}
      uv.push(u,v,u+du,v,u+du,v+dv,u,v+dv);
      index.push(i,i+1,i+2,i,i+2,i+3);
    }
    function ribbon(start,end,y,h,out,style){
      if(end-start<.62)return;
      const {bay,pier}=site.facade[style];
      const n=Math.max(1,Math.round((end-start)/bay)),step=(end-start)/n;
      const clear=style==='glass'||style==='atrium'||style==='lobby';
      const gap=step*pier/(2*bay);
      for(let i=0;i<n;i++){
        const l=start+i*step,r=l+step;
        panel(1,l+gap,r-gap,y,y+h,out,clear?0xb2f1eb:0xd4e1df);
        if(clear&&i){
          const w=Math.min(.092,2*gap);
          // At this scale a flush mullion can share the glazing batch's
          // neighbouring metal surface without an entire extruded box.
          panel(2,l-w/2,l+w/2,y,y+h,out+.018,zinc);
        }
      }
      beam((start+end)/2,y-.058,out,(end-start)+.04,.116,.19,clear?steel:pale);
    }
    return {pt,beam,panel,ribbon,w};
  }

  // Clip individual triangles rather than bridging disconnected roof pieces
  // across the courtyards. The clipped polygons are convex.
  const plan=ring.map(([x,z])=>new T.Vector2(x,z));
  const faces=T.ShapeUtils.triangulateShape(plan,[]).map(ids=>ids.map(i=>ring[i]));
  const surface=layers[2];
  function drawRoof(poly,top){
    const shade=hospital?0x2f343b:top>375?0x4d545b:top>360?0x434a52:0x3a4149; // membrane in the 2026 aerial
    const rgb=tint.set(shade).toArray();
    const k=surface.vertices.length/3;
    for(const [x,z] of poly){
      surface.vertices.push(x,top,z);
      surface.uv.push(0,0);
      surface.colors.push(...rgb);
    }
    for(let i=2;i<poly.length;i++)surface.index.push(k+i,k+i-1,k);
  }
  for(const zone of zones){
    const [l,t,r,d]=zone;
    for(const tri of faces){
      if(tri.every(p=>p[0]<l)||tri.every(p=>p[0]>r)||tri.every(p=>p[1]<t)||tri.every(p=>p[1]>d))continue;
      profile.surfaces(terrace(tri,zone),zone,drawRoof);
    }
  }

  const entries=site.entrances.map(e=>{
    const {edge,fraction,width}=e;
    const front=face(ring[edge],ring[(edge+1)%ring.length]);
    const mid=front.w*fraction;
    return {...e,front,mid,left:mid-width/2,right:mid+width/2};
  });
  exposedWalls(ring,zones,b.base-3,profile,site.mass.screen,(p,q,base,top,edge,start)=>{
    const {w,pt,beam,panel,ribbon}=face(p,q);
    const [u,,v]=pt(w/2,0,.12);
    const gradeY=grade(u,v),bottom=Math.max(gradeY,base);
    const south=site.south;
    const towerFront=south&&edge<0&&u>127&&v>=92.9&&v<95.5&&top>373&&base<344;
    const sideEntry=south&&edge===south.door.edge;
    const style=hospital?(u>=98&&v>=70?'glass':v>=68?'ward':'service'):
      v>100||top>363?'labs':'academic';
    const wall=site.mass.brick,curtain=style==='glass';
    const color=curtain?0x914936:wall;
    const mechanical=edge<0&&(top-base<3.25 || top>380&&base>=374);
    panel(mechanical?2:0,0,w,base,top,0,mechanical?0x929795:color);
    beam(w/2,top+.046,0,w,.105,.24,mechanical?zinc:pale);
    if(w<1.25 || top-bottom<.55)return;
    if(south?.front){
      if(edge===38&&south.front.eastReturn){
        // Low return at the east end of the ward, below the higher link.
        // There is no confirmed public door on this short elevation.
        const {roof,ground}=south.front.eastReturn;
        panel(2,0,w,ground-.23,ground+.45,.042,pale);
        for(const y of [ground+.45,roof-.38]){
          beam(w/2,y,.071,w,.137,.17,pale);
          beam(w/2,y+.098,.055,w,.047,.137,steel);
        }
        return;
      }
      if(edge>=39&&edge<=41)return;
      if(edge<0&&Math.abs(v-86.62)<.015&&u>32&&u<45)return;
    }
    // Six continuous strips of ward windows above a three-level glazed
    // base. On the long wing the projecting glazed bay has its own profile.
    if(south&&edge===south.tower.returnEdge)return;
    if(towerFront||sideEntry){
      const {ward,tower}=south;
      const court=towerFront&&u<tower.brickStart;
      const bearing=sideEntry?1.24:.72;
      const start=Math.max(bottom,tower.base);
      const pane=(x1,x2,lo,hi)=>{
        if(x2-x1<.6||hi-lo<.1)return;
        const n=Math.max(1,Math.round((x2-x1)/ward.bay));
        panel(2,x1,x2,lo-.075,hi+.06,.058,steel);
        for(let j=0;j<n;j++){
          const a=x1+(x2-x1)*j/n,b=x1+(x2-x1)*(j+1)/n;
          panel(1,a+ward.pier*.5,b-ward.pier*.5,lo,hi,.082,court?0xb9edfa:0xd3edee);
        }
        panel(2,x1,x2,lo-.082,lo+.01,.093,pale);
      };
      if(!sideEntry&&start<tower.breakY)pane(.08,w-.08,start+.1,tower.breakY-.14);
      if(court){
        panel(2,.04,w-.04,tower.breakY,top-.15,.026,0x427988);
        const pitch=(top-.34-tower.breakY)/7;
        for(let i=0;i<7;i++){
          const y=tower.breakY+i*pitch;
          pane(.06,w-.06,y+.21,y+pitch-.11);
          panel(2,.05,w-.05,y+pitch-.12,y+pitch+.12,.089,0x6c959d);
        }
      }else{
        pane(.17,w-.17,tower.breakY,ward.sill-.96);
        for(let j=0;j<ward.rows;j++){
          const y=ward.sill+j*ward.pitch;
          pane(bearing,w-bearing,y,y+ward.window);
        }
        // Light pergola above the brick bands. Avoid filling roof terraces.
        if(w>8){
          const depth=tower.shadeDepth, n=Math.ceil(w/tower.shadeBay);
          for(let j=0;j<=n;j++){
            const x=.19+(w-.38)*j/n;
            beam(x,(top+tower.shadeY)/2,-.4,.108,tower.shadeY-top,.1,zinc);
            beam(x,tower.shadeY,-.4,.103,.125,depth,zinc);
          }
          for(let j=0;j<=4;j++)beam(w/2,tower.shadeY+.08,-.4+depth*(j/4-.5),w,.061,.116,pale);
        }
      }
      beam(w/2,tower.breakY-.18,.114,w,.33,.29,zinc);
      return;
    }
    if(mechanical){
      if(w>2&&top-base>1.5)for(let h=base+.53;h<top-.3;h+=.45)
        panel(2,.53,w-.53,h,h+.084,.021,steel);
      return;
    }
    const own=hospital?null:yardWall(u,v,bottom);
    if(own==='own'||own==='blank')return;
    if(own==='single')return singles66({panel,beam},.5,w-.5,bottom,top);
    const f=site.facade[style];
    // Align lintels along each wing even when the ground drops below it.
    const datum=hospital?(v>=68?332.15:341.8):(v>100?344.3:345.6);
    const ledge=curtain?Math.min(w*.1,1.7):Math.min(w*.055,.52);
    // A single atrium spans two almost collinear map edges. Continue its
    // window mask across their shared vertex rather than duplicating doors.
    const across=entries.find(e=>e.spansNext&&edge===e.edge+1);
    const portal=across&&start<across.width/2?{left:0,right:across.width/2,top:across.top}:
      entries.find(e=>e.edge===edge&&e.right>start&&e.left<start+w);
    const first=Math.ceil((bottom-.5-datum)/f.pitch);
    for(let j=first;j<first+15;j++){
      const y=datum+j*f.pitch+f.sill;
      if(y+f.glazing>top-.25)break;
      const end=w-ledge;
      if(portal&&y<=portal.top+.25){
        ribbon(ledge,Math.min(end,portal.left-start-.35),y,f.glazing,.068,style);
        ribbon(Math.max(ledge,portal.right-start+.35),end,y,f.glazing,.068,style);
      }else ribbon(ledge,end,y,f.glazing,.068,style);
    }
    if(edge>=0&&w>3.2){
      beam(w/2,top-.34,.035,w-.12,.126,.19,hospital?steel:pale);
      if(!portal&&top-bottom>7){
        for(const x of [ledge*.6,w-ledge*.6]){
          beam(x,(bottom+top)/2,.058,.24,top-bottom,.181,curtain?zinc:wall);
        }
      }
    }
  });

  if(site.westDoor){
    // Secondary west entrance, tagged entrance=yes. No evidence of a
    // departmental sign, canopy or interior connection at this opening.
    const e=site.westDoor,a=ring[e.edge],b=ring[e.edge+1];
    const [u,v]=healthLocal(site,e.x,e.z);
    const {pt,beam,panel,w}=face(a,b);
    const m=((u-a[0])*(b[0]-a[0])+(v-a[1])*(b[1]-a[1]))/w;
    const [x,,z]=pt(m,0,.43),y=grade(x,z)+.042;
    const left=m-e.margin,right=m+e.margin;
    panel(0,left,right,y-.46,y+3.48,.18,site.mass.brick);
    panel(2,left,right,y-.2,y+.23,.21,pale);
    const half=e.width/2;
    for(const k of [-1,1]){
      const p=m+k*half/2;
      beam(p,y+e.height/2,.24,half,e.height,.11,steel);
      panel(1,p-half/2+.073,p+half/2-.073,y+.21,y+e.height-.081,.304);
      beam(p,y+1,.316,half-.053,.071,.047,zinc);
      beam(m+k*.132,y+1.01,.385,.043,.549,.076,pale);
      beam(m+k*(half+.095),y+1.389,.276,.149,2.82,.169,zinc);
    }
    panel(1,m-half,m+half,y+e.height+.054,y+2.79,.287);
    beam(m,y+2.872,.266,e.width+.514,.168,.366,pale);
    beam(m,y-.046,.27,e.width+.25,.084,.502,pale);
  }
  if(site.south){
    const {returnEdge,endBay,glassBase,upper}=site.south.tower;
    const {w,beam,panel,ribbon}=face(ring[returnEdge],ring[returnEdge+1]);
    // A glazed corner projecting between two brick piers. Follow the true
    // long wall rather than splitting the windows at rooftop plant lines.
    for(const left of [.56,w-endBay-1.32]){
      const right=left+endBay;
      panel(2,left,right,glassBase,upper-.33,.2,0x3b6974);
      for(let r=0;r<7;r++){
        const y=glassBase+r*4.04;
        ribbon(left,right,y+.13,3.71,.238,'glass');
        panel(2,left,right,y+3.85,y+4.03,.25,0x519398);
      }
      for(const x of [left,right])beam(x,(upper+glassBase)/2,.162,.134,upper-glassBase,.355,zinc);
      beam((left+right)/2,glassBase,.17,endBay,.18,.4,zinc);
    }
    for(let i=0;i<3;i++)ribbon(.6,w-.6,333.01+i*4.13,3.62,.072,'glass');
  }
  if(site.south?.front)rubyFront(site.south.front,{face,box,grade,surface});
  if(!hospital&&site.wings?.includes(yard66.wings[0]))hscYard({face,box,brick:site.mass.brick});
  const roofAt=profile.height;
  for(const [u,v,count] of site.plant)for(let j=0;j<count;j++){
    const x=u+j*3.45,y=roofAt(x,v);
    if(y===undefined)continue;
    box(x,y+.12,v,2.68,.24,3.12,graphite);
    box(x,y+.65,v,2.42,.95,2.91,zinc);
    box(x,y+1.15,v,1.96,.075,2.4,steel);
    for(const s of [-.64,0,.64])box(x+s,y+1.205,v,.093,.04,2.42,zinc);
  }

  // The walking-tour panels are on the west and north elevations. The
  // public atrium and southeast tower are modelled separately on the south.
  for(const e of entries){
    const {front,mid,left,right,top,width,role,canopy,doors,sign}=e;
    const {pt,panel,ribbon,beam}=front;
    const [a,,b]=pt(mid,0,.42),floor=grade(a,b)-.082;
    const high=top-floor;
    const [span,overhang,clearance]=canopy,cap=floor+clearance;
    const [doorWidth,doorHeight]=doors;
    const style=hospital?'atrium':'lobby';
    const levels=role==='atrium'?4:Math.max(1,Math.round(high/site.facade[style].pitch));
    const storey=high/levels,transom=site.facade[style];
    panel(2,left-.15,right+.15,floor-.68,top,.121,steel);
    for(let j=0;j<levels;j++){
      const low=floor+storey*j+transom.sill;
      const h=Math.min(storey-transom.sill-.1,transom.glazing);
      if(j===0){
        ribbon(left,mid-doorWidth/2-.2,low,h,.184,style);
        ribbon(mid+doorWidth/2+.2,right,low,h,.184,style);
        if(low+h>floor+doorHeight+.21)ribbon(mid-doorWidth/2,mid+doorWidth/2,
          floor+doorHeight+.17,low+h-floor-doorHeight-.17,.184,style);
      }else ribbon(left,right,low,h,.184,style);
      if(j)beam(mid,low-transom.sill+.018,.23,width,.194,.166,zinc);
    }
    for(const s of [-1,1]){
      const post=mid+s*width/2;
      beam(post,floor+high/2,.224,.352,high+.15,.42,pale);
      beam(post-s*.234,floor+high/2,.24,.063,high,.16,zinc);
      beam(mid+s*(doorWidth/2+.09),floor+doorHeight/2,.32,.161,doorHeight+.13,.22,steel);
      beam(mid+s*doorWidth*.25,floor+doorHeight/2,.411,.063,doorHeight,.077,zinc);
      beam(mid+s*.125,floor+1.17,.484,.035,.77,.053,pale);
      panel(1,mid+(s-1)*doorWidth/4,mid+(s+1)*doorWidth/4,floor-.17,floor+doorHeight,.359);
    }
    beam(mid,floor+doorHeight/2,.38,.054,doorHeight,.09,zinc);
    beam(mid,floor+doorHeight+.067,.38,doorWidth+.34,.134,.16,zinc);
    beam(mid,floor+1.02,.41,doorWidth,.052,.043,pale);
    // Brackets finish above the player. All ground-level frames remain
    // within the 0.55 m collision shoulder.
    const soffit=hospital?zinc:pale;
    beam(mid,cap,overhang/2,span,.213,overhang,soffit);
    beam(mid,cap-.132,overhang/2,span-.09,.061,overhang-.13,steel);
    for(let k=-3;k<=3;k++){
      const x=mid+k*span*.147;
      beam(x,cap-.188,overhang/2,.078,.13,overhang-.24,soffit);
      beam(x,cap-.26,overhang*.69,.19,.028,.39,0xffebb9);
    }
    if(e.spansNext||role==='southeast'){
      const {columns,columnSize}=site.south;
      for(const [a,d] of e.columns??columns){
        const x=mid+a*span,z=d*overhang,[u,,v]=pt(x,0,z);
        const start=grade(u,v)-.28;
        beam(x,(cap+start)/2,z,columnSize,cap-start,columnSize,pale);
        beam(x,cap-.42,z,columnSize+.12,.56,columnSize+.12,steel);
      }
      for(const side of [-1,1])beam(mid+side*span*.49,cap-.18,overhang/2,.18,.46,overhang,zinc);
    }
    if(role==='southeast'){
      const {bladeHeight,bladeWidth,upperCanopy,clearance}=site.south.entry;
      const peak=floor+clearance,side=mid-span*.19;
      beam(mid,peak,upperCanopy/2,span-.3,.38,upperCanopy,graphite);
      beam(mid,peak-.165,upperCanopy,span-.32,.085,.055,0xffcb8a);
      beam(side,floor+bladeHeight/2,.56,bladeWidth,bladeHeight,.76,graphite);
      beam(side,floor+bladeHeight/2,.953,.067,bladeHeight,.09,0xffdf9e);
      for(const s of [-1,1])beam(mid+s*(span/2-.31),(cap+peak)/2,.68,.16,peak-cap,.31,zinc);
    }
    const [,sw,sh]=sign;
    const y=cap+.15;
    beam(mid,y,overhang-.04,span,sh+.076,.13,blue);
    const label=legends.indexOf(sign[0]);
    panel(3,mid-sw/2,mid+sw/2,y-sh/2,y+sh/2,overhang+.057,0xffffff,label);
    beam(mid,top+.04,.216,width+.43,.177,.69,pale);
  }
  for(const [u,v,w,y,h,text] of site.highSigns??[]){
    const {panel,beam}=face([u+w/2,v],[u-w/2,v]);
    if(!site.south?.front)beam(w/2,y+h/2,.18,w+.33,h+.18,.275,graphite);
    panel(3,0,w,y,y+h,.342,0xffffff,site.south?.front?4:legends.indexOf(text));
  }

  for(const [i,layer] of layers.entries()){
    if(!layer.vertices.length)continue;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(layer.vertices,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(layer.uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(layer.colors,3));
    g.setIndex(layer.index);
    g.computeVertexNormals();
    const m=new T.Mesh(g,mats[i]);
    m.name=['Masonry','Glazing','Terraces','Nameplates'][i];
    m.castShadow=i===0||i===2;
    m.receiveShadow=i!==3;
    root.add(m);
  }
  const detail=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),frames.length);
  detail.name='Mullions, canopies and roof equipment';
  frames.forEach(([matrix,color],i)=>{detail.setMatrixAt(i,matrix);detail.setColorAt(i,color);});
  detail.receiveShadow=true;
  root.add(detail);scene.add(root);
  const x=x0+cs*75+sn*75,z=z0+cs*75-sn*75;
  return eye=>{
    const dist=(x-eye.x)**2+(z-eye.z)**2;
    root.visible=dist<sight.landmark**2;
    detail.visible=dist<465**2;
  };
}

export function buildHealthSciences(scene,data,world,sites=healthSites){
  const skip=new Set(), models=[], buildings=data.outside ?? data.buildings ?? [];
  let mats;
  for(const site of sites){
    const b=buildings.find(row=>row.id===site.id);
    if(!matchesHealthFootprint(site,b))continue;
    mats??=materials();
    models.push(build(scene,b,site,world,mats));
    skip.add(b.id);
  }
  return {skip,update(eye,night=0){
    if(!mats)return;
    const strength=Math.min(1,Math.max(0,night));
    mats[1].emissiveIntensity=strength*.93;
    mats[3].color.setScalar(.93+strength*.47);
    for(const update of models)update(eye);
  }};
}
