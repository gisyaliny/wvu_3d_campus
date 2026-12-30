import {science as S,lobbyDetails as D} from './params/engineering.js';
import {levels,facades} from './params/crossing.js';

const steel=0x6a7476,iron=0x283339,slab=0xb8b3a7,brass=0xa49571,lamp=0xfff1bf;
export function scienceEntry({box,at,origin,beam,well,low}){
  const top=S.soffit-origin;
  // Project the metal fascia and soffit along the surveyed canopy edges.
  const span=(a,b,y,w,h,c)=>beam(at(a[0],y,a[1]),at(b[0],y,b[1]),w,h,c);
  const outer=[[-1.69,4.88],[.117,5.188],[6.395,5.374],[7.034,.248]];
  for(let i=1;i<outer.length;i++){
    span(outer[i-1],outer[i],top+.239,.142,.423,steel);
    span(outer[i-1],outer[i],top+.406,.161,.061,slab);
    span(outer[i-1],outer[i],top+.026,.164,.082,iron);
  }
  for(let i=0;i<S.panels;i++){
    const u=-1.414+i*1.492;
    box(u,top+.015,2.68,.109,.153,4.92,steel);
    if(i===S.panels-1)break;
    box(u+.744,top+.065,2.68,1.39,.062,4.938,slab);
    if(!low)for(let k=1;k<6;k++)box(u+k*.247,top+.025,2.68,.021,.027,4.921,iron);
    if(i===1||i===3)for(const v of [1.547,3.953]){
      box(u+.75,top-.041,v,1.154,.096,.241,steel);
      box(u+.75,top-.099,v,1.083,.032,.184,lamp);
    }
  }
  const cap=S.cap-origin;
  box(1.88,cap-.626,.181,6.824,1.061,.118,0xaca996);
  for(let j=0;j<7;j++)box(-1.495+j*1.123,cap-.61,.255,.031,1.15,.031,iron);
  box(1.88,cap-.053,.237,6.85,.106,.219,steel);
  for(let i=0;i<3;i++){
    const x=1.954+i*1.262;
    box(x,1.36,.169,1.245,2.584,.158,0x254353);
    box(x,.329,.273,1.26,.676,.101,slab);
    box(x-.6,1.31,.287,.082,2.614,.096,steel);
    box(x,1.88,.281,1.23,.05,.092,steel);
    box(x,2.38,.286,.748,.024,.101,brass);
  }
  if(!well)return;
  // Follow the actual stair treads down to the lower landing. Mount fixtures
  // against the retaining walls, out of the upper walk and headroom envelope.
  const {pt,height,run,deck,L}=well;
  const p=(u,v,h)=>{const [x,z]=pt(u,v);return [x,height(u)+h,z];};
  for(const v of [-.716,.716]){
    beam(p(.07,v,1.032),p(run,v,1.032),.057,.057,steel);
    for(let j=0;j<6;j++){
      const u=.24+j*.917;
      beam(p(u,v,1.025),p(u,v,.127),.043,.043,steel);
    }
    for(let i=0;i<3;i++){
      const u=.7+i*1.58;
      beam(p(u,v,.42),p(u+.24,v,.42),.068,.073,lamp);
    }
  }
  for(const u of [deck+.33,L-.55]){
    const [x,z]=pt(u);
    const y=origin-.28;
    const a=pt(u,-.5),b=pt(u,.5);
    beam([a[0],y,a[1]],[b[0],y,b[1]],.13,.042,lamp);
  }
}

export function glassEntry({box,origin}){
  const y=levels.entranceCanopy-origin;
  for(let j=0;j<D.canopyLights;j++){
    const u=(j-1)*2.24;
    box(u,y-.323,3.89,.44,.17,.42,iron);
    box(u,y-.411,3.89,.333,.044,.312,lamp);
    box(u,y-.441,3.89,.219,.035,.199,lamp);
  }
  for(const [floor,[a,b]] of facades.estimated.glassBands.entries()){
    const top=b-origin;
    for(const side of [-1,1]){
      for(const [j,[p,h]] of D.fixtures.entries()){
        const u=2.52*side+p*.81,v=-.6+.168*(j%3),w=.137+.021*(j%3);
        box(u,top-h/2,v,.014,h,.014,steel);
        box(u,top-h,v,w,.112,w,lamp);
        box(u,top-h-.078,v,w*.754,.063,w*.754,lamp);
      }
      if(floor)box(side*1.33,top-.225,-.787,.81,.047,.079,lamp);
    }
    if(!floor)continue;
    for(let j=-2;j<3;j++)box(1.737*j,top-.38,-.29,.024,.019,.413,lamp);
    box(0,a-origin-.29,-.065,9.424,.021,.19,iron);
  }
}
