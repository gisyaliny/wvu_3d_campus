// The concrete terrace follows the footprint. The glazed teaching block
// sits behind it. Leave the south wing and its existing roof unchanged.
import {reynolds as R} from './params/reynolds.js';

export function reynoldsWing(k,ring,low,end,roof){
  const {screen,top,corner,windows,band}=R;
  const brick=0xffe2dc,stone=0xa29f96,steel=0x333d46;
  const slab=ring.slice(0,11),upper=[ring[0],ring[1],corner,ring[10]];
  k.roof(slab,screen,stone);
  k.roof(upper,top,roof);
  k.roof([ring[0],...ring.slice(10)],end,roof);
  function frame(plan,i){
    const f=k.edge(plan,i),a=f.width/2,at=f.point;
    function wall(l,r,b,t,key,tone,d=0){
      const p=(u,y)=>at(u,y,d);
      k.quad(key,p(l,b),p(r,b),p(r,t),p(l,t),tone,(r-l)/1.47,(t-b)/1.42,
        key==='pane'?k.windowUV(4):null);
    }
    return {wall,a,f};
  }
  for(let i=0;i<10;i++){
    const {wall,a,f}=frame(slab,i);
    wall(-a,a,low,screen,'brooksStone',stone);
    f.box(0,screen,.024,2*a,.097,.237,0xb8b7ad);
    if(i===5||i===6){
      for(let u=-a+.91;u<a;u+=.91){
        f.box(u,(low+screen)/2,.004,.014,screen-low,.019,0x656865);
        for(const y of [263.4,265.6,267.1])
          f.box(u-.1,y,.012,.034,.034,.022,0x696865);
      }
    }
  }
  // Join the base of the terrace to the existing southern roof.
  {
    const {a,wall}=frame(upper,3);
    wall(-a,a,screen,end,'plain',stone);
    wall(-a,a,end,top,'brick',brick);
  }
  for(let i=0;i<3;i++){
    const {a,f,wall}=frame(upper,i);
    wall(-a,a,screen,band,'pane',0x435665);
    for(let u=-a;u<a;u+=1.3)f.box(u,(screen+band)/2,.022,.059,band-screen,.067,steel);
    const bays=[];
    if(i===1){
      const [l,r]=R.cornerGlass;
      bays.push([a-r,a-l]);
      f.box(a-(l+r)/2,top-.15,1.28,r-l+.76,.31,2.72,steel);
      for(const [l,r] of windows.slice().reverse())bays.push([a-r,a-l]);
    }else{
      const count=Math.round((2*a-3)/3.14),step=(2*a-3)/count;
      for(let n=0;n<count;n++){
        const u=-a+(i===2?3:0)+(n+.5)*step;
        bays.push([u-.81,u+.81]);
      }
    }
    for(let j=0;j<3;j++){
      const y=band+j*(top-band)/3,next=band+(j+1)*(top-band)/3;
      const bottom=y+.46,head=next-.54;
      wall(-a,a,y,bottom,'brick',brick);
      wall(-a,a,head,next,'brick',brick);
      f.box(0,y+.05,0,2*a,.128,.215,0x85483e);
      let last=-a;
      for(const [l,r] of bays){
        const h=head-bottom,u=(l+r)/2;
        wall(last,l,bottom,head,'brick',brick);
        wall(l,r,bottom,head,'pane',R.glass,-.09);
        if(r-l>3){
          for(let n=1;n<4;n++)f.box(l+n*(r-l)/4,bottom+h/2,-.03,.068,h,.14,steel);
        }
        for(const x of [l,r])f.box(x,bottom+h/2,-.035,.071,h,.151,steel);
        for(const v of [bottom,head])f.box(u,v,-.025,r-l+.12,.07,.21,steel);
        f.box(u,head-.57,-.045,r-l,.042,.076,steel);
        last=r;
      }
      wall(last,a,bottom,head,'brick',brick);
    }
    f.box(0,top,.05,2*a+.15,.135,.31,steel);
  }
}
