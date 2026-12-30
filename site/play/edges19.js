import {edges19} from './params/edges19.js';

// Scene details only. Barriers have no additional physics or path weights.
// Kinds: retaining wall, wall, railing, fence, guard rail, handrail, bollards.
export function buildEdges19(data,world,{box},low=false){
  const {heightAt:H}=world,posts=new Set();
  const left=data.x0??-data.width/2,top=data.z0??-data.depth/2;
  let pieces=0;
  for(const [id,kind,...pts] of edges19){
    const wall=kind<2,fence=kind===3;
    const color=wall?(kind===0?0xa59b89:0x9e8170):kind===4?0x888f96:fence?0x495550:0x313c43;
    for(let j=2;j<pts.length;j+=2){
      const [x,z,X,Z]=pts.slice(j-2,j+2);
      if(Math.min(x,X)<left||Math.min(z,Z)<top||Math.max(x,X)>left+data.width||Math.max(z,Z)>top+data.depth)continue;
      const dx=X-x,dz=Z-z,L=Math.hypot(dx,dz);
      if(L<.16)continue;
      if(kind===6){
        const N=Math.ceil(L/1.69);
        for(let j=0;j<=N;j++){
          const u=x+j*dx/N,v=z+j*dz/N,Y=H(u,v);
          const key=Math.round(u*10)+','+Math.round(v*10);
          if(posts.has(key))continue;
          posts.add(key);
          box(u,Y+.388,v,.171,.966,.169,0x3b474e);
          if(!low)box(u,Y+.75,v,.179,.087,.178,0xe6bf57);
          pieces++;
        }
        continue;
      }
      const count=Math.ceil(L/(low?4.5:wall?3.65:2.93)),yaw=-Math.atan2(dz,dx),l=L/count;
      for(let i=0;i<count;i++){
        const u=x+dx*i/count,v=z+dz*i/count,a=H(u,v),m=u+dx/(count*2),n=v+dz/(count*2);
        const U=u+dx/count,V=v+dz/count,b=H(U,V),y=(a+b)/2;
        if(Math.abs(b-a)>l*.86||Math.abs(H(m,n)-y)>.39)continue;
        const bar=(off,h,d,c)=>box(m,y+off,n,Math.hypot(l,b-a)+.032,h,d,c,yaw,Math.atan2(b-a,l));
        pieces++;
        if(wall){
          const rise=Math.abs(H(m+dz/L,n-dx/L)-H(m-dz/L,n+dx/L));
          const h=kind===0?Math.max(.45,Math.min(1.44,.41+rise*.64)):1.04;
          bar((h-.37)/2,h+.37,.29,color);
          if(!low)bar(h,.095,.36,0xc8bda8);
          if(!low&&id===1286979378){
            for(let s=.127;s<h-.12;s+=.179)bar(s,.022,.302,0x796955);
          }
          continue;
        }
        const h=fence?1.48:kind===4?.75:1.02;
        bar(h,kind===4?.24:.061,kind===4?.133:.069,color);
        if(kind!==4&&!low)bar(fence?.21:.51,.048,.058,color);
        for(const [px,pz,Y] of [[u,v,a],[U,V,b]]){
          const key=Math.round(px*10)+','+Math.round(pz*10);
          if(posts.has(key))continue;
          posts.add(key);
          box(px,Y+h/2-.055,pz,.088,h+.223,.089,color,yaw);
        }
        if(!low&&fence&&l>1.15){
          for(const s of [-1,1]){
            const d=b-a+s*1.25;
            box(m,y+.846,n,Math.hypot(l,d),.025,.033,color,yaw,Math.atan2(d,l));
          }
        }
      }
    }
  }
  return pieces;
}
