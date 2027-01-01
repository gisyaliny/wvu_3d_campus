// Road users keep the survey surface above each box. The cut approaches are
// explicit convex strips shared by the terrain triangulator and collision grid.
const point=(p,u)=>[p.x+u*Math.cos(p.yaw),p.z+u*Math.sin(p.yaw)];
function strip(a,b,w){
  return [point(a,-w),point(b,-w),point(b,w),point(a,w)];
}

export function prepareUnderpasses(route,world){
  const holes=[],barriers=[];
  const clearances=route.line.map(p=>Math.min(...[-3.7,0,3.7].map(u=>p.y-world.heightAt(...point(p,u)))));
  for(const t of route.tunnels){
    let first=t.first,last=t.last;
    // At Evansdale Drive the line runs on the ground outside a short cut.
    const inCut=i=>t.surveyed?Math.abs(route.line[i].d-(t.start+t.end)/2)<40:clearances[i]<3.44;
    while(first>0&&inCut(first))first--;
    while(last<route.line.length-1&&inCut(last))last++;
    t.approach=first;
    t.departure=last;
    t.from=route.line[first].d;
    t.to=route.line[last].d;
    for(let i=first;i<last;i++){
      if(i>=t.first&&i<t.last)continue;
      const a=route.line[i],b=route.line[i+1];
      barriers.push({ring:strip(a,b,4.08)});
      if(Math.min(clearances[i],clearances[i+1])<.55){
        const ring=strip(a,b,3.61);
        const x=ring.map(v=>v[0]),z=ring.map(v=>v[1]);
        holes.push({ring,x0:Math.min(...x),x1:Math.max(...x),z0:Math.min(...z),z1:Math.max(...z)});
      }
    }
  }
  return {holes,barriers};
}

// Subtract a convex strip from a triangle, emitting the retained pieces.
// Attributes, including the normal and UV, are interpolated in the very same
// triangle as the unmodified terrain. This avoids a sawtooth at the portal.
function subtract(vertices,ring){
  const kept=[];
  let prev=ring.at(-1);
  for(const end of ring){
    const [x,z]=prev;
    const dx=end[0]-x,dz=end[1]-z;
    const side=p=>dx*(p[2]-z)-dz*(p[0]-x);
    const inside=[],outside=[];
    let a=vertices.at(-1),u=side(a);
    for(const b of vertices){
      const v=side(b);
      if((u<0)!==(v<0)){
        const f=u/(u-v);
        const m=a.map((value,j)=>value+f*(b[j]-value));
        outside.push(m);inside.push(m);
      }
      (v<0?outside:inside).push(b);
      a=b;u=v;
    }
    if(outside.length>=3)kept.push(outside);
    if(inside.length<3)return kept;
    vertices=inside;prev=end;
  }
  return kept;
}

export function cutTerrain(T,geo,cuts){
  if(!cuts?.length)return;
  const {position:p,normal:n,uv}=geo.attributes;
  const x0=p.getX(0),z0=p.getZ(0);
  const x1=p.getX(p.count-1),z1=p.getZ(p.count-1);
  const overlap=(c,x,z,u,v)=>c.x0<=u&&c.x1>=x&&c.z0<=v&&c.z1>=z;
  const nearby=cuts.filter(c=>overlap(c,x0,z0,x1,z1));
  if(!nearby.length)return;
  const ids=geo.index.array,indices=[];
  const pos=Array.from(p.array),norm=Array.from(n.array),tex=Array.from(uv.array);
  const vertex=i=>[p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),uv.getX(i),uv.getY(i)];
  for(let k=0;k<ids.length;k+=3){
    const a=ids[k],b=ids[k+1],c=ids[k+2];
    const x=Math.min(p.getX(a),p.getX(b),p.getX(c)),z=Math.min(p.getZ(a),p.getZ(b),p.getZ(c));
    let pieces;
    for(const cut of nearby){
      if(!overlap(cut,x,z,x+4,z+4))continue;
      pieces??=[[vertex(a),vertex(b),vertex(c)]];
      pieces=pieces.flatMap(poly=>subtract(poly,cut.ring));
      if(!pieces.length)break;
    }
    if(!pieces){indices.push(a,b,c);continue;}
    for(const poly of pieces){
      const base=pos.length/3;
      for(const [x,y,z,nx,ny,nz,u,v] of poly){
        pos.push(x,y,z);norm.push(nx,ny,nz);tex.push(u,v);
      }
      for(let i=1;i+1<poly.length;i++)indices.push(base,base+i,base+i+1);
    }
  }
  geo.setIndex(indices);
  for(const [key,arr,size] of [['position',pos,3],['normal',norm,3],['uv',tex,2]])
    geo.setAttribute(key,new T.Float32BufferAttribute(arr,size));
}

// The tunnel boxes, retaining walls, guardrails and marker lights use the
// same section planes as the cut above. All heights here are game estimates.
export function drawUnderpasses(route,world,add,geometry,mats){
  const sides=[-1,1];
  for(const t of route.tunnels||[]){
    const centre=route.sample((t.start+t.end)/2);
    const group=add('PRT underpass · '+t.name,centre,640);
    const {quad,finish,tube}=geometry(group,mats,group.name);
    function section(p){
      const outer=new Map(sides.map(s=>[s,world.heightAt(...point(p,3.8*s))-p.y]));
      return (u,h,ground=false)=>{
        const [x,z]=point(p,u);
        return [x,p.y+h+(ground?outer.get(Math.sign(u)):0),z];
      };
    }
    for(let i=t.approach;i<t.departure;i++){
      const a=route.line[i],b=route.line[i+1];
      const l=section(a),r=section(b);
      const covered=i>=t.first&&i<t.last;
      const band=(x,h,y,k,c,key)=>quad(l(x,h),r(x,h),r(y,k),l(y,k),c,key);
      if(covered){
        if(t.surveyed)continue;            // an oblique bridge: engineering-station.js
        band(-3.45,3.68,3.45,3.68,0x454743);
        for(const s of sides){
          band(3.38*s,.05,3.38*s,3.70,i%3?0x7c807e:0x707573);
          band(3.36*s,.8,3.36*s,.90,0xe4b332);
          band(3.36*s,2.8,3.36*s,2.92,0x424851);
          if(i%3===0)band(2.47*s,3.61,2.68*s,3.61,0xfff6cc,'lamp');
          if(i%2===0)tube(l(3.35*s,.68),l(3.35*s,3.66),.04,0x4d5151);
        }
      }else{
        for(const s of sides){
          const u=3.34*s;
          const h=l(u,0,true)[1]-a.y,k=r(u,0,true)[1]-b.y;
          if(Math.max(h,k)>-1.1){
            quad(l(u,-1.32),r(u,-1.32),r(u,.22,true),l(u,.22,true),i%3?0x9b978b:0x8e8c84);
            quad(l(u,.22,true),r(u,.22,true),r(s*4.35,.22,true),l(s*4.35,.22,true),0xcfc9b5);
            band(3.32*s,-.4,3.10*s,-.4,0x635f53);
          }
          const w=3.94*s;
          for(const height of [.61,1.06])tube(l(w,height,true),r(w,height,true),.046,0x747f88);
          tube(l(w,0,true),l(w,1.13,true),.057,0x49535b);
        }
      }
    }
    if(!t.surveyed)for(const index of [t.first,t.last]){
      const at=section(route.line[index]);
      for(const s of sides){
        const u=3.37*s;
        quad(at(u,-.45),at(4.47*s,-.45),at(4.47*s,.18,true),at(u,.18,true),0xaaa695);
        for(let j=0;j<6;j++){
          const h=.52+j*.45;
          quad(at(3.34*s,h),at(3.55*s,h),at(3.55*s,h+.36),at(3.34*s,h+.36),j%2?0x303946:0xf4b733);
        }
      }
      quad(at(-3.4,3.67),at(3.4,3.67),at(3.4,.19,true),at(-3.4,.19,true),0xb3ac9b);
      for(const h of [.55,1.02])tube(at(-4.1,h,true),at(4.1,h,true),.06,0x62727d);
      for(let j=0;j<=4;j++){
        const u=-4.1+j*2.05;
        const height=world.heightAt(...point(route.line[index],u))-route.line[index].y;
        tube(at(u,height-.15),at(u,height+1.05),.064,0x48535b);
      }
    }
    finish();
  }
}
