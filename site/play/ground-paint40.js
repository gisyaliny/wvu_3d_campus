// One canvas renderer for R40 packed Blender atlases and the moving Three.js street texture.
// Points are metres, positive X east and positive Z south.
export function doubleYellow(c, points) {
  if (!points || points.length < 2) return;
  var R = 0.135, W = 0.10;

  function unit(ax, az, bx, bz) {
    var dx = bx - ax, dz = bz - az, l = Math.sqrt(dx * dx + dz * dz);
    return l > 1e-12 ? [dx / l, dz / l] : null;
  }

  function offsetPts(pts, off) {
    var n = pts.length, res = [];
    for (var i = 0; i < n; i++) {
      var nx, nz;
      if (i === 0) {
        var d = unit(pts[0][0], pts[0][1], pts[1][0], pts[1][1]);
        if (!d) { res.push([pts[0][0], pts[0][1]]); continue; }
        nx = -d[1]; nz = d[0];
      } else if (i === n - 1) {
        var d = unit(pts[n - 2][0], pts[n - 2][1], pts[n - 1][0], pts[n - 1][1]);
        if (!d) { res.push([pts[i][0], pts[i][1]]); continue; }
        nx = -d[1]; nz = d[0];
      } else {
        var d1 = unit(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
        var d2 = unit(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
        if (!d1 || !d2) { res.push([pts[i][0], pts[i][1]]); continue; }
        var n1x = -d1[1], n1z = d1[0], n2x = -d2[1], n2z = d2[0];
        var mx = n1x + n2x, mz = n1z + n2z;
        var ml = Math.sqrt(mx * mx + mz * mz);
        if (ml < 1e-12) { nx = n1x; nz = n1z; }
        else {
          mx /= ml; mz /= ml;
          var dt = mx * n1x + mz * n1z;
          dt = Math.max(.5,dt);
          nx = mx / dt; nz = mz / dt;
        }
      }
      res.push([pts[i][0] + nx * off, pts[i][1] + nz * off]);
    }
    return res;
  }

  function drawLine(pts) {
    if (pts.length < 2) return;
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.stroke();
  }

  c.save();
  c.strokeStyle = "#e5b63e";
  c.lineWidth = W;
  c.lineCap = "round";
  c.lineJoin = "round";

  var left = offsetPts(points, R);
  var right = offsetPts(points, -R);

  drawLine(left);
  drawLine(right);

  c.restore();
}

export function paintSurvey(c,list){
  c.save();c.lineJoin='round';c.lineCap='butt';c.setLineDash([]);
  const path=p=>{c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b))};
  const fill=(p,color)=>{path(p);c.fillStyle=color;c.fill()};
  const line=(p,color,w=.125)=>{path(p);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
  const white='#e3ded0',gold='#d9b264',blue='#4f8fe6';
  // A planted island inside a lot has a kerb; a lawn outside the lots has none.
  const lots=list.filter(l=>l[1]==='lot'||l[1]==='road').map(l=>l[2]);
  const island=p=>{
    c.save();c.beginPath();
    for(const ring of lots){
      const turn=ring.reduce((s,[a,b],i)=>{const [u,v]=ring.at(i-1);return s+u*b-a*v;},0);
      (turn<0?ring.slice().reverse():ring).forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();
    }
    c.clip();path(p);c.closePath();c.strokeStyle='#c6c2b9';c.lineWidth=.42;c.stroke();c.restore();
  };
  for(const [g,k,p] of list)if(k==='bay'){
    fill(p,'#65666b');line(p,'#65666b',.55);
  }
  for(const [g,k,p] of list){
    if(k==='bay'){line(p.slice(0,2),white);line(p.slice(2,4),white);continue}
    if(k==='double'){doubleYellow(c,p);continue}
    if(k==='court41'){
      // Rectified 50 × 28 m multi-sport pad. Basketball, tennis and two small courts.
      const [a,b,,d]=p;
      c.save();c.transform((b[0]-a[0])/50,(b[1]-a[1])/50,(d[0]-a[0])/28,(d[1]-a[1])/28,...a);
      c.fillStyle='#424949';c.fillRect(0,0,50,28);
      c.fillStyle='#374441';c.fillRect(.6,.6,48.8,26.8);
      c.strokeStyle=white;c.lineWidth=.145;
      c.strokeRect(1,.6,14,26.8);
      line([[1,14],[15,14]],white,.15);
      for(const y of [.6,27.4]){
        const side=y<10?1:-1;
        c.strokeRect(5.5,y,5,side*5.6);
        c.beginPath();c.arc(8,y+side*1.1,6.3,side>0?0:Math.PI,side>0?Math.PI:2*Math.PI);c.stroke();
      }
      c.beginPath();c.arc(8,14,1.65,0,Math.PI*2);c.stroke();
      c.strokeRect(17,2,11,24);c.strokeRect(18.5,2,8,24);
      c.strokeRect(18.5,7.6,8,12.8);
      line([[22.5,7.6],[22.5,20.4]],white,.14);line([[17,14],[28,14]],white,.14);
      for(const y of [8,17]){
        c.strokeRect(31,y,14,6.6);c.strokeRect(35.8,y,4.4,6.6);
        line([[38,y],[38,y+6.6]],white,.13);
        for(const x of [31,40.2])line([[x,y+3.3],[x+4.8,y+3.3]],white,.13)
      }
      c.restore();continue;
    }
    if(k==='kerb'){line(p,'#d6b45c',.2);continue}
    if(k==='edge'){line(p,'#c6bba8',.22);continue}
    if(k==='access'){fill(p,'#788b94');line([p[0],p[2]],white,.14);continue}
    if(k==='court'){
      c.save();const [a,b,,d]=p;
      c.transform((b[0]-a[0])/52,(b[1]-a[1])/52,(d[0]-a[0])/31,(d[1]-a[1])/31,...a);
      c.fillStyle='#455b50';c.fillRect(0,0,52,31);
      c.strokeStyle=white;c.lineWidth=.12;
      for(const x of [1,17,35]){
         c.strokeRect(x,1,15,29);c.strokeRect(x+5,1,5,5.8);c.strokeRect(x+5,24.2,5,5.8);
         line([[x,15.5],[x+15,15.5]],white);
         c.beginPath();c.arc(x+7.5,15.5,1.85,0,Math.PI*2);c.stroke();
         c.beginPath();c.arc(x+7.5,2.4,6.75,0,Math.PI);c.stroke();
         c.beginPath();c.arc(x+7.5,28.6,6.75,Math.PI,2*Math.PI);c.stroke();
      }
      c.restore();continue
    }
    const col={pond:'#275a96',stripe:'#ede6d5',brick:'#944f43',bed:'#675043',grass:'#86ab55',lot:'#64666b',road:'#61646a',walk:'#aaa69e',coat:'#b2b6b9',pave:'#c9c4b8',pale:'#dcd8ce',paver:'#b8a088',gravel:'#a3a19b',pad:'#33638f',sand:'#c8b48f',clay:'#47604f',plaza:'#978a83',slab:'#8b9a9c',court58:'#5c93cc',play:'#51667a',turf:'#447d40',rough:'#5f7d3e',mown:'#8fb453'}[k];
    if(col){if(k==='grass'&&lots.length)island(p);fill(p,col);continue}
    if(k.startsWith('hatch')){
      const color=k==='hatchGold'?gold:k==='hatchBlue'?blue:white;
      c.save();path(p);c.closePath();c.clip();c.strokeStyle=color;c.lineWidth=.25;c.stroke();
      const [a,b]=p[0];
      for(let i=-65;i<=65;i+=1.18)line([[a+i-32,b+32],[a+i+32,b-32]],color,.105);
      c.restore();continue
    }
    line(p,['gold','restored'].includes(k)?gold:k==='estimated'?'#b8b9b5':k==='blue'?blue:white,k==='estimated'?.105:.125);
  }
  c.restore();
}
