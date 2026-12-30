// Qwen4 R38 review layer. Coordinates are referenced to north-up 128 m tiles.
const KINDS = new Set(['axis', 'yellow', 'dash', 'stall', 'stallYellow', 'curb']);
const COLORS = {
  axis: '#daa520', yellow: '#daa520', stallYellow: '#daa520',
  dash: '#fff', stall: '#fff', curb: '#d3d3d3'
};

export function worldLines(lines, centers) {
  const out = [];
  for (const l of lines) {
    if (!KINDS.has(l.kind)) continue;
    const c = centers[l.tile];
    if (!c) continue;
    const [cx, cz] = c;
    const pts = [];
    let ok = l.points && l.points.length >= 2;
    if (ok) {
      for (const [u, v] of l.points) {
        if (!Number.isFinite(u) || !Number.isFinite(v) || u < 0 || u > 2048 || v < 0 || v > 2048) {
          ok = false; break;
        }
        pts.push([cx + (u - 1024) / 16, cz + (v - 1024) / 16]);
      }
    }
    if (ok) out.push({ tile: l.tile, kind: l.kind, points: pts });
  }
  return out;
}

export function drawSurvey(ctx, lines, x, z, span = 128) {
  const x0 = x - span / 2, x1 = x + span / 2;
  const z0 = z - span / 2, z1 = z + span / 2;

  ctx.save();
  ctx.lineWidth = 0.125;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';

  for (const l of lines) {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [px, pz] of l.points) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (pz < minZ) minZ = pz;
      if (pz > maxZ) maxZ = pz;
    }
    if (maxX < x0 || minX > x1 || maxZ < z0 || minZ > z1) continue;

    ctx.strokeStyle = COLORS[l.kind] || '#fff';
    ctx.beginPath();
    ctx.moveTo(l.points[0][0], l.points[0][1]);
    for (let i = 1; i < l.points.length; i++) {
      ctx.lineTo(l.points[i][0], l.points[i][1]);
    }
    ctx.stroke();
  }

  ctx.restore();
}
