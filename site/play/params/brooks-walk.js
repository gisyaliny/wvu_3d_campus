// Coordinates in metres. Brooks Hall's southeast wing defines both axes.
// LiDAR windows, photograph interpretation and estimates: docs/game/brooks-walk16.md.
import {rose,wingRails,plazaLevel} from './brooks-plaza24.js';
const angle=Math.atan2(-5.19,25.42),c=Math.cos(angle),s=Math.sin(angle);
function frame(x,z){
  return {point:(u,v=0)=>[x+c*u-s*v,z+s*u+c*v],
    local:(a,b)=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s]};
}
const clamp=t=>Math.max(0,Math.min(1,t));
export const east={...frame(-66.93,-59.71),deck:286.47,width:3.5,abut:9.28,lip:12.15,wall:-1.82};
// R22 survey. Crossfall from ground returns around u=10..12 at the
// Woodburn tie-in. The limits of the wearing course are estimated.
export const apron={level:286.42,along:-.015,across:-.030,station:9.90,
  flare:2.39,turn:10.54,blend:1.92,side:1.78,back:7.96};
export function pavingWidth(u){
  return east.width/2+(apron.flare-east.width/2)*clamp((u-east.abut)/(apron.turn-east.abut));
}
// Surveyed high-return bands outside the stair. The exact coping profiles
// and material are inferred. [start u, end u, outside v, top elevation].
export const southCoping=[
  [3.07,4.54,6.69,273.06],[4.54,9.55,6.69,273.78],[9.55,13.16,6.76,276.78]
];
export const accessTrim={post:.076,rail:.044,grip:.043,gripHeight:.878,sideOffset:.123,
  seat:.14,slab:.39,gap:.013,drain:.124,deckDivisions:6};
// R20. Vertical controls are LiDAR-derived. The bearing position, projection,
// embedment and coping profiles are model estimates, not surveyed details.
export const support={u:6.03,depth:.41,overhang:.065,seat:.814,embed:.14,
  clear:2.70,lower:281.78,landing:[-1.86,-.6,6.36,9.94],end:.64};
export function seatBase(ground){
  let y=Infinity;
  for(const d of [-.5,0,.5])for(let j=-8;j<=8;j++){
    y=Math.min(y,ground(...east.point(support.u+d*support.depth,j*east.width/16)));
  }
  return y-support.embed;
}
// The south doorway projects to (-.863,.008). The lower OSM stair node
// projects to (1.625,4.088). The rectangular paving joints are inferred.
export const southEntry={door:-2.04,sill:270.71,lower:-2.12,upper:.42,end:5.16,
  elbow:[.42,1.2,3.16,5.16],tread:.165};
export const landings=[
  [1.20,3.72,3.38,6.04,270.71],[7.48,9.56,3.94,6.04,273.01],
  [7.46,9.32,.28,1.94,274.18],[11.03,12.86,.28,1.94,275.03],
  [10.76,12.8,3.94,6.04,276.15],[15.23,16.79,3.94,6.04,277.37],
  [19.2,20.38,3.94,6.04,278.60],[22.62,24.64,2.87,6.04,279.68]
];
// R23. Rectangles [wall start, wall end, front, soil, coping]. LiDAR
// confirms the different elevations, not exact masonry details. Pull the
// first face back from the OSM walk to leave the 0.55 m shoulder clearance.
export const southBeds=[
  [.86,4.67,3.24,272.65,273.06],[4.67,7.43,3.88,273.87,274.04]
];
export const walk23={
  vestibule:[-2.12,.42,-3.72,3.40,270.60],toe:.18,cap:.119,face:.276,
  west:[-6.95,270.69,5.16],drip:.215,leaf:[.045,.068,80],
  deckStrips:[.021,.055,.089,.137,.193,.263,.354],
  corner:[3.72,4.67,southBeds[0][2],3.94],back:[4.89,7.24,1.64,274.56],gap:[9.32,11.03,1.94,2.40],
  // u, v, canopy centre above absolute datum, crown radii. Canopy
  // envelopes only. No evidence of the exact species or number of stems.
  shrubs:[[2.4,1.86,275.31,1.36,1.18,1.29],[3.5,2.42,275.72,1.01,.85,.88],
    [6.03,1.18,275.27,.98,.67,.55],[14.68,2.13,278.49,1.11,.96,1.26],
    [17.87,1.66,279.88,1.39,.98,.96],
    [13.65,1.17,277.22,1.29,1.04,.65],[15.37,1.59,277.95,1.53,1.25,.83],
    [16.4,2.32,278.21,1.25,1.19,.94],[18.1,2.24,279.24,1.38,1.2,.78],
    [19.85,2.05,280.1,1.49,1.22,.76]],
  uphill:[13.5,276.44,276.47,276.78,277.11,277.51,277.92,278.29,278.66,279.03],
  bridgeCollar:[8.78,9.31,.22,.978],sillStrip:.092
};
export function upperBank(u,v,ground){
  if(u<12.86||u>23.95||v<0||v>3.92)return ground;
  const [first,...row]=walk23.uphill;
  const i=Math.min(row.length-2,Math.max(0,Math.floor(u-first)));
  const y=row[i]+(row[i+1]-row[i])*clamp(u-first-i)+.37*clamp(u-21.5);
  const weight=clamp((23.95-u)/1.45)*clamp((3.92-v)/.68);
  return ground+Math.max(0,y-ground)*weight;
}
export function flightBase(ground,a,b,l,r){
  let h=Infinity;
  for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)
    h=Math.min(h,ground(...south.point(a+(b-a)*i/4,l+(r-l)*j/4)));
  return h-walk23.toe;
}
export const south={...frame(-89.14,-38.91),width:2.08,way:1583422958,
  // Along the south wing, outward from it, walking elevation. Keep the
  // upper and lower OSM junctions exact when generating the playable way.
  profile:[
    [23.58,3.56,279.68],[23.58,4.98,279.68],[22.62,4.98,279.68],
    [20.38,4.98,278.60],[19.2,4.98,278.60],[16.79,4.98,277.37],
    [15.23,4.98,277.37],[12.80,4.98,276.15],[11.82,4.98,276.15],
    [11.82,3.94,276.15],[11.82,1.94,275.03],[11.82,1.32,275.03],
    [11.03,1.32,275.03],[9.32,1.32,274.18],[8.5,1.32,274.18],
    [8.5,1.94,274.18],[8.5,3.94,273.01],[8.5,4.98,273.01],
    [7.48,4.98,273.01],[3.72,4.98,270.71],[1.63,4.09,270.71]
  ]};
// Masonry return walls at the switchback, plus outer handrails. No barrier
// across the two approaches. The island has solid sides at both levels.
export const guards=[
 [3.69,3.92,7.44,3.92],[7.44,3.92,7.44,.26],[7.44,.26,12.88,.26],
 [12.88,.26,12.88,3.92],[12.88,3.92,22.61,3.92],
 [3.69,6.04,22.61,6.04],[9.56,6.04,9.56,2.40],
 [9.56,2.40,10.76,2.40],[10.76,2.40,10.76,6.04]
];
const band=(x,a,b,span)=>clamp(1+Math.min(0,x-a,b-x)/span);
export function stairLevel(u,v){
  if(u>7.42&&u<12.9&&v<3.94){
    const up=clamp((u-9.32)/1.71);
    return 274.18+.85*up+clamp((v-1.94)/2)*(up*2.29-1.17);
  }
  if(u<10.16)return 270.71+2.30*clamp((u-3.72)/3.76);
  return 276.15+1.22*clamp((u-12.80)/2.43)+1.23*clamp((u-16.79)/2.41)+1.08*clamp((u-20.38)/2.24);
}
function stairWeight(u,v){
  const front=u>7.42&&u<12.9?.25:3.9-.68*clamp((u-22.1)/.9);
  return band(u,1.5,23.73,1.55)*band(v,front,6.04,1.2);
}
export function deckLevel(u,ground,v=0){
  if(u<=east.abut&&Math.abs(v)<=east.width/2)return east.deck;
  const {level,along,across,station,turn,side,blend,back}=apron;
  const plane=level+along*(u-station)+across*v;
  const target=east.deck+(plane-east.deck)*clamp((u-east.abut)/(turn-east.abut));
  const shoulder=clamp(1-(Math.abs(v)-pavingWidth(u))/side);
  const amount=clamp((u-back)/(east.abut-back))*clamp(1-(u-east.lip)/blend)
    *shoulder*shoulder*(3-2*shoulder);
  return ground+Math.max(0,target-ground)*amount;
}
function cutStairBed({x0,z0,terrain:{cols,heights}}){
  // Include every four-metre triangle touching the doorway, even the rear
  // corners behind the glazed leaves. The old DEM crossed the threshold.
  const [l,r,a,b,max]=walk23.vestibule;
  const extents=[l,r].flatMap(u=>[a,b].map(v=>south.point(u,v)));
  const X=extents.map(p=>(p[0]-x0)/4),Z=extents.map(p=>(p[1]-z0)/4);
  for(let i=Math.floor(Math.min(...X));i<=Math.ceil(Math.max(...X));i++)
    for(let j=Math.floor(Math.min(...Z));j<=Math.ceil(Math.max(...Z));j++)
      heights[i+j*cols]=Math.min(max,heights[i+j*cols]);
  // Leave room under the independent treads. The raw four metre DEM
  // interpolates through the two-storey return wall at the central flight.
  for(let j=Math.floor((-52-z0)/4);j<=(-26-z0)/4;j++)
    for(let i=Math.floor((-98-x0)/4);i<=(-51-x0)/4;i++){
      const [u,v]=south.local(x0+i*4,z0+j*4);
      const t=band(u,2,25,2)*band(v,1,7,4.3);
      if(!t)continue;
      const idx=i+j*cols;
      const floor=u<5?270.48:u<10.6?270.48+.414*(u-5):
        u<14?272.80+.76*(u-10.6):275.384+.41*(u-14);
      heights[idx]+=t*Math.min(0,floor-heights[idx]);
    }
}
export function prepareBrooksWalk(data){
  const road=data.roads.find(r=>r.way===south.way);
  if(!road)return;
  const points=south.profile.map(([u,v])=>south.point(u,v));
  points[0]=road.points[0];points[points.length-1]=road.points.at(-1);
  const levels=south.profile.map(p=>p[2]);
  data.roads=data.roads.map(r=>r===road?{...r,points,levels,width:south.width,rail:false}:
    r.way===1240180076?{...r,points:[...r.points.slice(0,-1),east.point(east.abut)]}:r);
  cutStairBed(data);
  for(const [f,row] of [[south,rose.edge],...wingRails.map(row=>[east,row])]){
    for(let j=1;j<row.length;j++){
      const [u,v]=row[j-1],[a,b]=row[j],k=.085/Math.hypot(a-u,b-v);
      const dx=(v-b)*k,dz=(a-u)*k;
      data.blockers.push({ring:[f.point(u-dx,v-dz),f.point(a-dx,b-dz),
        f.point(a+dx,b+dz),f.point(u+dx,v+dz)]});
    }
  }
  for(const [u,v,a,b] of guards){
    const du=a===u?.056:0,dv=b===v?.056:0;
    data.blockers.push({ring:[south.point(u-du,v-dv),south.point(a-du,b-dv),
      south.point(a+du,b+dv),south.point(u+du,v+dv)]});
  }
  data.blockers.push({ring:[[9.56,2.40],[10.76,2.40],[10.76,6.04],[9.56,6.04]].map(p=>south.point(...p))});
  for(const [l,r,v] of southCoping){
    data.blockers.push({ring:[[l,6.04],[r,6.04],[r,v],[l,v]].map(p=>south.point(...p))});
  }
  for(const [l,r,v] of southBeds){
    data.blockers.push({ring:[[l,0],[r,0],[r,v],[l,v]].map(p=>south.point(...p))});
  }
  data.brooksWalk={points,levels,plazaExit:[[-88.73,-34.87],[-82.72,-17.5]]};
}
export function brooksLayers(walk,base,ground){
  function heightAt(x,z,y){
    if(x>-68&&x<-63&&z>-55&&z<-47){
      const [u,v]=east.local(x,z);
      const [a,b,c,d]=support.landing;
      const w=band(u,a,b,support.end-b)*band(v,c,d,1.18);
      if(w)return ground(x,z)*(1-w)+support.lower*w;
    }
    if(x>-70&&x<-51&&z>-68&&z<-56){
      const [u,v]=east.local(x,z);
      if(u>=apron.back&&u<east.lip+apron.blend&&Math.abs(v)<apron.flare+apron.side)
        return deckLevel(u,ground(x,z),v);
      if(u>=east.wall&&u<=east.lip&&Math.abs(v)<=east.width/2){
        // A blocked lower approach remains on the ground, even during
        // a contact probe. Never lift the walker onto the deck at a pier.
        return y<east.deck-1.5?ground(x,z):east.deck;
      }
    }
    if(x>-98&&x<-59&&z>-48&&z<-26){
      const [u,v]=south.local(x,z),a=southEntry,t=stairWeight(u,v);
      if(v>=5.16&&v<11&&u<.32&&u>-7.36)
        return plazaLevel(u,v,ground(x,z));
      if(u<a.lower){
        const [l,h,end]=walk23.west;
        const w=band(u,l,a.lower,.8)*band(v,0,end,.84);
        if(w){
          const t=clamp((u-a.lower+.65)/.65);
          const y=ground(x,z);
          return y+(h+(a.sill-h)*t-y)*w;
        }
      }
      if(u>=12.86&&u<23.95&&v>=0&&v<3.92){
        const h=ground(x,z);
        return upperBank(u,v,h+(stairLevel(u,v)-h)*t);
      }
      if(u<3&&v<6.2){
        const w=Math.max(band(u,a.lower,a.upper,.83)*band(v,0,a.end,.8),
          band(u,a.elbow[0],a.elbow[1]+.6,.8)*band(v,a.elbow[2],a.end,.8));
        if(w>t)return ground(x,z)*(1-w)+a.sill*w;
      }
      if(t)return (1-t)*ground(x,z)+t*stairLevel(u,v);
    }
    return base.heightAt(x,z,y);
  }
  function obstacleAt(x,z,y){
    const hit=base.obstacleAt(x,z,y);
    if(hit||x<=-70||x>=-52||z<=-66||z>=-56)return hit;
    const [u,v]=east.local(x,z),w=Math.abs(v);
    if(u<east.wall||u>east.abut+.38||w>east.width/2+.48)return null;
    const diff=east.deck-ground(x,z);
    if(y<east.deck-1.5){
      if(diff>support.clear&&u<support.u-support.depth/2-.55)return null;
      return [c,s];
    }
    if(w>east.width/2-.63)return [-s,c];
    return null;
  }
  return {heightAt,obstacleAt};
}
