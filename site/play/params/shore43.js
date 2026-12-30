export function gradePonds(data, ponds) {
  const levels = [310.28, 311.82, 313.98];
  data.pondLevels = new Map(ponds.map((p, i) => [p, levels[i]]));

  const { x0, z0, width, depth, terrain: { cols, rows, heights } } = data;

  function distToSegment(px, pz, ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    const lenSq = dx * dx + dz * dz;
    if (lenSq === 0) return Math.hypot(px - ax, pz - az);
    let t = ((px - ax) * dx + (pz - az) * dz) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
  }

  function distanceToRing(px, pz, ring) {
    let inside = false;
    const n = ring.length;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = ring[i][0], zi = ring[i][1];
      const xj = ring[j][0], zj = ring[j][1];
      if ((zi > pz) !== (zj > pz) &&
          px < (xj - xi) * (pz - zi) / (zj - zi) + xi) {
        inside = !inside;
      }
    }
    if (inside) return 0;
    let minDist = Infinity;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const d = distToSegment(px, pz, ring[j][0], ring[j][1], ring[i][0], ring[i][1]);
      if (d < minDist) minDist = d;
    }
    return minDist;
  }

  const cMin = Math.max(0, Math.floor((-1525 - x0) * (cols - 1) / width));
  const cMax = Math.min(cols - 1, Math.ceil((-1440 - x0) * (cols - 1) / width));
  const rMin = Math.max(0, Math.floor((-1520 - z0) * (rows - 1) / depth));
  const rMax = Math.min(rows - 1, Math.ceil((-1390 - z0) * (rows - 1) / depth));

  for (let row = rMin; row <= rMax; row++) {
    for (let col = cMin; col <= cMax; col++) {
      const px = x0 + col * width / (cols - 1);
      const pz = z0 + row * depth / (rows - 1);
      const ds = ponds.map(ring => distanceToRing(px, pz, ring));
      const d = Math.min(...ds);
      if (d >= 6) continue;
      const idx = row * cols + col;
      const target = levels[ds.indexOf(d)] - 0.055;
      const t = Math.min(1, (6 - d) / 3);
      heights[idx] += t * (target - heights[idx]);
    }
  }
}
