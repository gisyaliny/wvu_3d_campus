// North-up, x east and z south in local metres. The small radar and the
// full-screen relief map each cache their own cartography.
const NAVY = '#102840';
const GOLD = '#ffcc43';
const WHITE = '#f8fcff';
const PRT = '#0d496a';
const TAU = Math.PI * 2;
const font = '"Segoe UI", system-ui, sans-serif';

function trace(ctx, points, close = false) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
  if (close) ctx.closePath();
}

function stroke(ctx, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function fill(ctx, color) {
  ctx.fillStyle = color;
  ctx.fill();
}

// Hillshade follows the same height field as the rider. Tint shadows gently
// so roads and labels stay legible even on the steep Beechurst hillside.
function relief(data) {
  const {cols, rows, heights:h} = data.terrain;
  const image = document.createElement('canvas');
  image.width = cols;
  image.height = rows;
  const ctx = image.getContext('2d');
  const pixels = ctx.createImageData(cols,rows);
  for (let i=0; i<h.length; i++) {
    const dx = i%cols && i%cols !== cols-1 ? h[i+1]-h[i-1] : 0;
    const dz = i>=cols && i<h.length-cols ? h[i+cols]-h[i-cols] : 0;
    const light = Math.max(-40, Math.min(18, (dx+dz)*4));
    pixels.data[i*4] = 221+light;
    pixels.data[i*4+1] = 228+light;
    pixels.data[i*4+2] = 199+light;
    pixels.data[i*4+3] = 255;
  }
  ctx.putImageData(pixels,0,0);
  return image;
}

function paintCampus(data, day = false, local = false) {
  const base = document.createElement('canvas');
  const regional = local || data.width > 1200;
  const scale = local ? 2.56 : data.region?.inset ? (day ? .375 : .25) : regional ? (day ? .8 : .5) : (day ? 3 : 1.8);
  base.width = data.width * scale;
  base.height = data.depth * scale;
  const ctx = base.getContext('2d');
  if (day) ctx.drawImage(relief(data),0,0,base.width,base.height);
  else {
    ctx.fillStyle = '#203d4c';
    ctx.fillRect(0,0,base.width,base.height);
  }
  ctx.scale(scale,scale);
  ctx.translate(-(data.x0 ?? -data.width/2),-(data.z0 ?? -data.depth/2));
  ctx.lineCap = ctx.lineJoin = 'round';
  if (regional) {
    const land = day ? {parking:'#b0b3ba88',park:'#9ebc6c80',grass:'#acc87777',wood:'#7ba56c80',
      pitch:'#79b771db',playground:'#f0c788',track:'#d98d72'} :
      {parking:'#2a4655',park:'#28564e',wood:'#204d46',pitch:'#307264'};
    for(const {kind,ring} of data.region?.land ?? data.land ?? []) {
      if(!land[kind])continue;
      trace(ctx,ring,true);
      fill(ctx,land[kind]);
      if(kind==='pitch')stroke(ctx,day?'#fbfff0':'#94dbb4',1);
    }
  }
  for(const {points,width} of data.region?.creeks??[]){
    trace(ctx,points);
    stroke(ctx,day?'#70acc0':'#356688',width+2);
    stroke(ctx,day?'#9dcede':'#174670',width);
  }
  for (const ring of data.water) {
    trace(ctx, ring, true);
    fill(ctx, day ? '#9dcede' : '#174670');
    stroke(ctx, day ? '#70acc0' : '#356688', 1.5);
  }

  if (day) for (const {ring, height} of data.buildings) {
    ctx.save();
    ctx.translate(height * .21, height * .28);
    trace(ctx, ring, true);
    fill(ctx, '#36435442');
    stroke(ctx, '#36435414', 2);
    ctx.restore();
  }
  const leaves = ['#91af71', '#78a06f', '#b1ba6e', '#e7ae61', '#d79564', '#759577'];
  for (const [x,z,h,r] of data.trees) {
    if (day) {
      ctx.beginPath();
      ctx.arc(x+h*.19,z+h*.23,r*1.08,0,TAU);
      fill(ctx,'#40504a26');
    }
    ctx.beginPath();
    ctx.arc(x,z,r*1.13,0,TAU);
    if (day) {
      fill(ctx, leaves[Math.floor(h*37) % leaves.length]+'b0');
      stroke(ctx, '#4e61302c',.4);
    } else fill(ctx,'#326154');
  }

  const paths = new Set(['footway', 'path', 'steps', 'cycleway']);
  for (const casing of [true, false]) {
    for (const { kind, width, points } of data.roads) {
      const foot = paths.has(kind);
      const color = day ? (foot ? '#fff8e7' : '#fcfdfe') :
        (foot ? '#698899' : kind === 'service' ? '#88a1ac' : '#a1b7c3');
      const weight = day ? width : (foot ? (regional?2.1:1.3) : Math.max(width * 0.78, 2.4));
      trace(ctx, points);
      stroke(ctx, casing ? (day ? '#9fa6a4' : NAVY) : color, casing ? weight + (day ? .8 : 1.4) : weight);
      if (day && kind === 'steps' && !casing) {
        ctx.setLineDash([.32,1.1]);
        stroke(ctx, '#b4ab99',width);
        ctx.setLineDash([]);
      }
    }
  }
  for (const {ring, name, kind} of data.buildings) {
    trace(ctx, ring, true);
    if (day) {
      fill(ctx, name ? (kind === 'university' ? '#9db7d2' : '#b8c8d5') : '#d5d4cf');
      stroke(ctx, name ? '#31567b' : '#939797', name ? .85 : .5);
      // A thin parapet highlights each surveyed footprint, including setbacks.
      if(!regional || name) {
        ctx.save();
        ctx.clip();
        ctx.translate(.95,1.1);
        trace(ctx, ring, true);
        stroke(ctx, '#f4faff75',.8);
        ctx.restore();
      }
    } else {
      stroke(ctx, NAVY, 2);
      fill(ctx, name ? '#e2d5b3' : '#948f85');
    }
  }
  // Display the separate bleachers, keeping the turf and walk-in gates open.
  for(const {id,ring} of data.blockers || []) {
    if(!id?.startsWith('stand-'))continue;
    trace(ctx,ring,true);
    fill(ctx,day?'#96adc3':'#c3b998');
    stroke(ctx,day?'#466786':NAVY,1.5);
  }
  return base;
}

function viewCone(ctx, x, y, yaw, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(yaw);
  ctx.scale(size, size);
  const beam = ctx.createRadialGradient(0, 0, 0, 0, 0, 5.2);
  beam.addColorStop(0, 'rgba(120,219,255,.87)');
  beam.addColorStop(1, 'rgba(120,219,255,0)');
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 5.2, -2.24, -0.9);
  fill(ctx, beam);
  ctx.restore();
}

function playerIcon(ctx, x, y, yaw, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(yaw);
  ctx.scale(size, size);
  trace(ctx, [[0, -1.14], [0.83, 0.89], [0, 0.58], [-0.83, 0.89]], true);
  stroke(ctx, NAVY, 0.42);
  fill(ctx, WHITE);
  ctx.restore();
}

function diamond(ctx, x, y, r) {
  trace(ctx, [[x, y - r], [x + r, y], [x, y + r], [x - r, y]], true);
  stroke(ctx, NAVY, 6);
  fill(ctx, GOLD);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.3, 0, TAU);
  fill(ctx, NAVY);
}

function guide(ctx, points, width) {
  if (points.length < 2) return;
  trace(ctx, points);
  stroke(ctx, NAVY, width + 5);
  stroke(ctx, GOLD, width);
}

function letter(ctx, text, x, y, color, halo) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = halo;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function badge(ctx, x, y, kind, color) {
  ctx.save();
  ctx.translate(x,y);
  ctx.beginPath();
  ctx.arc(0,0,9.8,0,TAU);
  fill(ctx,color);
  stroke(ctx,'#fff',1.7);
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = 'white';
  ctx.fillStyle = 'white';
  if (kind === 'prt') {
    ctx.beginPath();
    ctx.roundRect(-4.5,-5.7,9,9.4,2.5);
    ctx.fillStyle=GOLD;
    ctx.fill();
    ctx.fillStyle=PRT;
    ctx.fillRect(-3.1,-3.8,6.2,3.5);
    ctx.fillRect(-3,1.1,1.2,1.2);
    ctx.fillRect(1.8,1.1,1.2,1.2);
    trace(ctx,[[-4.2,6.2],[-2.6,4.3],[2.6,4.3],[4.2,6.2]]);
    ctx.stroke();
  } else if (kind === 'bus') {
    ctx.beginPath();
    ctx.roundRect(-4.3,-5.5,8.6,9.6,1.6);
    ctx.stroke();
    ctx.fillRect(-3,-3.5,6,3.4);
    ctx.fillRect(-3.5,4,1.6,2);
    ctx.fillRect(1.9,4,1.6,2);
    ctx.fillRect(-3,1.6,1.4,1);
    ctx.fillRect(1.6,1.6,1.4,1);
  } else if (kind === 'rack') {
    for(const u of [-4,4]){
      ctx.beginPath(); ctx.arc(u,2,2.4,0,TAU); ctx.stroke();
    }
    trace(ctx,[[-4,2],[-1,-2],[1,2],[-4,2],[3,-2],[4,2],[2.5,-4],[1,-4]]);
    ctx.stroke();
  } else if (kind === 'art') {
    trace(ctx,[[0,-6],[2,-2],[5.5,0],[2,2],[0,6],[-2,2],[-5.5,0],[-2,-2]],true);
    ctx.fill();
  } else if (kind === 'district') {
    trace(ctx,[[-5,4],[-5,-1],[-1,-1],[-1,-5],[4,-5],[4,4],[-5,4]]);
    ctx.stroke();
    ctx.fillRect(1,-3,1.2,1.6);
    ctx.fillRect(1,0,1.2,1.6);
    ctx.fillRect(-3,1,1.4,3);
  } else if (kind === 'outdoor') {
    trace(ctx,[[0,-6],[-4.5,2.5],[4.5,2.5]],true);
    ctx.stroke();
    ctx.fillRect(-.75,2,1.5,4);
  } else {
    trace(ctx,[[-5.5,-2], [0,-5.5], [5.5,-2]], true);
    ctx.stroke();
    for (const u of [-3.6,0,3.6]) ctx.fillRect(u-.65,-1,1.3,5);
    ctx.fillRect(-5.4,4.3,10.8,1.2);
  }
  ctx.restore();
}

function label(ctx, text, x, y, color) {
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#fffffff2';
  ctx.lineWidth = 3.4;
  ctx.strokeText(text,x,y);
  ctx.fillStyle = color;
  ctx.fillText(text,x,y);
}

const streetLabels = [
  ['University Ave', '大学大道', 60,-57,-1.4],
  ['Beechurst Ave', '比彻斯特大道', -138,-33,1.34],
  ['Campus Dr', '校园路', -84,-229,-.12],
  ['University Ave', '大学大道', -40,217,-1.08],
  ['Caperton Trail', '卡珀顿步道', -198,154,-1.47],
  ['Monongahela River', '莫农加希拉河', -307,3,-1.34],
];

const districts = [
  ['DOWNTOWN','市中心校区',140,-170],
  ['EVANSDALE','埃文斯代尔校区',-1630,-1040],
  ['HEALTH SCIENCES','健康科学校区',-250,-2560],
];

function annotate(map, settings) {
  const {width,height,pixel,zoom,player,target,zh,entries,layers,challenge,regional} = settings;
  const hits = [], boxes = [];
  const [px,py] = pixel(player);
  boxes.push([px-16,py-16,px+16,py+16], [width-54,0,width,125], [0,0,44,55], [0,height-43,135,height]);
  if (width > 485) boxes.push([width/2-150,height-47,width/2+150,height]);
  if (layers.city) boxes.push([width-160,height-38,width,height]);
  if (challenge) for (const stop of challenge) {
    const [x,y] = pixel(stop);
    boxes.push([x-10,y-10,x+10,y+10]);
  }
  const overlaps = ([x1,y1,x2,y2]) => x1<3 || y1<4 || x2>width-3 || y2>height-4 ||
    boxes.some(([l,t,r,b]) => x2 > l && x1 < r && y2 > t && y1 < b);
  const icons = [];
  // Reserve the five station icons before choosing label positions. On small
  // screens Engineering and Towers have less than one label's width between them.
  if (layers.prt) for (const {kind,item} of entries) {
    if(kind!=='prt')continue;
    const [x,y]=pixel(item);
    boxes.push([x-10,y-10,x+10,y+10]);
  }
  map.font = `650 12.5px ${font}`;
  for (const {item,anchor,kind,color} of entries) {
    const active = item===target || (item.id && target?.id===item.id);
    const layer = item.campus ? 'campus' : item.city ? 'city' : kind === 'building' || kind === 'outdoor' ? 'places' : kind;
    if (!layers[layer] && !active) continue;
    const [x,y] = pixel(active ? target : anchor);
    const icon = [x-11,y-11,x+11,y+11];
    if (kind==='prt') {
      if(x<-10||x>width+10||y<-10||y>height+10)continue;
    } else if (!active && (overlaps(icon) || challenge?.some(s=>s.id===item.id))) continue;
    boxes.push(icon);
    hits.push({box:icon,item});
    if (!active) icons.push([x,y,kind,color]);
    const text = zh && item.zh ? item.zh : item.name;
    if (!text) continue;
    const w = map.measureText(text).width/2+4;
    const pad=kind==='prt'?12:11;
    const positions = [[w+pad,0],[-w-pad,0],[0,-21],[0,21]];
    if(kind==='prt')positions.push([20,21],[-20,21],[w,21],[w,-21],[-w,-21],[-w,21]);
    for (const [dx,dy] of positions) {
      const box = [x+dx-w,y+dy-9,x+dx+w,y+dy+9];
      if (overlaps(box)) continue;
      boxes.push(box);
      hits.push({box,item});
      label(map,text,x+dx,y+dy,active ? '#764500' : color);
      break;
    }
  }
  for (const args of icons) badge(map,...args);
  if (regional && zoom<.95) {
    map.font=`800 11px ${font}`;
    for(const [name,cn,x,z] of districts) {
      const [sx,sy]=pixel({x,z}), title=zh?cn:name;
      const w=map.measureText(title).width/2+3;
      const box=[sx-w,sy-9,sx+w,sy+9];
      if(overlaps(box))continue;
      boxes.push(box);
      label(map,title,sx,sy,'#646553');
    }
  }
  for (const [name,cn,x,z,angle] of streetLabels) {
    const river = name.startsWith('Monongahela');
    if (zoom < 1.65 && !river) continue;
    const [sx,sy] = pixel({x,z});
    const text = zh ? cn : name;
    map.font = river ? 'italic 16px Georgia, serif' : `600 10.5px ${font}`;
    const len = map.measureText(text).width / 2;
    const w = len * Math.abs(Math.cos(angle))+7, h = len * Math.abs(Math.sin(angle))+7;
    if (overlaps([sx-w,sy-h,sx+w,sy+h])) continue;
    map.save();
    map.translate(sx,sy);
    map.rotate(angle);
    label(map,text,0,0,river?'#1f6e89':'#566975');
    map.restore();
  }
  return hits;
}

export function createMap(data, world, mini, full, { busStops=[], buses=[], stands=[], art=[], places, prtStops=[] } = {}) {
  // At city scale one radar would be over 600 megapixels. Keep a 250 m
  // patch at the HUD's native resolution and refresh after 48 m of travel.
  const local=!!data.region?.inset;
  let base=local?null:paintCampus(data);
  const scale=local?2.56:base.width/data.width;
  let chartX,chartZ;
  function refreshChart(x,z){
    const close=([u,v])=>Math.abs(x-u)<142&&Math.abs(z-v)<142;
    chartX=Math.round(x)-125;chartZ=Math.round(z)-125;
    const bounds=points=>{
      let left=false,right=false,top=false,bottom=false;
      for(const [u,v] of points){
        left||=u<x+142;right||=u>x-142;top||=v<z+142;bottom||=v>z-142;
        if(left&&right&&top&&bottom)return true;
      }
      return false;
    };
    base=paintCampus({width:250,depth:250,x0:chartX,z0:chartZ,
      region:{land:data.region.land.filter(b=>bounds(b.ring)),creeks:data.region.creeks},
      water:data.water.filter(bounds),trees:data.trees.filter(close),
      roads:data.roads.filter(r=>bounds(r.points)),buildings:data.buildings.filter(b=>bounds(b.ring)),
      blockers:data.blockers},false,true);
  }
  const regional = data.width>1200;
  const west=data.x0 ?? -data.width/2, north=data.z0 ?? -data.depth/2;
  const middleX=west+data.width/2, middleZ=north+data.depth/2;
  // The CSS map panel keeps its Downtown aspect ratio. The geospatial raster
  // keeps its own true dimensions; all transforms below are in CSS pixels.
  mini.width = mini.height = 384;
  full.width = regional ? 1620 : base.width;
  full.height = regional ? 1260 : base.height;
  const radar = mini.getContext('2d');
  // Keep the infrequently displayed map backed in memory across dialog resizes.
  const map = full.getContext('2d');
  radar.lineJoin = radar.lineCap = map.lineJoin = map.lineCap = 'round';
  const pixel = ({ x, z }) => [(x-west)*scale,(z-north)*scale];
  let last;

  function update(player, target, index, trail, zh = false) {
    const { x, z, yaw } = player;
    if (last && last.x === x && last.z === z && last.yaw === yaw &&
        last.target === target && last.index === index && last.trail === trail && last.zh === zh) return;
    last = { x, z, yaw, target, index, trail, zh };
    if(local&&(!base||Math.abs(x-chartX-125)>48||Math.abs(z-chartZ-125)>48))refreshChart(x,z);
    const [px, py] = local?[(x-chartX)*scale,(z-chartZ)*scale]:pixel(player);
    const half = 75 * scale;
    radar.fillStyle = NAVY;
    radar.fillRect(0, 0, 384, 384);
    radar.drawImage(base, px - half, py - half, half * 2, half * 2, 0, 0, 384, 384);
    viewCone(radar, 192, 192, yaw, 22);
    if (target) {
      const dx = target.x - x, dz = target.z - z;
      const distance = Math.hypot(dx, dz);
      // Reserve headroom under the compass for a target due north.
      const edge = dz < 0 && Math.abs(dx) < -dz * 0.24 ? 124 : 165;
      const k = Math.min(192 / 75, edge / (distance || 1));
      const dest = [192 + k * dx, 192 + k * dz];
      if (trail?.length) {
        const route = trail.map(pt => [192 + (pt.x - x) * 192 / 75, 192 + (pt.z - z) * 192 / 75]);
        guide(radar, [[192,192], ...route], 7);
      } else if (world.stops.includes(target)) {
        guide(radar, [[192,192], dest], 5);
      }
      diamond(radar, ...dest, 17);
    }
    playerIcon(radar, 192, 192, yaw, 22);
    radar.font = `800 28px ${font}`;
    letter(radar, zh ? '北' : 'N', 192, 29, WHITE, 9);
  }

  // Both the overlay and pointer hit boxes use CSS pixels, so the same
  // map works at any display density and with either a rail or a bottom sheet.
  const layers = {bus:true,art:true,places:true,prt:false,city:false};
  const buildings = new Map(data.buildings.map(b=>[b.id,b]));
  const centers = new Map(data.buildings.map(({id,ring}) => [id,{
    x:ring.reduce((n,p)=>n+p[0],0)/ring.length,
    z:ring.reduce((n,p)=>n+p[1],0)/ring.length,
  }]));
  const list = places ?? data.buildings.filter(b=>b.name).map(b=>({...centers.get(b.id),id:b.id,name:b.name}));
  const venues = [];
  for(const item of list) {
    if(!item.footprintId || item.footprintId===item.id)continue;
    const b=buildings.get(item.footprintId)??data.region?.buildings.find(b=>b.id===item.footprintId);
    if(!b)continue;
    const {ring}=b;
    venues.push({item,ring});
    centers.set(item.id,{
      x:ring.reduce((n,p)=>n+p[0],0)/ring.length,
      z:ring.reduce((n,p)=>n+p[1],0)/ring.length,
    });
  }
  const entries = [
    ...[...prtStops].sort((a,b)=>b.name.length-a.name.length)
      .map(item => ({item,anchor:item,kind:'prt',color:PRT})),
    ...stands.map(item => ({item,anchor:item,kind:'rack',color:'#146270'})),
    ...busStops.map(item => ({item,anchor:item,kind:'bus',color:item.accent || (item.line ? '#00776e' : '#966012')})),
    ...art.map(item => ({item,anchor:item,kind:'art',color:'#7e498a'})),
    ...list.filter(item=>item.cityArea).map(item=>({item,anchor:item,kind:'district',color:'#7a3959'})),
    ...list.filter(item=>!item.cityArea).map(item => ({item,anchor:centers.get(item.id) || item,
      kind:item.kind==='outdoor'?'outdoor':'building',color:item.city?'#196068':item.kind==='outdoor'?'#236342':'#123f6a'})),
  ];
  const factor = regional ? data.depth/700 : 1;
  const localZoom = (regional ? 1.75 : 2.35)*factor;
  const prtLine = data.prt?.line || [];
  let baseDay, view, cx=middleX, cz=middleZ, zoomLevel=localZoom, resolution=1, hits=[];
  let showNetwork=false,cityOverview=false;
  const rescale = () => Math.min(full.clientWidth/data.width,full.clientHeight/data.depth);
  const project = p => [full.clientWidth/2 + (p.x-cx)*resolution, full.clientHeight/2 + (p.z-cz)*resolution];
  const limit = (x,r) => Math.min(Math.max(0,r), Math.max(-Math.max(0,r),x));
  const lines=buses.map(({route})=>{
    const loop=[];
    for(let i=0;i<route.length;i+=3)loop.push(route.sample(i));
    return loop;
  });
  function fitNetwork(width,height) {
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(const p of [...prtStops,...prtLine]) {
      left=Math.min(left,p.x); right=Math.max(right,p.x);
      top=Math.min(top,p.z); bottom=Math.max(bottom,p.z);
    }
    cx=(left+right)/2;
    cz=(top+bottom)/2;
    // Leave room for the zoom controls, compass and station labels.
    const roomX=width-Math.min(width*.34,132), roomY=height-Math.min(height*.25,112);
    zoomLevel=Math.max(1,Math.min(localZoom,roomX/((right-left || 1)*rescale()),
      roomY/((bottom-top || 1)*rescale())));
  }

  function draw() {
    const width = full.clientWidth, height = full.clientHeight;
    if (!view || !width || !height) return;
    const {player,target,index,trail,zh} = view;
    baseDay ??= paintCampus(data,true);
    if(showNetwork)fitNetwork(width,height);
    if(cityOverview){cx=middleX;cz=middleZ;zoomLevel=1;}
    resolution = rescale() * zoomLevel;
    cx = middleX+limit(cx-middleX,(data.width-width/resolution)/2);
    cz = middleZ+limit(cz-middleZ,(data.depth-height/resolution)/2);
    map.setTransform(full.width/width,0,0,full.height/height,0,0);
    map.fillStyle='#cdd7cc';
    map.fillRect(0,0,width,height);
    const [x0,y0] = project({x:west,z:north});
    map.drawImage(baseDay,x0,y0,data.width*resolution,data.depth*resolution);
    if((layers.city||target?.city)&&data.region?.limits?.length){
      map.save();
      for(const ring of data.region.limits){
        trace(map,ring.map(([x,z])=>project({x,z})),true);
        map.setLineDash([6,5]);
        stroke(map,'#fffefa',3.7);
        stroke(map,'#894868',1.75);
      }
      map.restore();
      if(layers.city&&width>310){
        map.font=`650 11px ${font}`;
        const text=zh?'摩根敦市界':'Morgantown limits',w=map.measureText(text).width;
        const x=width-w-19,y=height-18;
        map.fillStyle='#fffffff2';map.beginPath();map.roundRect(x-39,y-11,w+50,22,5);map.fill();
        map.setLineDash([5,4]);
        trace(map,[[x-32,y],[x-8,y]]);
        stroke(map,'#894868',2);
        map.setLineDash([]);
        label(map,text,x+w/2,y,'#793651');
      }
    }
    if(layers.prt && prtLine.length>1) {
      if(resolution>.36)for(const {line} of data.prt.towers?.branches||[]){
        trace(map,line.map(project));
        stroke(map,WHITE,5);
        stroke(map,PRT,3);
      }
      if(resolution>.36)for(const line of [...data.prt.towers?.yard||[],...data.prt.engineering?.yard||[]]){
        trace(map,line.map(project));
        stroke(map,WHITE,4);
        stroke(map,PRT,2.4);
      }
      if(resolution>.36)for(const line of Object.values(data.prt.beechurst?.centres||{})){
        trace(map,line.map(([x,z])=>project({x,z})));
        stroke(map,WHITE,4);
        stroke(map,PRT,2.4);
      }
      trace(map,prtLine.map(project));
      stroke(map,WHITE,7.4);
      stroke(map,PRT,5);
      stroke(map,GOLD,2.4);
      if(resolution>.36)for(const {first,last} of data.prt.tunnels||[]){
        trace(map,prtLine.slice(first,last+1).map(project));
        stroke(map,PRT,5);
        map.setLineDash([3,5]);
        stroke(map,WHITE,2.3);
        map.setLineDash([]);
      }
    }
    if(layers.bus)lines.forEach((loop,i)=>{
      trace(map,loop.map(project),true);
      stroke(map,WHITE,5.4);
      stroke(map,buses[i].accent || (i?'#00776e':'#c3831d'),3.5);
      const [x,y]=project(buses[i]);
      map.beginPath();map.arc(x,y,6,0,TAU);
      fill(map,buses[i].accent || (i?'#00776e':'#c3831d'));
      stroke(map,WHITE,2.5);
    });
    const selected = target && data.buildings.find(b => b.id === target.id);
    if (selected) {
      trace(map,selected.ring.map(([x,z])=>project({x,z})),true);
      fill(map,'#ffd15d');
      stroke(map,'#744413',1.4);
    }
    const challenge = world.stops.includes(target);
    const pos = project(player);
    if (target) {
      if (trail?.length) guide(map,[pos,...trail.map(project)],3.8);
      else if (challenge) guide(map,[pos,project(target)],3.8);
    }
    const priority = target && entries.find(e => e.item === target || (target.id && e.item.id === target.id));
    hits = annotate(map,{
      width,height,pixel:project,zoom:zoomLevel/factor,player,target,zh,layers,regional,
      entries: priority ? [priority,...entries.filter(e=>e!==priority)] : entries,
      challenge: challenge ? world.stops : null
    });
    if (challenge) world.stops.forEach((stop,i) => {
      if (i === index) return;
      map.beginPath();
      map.arc(...project(stop),5,0,TAU);
      fill(map,i<index?GOLD:NAVY);
      stroke(map,WHITE,1.5);
    });
    if (target) diamond(map,...project(target),9);
    const playerSize=showNetwork&&width<500?7.5:11;
    viewCone(map,...pos,player.yaw,playerSize+1);
    playerIcon(map,...pos,player.yaw,playerSize);
    map.font=`800 13px ${font}`;
    label(map,zh?'北':'N',24,18,NAVY);
    trace(map,[[24,27],[31,47],[24,43],[17,47]],true);
    fill(map,NAVY);
    stroke(map,WHITE,1.4);
    const metres = [1000,500,200,100,50,25,10,5,2].find(m=>m*resolution<103) ?? 1;
    const length = metres * resolution;
    trace(map,[[17,height-18],[17,height-12],[17+length,height-12],[17+length,height-18]]);
    stroke(map,WHITE,5);
    stroke(map,NAVY,2);
    map.font=`700 11px ${font}`;
    label(map,metres+(zh?' 米':' m'),17+length/2,height-24,NAVY);
  }

  function expand(player,target,index,trail,zh=false) {
    if(target?.city&&view?.target!==target)cityOverview=false;
    if (!view || view.target !== target || (regional && !target &&
        Math.hypot(view.x-player.x,view.z-player.z)>90)) {
      cx = player.x;
      cz = player.z;
      if(regional)zoomLevel=localZoom;
      if(target?.city&&!trail?.length){
        cx=target.x;cz=target.z;
      } else if (target && full.clientWidth && full.clientHeight) {
        const route = [player,target,...(trail || [])];
        const xs = route.map(p=>p.x), zs = route.map(p=>p.z);
        const west = Math.min(...xs), east = Math.max(...xs);
        const north = Math.min(...zs), south = Math.max(...zs);
        cx = (west + east)/2;
        cz = (north + south)/2;
        zoomLevel = Math.max(1, Math.min(zoomLevel,full.clientWidth / ((east-west+72)*rescale()),
          full.clientHeight / ((south-north+72)*rescale())));
      }
    }
    view = {player,target,index,trail,zh,x:player.x,z:player.z};
    draw();
  }

  function pointer(e) {
    const rect = full.getBoundingClientRect();
    return [e.clientX-rect.left-full.clientLeft, e.clientY-rect.top-full.clientTop];
  }
  function fromClick(e) {
    const [x,y] = pointer(e);
    return {x:cx+(x-full.clientWidth/2)/resolution, z:cz+(y-full.clientHeight/2)/resolution};
  }
  function hit(e) {
    const [x,y] = pointer(e);
    const icon=hits.find(({box:[l,t,r,b]})=>x>=l && x<=r && y>=t && y<=b);
    if(icon)return icon.item;
    if(layers.places||layers.city||layers.campus) {
      const {x,z}=fromClick(e);
      for(const {ring,item} of venues) {
        if(item.campus?!layers.campus:item.city?!layers.city:!layers.places)continue;
        let inside=false,[ax,az]=ring.at(-1);
        for(const [bx,bz] of ring) {
          if((az>z)!==(bz>z) && x<ax+(z-az)*(bx-ax)/(bz-az))inside=!inside;
          ax=bx;az=bz;
        }
        if(inside)return item;
      }
    }
    return null;
  }
  function zoom(factor,anchor) {
    showNetwork=cityOverview=false;
    const before = zoomLevel;
    zoomLevel = Math.min(regional?Math.max(36,localZoom*2.5):7,Math.max(1,zoomLevel*factor));
    if (anchor) {
      cx += (anchor.x-cx)*(1-before/zoomLevel);
      cz += (anchor.z-cz)*(1-before/zoomLevel);
    }
    draw();
  }
  function focus(point) {
    showNetwork=cityOverview=false;
    cx = point.x;
    cz = point.z;
    draw();
  }
  function recenter(player=view?.player) {
    if (!player) return;
    zoomLevel = localZoom;
    focus(player);
  }
  function overview() {
    if (!prtStops.length && !prtLine.length)return;
    layers.prt=true;
    showNetwork=true;
    draw();
  }
  function setLayers(values) {
    const wasOverview = layers.prt||layers.city;
    Object.assign(layers,values);
    cityOverview=!!values.city;
    if(values.prt)return overview();
    if(cityOverview){showNetwork=false;return draw();}
    if(wasOverview && !layers.prt) {
      showNetwork=false;
      if(view)return recenter();
    }
    draw();
  }
  full.style.touchAction='none';
  full.style.cursor='grab';
  let drag, moved=false;
  full.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button !== 0) return;
    full.setPointerCapture(e.pointerId);
    moved=false;
    drag={x:e.clientX,y:e.clientY,cx,cz,id:e.pointerId};
  });
  full.addEventListener('pointermove',e=>{
    if (drag?.id !== e.pointerId) {
      full.style.cursor=hit(e)?'pointer':'grab';
      return;
    }
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (!moved && Math.hypot(dx,dy)<4) return;
    full.style.cursor='grabbing';
    moved=true;
    showNetwork=cityOverview=false;
    cx=drag.cx-dx/resolution;
    cz=drag.cz-dy/resolution;
    draw();
  });
  full.addEventListener('lostpointercapture',()=>{drag=null;full.style.cursor='grab';});
  full.addEventListener('click',e=>{
    if (moved) {
      e.stopImmediatePropagation();
      moved=false;
    }
  }, true);
  full.addEventListener('wheel',e=>{
    e.preventDefault();
    zoom(Math.exp(-Math.max(-.38,Math.min(.38,e.deltaY*.0025))),fromClick(e));
  }, {passive:false});
  return { update,expand,fromClick,hit,zoom,focus,recenter,setLayers,overview };
}
