// Use the street batch, including its origin tiles and visibility budget.
export function stairDetails({well:e,raised:r},ground,put,box,bar){
  const stone='#aaadae',metal='#455562',edge='#e4b858';
  const y=e.height(e.L)+.078,A=-Math.atan2(e.dz,e.dx);
  function wall(u,v,bottom,top,length,width,color){
    const [x,z]=e.pt(u,v);
    put(box,color,x,(bottom+top)/2,z,length,top-bottom,width,A);
  }
  const top=Math.max(...e.cut.ring.map(p=>ground(...p)))+.08;
  const d0=e.deck,ceiling=ground(...e.pt(d0))-.025;
  for(const side of [-e.w,e.w]){
    wall(e.L/2,side,y-.22,ceiling,e.L,.11,stone);
    wall(d0/2,side,ceiling,top,d0,.14,stone);
    wall(d0/2,side,top,top+.05,d0,.14,metal);
    wall(d0/2,side,top+.92,top+.97,d0,.07,metal);
    for(let i=0;i<5;i++)wall(.1+(d0-.2)*i/4,side,top,top+.93,.04,.04,metal);
  }
  wall((d0+e.L)/2,0,ceiling-.115,ceiling,e.L-d0,e.w*2,stone);
  wall(d0,0,ceiling-.105,top,.08,e.w*2,stone);
  for(const y of [.45,.92])wall(d0,0,top+y,top+y+.05,.07,e.w*2,metal);
  wall(e.L-.05,0,y-.22,ceiling,.16,e.w*2,stone);
  wall(e.L-.15,0,y,y+2.12,.08,1.47,metal);
  for(const v of [-.345,.345]){
    wall(e.L-.2,v,y+.04,y+2.065,.04,.64,'#597988');
    wall(e.L-.225,v*.27,y+.91,y+1.18,.055,.035,edge);
  }
  wall((e.L+e.run)/2,0,y-.26,y,e.L-e.run,2*e.w,'#c4b6a3');

  const {pt,lo,hi,start,end,w,lip,joint,bend,bottom,mid}=r;
  function block(u,v,Y,W,H,D,color){
    const [x,z]=pt(u,v);
    put(box,color,x,Y,z,W,H,D,-r.s.yaw);
  }
  for(const [u,v,h] of r.posts){
    const g=ground(...pt(u,v))-.15;
    block(u,v,(g+h)/2,.104,h-g,.104,metal);
  }
  // One slab per landing. Overlapping boxes at the two 90 degree joins
  // would z-fight or leave an exposed outside corner.
  block((lo+hi)/2,bend,mid-.052,lo-hi+2*w,.26,2*w,stone);
  block(hi,end,r.top-.052,2*w,.26,2*w,stone);
  const p=(u,v,y)=>{const [x,z]=pt(u,v);return [x,y+.078,z]};
  function rail(a,b){
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/1.12);
    for(const y of [.49,.98])bar([a[0],a[1]+y,a[2]],[b[0],b[1]+y,b[2]],.05,metal);
    for(let i=0;i<=n;i++){
      const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*i/n);
      put(box,metal,x,y+.415,z,.047,1.14,.047,-r.s.yaw);
    }
  }
  const d=w-.055;
  for(const t of [-d,d]){
    rail(p(lo+t,start,bottom),p(lo+t,joint,mid));
    rail(p(hi+t,joint,mid),p(hi+t,lip,r.top));
    rail(p(hi+t,lip,r.top),p(hi+t,end-d,r.top));
  }
  for(const u of [lo+d,hi-d])rail(p(u,joint,mid),p(u,bend+d,mid));
  rail(p(hi-d,bend+d,mid),p(lo+d,bend+d,mid));
  rail(p(hi+d,joint,mid),p(lo-d,joint,mid));
  rail(p(hi-d,end-d,r.top),p(hi+d,end-d,r.top));
}
