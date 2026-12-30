import {hall,brooksFrame} from './brooks.js';
import {northCorner} from './brooks-north22.js';
// Ground-level courtyard in #5784. Angles estimated from the two door jambs.
// Low brick retaining wall, aggregate edging, granite return and trash bin.
export const court={wall:[42.30,65.18,24.63],bin:[39.51,20.96],pylon:[41.97,24.47],
  apron:[38.68,60.46,19.21,24.4],lip:271.47,paving:.039,
  return:[38.69,42.31,24.05,24.94,273.04],
  // R22: #5784, view 7. Project the 2018 returns into the calibrated
  // camera. u, v, approximate height to the silhouette, not crown centre.
  hedge:[[31.01,29.55,1.97],[32.1,30.62,2.11],[33.41,33.22,2.44],
    [34.72,34.82,2.16],[35.68,35.56,2.61],[36.01,37.25,2.77],
    [37.19,39.28,2.64],[37.82,41,2.34]],
  // The lower stepped edge is only visible below the break in the hedge.
  edging:[[34.06,32.21,.15],[34.68,33.35,.22],[35.6,34.32,.36],
    [36.3,34.39,.46],[36.7,35.23,.27],[36.74,35.7,.13]],
  // Ground-class cells in way_117906318.npy. Row 0 at v=25, then 1 m
  // uphill. Columns u=36..56 by 2 m. Heights relative to 270 m, rounded
  // and smoothed. First four entries behind the high wall are inferred.
  profile:[
    [1.47,1.45,1.43,1.23,1.18,1.24,1.31,1.34,1.37,1.43,1.61],
    [1.56,1.50,1.50,1.26,1.43,1.57,1.73,1.85,1.82,1.91,1.92],
    [1.77,1.71,1.76,1.71,1.92,2.07,2.18,2.20,2.31,2.33,2.36],
    [1.99,2.09,2.25,2.26,2.42,2.52,2.64,2.63,2.74,2.76,2.81],
    [2.34,2.53,2.72,2.76,2.86,2.95,3.03,3.11,3.17,3.18,3.22],
    [2.87,3.00,3.17,3.30,3.34,3.43,3.47,3.55,3.57,3.56,3.57],
    [3.35,3.48,3.69,3.87,3.88,3.95,4.08,4.09,3.98,3.98,3.93]
  ],
  // Greenness at (45,693)-(262,840), reference 98 +/- 16, R21 136 +/- 6.
  lawn:{base:0x687f3d,from:30,to:70,upper:41.8,offset:.042,
    wear:[[42.72,29.73,2.9,.72],[57.4,30.13,3.41,1.3],[54.27,28.45,1.82,.59]]},
  // #2455, #5784. The 3DEP strip at v~23..24 stays at +271.47
  // until u~65.2. Recycling bin beside the wall, sign by the existing
  // trunk, small circular cover inside the larger apron. Placement inferred.
  landing:{limit:19.43,recycle:[56.03,22.89,.71,1.24],
    sign:[69.57,24.86,1.36,.82,1.56],cover:[63.75,21.72,.285],
    bed:[54.12,61.52,1.02],joints:[60.46,61.52,63.18,65.18]},
  // Low detail visible in #5784 / 8 at the far side of the sill.
  sill:[44.64,47.34,19.28,19.395],
  // u, v, surface elevation. Only applied at DEM vertices behind the wall.
  bank:[[39,26,271.55],[41,26,271.5],[43,26,271.36],[40,28,272.18],
    [44,28,272.42],[40,31,273.72],[44,31,273.95],[40,34,275.16],[44,34,275.32]],
  // Coursing rhythm and material contrast interpreted from #5784 view 7.
  courses:[.269,.219,.206,.154,.351,.14,.207,.319,.189,.252],
  reveals:[.009,.032,.059],
  joints:[40.21,42.34,44.63,47.43,50.29,53.06,56.3,59.02],
  drains:[44.64,47.34,19.37,20.34,.36],slope:.081};
export const wallLine=u=>court.wall[2]-court.slope*(u-court.wall[0]);
const clamp=t=>Math.max(0,Math.min(1,t));
export const bankEdge=u=>u>65.18?22.91-.385*clamp((u-65.18)*.81):wallLine(u)+.14+clamp(38.7-u)*2;

export function courtLawn({courtBank:b},x,z){
  if(!b||Math.abs(x+97)>20||Math.abs(z+90)>29)return false;
  const u=(x-b.x)*b.c+(z-b.z)*b.s,v=(z-b.z)*b.c-(x-b.x)*b.s;
  return u>=court.lawn.from&&u<=court.lawn.to&&v>bankEdge(u)-.27&&v<court.lawn.upper;
}

// A 4 m DEM triangle spans both sides of the wall. Restore the uphill
// surface only; the short riser at q=0 is inside the collision strip.
export function bankSurface({courtBank:b},groundAt){
  if(!b)return groundAt;
  return (x,z)=>{
    const y=groundAt(x,z);
    if(Math.abs(x+97)>20||Math.abs(z+90)>29)return y;
    const u=(x-b.x)*b.c+(z-b.z)*b.s,v=(z-b.z)*b.c-(x-b.x)*b.s;
    if(v>=31||u<=36||u>=65.18)return y;
    const q=v-wallLine(u);
    if(q<=-.05)return y;
    const a=Math.min(10,(u-36)*.5),d=Math.max(0,v-25);
    const i=Math.min(Math.floor(a),9),j=Math.floor(d);
    const r=court.profile[j],s=court.profile[j+1];
    const h=(r[i]+(a-i)*(r[i+1]-r[i]))*(1-d+j)+(s[i]+(a-i)*(s[i+1]-s[i]))*(d-j);
    // Fall away from the glazing above the masonry ledge. The ground
    // points begin at v=26 here; a level extrapolation buries the sill.
    let target=270+h+Math.min(0,v-25)*(.12+clamp((u-42)/13)*.21)
      -.14*clamp(42-u)*clamp((26-v)*1.2);
    if(u>54){
      const nose=clamp((u-61.5)/3.7);
      const slope=271.24+.354*Math.max(0,v-23.81)-nose*.13*Math.max(0,v-23.81);
      target+=clamp((u-54)/4)*(slope-target);
    }
    // Terrain triangles remain below the subdivided surface. Avoid creating
    // pits or slivers where the coarse grid already sits above the samples.
    const blend=clamp(Math.min((u-36)/2,(65.18-u)/1.52,(31-v)/2,(q+.05)*5));
    return y+blend*Math.max(0,target-y);
  };
}
// The four-metre terrain triangles interpolate the grassy hill across
// the double doors. Keep a continuous apron just below the two sills.
export function fitCourt(data,b){
  const {terrain:{cols,heights},x0,z0}=data;
  const p=brooksFrame(b.ring),[x,z]=p(0,0),[X,Z]=p(1,0),c=X-x,s=Z-z;
  data.courtBank={x,z,c,s};
  const [u,,door]=hall.doors.stair,[v,,side]=hall.doors.court;
  for(let i=Math.floor((-120-x0)/4);i<=(-98-x0)/4;i++)
    for(let j=Math.floor((-115-z0)/4);j<=(-76-z0)/4;j++){
      const dx=x0+4*i-x,dz=z0+4*j-z,a=c*dx+s*dz,d=c*dz-s*dx;
      if(a>53&&a<65.4&&d>=19.4&&d<wallLine(a)+3.7){
        // Tuck the coarse triangles under the retaining wall. The fine
        // profile restores the concealed bank without bending the walkway.
        heights[i+j*cols]=270.37-.049*(a-53);
        continue;
      }
      if(a>=38.5&&a<=44.6&&d>wallLine(a)+2.1&&d<33){
        // Blend the survey with existing grade only on the far side.
        const w=court.bank.map(([u,v])=>1/(.06+(u-a)**2+(v-d)**2));
        const y=w.reduce((n,r,k)=>n+r*court.bank[k][2],0)/w.reduce((a,b)=>a+b,0);
        const id=i+j*cols,change=y-heights[id];
        heights[id]+=Math.max(-.16,Math.min(.34,change));
        continue;
      }
      if(a<u-2||a>61.35||d<16||d>wallLine(a)+2.1)continue;
      const t=Math.max(0,Math.min(1,(a-u)/(v-u)));
      // The apron falls away at the north end. Avoid projecting the grassy
      // embankment across the strip underfoot at four metre grid spacing.
      heights[i+j*cols]=door+(side-door)*t-court.paving-.039*Math.max(0,a-47.08);
    }
}
export function courtOutline(b){
  const p=brooksFrame(b.ring),r=b.ring.slice();
  northCorner(r,p);
  r[0]=p(60.6,hall.court);r[1]=p(38.69,hall.court);
  // The overhang reaches the OSM boundary. The east doors sit behind it.
  r[4]=p(14.53,hall.east);r[5]=p(hall.doors.bridge[0],hall.east);
  r[6]=p(hall.south,hall.east);
  return r;
}
export function courtBlocks(b){
  const {bin,pylon,wall:[a,z]}=court,p=brooksFrame(b.ring);
  const blocked=[[...p(...bin),.31],[...p(...pylon),.364]];
  for(let i=1;i<=6;i++)blocked.push([...p(pylon[0]-i*.51,pylon[1]),.41]);
  for(let i=0;i<=48;i++){
    const u=a+(z-a)*i/48;
    blocked.push([...p(u,wallLine(u)),.18]);
  }
  const {recycle,sign}=court.landing;
  blocked.push([...p(...recycle),.43]);
  for(const d of [-.56,0,.56])blocked.push([...p(sign[0],sign[1]+d),.085]);
  return blocked;
}
