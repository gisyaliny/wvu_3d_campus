import {buildings17,frame17,downtownRing,porchHeight} from './params/downtown17.js';

const brick=0xf8dfd1,stone=0xd2c4ae,steel=0x6a7776,dark=0x343836,slate=0x555959;
const seq=(x,n,d)=>Array.from({length:n},(_,i)=>x+i*d);

// Each hull is also the local collision ring. Openings are punched into
// continuous masonry; the opaque jambs return to the recessed glass.
export function downtown17(b,world,k,paint){
  const h=buildings17[b.id];
  if(!h)return false;
  const p=frame17(h),ring=downtownRing(b),low=Math.min(b.base,...ring.map(a=>world.heightAt(...a)))-2.6;
  const xyz=([u,v,y])=>{const [x,z]=p(u,v);return [x,y,z]};
  const rect=(a,b,c,d)=>[p(a,c),p(b,c),p(b,d),p(a,d)];
  const roof=(a,b,c,d,y,color=slate)=>k.roof(rect(a,b,c,d),y,color);
  const frame=(a,b)=>k.edge([p(...a),p(...b)],0);
  // Armstrong Hall is a lighter, orange brick.
  const [masonry,wash]=h.hall==='A'?['tonedBrick',0xb56a49]:['brick',brick];
  const strip=(f,l,r,y,t,key=masonry,d=0,col=wash,uv=null)=>{
    const m=f.point;
    if(l<r&&y<t)k.quad(key,m(l,y,d),m(r,y,d),m(r,t,d),m(l,t,d),col,(r-l)/1.41,(t-y)/1.41,uv);
  };
  function closure(a,b,y,t,key=masonry,color=wash){
    const f=frame(a,b);
    strip(f,-f.width/2,f.width/2,y,t,key,0,color);
  }
  function cap([a,b,c,d,t],base=h.roof,stonework=false){
    const r=rect(a,b,c,d);
    k.roof(r,t,steel);
    for(let i=0;i<4;i++){
      const f=k.edge(r,i),w=f.width;
      strip(f,-w/2,w/2,base,t,stonework?masonry:'plain',0,stonework?wash:0x737a77);
      f.box(0,t-.083,0,w+.11,.17,.18,stonework?stone:dark);
      if(!stonework&&w>3)for(let j=0;j<4;j++)f.box(0,t-.46-j*.17,.015,w-.45,.081,.11,0x434a4b);
    }
  }
  function inscription(f,w,y,d,label){
    const map=paint(768,96,(ctx,a,b)=>{
      ctx.fillStyle='#d0c3ad';ctx.fillRect(0,0,a,b);ctx.fillStyle='#5b5349';
      ctx.font='56px Georgia,serif';ctx.textAlign='center';ctx.fillText(label,a/2,69,a-20);
    });
    const name='name'+h.hall;k.layer(name,{map});
    const q=f.point,l=w/2;
    k.quad(name,q(l,y,d),q(-l,y,d),q(-l,y+w/8,d),q(l,y+w/8,d),0xffffff);
  }
  function wall(i,top=h.roof,a=h.ring[i],b=h.ring[(i+1)%h.ring.length],key=masonry,col=wash){
    const f=frame(a,b);
    const j=Math.abs(a[0]-b[0])>Math.abs(a[1]-b[1])?0:1;
    const X=u=>(u-(a[j]+b[j])/2)*f.width/(b[j]-a[j]);
    const w=f.width/2,holes=[],B=f.box;
    function light(u,y,W,H,n=1,door=false){
      const x=X(u),l=x-W/2,r=x+W/2,t=y+H;
      if(t>top-.04||l< -w+.04||r>w-.04||holes.some(o=>o.l<r+.038&&o.r>l-.038&&o.t>y-.02&&o.y<t+.02))return;
      holes.push({l,r,y,t});
      const depth=door?-.205:-.122;
      strip(f,l,r,y,t,'pane',depth,n>4?0x83aeb9:0xbcc7cb,k.windowUV(n>2?3:h.hall==='O'?1:4));
      const m=f.point;
      for(const a of [l,r]){
        k.quad('plain',m(a,y),m(a,t),m(a,t,depth),m(a,y,depth),dark);
        strip(f,a-.039,a+.039,y,t,'plain',.013,dark);
      }
      for(const a of [y,t])k.quad('plain',m(l,a),m(r,a),m(r,a,depth),m(l,a,depth),steel);
      for(let q=1;q<n;q++){
        const c=l+q*W/n;
        strip(f,c-.031,c+.031,y,t,'plain',depth+.047,dark);
      }
      if(!door){
        const count=Math.max(1,Math.round(H/1.57));
        if(H>1.03)for(let q=1;q<=count;q++){
          const s=y+H*q/(count+1);
          strip(f,l,r,s-.025,s+.025,'plain',depth+.05,dark);
        }
        B(x,y,-.011,W+.114,.081,.297,h.hall==='O'?stone:steel);
      }else{
        for(const a of [l,r])B(a,y+H/2,-.063,.18,H,.37,stone);
        B(x,t,.017,W+.29,.194,.291,stone);
        B(x,y+1.03,-.083,W,.094,.085,0xbebcb3);
        B(x,y+2.13,-.064,W,.11,.135,dark);
        for(const a of [-1,1])B(x+a*.1,y+1.03,-.028,.049,.53,.072,0xd3ccba);
      }
    }
    function finish(){
      const ys=[...new Set([low,top,...holes.flatMap(g=>[g.y,g.t])])].sort((a,b)=>a-b);
      holes.sort((a,b)=>a.l-b.l);
      for(let i=1;i<ys.length;i++){
        let l=-w;
        for(const o of holes)if(o.y<=ys[i-1]&&o.t>=ys[i]){
          strip(f,l,o.l,ys[i-1],ys[i],key,0,col);l=o.r;
        }
        strip(f,l,w,ys[i-1],ys[i],key,0,col);
      }
      B(0,top-.079,0,2*w+.03,.16,.219,h.hall==='O'?stone:steel);
    }
    return {f,w,B,X,light,finish};
  }

  // Limestone centre with six tall slots, brick wings and two stone portals.
  function armstrongFront(){
    const {planes,rows,bays,slots,portals}=h.front,top=h.west,pale=0xd9cbb2,teal=0x6f9a96;
    const rail=(q,y,H,d,D,c=stone)=>q.B(0,y,d,2*q.w+.1,H,D,c);
    let last=-.65;
    for(const [a,b,v,kind] of planes){
      const rock=kind==='stone',q=wall(0,top,[a,v],[b,v],rock?'officeStone':masonry,rock?pale:wash);
      closure([a,last],[a,v],low,top,rock||last===-4.1?'plain':masonry,rock||last===-4.1?pale:wash);last=v;
      if(kind==='bays'){
        for(const u of bays)if(u>a&&u<b)for(const [y,H] of rows)q.light(u,y,1.62,H);
        strip(q.f,-q.w,q.w,low,273.1,'plain',.07,pale);rail(q,275.95,.3,.06,.2);
      }
      if(rock)for(const u of slots){
        for(const [y,H] of rows)q.light(u,y,1.3,H);
        for(const y of [275.45,279.1])strip(q.f,q.X(u)-.65,q.X(u)+.65,y,y+(y<278?1.55:1.45),'plain',.015,teal);
      }
      for(const u of portals)if(u>a&&u<b){
        const x=q.X(u),[X,Z]=p(u,v-1),floor=Math.max(270.35,world.heightAt(X,Z)+.05);
        q.light(u,274.7,1.7,7.3,2);q.light(u,floor,1.9,2.45,2,true);
        for(const s of [-1,1])q.B(x+s*1.27,(floor+282.7)/2,.12,.78,282.7-floor,.34,pale);
        q.B(x,282.4,.12,3.3,.7,.34,pale);q.B(x,(floor+2.45+274.7)/2,.1,1.8,274.7-floor-2.45,.28,pale);
        q.B(x,floor+2.75,.35,2.3,.16,.8,pale);
        for(const s of [-1,1])q.B(x+s*2.4,274.4,.16,.34,.3,.2,0xe9e2d2);
        strip(q.f,-q.w,q.w,low,271.2,'plain',.05,pale);
      }
      q.finish();
      rail(q,top-.28,.34,.2,.55,0xa39b8f);rail(q,top-.02,.16,.28,.7,0xcfc8ba);
    }
    const end=planes.at(-1)[1];closure([end,last],[end,-.65],low,top);
  }

  if(h.hall==='A'){
    const {roof:t,low:q,west:r}=h;
    roof(0,74.3,-.65,17.43,t);
    roof(47,60,17.43,27.35,q);
    roof(60,64.35,17.43,18.45,q);
    k.roof([...ring.slice(1,9)],r,slate);
    const setback=wall(0,t,[6,-.65],[68,-.65]);
    for(const u of h.front.attic)setback.light(u,284.3,1.35,1.6);
    for(const u of h.front.small)setback.light(u,284.4,.72,1.45);
    setback.finish();
    closure([47,17.43],[64.35,17.43],q,t);
    for(const part of h.caps)cap(part);
    armstrongFront();
    for(let i=0;i<ring.length;i++){
      if(i>0&&i<8)continue;
      const west=i>0&&i<8,lobby=i>10&&i<16;
      const {f,w,X,B,light,finish}=wall(i,west?r:lobby?q:t);
      const door=i===14?h.doors[0]:i===17?h.doors[1]:i===12?h.doors[2]:null;
      if(door)light(...door,2.69,2,true);
      if(i===9||i===17){
        for(const u of [3.13,13.97]){
          for(const y of h.floors)light(u,y+.11,5.35,2.33,3);
          for(const y of [275.23,279.14,283.04])B(X(u),y,.02,1.53,.33,.096,steel);
        }
        for(const y of h.floors.slice(1,3))light(8.64,y-.18,1.77,3.04,2);
        for(const u of [7.4,9.88])B(X(u),277.74,.09,.37,12.9,.33,stone);
        B(X(8.64),274.95,.17,3.3,.48,.48,stone);
        if(i===17)inscription(f.sub(X(8.64),0),2.86,274.81,.421,'ARMSTRONG HALL');
        for(const u of [7.1,8.63,10.16])light(u,284.8,.72,1.19);
      }
      if(i===14){
        for(const u of [48.62,56.02])light(u,278.25,u<50?2.45:6.55,.94,u<50?7:17);
        B(X(51.42),279.28,.68,3.95,.23,1.47,steel);
      }
      if([2,4,6,10,16].includes(i)){
        const start=i===2?9.45:i===4?34.14:i===6?48.27:i===10?69.15:5.84;
        const n=i===4?2:i===10?1:i===16?6:3;
        for(const x of seq(start,n,6.28)){
          for(const y of h.floors)if(y>=(i===10?278:i===16?275:0))light(x,y+.21,5.23,2.27,3);
          if(!west)B(X(x-2.99),281.44,.105,.41,11.34,.242,0xb06248);
        }
      }
      finish();
    }
  }else if(h.hall==='O'){
    const {roof:t,ridge:R,cross:C}=h;
    // Hipped main roof and perpendicular north return. Close the two
    // planes with a common base at eaves height.
    k.roof(ring,t,slate);
    function hip(a,b,c,d,H,across){
      const q=rect(a,b,c,d).map(([x,z])=>[x,t,z]);
      const e=across?(b-a)/2:(d-c)/2;
      const s=xyz([a+e,c+e,H]);
      const f=xyz([b-e,d-e,H]);
      if(across)q.push(q.shift());
      k.quad('plain',q[0],q[1],f,s,0x696967);
      k.tri('plain',q[1],q[2],f,slate);
      k.quad('plain',q[2],q[3],s,f,0x696967);
      k.tri('plain',q[3],q[0],s,slate);
    }
    hip(1,56.42,3.23,21.98,R,false);
    hip(47.12,56.42,-.75,25.62,C,true);
    for(const part of h.stacks)cap([...part,311.61],t,true);
    for(let i=0;i<8;i++){
      const {f,w,X,B,light,finish}=wall(i);
      const groups=i===0||i===6?h.groups:i===7?[[5.67,2],[19.44,2]]:
        i===3?[[3.65,4],[12.57,5],[21.45,4]]:i===2||i===4?[[51.77,3]]:[];
      if(i===7){
        light(...h.door,2.92,2,true);
        light(12.57,299.23,1.96,2.91,2);
        for(const a of [-1.52,1.52])B(X(12.57+a),296.53,.083,.38,3.7,.37,stone);
        B(X(12.57),298.22,.13,3.61,.45,.48,stone);
      }
      for(const [u,n] of groups){
        const d=1.42,L=u-(n-1)*d/2;
        for(const x of seq(L,n,d)){
          for(const [j,y] of h.floors.entries())light(x,y,1.06,[1.64,2.99,2.91,1.87][j]);
          B(X(x),298.92,.008,1.09,.8,.061,stone);
          B(X(x),298.92,.047,.73,.58,.043,0xb8ad9d);
          B(X(x-d/2),298.89,.032,.31,7.66,.173,stone);
          B(X(x-d/2),304.7,.024,.31,2.35,.139,stone);
        }
        B(X(L+(n-.5)*d),298.89,.032,.31,7.66,.173,stone);
        B(X(u),302.43,.062,d*n+.42,.31,.321,stone);
      }
      for(const [y,H,d] of [[294.61,.5,.26],[302.84,.36,.4],[303.19,.23,.77],[305.98,.22,.41]])
        B(0,y,.05,w*2+.16,H,d,stone);
      finish();
      if(i!==7)continue;
      const x=X(12.57);
      B(x,303.02,1.52,10.98,.84,3.34,stone);
      B(x,303.55,1.52,11.42,.27,3.62,0xe5d8bf);
      B(x,303.92,3.09,10.86,.54,.26,0xab9f88);
      for(let j=-16;j<=16;j++)B(x+.31*j,304.17,3.14,j%5?.114:.31,.76,.33,stone);
      B(x,304.61,3.14,10.81,.17,.47,stone);
      inscription(f.sub(x,0),5.45,302.68,3.207,'O G L E B A Y   H A L L');
      for(const v of h.columns){
        f.post(X(v),298.78,2.48,.48,7.15,stone);
        for(const y of [295.11,302.47]){
          B(X(v),y,2.48,1.17,.28,1.17,stone);
          f.post(X(v),y+(y<300?.2:-.2),2.48,.57,.17,0xe4d8c4);
        }
      }
      B(x,292.23,1.69,11.22,5.41,3.42,0xa16248);
      B(x,294.83,1.69,11.4,.22,3.44,stone);
      for(const [u,a,n] of [[-13,-8,15],[-8,-4.37,1],[-4.37,-2.37,7]]){
        const d=(a-u)/n;
        for(let j=0;j<n;j++){
          const l=u+j*d,m=l+d/2,top=porchHeight(m,world.heightAt(...p(m,12.57)));
          B(x,(top+289)/2,1-m,6.77,top-289,d+.002,stone);
          for(const s of [-1,1])B(x+s*3.35,top+.061,1-m,.17,.23,d+.002,0xa09483);
        }
        for(const v of [9.22,15.92]){
          const y=porchHeight(u,world.heightAt(...p(u,12.57))),z=porchHeight(a,world.heightAt(...p(a,12.57)));
          const g=frame([u,v],[a,v]),n=Math.ceil((a-u)/1.46);
          for(let j=0;j<n;j++)g.post(g.width*(j/n-.5),y+(z-y)*j/n+.54,0,.039,1.07,steel);
          for(const dh of [.58,1.06])g.box(0,(y+z)/2+dh,0,Math.hypot(a-u,z-y),.067,.074,steel,Math.atan2(z-y,a-u));
        }
      }
    }
  }else{
    const t=h.roof;
    // Lower west hall, recessed stairs and the longer stepped laboratory wing.
    roof(6.65,32.2,.86,12,h.west);
    roof(6.65,32.2,12,22.15,h.south);
    roof(9.2,35.7,22.15,24.53,292.74);
    closure([6.65,12],[32.2,12],h.west,h.south);
    closure([9.2,22.15],[32.2,22.15],292.74,h.south);
    closure([32.2,.86],[32.2,22.15],h.west,t);
    closure([32.2,22.15],[35.7,22.15],292.74,t);
    const lower=wall(0,h.west,h.ring[0],[32.2,.86]);
    lower.light(...h.doors[3],2.81,2,true);
    lower.finish();
    for(const q of seq(9.1,39,.49))lower.B(lower.X(q),287.91,.05,.475,5.94,.11,0x818381);
    lower.B(lower.X(29.4),277.82,.88,4.37,.29,1.93,dark);
    wall(16,h.west,[6.65,12],h.ring[0]).finish();
    closure([35.7,24.53],[35.7,22.15],292.74,t);
    const high=[p(32.2,.86),...ring.slice(1,13),p(35.7,22.15),p(32.2,22.15)];
    k.roof(high,t,slate);
    for(const part of h.caps)cap(part);
    // Lean-to crown on the campus side of the long wing.
    for(const [a,b] of [[35.7,67],[67,126.5]]){
      const r=[[a,18.6,305.86],[b,18.6,305.86],[b,22.09,304.45],[a,22.09,304.45]];
      k.quad('plain',...r.map(xyz),0x849394);
      for(const [i,w] of r.entries()){
        const q=r[(i+1)%4];
        k.quad('plain',xyz(w),xyz(q),xyz([q[0],q[1],t]),xyz([w[0],w[1],t]),steel);
      }
    }
    for(let i=0;i<ring.length;i++){
      const top=i===13||i===14?292.74:i===15||i===16?h.south:t;
      const {X,B,light,finish}=wall(i,top,i===0?[32.2,.86]:undefined,
        i===16?[6.65,12]:i===12?[35.7,24.53]:undefined);
      if(i===0){
        for(const a of seq(34.1,9,3.24)){
          for(const [j,y] of h.floors.entries()){
            if(j<3&&[2,5,7].includes(Math.round((a-34.1)/3.24)))continue;
            light(a,y,j<3?.79:1.64,j===4?.65:2.12);
          }
        }
      }else if(i===4){
        light(...h.doors[2],2.87,2,true);
        light(94.96,282.16,8.9,5.57,7);
        for(const [index,a] of seq(68.94,18,3.33).entries()){
          for(const [j,y] of h.floors.entries()){
            if(j<1||j<3&&index%4===2)continue;
            light(a,y,j<3?.77:1.66,j===4?.61:2.02);
          }
        }
      }else if(i===2)light(64.66,279.54,4.25,21.87,3);
      else if(i===11||i===9){
        if(i===11)light(...h.doors[0],3.28,4,true);
        const start=i===11?37.5:70.4,N=i===11?9:16;
        for(const [j,a] of seq(start,N,3.58).entries()){
          light(a,285.67,3.45,15.48,3);
          B(X(a-1.77),293.37,.064,.163,16.19,.21,dark);
          for(const y of [289.11,293.7,298.2])B(X(a),y,.013,3.58,.91,.14,0x57767b);
          if(i===11||j%3)light(a,i===11?280.24:281.17,1.42,2.35);
        }
        if(i===11)B(X(65.17),278.36,.94,5.48,.21,1.93,steel);
      }else if(i===13){
        light(...h.doors[1],2.87,2,true);
        for(const a of seq(11.63,7,3.43))light(a,283.35,2.89,7.4,2);
      }else if(i===5||i===16)for(const [j,y] of h.floors.entries()){
        if(j>1)for(const a of seq(3.3,3,4.32))light(a,y,1.32,2.14);
      }
      finish();
    }
  }
  return true;
}
