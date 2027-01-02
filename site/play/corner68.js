// Corner below the mural at Evansdale Crossing (stone wall, wing of the mural wall, planter, bus shelters) and the
// ticket house beside the stadium's north gate. Data: params/corner68.js.
import * as T from './vendor/three.module.min.js';
import {solid62} from './evansdale62.js';
import {blockMap} from './yards66.js';
import {paint} from './arenas.js';
import {frames} from './params/entry-yard.js';
import {wall68,wing68,planter68,shelters68,tickets68,ticketWalls} from './params/corner68.js';

const COURSE=.2,dark=0x1d2635,concrete=0xbdb8ac,cap=0xcfcabd,soil=0x5b4a3a,turf=0x7a8c3f,trim='#d9a72c',navy='#17243c';
const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);

/** Upright panels with block courses, all in one mesh: colour by vertex, courses by texture. */
export function masonry(scene,name){
  const at=[],uv=[],tint=[],c=new T.Color();
  return {
    panel([x,z],[a,b],lo,hi,color,lo2=lo,hi2=hi){
      const l=Math.hypot(a-x,b-z)/1.6,t=c.set(color).toArray();
      for(const [p,q,y,u] of [[x,z,lo,0],[a,b,lo2,l],[a,b,hi2,l],[x,z,lo,0],[a,b,hi2,l],[x,z,hi,0]]){at.push(p,y,q);uv.push(u,y/1.6);tint.push(...t);}
    },
    finish(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.computeVertexNormals();
      const m=new T.Mesh(g,new T.MeshLambertMaterial({map:blockMap(),vertexColors:true,side:T.DoubleSide}));
      m.name=name;m.castShadow=m.receiveShadow=true;scene.add(m);
    }
  };
}

export function buildCorner68(scene,world,{box,post,leaf},low){
  const g=world.groundAt,S=solid62(low),{quad}=S,soft=solid62(low),stone=masonry(scene,'Corner / masonry'),P=frames.long.pt;
  const normal=(p,q,d)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [-(q[1]-p[1])/l*d,(q[0]-p[0])/l*d];};
  // Strips of ground and the domes, wound upwards. They cast no shadow, which would streak their own surface.
  const top=(a,b,c,d,color)=>(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0?soft.quad(a,b,c,d,color):soft.quad(d,c,b,a,color);
  // Dry-laid stone wall. Every metre or so is level; the top steps by whole courses.
  {
    const line=wall68.map(([x,z])=>[x,z]),side=d=>line.map((p,i)=>{const n=normal(line[Math.max(0,i-1)],line[Math.min(line.length-1,i+1)],d);return [p[0]+n[0],p[1]+n[1]];});
    const back=side(.32),deep=side(2.75);
    for(let i=1;i<line.length;i++){
      const p=line[i-1],q=line[i],start=wall68[i-1][2],end=wall68[i][2],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/1.25));
      for(let k=0;k<n;k++){
        const level=t=>Math.round((start+(end-start)*t)/COURSE)*COURSE,h=level((k+.5)/n),[a,b]=[k/n,(k+1)/n].map(t=>mix(p,q,t)),[c,d]=[k/n,(k+1)/n].map(t=>mix(back[i-1],back[i],t));
        const color=[0xc09c74,0xc9a67e,0xb8946d][(i*3+k)%3];
        stone.panel(a,b,Math.min(g(...a),g(...b))-.5,h,color);stone.panel(d,c,h-.9,h,color);
        for(const [u,v] of [[a,c],[b,d]])stone.panel(u,v,h-.7,h,color);
        quad([a[0],h,a[1]],[b[0],h,b[1]],[d[0],h,d[1]],[c[0],h,c[1]],0xbfa17b);
        // Ground between the wall and the bank; gravel in the west, mulch in front of the mural.
        if(i<wall68.length-4){
          const [e,f]=[k/n,(k+1)/n].map(t=>{const r=mix(deep[i-1],deep[i],t);return i>16?[Math.max(r[0],-1570.85),r[1]]:r;}),y=(r,l)=>Math.max(g(...r)+.06,l);
          top([c[0],y(c,h-.14),c[1]],[d[0],y(d,h-.14),d[1]],[f[0],y(f,h-.3),f[1]],[e[0],y(e,h-.3),e[1]],i>16?soil:i<13&&i>6?0x8d877b:turf);
        }
      }
    }
  }
  // Mulch between the stone wall beside the stairs and the bed: the ground dips here under the flight.
  {
    const q=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z];};
    for(let k=0;k<4;k++){const a=-14.6+k*.9,b=a+.9,y=u=>Math.max(g(...P(u,-1))+.05,320.02);top(q(a,1.15,320.06),q(b,1.15,320.06),q(b,-1,y(b)),q(a,-1,y(a)),soil);}
  }
  // Wing of the mural wall: plain concrete, coping along the slope, lawn up to its west face.
  {
    const {from,to,top:[a,b],width}=wing68,w=normal(from,to,width/2),W=(p,s)=>[p[0]+w[0]*s,p[1]+w[1]*s];
    const e=from,f=to,lo=319.4;
    for(const s of [-1,1]){const p=W(e,s),q=W(f,s);quad([p[0],lo,p[1]],[q[0],lo,q[1]],[q[0],b,q[1]],[p[0],a,p[1]],concrete);}
    {const p=W(f,-1),q=W(f,1);quad([p[0],lo,p[1]],[q[0],lo,q[1]],[q[0],b,q[1]],[p[0],b,p[1]],concrete);}
    const c=[W(e,-1.25),W(f,-1.25),W(f,1.25),W(e,1.25)],y=[a,b,b,a];
    for(const d of [.01,.13])quad(...c.map((p,i)=>[p[0],y[i]+d,p[1]]),cap);
    c.forEach((p,i)=>{const q=c[(i+1)%4],h=y[(i+1)%4];quad([p[0],y[i],p[1]],[q[0],h,q[1]],[q[0],h+.13,q[1]],[p[0],y[i]+.13,p[1]],cap);});
    const n=8,west=s=>normal(to,from,s);
    for(let k=0;k<n;k++){
      const row=[k/n,(k+1)/n].map(t=>{const p=mix(from,to,t),i=west(width/2),o=west(2.8),q=[p[0]+o[0],p[1]+o[1]],h=a+(b-a)*t;return [[p[0]+i[0],Math.min(h-.35,g(...q)+.35),p[1]+i[1]],[q[0],g(...q)+.03,q[1]]];});
      top(row[0][0],row[1][0],row[1][1],row[0][1],turf);
    }
  }
  // Concrete planter with fountain grass beside the stairs.
  {
    const {u:[u0,u1],v:[v0,v1],top:[a,b]}=planter68,n=8,h=u=>a+(b-a)*(u-u0)/(u1-u0),q=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z];};
    const wall=(u,v,s,t)=>quad(q(u,v,h(u)-1.9),q(s,t,h(s)-1.9),q(s,t,h(s)),q(u,v,h(u)),concrete);
    for(const v of [v0,v0+.18,v1-.18,v1])wall(u0,v,u1,v);for(const u of [u0,u0+.18,u1-.18,u1])wall(u,v0,u,v1);
    for(const [s,t,c,d] of [[u0,u1,v0,v0+.18],[u0,u1,v1-.18,v1],[u0,u0+.18,v0,v1],[u1-.18,u1,v0,v1]])quad(q(s,c,h(s)),q(t,c,h(t)),q(t,d,h(t)),q(s,d,h(s)),cap);
    quad(q(u0,v0+.1,h(u0)-.12),q(u1,v0+.1,h(u1)-.12),q(u1,v1-.1,h(u1)-.12),q(u0,v1-.1,h(u0)-.12),soil);
    // Each clump: arching blades, then taller stalks with a pale plume.
    for(let i=0;i<n;i++){
      const u=u0+.8+(u1-u0-1.6)*i/(n-1),v=(v0+v1)/2+(i%2?.22:-.22),[x,z]=P(u,v),y=h(u)-.12,tall=.95+.25*((i*5)%4)/3,m=low?12:34;
      for(let k=0;k<m;k++){
        const plume=k%3===0,a=k*2.399+i,lean=(plume?.3:.5)*(.35+.65*((k*7)%m)/m),H=tall*(plume?1:.66+.2*((k*3)%5)/5),c=Math.cos(a),s=Math.sin(a),w=plume?.008:.014;
        const p=(t,e)=>{const r=.05+lean*t*t;return [x+c*r-s*e,y+H*(t-.16*t*t*t),z+s*r+c*e];};
        const blade=(t,o,e,f,color)=>soft.quad(p(t,-e),p(o,-f),p(o,f),p(t,e),color);
        if(plume){blade(0,.72,w,w,0xb39a63);blade(.7,.85,.012,.036,0xd6c08f);blade(.85,1,.036,.006,0xe2cfa4);}
        else{const g=[0x7f8a48,0x97984f,0xaba35c][k%3];blade(0,.55,w,w,g);blade(.55,1,w,.002,g);}
      }
    }
  }
  // Bus shelters: dark frame, smoked glass on three sides, two white domes, bench along the back.
  const glass=[];
  for(const [nw,ne,se,sw] of shelters68){
    const mid=[0,1].map(k=>(nw[k]+ne[k]+se[k]+sw[k])/4),y=g(...mid),w=Math.hypot(ne[0]-nw[0],ne[1]-nw[1]),d=Math.hypot(se[0]-ne[0],se[1]-ne[1]),yaw=-Math.atan2(ne[1]-nw[1],ne[0]-nw[0]);
    const c=Math.cos(yaw),s=Math.sin(yaw),at=(u,v)=>[mid[0]+c*u+s*v,mid[1]-s*u+c*v];  // u along the front, v towards the wall
    const bar=(u,h,v,a,b,e,color=dark)=>{const [x,z]=at(u,v);box(x,y+h,z,a,b,e,color,yaw);};
    const a=w/2-.05,b=d/2-.05;
    for(const e of [-a,a]){for(const v of [-b,-b/3,b/3,b])bar(e,1.14,v,v===-b||v===b?.09:.05,2.28,v===-b||v===b?.09:.05);for(const h of [.22,2.05])bar(e,h,0,.05,.06,2*b);}
    for(const u of [-a/2,0,a/2])bar(u,1.14,b,.05,2.28,.05);
    for(const h of [.22,.95,2.05])bar(0,h,b,2*a,.06,.05);
    for(const v of [-b,b])bar(0,2.24,v,w,.16,.1);for(const e of [-a,0,a])bar(e,2.24,0,.1,.16,d);
    bar(0,.47,b-.3,2*a-.5,.05,.34);bar(0,.84,b-.1,2*a-.5,.16,.04);for(const e of [-a/2,a/2])bar(e,.24,b-.3,.05,.46,.28);
    for(const [p,q] of [[[-a,-b],[-a,b]],[[a,-b],[a,b]],[[-a,b],[a,b]]]){const [i,j]=[at(...p),at(...q)];glass.push([i,j,y+.25,y+2.02]);}
    // Each dome: an arched sheet across half of the roof.
    bar(0,2.3,0,w-.12,.03,d-.12,0xe4e7e3);
    const n=low?4:7;
    for(const m of [-a/2,a/2])for(let k=0;k<n;k++){
      const e=t=>[m+(a/2-.06)*Math.cos(Math.PI*(1-t)),2.3+.24*Math.sin(Math.PI*t)],[p,q]=[e(k/n),e((k+1)/n)],f=([u,h],v)=>{const [x,z]=at(u,v);return [x,y+h,z];};
      top(f(p,-b),f(q,-b),f(q,b),f(p,b),0xf4f6f2);
      for(const v of [-b,b])quad(f(p,v),f(q,v),f([q[0],2.3],v),f([p[0],2.3],v),0xdfe2de);
    }
  }
  // Litter bin beside the western shelter.
  {const [x,z]=[-1582.4,-1416.4+.1],y=g(x,z);post(x,y+.5,z,.29,1,0x23272b);post(x,y+1.03,z,.31,.08,0x23272b);}

  // ---- Ticket house. Heights above its floor, which lies on the plaza of the game.
  {
    const R=tickets68.roof,W=ticketWalls,{wall,top,windows,sign:[sw,sh],hedge}=tickets68,y=g(...[0,1].map(k=>(R[3][k]+R[2][k])/2));
    const bands=[[-1.6,.5,0xb99670],[.5,.8,0xd0b48c],[.8,1.2,0xa98059],[1.2,wall,0xcfb188]];
    W.forEach((p,i)=>{const q=W[(i+1)%4];for(const [a,b,c] of bands)stone.panel(p,q,y+a,y+b,c);});
    // Fascia, soffit, white coping and the dark roof inside the parapet.
    const ring=(r,a,b,color)=>r.forEach((p,i)=>{const q=r[(i+1)%4];quad([p[0],y+a,p[1]],[q[0],y+a,q[1]],[q[0],y+b,q[1]],[p[0],y+b,p[1]],color);});
    const inner=R.map((p,i)=>mix(p,[0,1].map(k=>(R[0][k]+R[2][k])/2),.075));
    ring(R,wall,top,0xa09788);ring(R,top,top+.06,0xe9e9e4);ring(inner,top-.35,top+.06,0xd8d8d2);
    R.forEach((p,i)=>{const j=(i+1)%4;quad([p[0],y+top+.06,p[1]],[R[j][0],y+top+.06,R[j][1]],[inner[j][0],y+top+.06,inner[j][1]],[inner[i][0],y+top+.06,inner[i][1]],0xe9e9e4);});
    quad(...R.map(p=>[p[0],y+wall,p[1]]),0xb5ad9e);quad(...inner.map(p=>[p[0],y+top-.3,p[1]]),0x4c5560);
    // Front: five ticket windows under name boards, the sign on the fascia.
    const a=W[3],b=W[0],l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],o=[t[1],-t[0]],s=Math.sign((a[0]-W[2][0])*o[0]+(a[1]-W[2][1])*o[1]),n=[o[0]*s,o[1]*s];
    const yaw=Math.atan2(n[0],n[1]),m=mix(a,b,.5),at=(u,d)=>[m[0]-t[0]*u+n[0]*d,m[1]-t[1]*u+n[1]*d];
    const put=(u,h,d,w,e,f,color)=>{const [x,z]=at(u,d);box(x,y+h,z,w,e,f,color,yaw);};
    const print=(text,w,h,u,e,d,bg,ink)=>{const [x,z]=at(u,d);paint(scene,text,w,h,x,y+e,z,yaw,bg,ink);};
    for(const u of windows){
      put(u,1.52,.02,.74,1.3,.08,0x2b2f34);put(u,1.56,.05,.62,1.12,.06,0xd6d8d4);put(u,1.5,.085,.3,.3,.02,0x9aa0a0);put(u,.84,.14,.8,.06,.3,0x8b8f92);
      put(u,2.37,.03,.72,.32,.05,trim);print('WILL CALL',.64,.24,u,2.37,.062,navy,'#f0eee6');
    }
    const out=tickets68.inset;
    put(0,(wall+top)/2+.02,out+.02,sw,sh,.07,trim);print('TICKETS',sw-.14,sh-.14,0,(wall+top)/2+.02,out+.062,navy,'#f4f2ea');
    // Hedge on the edge of the bank behind it.
    for(let i=1;i<hedge.length;i++){
      const p=hedge[i-1],q=hedge[i],n=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/(low?1:.6));
      for(let k=0;k<n;k++){const [x,z]=mix(p,q,(k+.5)/n),h=g(x,z);for(const e of low?[.5]:[.25,.65,1])leaf(x,h+e,z,1.5-.3*e,.75,1.5-.3*e,[0x5c7540,0x678147,0x728c50][(i+k)%3],i+k*1.7);}
    }
  }
  S.mesh(scene,'Corner / concrete and frames');stone.finish();
  soft.mesh(scene,'Corner / ground and domes');scene.children.at(-1).castShadow=false;
  {
    const at=glass.flatMap(([p,q,a,b])=>[[p,a],[q,a],[q,b],[p,a],[q,b],[p,b]].flatMap(([r,h])=>[r[0],h,r[1]]));
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(at,3));geo.computeVertexNormals();
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:0x59584a,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}));m.name='Shelter glass';scene.add(m);
  }
}
