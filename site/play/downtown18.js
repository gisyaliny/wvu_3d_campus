import {halls18,frame18,stair18} from './params/downtown18.js';

const stone=0xd6caba,cream=0xe6decf,red=0xefcdbe,metal=0x343a3c;
const range=(x,d,n)=>Array.from({length:n},(_,i)=>x+d*i);
export function downtown18(b,world,k,paint){
  const h=halls18[b.id];
  if(!h)return false;
  const {point:p}=frame18(h),{eaves,crest}=h,slate=h.tile??0x535961;
  const low=Math.min(b.base,...b.ring.map(a=>world.heightAt(...a)))-2.5;
  const xyz=([u,v,y])=>{const [x,z]=p(u,v);return [x,y,z]};
  const edges=(a,b)=>k.edge([p(...a),p(...b)],0);
  const axis=edges([-1,0],[1,0]);
  const block=(u,v,y,w,d,H,c,r=0)=>axis.box(u,y,-v,w,H,d,c,r);
  const corners=([a,b,c,d])=>[[a,c],[b,c],[b,d],[a,d]];
  const top=(rect,y,c=slate)=>k.roof(corners(rect).map(a=>p(...a)),y,c);
  function face(q,c){
    const pts=q.map(xyz);
    if(pts.length===3)k.tri('plain',...pts,c);
    else k.quad('plain',...pts,c);
  }
  const panel=(f,l,r,y,t,type='brick',col=red,d=0,uv=null)=>{
    if(r-l<.001||t-y<.001)return;
    const m=f.point;
    k.quad(type,m(l,y,d),m(r,y,d),m(r,t,d),m(l,t,d),col,(r-l)/1.41,(t-y)/1.41,uv);
  };
  const area=(a,b,y,t,color=red,key='brick')=>{
    const f=edges(a,b);
    panel(f,-f.width/2,f.width/2,y,t,key,color);
  };
  function solid(q,y,t,key='brick',c=red){
    const r=corners(q);
    r.forEach((a,j)=>area(a,r[(j+1)%4],y,t,c,key));
    top(q,t);
  }
  // Slightly projecting impost, framed semicircular fanlight and voussoirs.
  function arch(f,x,y,R,d,thick,glaze=true){
    const a=(i,r=R,z=d)=>f.point(x+Math.cos(i*Math.PI/16)*r,y+Math.sin(i*Math.PI/16)*r,z);
    for(let i=0;i<16;i++){
      k.quad('plain',a(i),a(i+1),a(i+1,R+thick),a(i,R+thick),i%2?stone:cream);
      if(glaze){
        k.tri('plain',f.point(x,y,d-.06),a(i,R,d-.06),a(i+1,R,d-.06),0x49616a);
        if(i%4===0)k.tri('plain',f.point(x,y,d-.035),a(i,R,d-.035),a(i+.18,R,d-.035),cream);
      }
    }
    f.box(x,y+R+thick/2,d,.18,thick+.137,.13,cream);
  }
  function sign(f,u,y,d,w,text){
    const map=paint(640,80,(ctx,a,b)=>{
      ctx.fillStyle='#d4c8b8';ctx.fillRect(0,0,a,b);ctx.textAlign='center';
      ctx.fillStyle='#50483e';ctx.font='600 51px Georgia, serif';ctx.fillText(text,a/2,58,a-16);
    });
    const key='lettering'+h.key;
    k.layer(key,{map});
    const m=f.point,l=u-w/2,r=u+w/2;
    k.quad(key,m(r,y,d),m(l,y,d),m(l,y+w/8,d),m(r,y+w/8,d),0xffffff);
  }
  // Punched walls. Distances use the applicable local u or v coordinate.
  function wall(A,B,H,base=low){
    const f=edges(A,B),w=f.width,W=w/2,m=f.point,box=f.box;
    const j=A[0]===B[0]?1:0,dir=Math.sign(B[j]-A[j]);
    const X=a=>(a-(A[j]+B[j])/2)*dir,holes=[];
    const band=(y,height,depth,color)=>box(0,y,depth*.27,w+.04,height,depth,color);
    function opening(a,y,width,H,n=1,door=false,light=false){
      const x=X(a),l=x-width/2,r=x+width/2,t=y+H;
      const q=door?-.205:-.12,trim=light?cream:metal;
      holes.push({y,t,l,r});
      panel(f,l,r,y,t,'pane',light?0xc0c4b9:0xb7c4cd,q,k.windowUV(light?1:4));
      for(const u of [l,r]){
        k.quad('plain',m(u,y),m(u,y,q),m(u,t,q),m(u,t),0x716358);
        panel(f,u-.045,u+.045,y,t,'plain',trim,.019);
      }
      for(const Y of [y,t]){
        k.quad('plain',m(l,Y),m(r,Y),m(r,Y,q),m(l,Y,q),stone);
        panel(f,l-.05,r+.05,Y-.041,Y+.041,'plain',trim,.018);
      }
      for(let i=1;i<n;i++){
        const a=l+width*i/n,dx=light?.068:.045;
        panel(f,a-dx,a+dx,y,t,'plain',trim,q+.073);
      }
      if(door){
        for(const c of [l,r])box(c,y+H/2,-.025,.19,H,.42,stone);
        box(x,t,.055,width+.46,.214,.32,cream);
        box(x,y+2.16,q+.05,width,.146,.108,trim);
        box(x,y+.19,q+.051,width,.315,.11,0x4a3e39);
        for(const s of [-1,1]){
          box(x+s*.131,y+1.07,-.058,.04,.53,.065,0xc7baa6);
          box(x+s*(width/2+.41),y+1.86,.083,.25,.31,.198,metal);
          box(x+s*(width/2+.41),y+1.88,.18,.196,.15,.038,0xe0d3ae);
        }
      }else{
        const Y=y+H*.49;
        panel(f,l,r,Y-.035,Y+.035,'plain',trim,q+.052);
        if(light)for(let j=0;j<n;j++){
          const u=l+width*(j+.5)/n;
          panel(f,u-.018,u+.018,y,t,'plain',cream,q+.039);
        }
        box(x,y,-.04,width+.19,.101,.304,stone);
      }
    }
    function close(){
      const ys=[...new Set([base,H,...holes.flatMap(o=>[o.y,o.t])])].sort((a,b)=>a-b);
      holes.sort((a,b)=>a.l-b.l);
      for(let i=1;i<ys.length;i++){
        const y=ys[i-1],t=ys[i];
        let l=-W;
        for(const a of holes)if(a.y<=y&&a.t>=t){
          panel(f,l,a.l,y,t);
          l=a.r;
        }
        panel(f,l,W,y,t);
      }
    }
    return {X,f,w,box,band,opening,close};
  }
  function column(f,x,a,b,d,R){
    f.post(x,(a+b)/2,d,R,b-a,stone);
    for(const [y,s] of [[a,1],[b,-1]]){
      f.box(x,y+s*.15,d,R*2.81,.3,R*2.81,cream);
      f.post(x,y+s*.38,d,R*1.24,.16,cream);
      f.post(x,y+s*.5,d,R*1.114,.084,stone);
    }
  }
  // Gables run along the entire length of the pitch. Both verge walls close.
  function gable(f,x,y,d,w,rise,length,color=slate,c=red){
    const m=f.point,l=x-w/2,r=x+w/2;
    for(const z of [d,d-length])k.tri('plain',m(l,y,z),m(r,y,z),m(x,y+rise,z),c);
    for(const a of [l,r])k.quad('plain',m(a,y,d),m(x,y+rise,d),m(x,y+rise,d-length),m(a,y,d-length),color);
  }
  function dormer(f,x,y,d,w,H,length){
    f.box(x,y+H/2,d-length/2,w,H,length,0xc4b8a5);
    panel(f,x-w*.36,x+w*.36,y+.12,y+H-.06,'pane',0xafbac0,d+.014,k.windowUV(1));
    f.box(x,y+H*.51,d+.033,.072,H,.06,cream);
    f.box(x,y+H*.52,d+.046,w,.074,.08,cream);
    gable(f,x,y+H,d+.068,w+.17,.371,length+.07,slate,stone);
  }

  if(h.key==='colson'){
    const [a,b,c,d]=h.shell,mid=(c+d)/2,{start,end,sill,width,center,columns,count}=h.stair;
    const east=wall([a,c],[b,c],eaves),west=wall([b,d],[a,d],eaves);
    const {box,X,f}=east;
    const S=X(center),D=c-end;
    gable(edges([a,d],[a,c]),0,eaves,0,d-c,crest-eaves,b-a);
    for(const w of [east,west]){
      if(w===east){
        w.opening(center,sill,2.17,3.12,2,true);
        w.opening(center,287.59,2.36,1.51,3,false,true);
        arch(f,S,289.1,1.19,.15,.29);
        box(S,286.92,.153,3.64,.235,.456,stone);
      }
      for(const [row,[y,H]] of h.rows.entries()){
        for(const u of h.bays){
          w.opening(u,y,3.99,H,3,false,true);
          w.box(w.X(u),y+H+.094,.045,4.32,.17,.186,cream);
          for(const s of [-1,1])w.box(w.X(u)+s*2.076,y+H*.5,.055,.157,H+.19,.196,cream);
        }
        if(w===west)for(const x of [22.41,25.68])w.opening(x,y,2.19,H,2,false,true);
      }
      w.close();
      for(const y of [280.86,283.28,290.83,293.52,294.1])w.band(y,y===283.28?.42:.21,y===290.83?.49:.29,stone);
      for(const u of h.dormers)dormer(w.f,w.X(u),eaves+.12,-1.12,1.83,1.71,4.18);
    }
    for(const i of [a,b]){
      const w=i===a?wall([i,d],[i,c],eaves):wall([i,c],[i,d],eaves);
      const x=w.X(mid);
      w.opening(mid,281.11,2.19,2.13,2,true);
      for(const [y,H] of h.rows.slice(1)){
        for(const v of [4.52,15.54])w.opening(v,y,1.41,H,1,false,true);
        if(y<291)w.opening(mid,y,4.29,H,3,false,true);
      }
      w.band(283.48,.42,.27,stone);
      w.band(294.12,.21,.282,stone);
      if(i===a){
        arch(w.f,x,290.33,2.1,.08,.26,false);
        w.box(x,287.44,.45,5.04,.092,1.07,metal);
        for(const dx of range(-2.44,.16,31))w.box(x+dx,287.94,.984,.037,1.03,.036,metal);
        for(const y of [287.56,288.46])w.box(x,y,.98,5,.065,.051,metal);
      }
      w.close();
    }
    // Stone portico, twelve risers and paired flights separated by an iron rail.
    box(S,281.89,D/2,9.87,2*(sill-281.89),D,stone);
    for(const x of columns)column(f,S+x,sill,291.41,c+1.01,.442);
    box(S,291.92,D/2,10.01,1.04,D+.06,stone);
    box(S,292.49,D/2,10.55,.2,D+.33,cream);
    gable(f,S,292.57,D+.132,10.52,2.42,D+2.94,slate,stone);
    const rise=Math.atan2(2.42,5.26);
    for(const side of [-1,1])box(S+2.63*side,293.77,D+.159,5.84,.198,.31,cream,-rise*side);
    sign(f,S,291.62,D+.061,4.51,'C O L S O N   H A L L');
    for(const dx of [-2.14,0,2.14])box(S+dx,293.12,D+.157,.36,.42,.156,0xb2a699);
    const ground=world.groundAt?.(...p(center,start))??world.heightAt(...p(center,start));
    const dz=(end-start)/count;
    for(let j=0;j<count;j++){
      const m=start+(j+.5)*dz,t=stair18(m,ground);
      box(S,t-1.06,c-m,width,2.12,dz+.001,stone);
      box(S,t-.031,c-m+dz/2,width,.062,.065,cream);
      for(const side of [-1,1])box(S+side*width*.5,t-.59,c-m,.457,1.74,dz+.006,0xaaa292);
    }
    const rail=edges([center,start],[center,end]);
    for(let i=0;i<5;i++)rail.post((i/4-.5)*rail.width,ground+.51+(sill-ground)*i/4,0,.042,1.02,metal);
    for(const dh of [.51,1.02])
      rail.box(0,(ground+sill)/2+dh,0,Math.hypot(rail.width,sill-ground),.064,.072,metal,Math.atan2(sill-ground,rail.width));

  }else if(h.key==='clark'){
    const [a,b,c,d]=h.shell,[A,,C,D,T]=h.low;
    const [r,s]=h.ridge;
    top([a,b,r,s],crest,h.deck??slate);
    for(const [v,q] of [[c,r],[d,s]])face([[a,v,eaves],[b,v,eaves],[b,q,crest],[a,q,crest]],slate);
    for(const u of [a,b])face([[u,c,eaves],[u,r,crest],[u,s,crest],[u,d,eaves]],0x8a5747);
    for(const [l,j,m,n,y] of h.equipment){
      solid([l,j,m,n],305.73,y,'plain',0x787a78);
      block((l+j)/2,(m+n)/2,y,j-l+.137,n-m+.144,.16,0x9e9e92);
    }
    for(const u of [a+.35,b-.35]){
      const F=edges([u,-17],[u,-9]);
      const V=F.sub(0,u<b-.36?-.43:.43);
      const sign=u<b-.36?-1:1;
      for(const [x,W,t] of [[-2.51,2.74,311.04],[0,1.83,312.51],[2.51,2.74,311.04]]){
        F.box(x,(305+t)/2,0,W,t-305,1.1,stone);
        F.box(x,308.87,.571*sign,W-.62,2.49,.11,metal);
      }
      for(let i=0;i<16;i++){
        const m=i=>V.point(.51*Math.sin(Math.PI*i/8),311.59+.51*Math.cos(Math.PI*i/8),.21*sign);
        k.tri('plain',V.point(0,311.59,.21*sign),m(i),m(i+1),metal);
      }
    }
    top([A,a,C,D],T,0x787a77);
    for(const [i,j] of [[[A,C],[a,C]],[[a,D],[A,D]],[[A,D],[A,C]]]){
      const w=wall(i,j,T);
      if(i[1]===D&&i[0]===a){
        w.opening(6.91,283.62,2.08,2.57,2,true);
        w.box(w.X(6.91),286.42,.59,3.16,.23,1.58,stone);
      }
      w.close();w.band(T-.23,.46,.276,cream);
      w.box(0,285.41,.014,w.w,2.07,.075,stone);
      for(const t of [-.324,-.209,.209,.324])w.box(w.w*t,289.31,.061,.75,6.4,.21,stone);
    }
    for(const u of [a,b]){
      const w=u===a?wall([u,d],[u,c],eaves):wall([u,c],[u,d],eaves);
      for(const [y,H] of h.rows)for(const v of [-21.81,-18.86,-16.03,-10.29,-7.4,-4.58])
        if(y>T||u===b&&y>288)w.opening(v,y,1.27,H);
      w.close();
      for(const y of [291.25,300.24])w.band(y,.229,.326,stone);
    }
    for(const front of [true,false]){
      const w=front?wall([a,c],[b,c],eaves):wall([b,d],[a,d],eaves);
      for(const [u,sill] of h.portals)if(front){
        const x=w.X(u);
        w.opening(u,sill,2.32,2.89,2,true);
        w.box(x,sill+3.46,.18,4.18,.78,.46,stone);
        for(const sign of [-1,1]){
          w.box(x+sign*1.61,sill+1.58,.085,.58,3.17,.32,cream);
          for(const offset of [1.24,3.53,5.68]){
            const y=sill+3.88;
            w.box(x+sign*offset,(y+eaves)/2,.036,.437,eaves-y,.192,stone);
          }
        }
        const y=world.heightAt(...p(u,c-2.25));
        if(sill>y+.044)for(let i=0;i<3;i++){
          const H=sill-(sill-y)*i/3;
          w.box(x,H-.38,.44+.705*i,3.54,.76,.714,stone);
        }
        for(const dx of [-1.69,1.69]){
          for(const d of [.21,1.95])w.f.post(x+dx,sill+.44,d,.039,.916,metal);
          w.box(x+dx,sill+.911,1.075,.054,.061,1.81,metal);
        }
      }
      for(const u of h.windows){
        const entrance=h.portals.find(([a])=>Math.abs(u-a)<1);
        for(const [i,[y,H]] of h.rows.entries()){
          if(front&&entrance&&y<entrance[1]+4)continue;
          if(front&&i===0&&u>69)continue;
          w.opening(u,y,1.316,H);
        }
        if(!front&&u<55)w.opening(u,284.31,1.23,1.93);
      }
      w.close();
      for(const [y,t] of [[291.64,.23],[300.01,.29],[304.97,.12]]){
        const door=front&&h.portals.find(([,sill])=>sill<y&&sill+3.94>y);
        if(!door)w.band(y,t,.331,stone);
        else{
          const x=w.X(door[0]);
          for(const [l,r] of [[-w.w/2,x-1.91],[x+1.91,w.w/2]])
            w.box((l+r)/2,y,.09,r-l,t,.331,stone);
        }
      }
      for(const u of [28.16,74.71])w.box(w.X(u),295.63,.093,.108,18.78,.145,0x5e453f);
    }
  }else{

    const [A,B,C,D]=h.west,[,,L,R]=h.link,[a,b,c,d]=h.front;
    const upper=293.61;
    // The broad rear block and its link have a short pitched skirt around a
    // flat centre. The east hall instead has a steep continuous timber roof.
    function skirt(rect,dx,dz){
      const [a,b,c,d]=rect,inner=[a+dx,b-dx,c+dz,d-dz];
      const s=corners(rect),q=corners(inner);
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        face([[...s[i],upper],[...s[j],upper],[...q[j],h.roof],[...q[i],h.roof]],0x66635f);
      }
      top(inner,h.roof,0x6e6e6a);
    }
    skirt(h.west,2.32,2.46);
    skirt([B-2.27,a+.76,L,R],0,2.36);
    area([B-2.27,L],[B-2.27,R],upper,h.roof,0x686662,'plain');
    area([a+.76,R],[a+.76,L],upper,h.roof,0x686662,'plain');
    const rear=wall([A,D],[A,C],upper);
    const bayrow=(w,cols,ground)=>{
      for(const u of cols){
        for(let y=ground;y+2.1<upper-.15;y+=3.94)w.opening(u,y,1.39,2.1,1,false,true);
        w.box(w.X(u),292.18,.053,1.63,.116,.162,stone);
      }
      w.close();w.band(293.45,.24,.41,cream);
    };
    bayrow(rear,range(2.02,3.22,8),276.03);
    for(const near of [true,false]){
      const side=near?wall([A,C],[B,C],upper):wall([B,D],[A,D],upper);
      bayrow(side,range(1.89,2.91,6),279.91);
      const end=near?wall([B,C],[B,L],upper):wall([B,R],[B,D],upper);
      bayrow(end,near?[1.5,4.54]:[22.78,25.2],280);
      const link=near?wall([B,L],[a,L],upper):wall([a,R],[B,R],upper);
      bayrow(link,[20.64,24.2,27.75],283.88);
    }
    for(const [l,r,m,n] of h.pavilions){
      const C=corners([l,r,m,n]);
      for(let i=0;i<4;i++){
        const w=wall(C[i],C[(i+1)%4],h.wing);
        if(i===1||i===(m<c?0:2)){
          for(const v of i===1?[(m+n)/2]:[31.58,36.05,40.84]){
            w.opening(v,285.92,1.84,2.55,2,false,true);
            arch(w.f,w.X(v),288.47,.92,.103,.183);
          }
        }
        w.close();w.band(290.03,.201,.42,cream);
      }
      top([l,r,m,n],h.wing);
    }
    const jamb=36.19;
    // Back and north/south returns of the front hall. Side pavilions
    // close the lower gables and have their own much lower eaves.
    area([a,d],[a,c],low,eaves);
    for(const v of [c,d])area([a,v],[b,v],h.wing,eaves);
    gable(edges([b,d],[a,d]),0,eaves,0,b-a,crest-eaves,d-c,0x635f56);
    top([jamb,b,c,d],eaves,0xd3c3ae);
    const w=wall([jamb,c],[jamb,d],eaves),{X,box,f}=w;
    const [ctr,sill]=h.door;
    w.opening(ctr,sill,1.91,2.42,2,true,true);
    arch(f,X(ctr),sill+2.42,.96,.118,.214);
    for(const v of [4.03,7.82,10.79,13.73,16.65,19.58,23.58]){
      w.opening(v,290.18,1.2,1.84,1,false,true);
      if(v!==ctr)w.opening(v,286.29,1.27,2.23,1,false,true);
    }
    w.close();
    const edge=b-jamb;
    box(0,292.69,edge,d-c+.22,.39,.324,cream);
    for(const v of h.columns)column(f,X(v),sill,292.52,edge-.23,.18);
    for(const v of h.dormers)dormer(f,X(v),293.64,edge-.48,1.18,1.45,1.82);
    for(const v of h.chimneys){
      const a=v<10?33.3:32.49;
      solid([a-.568,a+.568,v-.37,v+.37],294.52,298.2);
      block(a,v,298.21,1.31,.894,.14,0x885848);
    }
    box(X(ctr),sill-.841,edge/2,15.17,1.682,edge+.28,0x9b6249);
    for(let j=0;j<3;j++){
      const Y=sill-j*.156;
      box(X(ctr),Y-.58,edge+.35+.37*j,5.92,1.16,.393,0xa26450);
      box(X(ctr),Y-.023,edge+.55+.37*j,5.92,.044,.081,stone);
    }
  }
  return true;
}
