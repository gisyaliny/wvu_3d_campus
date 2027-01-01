import {corners,stationPaths} from './params/prt-stations.js';
import {link} from './params/engineering.js';
import {bee} from './params/prt-beechurst.js';

const iron=0x344250,steel=0x9ba7ab,pearl=0xe2e1d9,stone=0xbab7ad,glass=0x83adbe;
const navy=0x102949,gold=0xeaaa24,brick=0x975343,smoke=0x455e72;
const both=[-1,1];

// Surveyed campus-side covered rise. Local +X leads out of the station.
function campusHall({s,ground,box,quad,tube,screen,low,deck,board}){
  const {start:a,end:b,z,width,piers,bank}=link;
  const roof=x=>link.top(x)-s.y,walk=x=>link.deck(x)-s.y;
  function sheet(x1,x2,t1,t2,h,d,color,mat){
    const pt=(x,t)=>[x,h(x)+d,z+t];
    quad(pt(x1,t1),pt(x1,t2),pt(x2,t2),pt(x2,t1),color,mat);
  }
  function strip(x1,x2,t,base,head,color,mat){
    quad([x1,base(x1),z+t],[x1,head(x1),z+t],
      [x2,head(x2),z+t],[x2,base(x2),z+t],color,mat);
  }
  const half=width/2,n=14;
  const along=(t,h,d,r,col)=>tube([a,h(a)+d,z+t],[b,h(b)+d,z+t],r,col,4);
  sheet(a,b,-half,half,roof,0,0x33373c);
  sheet(a,b,-half,half,roof,-.209,pearl);
  sheet(a,b,-2.16,2.16,walk,-.366,smoke);
  for(const side of both){
    strip(a,b,half*side,x=>roof(x)-.21,roof,smoke);
    strip(a,b,2.16*side,x=>walk(x)-.367,x=>walk(x)+.68,brick);
    strip(a,b,2.094*side,x=>walk(x)+.68,x=>roof(x)-.18,glass,'pane');
    for(const [h,col] of [[.67,pearl],[1.04,steel],[2.76,smoke]])along(2.091*side,walk,h,.062,col);
    along(1.844*side,walk,1.015,.037,steel);
    along(1.706*side,walk,-.518,.154,iron);
    strip(bank,b,2.153*side,x=>ground(x,z+side*2.153)-.29,x=>walk(x)-.36,stone);
    for(const x of piers){
      const t=z+side*1.78,g=ground(x,t),top=walk(x)-.38;
      box(x,(g+top)/2,t,.48,top-g,.48,stone);
      box(x,top-.35,t,.611,.44,.72,smoke);
      tube([x,top-1.62,t],[x+1.8,top-.19,t],.122,steel,4);
    }
  }
  box(bank,(walk(bank)+ground(bank,z))/2-.38,z,.22,walk(bank)-ground(bank,z),4.3,stone);
  for(let i=0;i<=n;i++){
    const x=a+(b-a)*i/n,y=walk(x),h=roof(x)-y;
    for(const side of both){
      box(x,y+h/2,z+side*2.10,.098,h-.258,.126,smoke);
      if(!low)tube([x,y+.856,z+side*2.10],[x,y+1,z+side*1.844],.027,iron);
    }
    box(x,roof(x)-.269,z,.115,.128,width,smoke);
    if(i%2===1)box(x,roof(x)-.355,z,.16,.078,1.56,pearl,'lamp');
    if(i===n)break;
    const t=a+(b-a)*(i+1)/n;
    sheet(x,t,-2.16,2.16,walk,0,i%2?0xb8b4ab:0xb1ada3);
    for(const v of [-1.72,1.72])sheet(x,t,v-.026,v+.026,walk,.009,pearl);
  }
  // A readable threshold on the engineering approach with an open centre.
  const h=roof(b),y=walk(b);
  board(1,b+.088,h-.52,z,4.33,2);
  box(b,h-.474,z,.16,.91,width,iron);
  for(const sign of both){
    screen(b,z+sign*1.33,b,z+sign*2.09,y,h-.8,1);
    box(b,y+.39,z+sign*1.728,.16,.78,.794,brick);
    box(b-.108,h-1.047,z+sign,.16,.063,.87,pearl,'lamp');
  }
  // Inner returns enclose the station lobby above the track.
  for(const side of both){
    screen(5.56*side,19.35,5.56*side,26.88,deck,342.41-s.y,6);
    box(side*5.6,deck+.287,23.1,.148,.574,7.5,brick);
    for(let j=0;j<3;j++)box(side*8.17,342.358-s.y,20.33+2.38*j,2.82,.061,.18,pearl,'lamp');
    for(const t of [6.68,9.86]){
      box(side*t,deck+.13,14,.139,.26,10.38,smoke);
      box(side*t,deck+1.22,14,.113,.092,10.38,steel);
    }
  }
}

// A single miter at each turn keeps concrete joints and both borders
// continuous. Sample the same 4 m terrain triangles as the pedestrian.
function approach({line,width,apron},ground,quad){
  const normal=([x,z],[u,v])=>{
    const d=Math.hypot(u-x,v-z);
    return [(z-v)/d,(u-x)/d];
  };
  const edges=line.map((p,i)=>{
    const a=i?normal(line[i-1],p):normal(p,line[1]);
    const b=line[i+1]?normal(p,line[i+1]):a;
    const t=width/2/(1+a[0]*b[0]+a[1]*b[1]);
    return [(a[0]+b[0])*t,(a[1]+b[1])*t];
  });
  const bias=apron?.061:.036;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z);
    const a=edges[i-1],b=edges[i];
    function pt(t,k){
      if(t===0&&i===1)t=-.018/d;
      if(t===1&&i===line.length-1)t+=.018/d;
      const X=x+(u-x)*t+k*(a[0]+(b[0]-a[0])*t);
      const Z=z+(v-z)*t+k*(a[1]+(b[1]-a[1])*t);
      return [X,ground(X,Z)+.37+bias,Z];
    }
    const n=Math.ceil(d/1.72);
    for(let j=0;j<n;j++){
      const stone=j%2?0xc7c2b7:0xcac5ba;
      for(const [m,h,color] of [[0,.32,stone],[.32,.66,stone],[.66,.9,stone],[.9,1,0x878983]]){
        for(const s of both){
          const a=m*s,b=h*s;
          const tile=(l,r,tint)=>quad(pt(l,a),pt(r,a),pt(r,b),pt(l,b),tint);
          for(let k=0;k<4;k++)tile((j+k/4)/n,(j+(k===3?.98:(k+1)/4))/n,color);
          tile((j+.98)/n,(j+1)/n,apron&&j===n-1?gold:0x99988e);
        }
      }
    }
  }
}

// Trim only the section reserved for the moving vehicles and their cameras.
// The outer edges retain the surveyed angles in the station frame.
function clip(poly,side,clearance,slope=0) {
  const pts=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    const u=side*a[0]+slope*a[1],v=side*b[0]+slope*b[1];
    const inside=u>=clearance;
    if(inside)pts.push(a);
    if(inside!==(v>=clearance)){
      const t=(clearance-u)/(v-u);
      pts.push(a.map((x,j)=>x+t*(b[j]-x)));
    }
  }
  return pts;
}

export function buildStationHall({s,i,layout,low,ground,box,tube,quad,board}) {
  const {top,side,offset,roofs,gate,lift,walls}=layout;
  const onGrade=(x,z)=>ground(side*x,offset+z)+.37;
  const local=(x,y,z,w,h,d,color,key)=>box(x*side,y,z+offset,w,h,d,color,key);
  const localTube=([x,y,z],[a,b,c],...args)=>tube([side*x,y,z+offset],[side*a,b,c+offset],...args);
  const floor=.635,threshold=onGrade(12.6,0);
  // Actual Engineering and Health Sciences roof elevations can be used
  // directly. Synthetic routes used for previews retain relative heights.
  const actual=s.id===layout.id;
  if(actual)for(const path of stationPaths[s.id]??[])approach(path,ground,quad);
  const height=(id,fallback)=>actual?roofs[id].y-s.y:fallback;
  const rim=[0xa7a89e,0x283a47,0x65717a,0x48515b,0xe0e4e3][i];
  const hallColor=[0xb9b19e,0x455563,brick,0x4b5961,0xc5ccc9][i];
  const lobbyTop=i<2?Math.max(threshold+3.73,height(0,threshold+4.48)):
    i===2?height(0,7.23):i===3?top+.219:height(0,4.24);
  const canopyTop=Math.min(lobbyTop-.14,threshold+[3.24,3.05,3.63,3.12,3.3][i]);

  // Engineering has dark membrane roofs in the aerial photograph.
  const cover=i===2?0x33373c:stone;
  function roofPatch(p,y,cut,key=rim,sides=both,bevel) {
    const points=bevel?clip(corners(p),...bevel):corners(p);
    const chunks=cut?sides.map(s=>clip(points,s,cut)):[points];
    for(const pts of chunks){
      if(pts.length<3)continue;
      const at=(j,h)=>[pts[j][0],h,pts[j][1]];
      for(let j=1;j<pts.length-1;j++){
        quad(at(0,y),at(j,y),at(j+1,y),at(0,y),cover);
        quad(at(0,y-.202),at(j,y-.202),at(j+1,y-.202),at(0,y-.202),iron);
      }
      for(let j=0;j<pts.length;j++){
        const k=(j+1)%pts.length;
        quad(at(j,y-.205),at(k,y-.205),at(k,y),at(j,y),key);
        quad(at(j,y-.275),at(k,y-.275),at(k,y-.204),at(j,y-.204),steel);
      }
    }
  }
  function lattice(x0,x1,z,y,n,color) {
    const depth=.89;
    for(const yy of [y,y-depth])box((x1+x0)/2,yy,z,x1-x0,.082,.095,color);
    for(let j=0;j<n;j++){
      const a=x0+(x1-x0)*j/n,b=x0+(x1-x0)*(j+1)/n;
      tube([a,y,z],[(a+b)/2,y-depth,z],.047,color,4);
      tube([(a+b)/2,y-depth,z],[b,y,z],.047,color,4);
    }
  }
  // A framed pane strip running from (x0,z0) to (x1,z1).
  function screen(x0,z0,x1,z1,bottom,ceiling,n,tint=steel) {
    if(ceiling<=bottom)return;
    const corner=(u,y)=>[x0+u*(x1-x0),y,z0+u*(z1-z0)];
    const at=t=>corner(t,bottom),to=t=>corner(t,ceiling);
    quad(at(0),at(1),to(1),to(0),glass,'pane');
    for(let j=0;j<=n;j++){
      const [x,,z]=at(j/n);
      box(x,(bottom+ceiling)/2,z,.079,ceiling-bottom,.079,tint);
    }
    for(const y of [bottom,bottom+(ceiling-bottom)*.685,ceiling])
      tube(corner(0,y),corner(1,y),.052,tint,4);
  }

  // A sloped stone apron follows the walking mesh. Avoid the old raised
  // foundation block that could hide legs at a gate on uneven ground.
  const pavement=(x,z,extra=0)=>[side*x,onGrade(x,z)+.031+extra,offset+z];
  for(let j=0;j<10;j++)for(const [a,b,color] of [[-3.09,-1.477,stone],[-1.477,-1.26,gold],
    [-1.26,.064,pearl],[.064,.28,gold],[.28,3.334,stone]]){
    const x=7.34+j*.596,x1=x+.596;
    quad(pavement(x,a),pavement(x1,a),pavement(x1,b),pavement(x,b),color);
  }
  for(const [x,z,w,d] of walls){
    const g=Math.min(onGrade(x-w/2,z),onGrade(x+w/2,z))-.29;
    const base=threshold+.824;
    local(x,(g+base)/2,z,w,base-g,d,hallColor);
    local(x,base,z,w+.068,.077,d+.078,pearl);
    screen(side*(x-w/2),offset+z,side*(x+w/2),offset+z,base,canopyTop-.17,5);
    for(const sx of [-1,1]){
      const xx=x+sx*(w/2-.086);
      local(xx,(g+canopyTop)/2,z,.166,canopyTop-g,.22,rim);
    }
  }
  local(10.19,canopyTop-.092,.123,5.424,.184,7.15,rim);
  local(10.19,canopyTop+.022,.123,5.481,.067,7.215,pearl);
  local(12.861,canopyTop-.19,.124,.116,.352,7.128,navy);
  for(const z of [-1.842,.174,2.083])local(10.842,canopyTop-.212,z,3.633,.047,.157,pearl,'lamp');
  board(side,side*12.976,canopyTop-.422,offset+.106,6.763,11+i);
  board(side,side*9.247,threshold+2.254,offset-.659,3.551,5);
  for(const z of [-2.36,1.038])local(9.189,(threshold+2.49+canopyTop)/2,z,.047,canopyTop-threshold-2.468,.05,steel);

  const [liftX,liftZ,liftW,liftD]=lift;
  const liftFloor=onGrade(liftX+liftW/2,liftZ);
  const base=liftFloor-.81,end=i===2?lobbyTop-.16:Math.max(top+.23,lobbyTop);
  const doorX=liftX+liftW/2;
  local(liftX,(base+end)/2,liftZ,liftW,end-base,liftD,hallColor);
  local(liftX,end+.057,liftZ,liftW+.18,.122,liftD+.18,pearl);
  for(let j=-1;j<=1;j+=2){
    local(doorX+.018,liftFloor+1.197,liftZ+j*.373,.067,2.391,.733,steel);
    local(doorX+.016,liftFloor+1.278,liftZ+j*.801,.072,2.567,.091,iron);
    local(doorX+.083,liftFloor+1.086,liftZ+j*.918,.048,.275,.089,smoke);
  }
  local(doorX+.056,liftFloor+2.484,liftZ,.122,.155,1.74,iron);
  for(const t of [-1,1])local(doorX+.127,liftFloor+2.515,liftZ+t*.08,.035,.038,.08,gold,'lamp');
  for(let y=liftFloor+2.815;y<end-.07;y+=.731)local(doorX+.004,y,liftZ,.024,.023,liftD,iron);

  const [gateX,gateZ,gateW]=gate;
  for(let j=-1;j<=1;j++){
    const z=gateZ+j*1.476,g=onGrade(gateX,z);
    local(gateX,g+.482,z,gateW-.076,1.048,.318,steel);
    local(gateX,g+1.043,z,gateW,.102,.367,iron);
    local(gateX+.325,g+1.112,z,.282,.047,.214,0x82edb7,'lamp');
    local(gateX+.62,g+.857,z,.043,.152,.21,0x26685f);
    if(j===1)continue;
    local(gateX,g+.758,z+.656,.066,.086,.944,steel);
    localTube([gateX,g+.733,z+.207],[gateX+.373,g+.352,z+.798],.035,steel);
    localTube([gateX,g+.733,z+.207],[gateX-.373,g+.352,z+.798],.035,steel);
  }

  const foot=onGrade(8.409,-2.61),rise=floor-foot,n=Math.max(3,Math.ceil(rise/.175)),run=8.18;
  for(let j=0;j<n;j++)
    local(8.409,foot+rise*(j+.5)/n,-2.61-run*(j+.5)/n,2.162,rise/n+.045,run/n+.038,pearl);
  local(8.409,floor-.116,-11.444,2.244,.227,1.527,stone);
  for(const x of [7.44,9.41]){
    localTube([x,foot+1.03,-2.61],[x,floor+1.03,-2.61-run],.05,steel);
    localTube([x,foot-.097,-2.61],[x,floor-.097,-2.61-run],.126,iron);
    for(let j=0;j<=6;j++)local(x,foot+rise*j/6+.5,-2.61-run*j/6,.065,1.03,.063,steel);
  }

  for(const [x,z,w,d] of layout.columns){
    const foot=ground(x,z);
    const level=i===2?(actual?339.48-s.y:4.173)-.309:
      i===3?top+.446+(z>0?.01:0)-.198:lobbyTop-.198;
    if(level<=foot)continue;
    box(x,(level+foot)/2,z,w,level-foot,d,i===2?stone:rim);
    box(x,foot+.624,z,w+.064,.685,d+.064,stone);
    box(x,level-.226,z,w+.197,.428,d+.197,steel);
    box(x,level-.133,z,w+.345,.232,d+.267,iron);
  }
  if(i===0||i===1){
    // Street concourses run obliquely under the modern guideway.
    roofPatch(roofs[0],lobbyTop,9.57);
    if(i===1)roofPatch(roofs[1],lobbyTop,4.72,rim,[-1],bee.bevel);
    const end=i===0?4.48:5.1;
    for(const z of [-end,end]){
      local(8.77,-.236,z,4.25,.32,.27,steel);
      local(10.47,lobbyTop/2,z,.28,Math.abs(lobbyTop),.28,rim);
      localTube([7.08,-.268,z],[10.47,lobbyTop+.34,z],.093,steel);
    }
    // Narrow soffit louvers distinguish Walnut from Beechurst's black
    // beams and transparent return screens.
    if(i===0){
      local(10.381,-.48,0,.369,.71,9.28,hallColor);
      local(10.319,-1.514,0,.405,1.46,9.188,iron);
      for(let j=0;j<9;j++)local(10.63,-.87-j*.151,0,.24,.081,8.932,rim);
      screen(side*10.409,offset-end,side*10.409,offset+end,lobbyTop+.049,-2.14,8);
      board(side,side*10.88,-.255,offset,6.79,i);
    } else {
      for(let j=-4;j<=4;j++){
        const z=offset+j*1.388;
        box(8.131,-.191,z,5.934,.352,.104,iron);
        box(8.154,-.387,z,5.944,.072,.254,steel);
      }
      screen(-7.196,-9.263,-7.196,8.185,.735,top-.33,low?8:16,iron);
      board(side,side*8.44,.899,offset,6.44,i);
    }
  } else if(i===2){
    // Open the west end of the mezzanine at the existing enclosed bridge.
    const deck=actual?339.48-s.y:4.173;
    roofPatch(roofs[0],lobbyTop,0);
    roofPatch(roofs[1],height(1,7.4),0);
    if(actual)campusHall({s,ground,box,quad,tube,screen,low,deck,board});
    for(const sx of both){
      const outer=sx<0?19.84:20.197,span=outer-7.36,cx=sx*(7.36+span/2);
      box(cx,deck-.169,0,span,.338,17.423,pearl);
      for(const z of [-8.55,8.55]){
        box(cx,deck-.257,z,span,.566,.342,brick);
        const gap=z>0?2.46:0;
        box(cx+sx*gap/2,deck+.324,z,span-gap,.59,.234,brick);
        screen(sx*(7.36+gap),z,sx*outer,z,deck+.618,lobbyTop-.249,10,smoke);
        for(let j=0;j<4;j++)box(sx*(7.42+span*j/3),deck+1.31,z,.23,2.988,.404,brick);
      }
      for(const [a,b] of (sx<0?[[-8.54,.02],[4.16,8.54]]:[[-8.54,8.54]])){
        box(sx*outer,deck-.036,(a+b)/2,.227,.912,b-a,brick);
        screen(sx*outer,a,sx*outer,b,deck+.425,lobbyTop-.228,Math.ceil((b-a)/1.29),smoke);
      }
      for(const z of (sx<0?[-5,0]:[-5,0,5]))box(cx,lobbyTop-.287,z,span-.73,.061,.147,pearl,'lamp');
      for(const z of [-7.326,7.326]){
        box(sx*10.943,deck-.501,z,13.49,.33,.386,iron);
        tube([sx*6.615,deck-1.47,z],[sx*9.73,deck-.527,z],.094,steel);
      }
      const end=sx<0?11.648:15.95,width=end-5.56;
      box(sx*(5.56+width/2),deck-.17,23.102,width,.304,7.67,brick);
      box(sx*(5.56+width/2),deck-.01,23.102,width,.02,7.67,stone);
      if(!low){
        for(let j=1;j<9;j++)box(sx*(5.56+width*j/9),deck,23.102,.017,.002,7.66,steel);
        for(let j=1;j<7;j++)box(sx*(5.56+width/2),deck,19.27+7.66*j/7,width,.002,.017,steel);
      }
      const lintel=height(1,7.4)-.24;
      screen(sx*5.56,26.881,sx*end,26.881,deck,lintel,6);
      screen(sx*5.56,19.35,sx*6.65,19.35,deck,lintel,1);
      screen(sx*9.86,19.35,sx*end,19.35,deck,lintel,5);
      screen(sx*end,19.35,sx*end,sx<0?26.881:22.7,deck,lintel,4);
      box(sx*8.24,deck-.136,13.97,3.47,.268,10.912,stone);
      for(const x of [6.68,9.86])screen(sx*x,8.59,sx*x,19.34,deck,deck+1.194,7);
    }
  } else if(i===3){
    // Maintain the measured clerestory rise while raising both wings
    // together so that the simulated PRT fits underneath.
    const datum=top+.446;
    roofs.forEach((p,j)=>roofPatch(p,datum+p.y-roofs[0].y,j===2?3.81:4.92));
    for(const [z,x0,x1] of [[-22.75,-17.81,23.25],[-8,-17.81,23.25],[5.55,-9.63,16.39],[20.53,-9.63,16.39]]){
      for(const [a,b] of [[x0,-5.07],[5.07,x1]]){
        lattice(a,b,z,datum-.336,Math.ceil((b-a)/1.67),pearl);
        box((a+b)/2,datum-1.295,z,b-a-.44,.079,.162,pearl,'lamp');
      }
    }
    for(const z of [9.35,16.406])screen(3.97,z,9.34,z,datum,datum+.664,5,steel);
    for(const x of [-7.31,7.31])box(x,datum-.406,-1.145,.36,.58,42.2,rim);
  } else {
    roofPatch(roofs[0],lobbyTop,3.73);
    roofPatch(roofs[1],height(1,5.16),3.73);
    for(const z of [-7.091,1.457])screen(5.21,z,12.47,z,lobbyTop,height(1,5.16)-.208,7,pearl);
    for(const x of [5.21,12.47])screen(x,-7.09,x,1.457,lobbyTop,height(1,5.16)-.208,8,pearl);
    for(const z of [-15.57,-9.135,-4.57,3.19,9.532])
      lattice(7.373,16.484,z,lobbyTop-.33,6,pearl);
    for(const [a,b] of [[-14.836,-6.2],[1.67,9.83]]){
      screen(7.403,a,7.403,b,floor,top-.334,6,pearl);
      box(7.403,.523,(a+b)/2,.315,.555,b-a,navy);
    }
    board(1,7.593,2.446,5.734,6.327,i);
  }
}
