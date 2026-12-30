import {rubyDecks,rubySteps,rubySouth} from './ruby.js';
import {westDoor} from './clinic-edges.js';
import {hscWings,hscPlant,hscMass,hscChamfers} from './hsc-refinement.js';

// Local u eastward and v southward in a building-aligned frame. Heights are
// absolute metres. Bounds are inclusive, first match wins on split planes.
// Each zone must be intersected with the footprint before extrusion.
export const healthSites=[
  {
    id:'way_1431102988',name:'Robert C. Byrd Health Sciences Center',
    frame:{vertex:2,origin:[-389.1,-2252],angle:14.22,count:88,signature:2711738287},
    mass:hscMass,chamfers:hscChamfers,westDoor,
    // Keep the original cloud9 fit below for reproducibility. The visible
    // HSC roof is now defined by the denser EPT levels 0–12.
    wings:hscWings,
    plant:hscPlant,
    roofs:[
      [-32,-50,54,3,354],
      [-32,3,6,72,355.7],
      [6,3,51,24,362.6],
      [6,24,51,72,358.9],
      [51,3,54,72,366.9],
      [-32,72,54,141,352.5],
      [54,-50,60,12,355.2],
      [60,-50,81,12,359],
      [81,-50,205,12,355.5],
      [54,12,205,21,358.9],
      [54,21,57,141,359.1],
      [57,21,78,87,367.6],
      [57,87,78,108,362.7],
      [57,108,60,141,369.8],
      [60,108,78,141,377.5],
      [78,21,108,84,367.1],
      [78,84,108,141,362.4],
      [108,21,117,85.5,366.3],
      [108,85.5,117,141,357],
      [117,21,120,72,361.6],
      [120,21,205,33,358.9],
      [120,33,205,72,355],
      [117,72,138,90,364.7],
      [138,72,205,90,358.9],
      [117,90,205,141,354],
      [-32,141,57,147,352.6],
      [-32,147,24,177,360.4],
      [24,147,57,177,371.3],
      [57,141,90,174,385.1],
      [90,141,96,174,379.2],
      [57,174,96,177,378.4],
      [96,141,205,156,358.9],
      [96,156,120,171,379.1],
      [120,156,205,171,371.8],
      [96,171,205,177,365.5],
      [-32,177,64.5,207,356.9],
      [64.5,177,85.5,207,368.7],
      [85.5,177,205,207,349.5],
    ],
    facade:{
      academic:{pitch:3.86,bay:3.2,sill:1.04,glazing:1.61,pier:.67},
      labs:{pitch:3.78,bay:3.1,sill:1.13,glazing:1.47,pier:.86},
      lobby:{pitch:3.8,bay:1.62,sill:.32,glazing:3.11,pier:.12},
    },
    // Only the walking viewpoint has an identification panel. The other
    // projections have no corroborating evidence of a public entrance.
    entrances:[
      {edge:86,fraction:.5,role:'west',width:15.8,top:355.4,canopy:[11.2,3.1,3.7],
        doors:[3.8,2.48],sign:['Robert C. Byrd Health Sciences Center',9.8,.62]},
    ],
    survey:{cells:1342,validation:254,before:[4.18,10.11,16.28,26],after:[2.33,5.59,6.86,5]},
  },{
    id:'way_275276055',name:'J.W. Ruby Memorial Hospital',
    frame:{vertex:2,origin:[-281,-2042.4],angle:29.1,count:47,signature:907378805},
    mass:{plinth:340.34,brick:0xa15b45},
    // Keep the original sparse fit in roofs as a comparison model.
    decks:rubyDecks,wings:rubySteps,south:rubySouth,
    plant:rubySouth.plant,highSigns:rubySouth.signs,
    roofs:[
      [-32,-50,6,48,354],
      [6,-50,84,48,358.3],
      [84,-50,93,48,367.3],
      [-32,48,-9,207,346.5],
      [-9,48,3,66,345.5],
      [-9,66,3,99,366.3],
      [3,48,27,72,358.7],
      [27,48,30,72,369.3],
      [3,72,30,87,373.9],
      [30,48,45,81,381.5],
      [30,81,45,87,370.9],
      [45,48,51,78,372.5],
      [45,78,51,87,366.4],
      [51,48,84,57,359],
      [51,57,84,87,367.8],
      [3,87,30,99,373.9],
      [30,87,46.5,99,348.5],
      [46.5,87,57,99,366.4],
      [57,87,84,99,373.9],
      [84,48,93,64.5,370],
      [84,64.5,93,99,350.4],
      [-9,99,6,207,360.8],
      [6,99,21,207,364.7],
      [21,99,48,207,350.6],
      [48,99,93,207,359.4],
      [93,-50,126,12,365.1],
      [93,12,126,30,371.6],
      [93,30,126,66,365.1],
      [93,66,105,96,374.1],
      [105,66,126,96,378.1],
      [93,96,111,105,358.9],
      [93,105,111,207,374.1],
      [111,96,123,207,375.1],
      [123,96,126,207,365.7],
      [126,-50,171,93,361.2],
      [126,93,147,207,341.3],
      [147,93,171,207,360.8],
      [171,-50,205,207,374.2],
    ],
    facade:{
      ward:{pitch:4.16,bay:3.64,sill:1.17,glazing:1.68,pier:.29},
      service:{pitch:4.05,bay:3.2,sill:1.22,glazing:1.46,pier:.7},
      glass:{pitch:4.18,bay:1.69,sill:.38,glazing:3.13,pier:.11},
      atrium:{pitch:4.34,bay:1.81,sill:.21,glazing:3.86,pier:.12},
    },
    entrances:[
      {edge:6,fraction:.29,role:'north',width:10.9,top:350.65,canopy:[8.8,2.3,3.6],
        doors:[3.5,2.5],sign:['J.W. Ruby Memorial Hospital',7.9,.55]},
      rubySouth.atrium,rubySouth.door,
    ],
    survey:{cells:1013,validation:211,before:[6.49,17.78,23.95,50],after:[5.01,12.50,16.98,35]},
  }
];

export function matchesHealthFootprint(site,building){
  if(!building || building.id!==site.id || building.ring?.length!==site.frame.count)return false;
  if(site.south&&building.sourceRing){
    const original={id:building.id,ring:building.sourceRing};
    if(!matchesHealthFootprint(site,original))return false;
    const expected=southRing(site,original.ring);
    return expected.every(([x,z],i)=>Math.hypot(x-building.ring[i][0],z-building.ring[i][1])<.001);
  }
  let hash=0x811c9dc5;
  for(const point of building.ring){
    if(point.length!==2||!point.every(Number.isFinite))return false;
    for(const n of point)hash=Math.imul(hash^Math.round(n*100),16777619);
  }
  return (hash>>>0)===site.frame.signature;
}

export function healthLocal(site,x,z){
  const {angle,origin:[x0,z0]}=site.frame;
  const t=angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
  return [(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c];
}

export function healthRoofHeight(site,u,v){
  return site.roofs.find(([l,t,r,b])=>l<=u&&u<=r&&t<=v&&v<=b)?.[4] ?? site.mass.plinth;
}

// Replace the specified areas instead of drawing a second overlapping
// mass. At most four non-overlapping pieces survive each cut.
export function healthRoofZones(site){
  let zones=site.decks??site.roofs;
  for(const rect of site.wings){
    const [x,z,u,v]=rect;
    const next=[];
    for(const area of zones){
      const [a,b,c,d,h]=area;
      const l=Math.max(a,x),r=Math.min(c,u),t=Math.max(b,z),s=Math.min(d,v);
      if(l>=r||t>=s){next.push(area);continue;}
      if(a<l)next.push([a,b,l,d,h]);
      if(c>r)next.push([r,b,c,d,h]);
      if(b<t)next.push([l,b,r,t,h]);
      if(d>s)next.push([l,s,r,d,h]);
    }
    zones=[...next,rect];
  }
  return zones;
}

// Estimated area fraction for one complete module, before mullions.
export function glazingRatio({glazing,pier,bay,pitch}){
  return glazing*(bay-pier)/(pitch*bay);
}

// Four supports at each long canopy. The renderer and collision grid use
// these same oriented square sections. Leave the central approach open.
export function canopySupports(buildings){
  const site=healthSites.find(s=>s.south);
  const b=buildings.find(b=>b.id===site.id);
  if(!matchesHealthFootprint(site,b))return [];
  const out=[],r=site.south.columnSize/2;
  for(const e of [site.south.door,site.south.atrium]){
    const [x,z]=b.ring[e.edge],[x2,z2]=b.ring[e.edge+1];
    const w=Math.hypot(x2-x,z2-z),dx=(x2-x)/w,dz=(z2-z)/w;
    for(const [a,d] of e.columns??site.south.columns){
      const u=w*e.fraction+e.canopy[0]*a,v=e.canopy[1]*d;
      out.push({ring:[[-r,-r],[-r,r],[r,r],[r,-r]].map(([i,j])=>
        [x+dx*(u+i)+dz*(v+j),z+dz*(u+i)-dx*(v+j)])});
    }
  }
  return out;
}

export function healthWorld({frame:{angle,origin:[x,z]}},u,v){
  const a=angle*Math.PI/180;
  return [x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];
}

// Keep source vertices for rejecting map revisions and the two comparison builds.
function southRing(site,ring){
  const {wall,centre,wings,eastReturn}=site.south.front;
  const result=ring.slice();
  site.south.front.returnWall.forEach((p,j)=>{result[36+j]=healthWorld(site,...p);});
  const xs=[96.88,wings[1][1],wings[1][0],centre,wings[0][0]];
  xs.forEach((x,j)=>{result[38+j]=healthWorld(site,x,wall);});
  if(eastReturn)result[38]=healthWorld(site,eastReturn.limits[1],eastReturn.wall);
  return result;
}

export function registerRuby(b){
  const site=healthSites[1];
  if(b.sourceRing||!matchesHealthFootprint(site,b))return b;
  return {...b,sourceRing:b.ring,ring:southRing(site,b.ring)};
}
