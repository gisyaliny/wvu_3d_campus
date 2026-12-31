// White Hall. Plan and levels from the 2018 LiDAR, the north-west end and the
// ribbon windows from one posed photograph. See docs/game/reynolds52.md.
import {brickModule} from './params/finish20.js';
import {shared} from './params/lod22.js';

const brick=0x8f5341,band=0xa87a66,dark=0x2b2e31,frame=0xb9b2a6,glass=0x9fb0ba;
export const white52={
  id:'way_154927057',roof:303.6,podium:291.2,
  tower:[[71.22,268.27],[59.1,285.87],[.75,247.45],[13,229.29]],            // E, S, W, N
  low:[[.75,247.45],[-14.73,237.25],[-2.53,218.9],[13,229.29]],
  screen:[[65,274.5],[58,284],[2.5,242.5],[8.5,233]],screenTop:306.6,
  penthouse:[[45.5,258.5],[39,268.5],[23,257.5],[29.5,247.5]],top:313.4,
  domes:[[51,279.5,2.3,308.2],[10,237.5,1.8,306.9]],
  // Ribbon windows on the long sides, tall strip and window columns on the end wall.
  rows:[301.1,297.55,294,290.45,286.9,283.35],ribbon:1.55,
  strip:[290.6,300.6],lights:[[299.4,1.35],[296.7,1.75],[294.05,1.75],[292.05,1.2]]
};
export function whiteHall(b,world,k,observatory){
  const H=white52;
  if(b.id!==H.id)return false;
  k.whole('white');k.band(shared);
  const base=Math.min(b.base,...b.ring.map(p=>world.heightAt(...p)))-2;
  const wall=(ring,i)=>{
    const f=k.edge(ring,i),L=f.width;
    const quad=(key,l,r,lo,hi,d,c)=>{
      if(r-l<.01||hi-lo<.01)return;
      const uv=key==='pane'?k.windowUV(3):key==='tonedBrick'?(x,y)=>[(l+(r-l)*x)/brickModule[0],(lo+(hi-lo)*y)/brickModule[1]]:null;
      k.quad(key,f.point(l,lo,d),f.point(r,lo,d),f.point(r,hi,d),f.point(l,hi,d),c,1,1,uv);
    };
    // Recessed glass: head, sill and jambs close the gap to the brick.
    const light=(l,r,lo,hi,n)=>{
      const d=-.2,flat=(y,c)=>k.quad('plain',f.point(l,y),f.point(r,y),f.point(r,y,d),f.point(l,y,d),c);
      for(let j=0;j<n;j++)quad('pane',l+(r-l)*j/n,l+(r-l)*(j+1)/n,lo,hi,d,glass);
      flat(hi,dark);flat(lo,frame);
      for(const u of [l,r])k.quad('plain',f.point(u,lo),f.point(u,lo,d),f.point(u,hi,d),f.point(u,hi),dark);
    };
    return {f,L,quad,light};
  };
  const ribbons=({L,quad,light},lo,hi)=>{
    const a=L/2,end=1.6;let y=hi;
    for(const c of H.rows){
      const top=c+H.ribbon/2,sill=c-H.ribbon/2;
      if(top>hi-.4||sill<lo+.5)continue;
      quad('tonedBrick',-a,a,top,y,0,brick);
      quad('tonedBrick',-a,-a+end,sill,top,0,brick);quad('tonedBrick',a-end,a,sill,top,0,brick);
      light(-a+end,a-end,sill,top,Math.round((L-2*end)/2.6));y=sill;
    }
    quad('tonedBrick',-a,a,lo,y,0,brick);
  };
  for(const i of [0,1,3]){
    const w=wall(H.tower,i);ribbons(w,base,H.roof);
    w.f.box(0,H.roof+.05,-.1,w.L,.22,.4,band);
  }
  {                                                                      // end wall over the low wing
    const w=wall(H.tower,2),a=w.L/2,cols=[[-6.9,-5.1],[5.1,6.9]],[lo,hi]=H.strip;let y=H.roof;
    const spans=(from,to,holes)=>{let s=-a;for(const [l,r] of holes){w.quad('tonedBrick',s,l,from,to,0,brick);s=r;}w.quad('tonedBrick',s,a,from,to,0,brick);};
    w.quad('tonedBrick',-a,a,hi,H.roof,0,brick);y=hi;
    for(const [c,h] of H.lights){
      const top=Math.min(c+h/2,hi),sill=c-h/2;
      spans(top,y,[[-1.35,1.35]]);spans(sill,top,[cols[0],[-1.35,1.35],cols[1]]);
      for(const [l,r] of cols)w.light(l,r,sill,top,1);
      y=sill;
    }
    spans(lo,y,[[-1.35,1.35]]);w.light(-1.35,1.35,lo,hi,2);
    w.quad('tonedBrick',-a,a,base,lo,0,brick);
    w.f.box(0,H.roof+.05,-.1,w.L,.22,.4,band);
  }
  for(const i of [0,1,2]){const w=wall(H.low,i);ribbons(w,base,H.podium);w.f.box(0,H.podium+.04,-.1,w.L,.2,.4,band);}
  k.roof(H.tower,H.roof,0x6b6c6c);k.roof(H.low,H.podium,0x77766f);
  for(let i=0;i<4;i++){
    const w=wall(H.screen,i);w.quad('plain',-w.L/2,w.L/2,H.roof,H.screenTop,0,dark);
    const p=wall(H.penthouse,i),n=2*Math.round(p.L/3.4)+1;
    for(let j=0;j<n;j++)p.quad('plain',p.L*(j/n-.5),p.L*((j+1)/n-.5),H.roof,H.top,0,j%2?0xd9d5cc:0x9a4038);
  }
  k.roof(H.screen,H.screenTop-.5,0x55585a);k.roof(H.penthouse,H.top,0x6c6d6b);
  const f=k.edge(H.tower,3),o=f.point(0,0,0),u=f.point(1,0,0),v=f.point(0,0,1);
  for(const [x,z,r,y] of H.domes){
    const along=(x-o[0])*(u[0]-o[0])+(z-o[2])*(u[2]-o[2]),out=(x-o[0])*(v[0]-o[0])+(z-o[2])*(v[2]-o[2]);
    observatory(f,H.screenTop-.5,k,[[along,r,y-H.screenTop+.5,r*.95]],out);
  }
  k.band(shared);
  return true;
}
