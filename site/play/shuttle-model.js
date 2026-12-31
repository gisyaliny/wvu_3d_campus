import * as T from './vendor/three.module.min.js';

// Authentic Mountain Line Transit Authority (Gillig Low Floor) coach builder.
// Local space: -Z front bumper, +Z rear engine cowl, +X passenger/curb side, -X driver side, y=0 road contact.

const DEFAULTS = {
  0: { line: '01', fleet: '143', route: 'GOLD · CAMPUS PM', dest: 'COURT HOUSE', accent: '#f2b729' },
  1: { line: '38', fleet: '102', route: 'BLUE & GOLD', dest: 'LIFE SCIENCES', accent: '#38d6c4' },
  2: { line: '39', fleet: '108', route: 'BEECHURST EXP', dest: 'LIFE SCIENCES', accent: '#5aa9ff' },
  3: { line: '44', fleet: '156', route: 'VALLEY VIEW', dest: 'UNIVERSITY AVE', accent: '#ff8a3d' },
};

const FOREST = '#0c534c';
const SEAFOAM = '#1e9182';
const DARK_TEAL = '#083a35';

function makeRoundedBodyGeometry() {
  // Side silhouette in XY before rotating Y by +PI/2 (or extrude along X from -1.03 to +1.03).
  // Shape coords: x -> Z (front -2.80 to rear +2.80), y -> Y (bottom 0.30 to roof 2.83)
  const s = new T.Shape();
  s.moveTo(-2.72, 0.30);
  s.lineTo(2.72, 0.30);
  s.quadraticCurveTo(2.80, 0.31, 2.80, 0.44);
  s.lineTo(2.79, 2.64);
  s.quadraticCurveTo(2.77, 2.81, 2.58, 2.82);
  s.lineTo(-2.42, 2.82);
  s.quadraticCurveTo(-2.68, 2.81, -2.74, 2.58);
  s.lineTo(-2.80, 1.38);
  s.quadraticCurveTo(-2.82, 0.56, -2.78, 0.38);
  s.quadraticCurveTo(-2.77, 0.30, -2.72, 0.30);

  const geo = new T.ExtrudeGeometry(s, {
    depth: 1.98,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 3,
    curveSegments: 8,
  });
  // Rotate -PI/2 around Y so shape +X maps to +Z (rear) and -X maps to -Z (front nose)
  geo.translate(0, 0, -0.99);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function drawMountainMark(c, x, y, scale) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.strokeStyle = DARK_TEAL;
  c.fillStyle = DARK_TEAL;
  c.lineWidth = 3.2;
  c.beginPath();
  c.moveTo(0, 26);
  c.lineTo(28, 6);
  c.lineTo(44, 18);
  c.lineTo(74, -2);
  c.lineTo(106, 17);
  c.lineTo(132, 4);
  c.lineTo(168, 26);
  c.stroke();
  c.font = '900 30px Georgia, serif';
  c.fillText('MOUNTAIN', 18, 50);
  c.font = '700 10.5px sans-serif';
  c.fillText('TRANSIT AUTHORITY', 18, 66);
  c.font = '700 28px Georgia, serif';
  c.fillText('LINE', 62, 92);
  c.restore();
}

function makeSideLiveryTexture(spec, isCurb) {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 384;
  const c = cv.getContext('2d');
  c.fillStyle = FOREST;
  c.fillRect(0, 0, 1024, 384);

  // Plane +X (+PI/2 rotY): plane-X = -Z => u=0 is REAR (+Z), u=1 is FRONT (-Z)!
  // Plane -X (-PI/2 rotY): plane-X = +Z => u=0 is FRONT (-Z), u=1 is REAR (+Z)!
  const flipX = (x) => (isCurb ? 1024 - x : x);

  // Front=0..1024=Rear in canonical u0 (then mapped via flipX so geometry stays symmetric, text NEVER mirrored!)
  const poly = (pts) => {
    c.beginPath();
    pts.forEach(([x, y], i) => {
      const px = flipX(x);
      if (i === 0) c.moveTo(px, y);
      else c.lineTo(px, y);
    });
    c.closePath();
    c.fill();
  };

  // Signature Mountain Line seafoam diagonal swoosh from behind front axle/door (~x=220) to rear (~x=835)
  c.fillStyle = SEAFOAM;
  poly([[228, 66], [830, 66], [808, 376], [182, 376]]);

  // Route color accent stripes along header and lower skirt
  c.fillStyle = spec.accent;
  c.fillRect(0, 58, 1024, 6);
  c.fillRect(isCurb ? 194 : 182, 366, 626, 9);

  // Dark window recess backing band
  c.fillStyle = '#0f1b20';
  c.fillRect(isCurb ? 120 : 156, 70, 748, 134);

  // Header typography: always left-to-right upright!
  c.fillStyle = '#f2f7f6';
  c.font = '700 32px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('busride.org', 512, 42);

  // Fleet unit # near front roof corner & rear flank
  c.font = '800 30px system-ui, sans-serif';
  c.textAlign = isCurb ? 'right' : 'left';
  c.fillText(spec.fleet, isCurb ? 905 : 119, 44);
  c.font = '800 18px system-ui, sans-serif';
  c.fillText(spec.fleet, isCurb ? 988 : 36, 266);

  // USDOT + Accessibility badge near front wheel well (away from rear door!)
  c.fillStyle = '#e7f4f2';
  c.font = '700 12px monospace';
  c.textAlign = isCurb ? 'right' : 'left';
  c.fillText('FLEET ' + spec.fleet, isCurb ? 805 : 219, 232);
  if (isCurb) {
    c.fillStyle = '#1864ab';
    c.fillRect(822, 218, 22, 22);
    c.fillStyle = '#ffffff';
    c.font = '700 15px sans-serif';
    c.textAlign = 'center';
    c.fillText('♿', 833, 235);
  }

  // Stylized Mountain Line logo centered cleanly in the open seafoam mid-bay (clear of wheels & rear door!)
  drawMountainMark(c, isCurb ? 535 : 345, 226, 0.92);

  // Rear engine intake louvers (at rear end)
  c.fillStyle = '#072a26';
  const lx = isCurb ? 32 : 884;
  for (let y = 216; y <= 346; y += 11) {
    c.fillRect(lx, y, 106, 6);
  }
  c.fillStyle = '#e7f4f2';
  c.font = '600 11px monospace';
  c.textAlign = isCurb ? 'left' : 'right';
  c.fillText('304-291-RIDE', isCurb ? 32 : 990, 206);
  c.textAlign = 'left';

  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeFrontRearLiveryTexture(spec, isFront) {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const c = cv.getContext('2d');
  c.fillStyle = FOREST;
  c.fillRect(0, 0, 512, 512);

  // Route accent trim strip
  c.fillStyle = spec.accent;
  c.fillRect(0, 326, 512, 10);

  if (isFront) {
    // Fleet # above bumper left corner
    c.fillStyle = '#f2f7f6';
    c.font = '800 32px system-ui, sans-serif';
    c.fillText(spec.fleet, 44, 386);
    c.font = '700 16px Georgia, serif';
    c.fillStyle = '#cbe6e2';
    c.textAlign = 'center';
    c.fillText('MOUNTAIN LINE', 256, 390);
    c.textAlign = 'left';
  } else {
    // Rear engine bay seam + Gillig crest + louvers + busride.org
    c.fillStyle = SEAFOAM;
    c.fillRect(28, 336, 456, 134);
    c.fillStyle = DARK_TEAL;
    for (let y = 396; y <= 454; y += 10) {
      c.fillRect(156, y, 200, 5);
    }
    c.fillStyle = '#f2f7f6';
    c.font = '700 26px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('busride.org', 256, 372);
    c.font = '800 18px system-ui, sans-serif';
    c.fillText('#' + spec.fleet, 74, 372);
    c.textAlign = 'left';
  }

  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeHeadsignUpdater(frontCtx, sideCtx, rearCtx, textures, spec) {
  let lastKey = '';
  function drawSign(ctx, tex, w, h, lineNum, dest, sub, small = false) {
    ctx.fillStyle = '#0a1015';
    ctx.fillRect(0, 0, w, h);
    // Subtle inner LED housing frame
    ctx.strokeStyle = '#1f2b33';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    // Route number badge on left
    const badgeW = small ? 76 : 112;
    ctx.fillStyle = spec.accent;
    ctx.fillRect(8, 8, badgeW, h - 16);
    ctx.fillStyle = '#0b181c';
    ctx.font = `900 ${small ? 32 : 48}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(lineNum).padStart(2, '0'), 8 + badgeW / 2, h / 2 - 1);

    // Amber-orange LED destination text
    ctx.shadowColor = '#ff9818';
    ctx.shadowBlur = 7;
    ctx.fillStyle = '#ffb52e';
    ctx.textAlign = 'left';
    const textX = badgeW + 22;
    const label = String(dest || spec.dest).toUpperCase();
    if (sub && !small) {
      ctx.font = '700 32px monospace';
      ctx.fillText(label.slice(0, 19), textX, h * 0.37);
      ctx.shadowBlur = 3;
      ctx.fillStyle = '#ffd470';
      ctx.font = '700 20px monospace';
      ctx.fillText(String(sub).toUpperCase().slice(0, 26), textX, h * 0.74);
    } else {
      ctx.font = `700 ${small ? 21 : 38}px monospace`;
      ctx.fillText(label.slice(0, small ? 20 : 18), textX, h / 2 + 2);
    }
    ctx.shadowBlur = 0;
    tex.needsUpdate = true;
  }

  return function setDestination(lineNum, destination, subtext = '') {
    const key = `${lineNum}|${destination}|${subtext}`;
    if (key === lastKey || !frontCtx) return;
    lastKey = key;
    drawSign(frontCtx, textures[0], 512, 96, lineNum, destination, subtext || spec.route, false);
    drawSign(rearCtx, textures[1], 512, 96, lineNum, destination, subtext || spec.route, false);
    drawSign(sideCtx, textures[2], 384, 64, lineNum, destination, '', true);
  };
}

function buildWheel(isFront, tireMat, rimMat, hubMat, boltMat) {
  const pivot = new T.Group();
  const spin = new T.Group();
  pivot.add(spin);

  // Main tire cylinder (axis along X)
  const tire = new T.Mesh(new T.CylinderGeometry(0.425, 0.425, 0.25, 22), tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  spin.add(tire);

  // Shoulder bevel ring for rounded tire sidewall look
  for (const s of [-1, 1]) {
    const lip = new T.Mesh(new T.TorusGeometry(0.32, 0.095, 8, 20), tireMat);
    lip.rotation.y = Math.PI / 2;
    lip.position.x = s * 0.04;
    spin.add(lip);
  }

  // Stepped steel/alloy transit rim
  const rim = new T.Mesh(new T.CylinderGeometry(0.245, 0.245, 0.265, 18), rimMat);
  rim.rotation.z = Math.PI / 2;
  spin.add(rim);

  // Outer hub face & axle cap on both sides so wheels work on left & right
  for (const side of [-1, 1]) {
    const cap = new T.Mesh(new T.CylinderGeometry(0.085, 0.095, 0.04, 12), hubMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = side * (isFront ? 0.135 : 0.125);
    spin.add(cap);

    // 10 commercial lug nuts
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const nut = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.025, 6), boltMat);
      nut.rotation.z = Math.PI / 2;
      nut.position.set(side * 0.135, Math.cos(a) * 0.155, Math.sin(a) * 0.155);
      spin.add(nut);
    }
  }
  return { pivot, spin };
}

export function buildGilligShuttle(scene, line = 0, customSpec = null) {
  const baseSpec = DEFAULTS[line] || DEFAULTS[line % 4] || DEFAULTS[0];
  const spec = { ...baseSpec, ...(customSpec || {}), line: customSpec?.lineNumber ?? baseSpec.line, route: customSpec?.routeLabel ?? baseSpec.route };

  const root = new T.Group();
  scene.add(root);

  // Shared PBR-tuned materials cleanly kept low draw-call per coach
  const bodyMat = new T.MeshStandardMaterial({ color: 0x0c534c, roughness: 0.36, metalness: 0.12 });
  const roofMat = new T.MeshStandardMaterial({ color: 0x0e5b53, roughness: 0.48, metalness: 0.08 });
  const rubberMat = new T.MeshStandardMaterial({ color: 0x171a1f, roughness: 0.85, metalness: 0.04 });
  const frameMat = new T.MeshStandardMaterial({ color: 0x1f252b, roughness: 0.55, metalness: 0.25 });
  const glassMat = new T.MeshStandardMaterial({ color: 0x132229, roughness: 0.07, metalness: 0.28 });
  const metalMat = new T.MeshStandardMaterial({ color: 0xbac3ca, roughness: 0.32, metalness: 0.72 });
  const tireMat = new T.MeshStandardMaterial({ color: 0x1d2025, roughness: 0.90, metalness: 0.02 });
  const hubMat = new T.MeshStandardMaterial({ color: 0x3b444d, roughness: 0.40, metalness: 0.60 });
  const seatMat = new T.MeshLambertMaterial({ color: 0x1f3649 });
  const barMat = new T.MeshStandardMaterial({ color: 0xf0bd2e, roughness: 0.35, metalness: 0.2 });

  // 1. Sculpted rounded Gillig chassis shell
  const shell = new T.Mesh(makeRoundedBodyGeometry(), bodyMat);
  shell.castShadow = true;
  shell.receiveShadow = true;
  root.add(shell);

  // 2. Crisp flank livery decals (+X curb & -X driver) + front/rear face decals
  const sideCurbTex = makeSideLiveryTexture(spec, true);
  const sideDrvTex = makeSideLiveryTexture(spec, false);
  const frontTex = makeFrontRearLiveryTexture(spec, true);
  const rearTex = makeFrontRearLiveryTexture(spec, false);

  if (sideCurbTex) {
    const curbPanel = new T.Mesh(
      new T.PlaneGeometry(5.48, 2.46),
      new T.MeshStandardMaterial({ map: sideCurbTex, roughness: 0.34, metalness: 0.1 })
    );
    curbPanel.rotation.y = Math.PI / 2;
    curbPanel.position.set(1.042, 1.56, 0.0);
    root.add(curbPanel);

    const drvPanel = new T.Mesh(
      new T.PlaneGeometry(5.48, 2.46),
      new T.MeshStandardMaterial({ map: sideDrvTex, roughness: 0.34, metalness: 0.1 })
    );
    drvPanel.rotation.y = -Math.PI / 2;
    drvPanel.position.set(-1.042, 1.56, 0.0);
    root.add(drvPanel);
  }

  if (frontTex) {
    const fPanel = new T.Mesh(
      new T.PlaneGeometry(1.92, 0.80),
      new T.MeshStandardMaterial({ map: frontTex, roughness: 0.35, metalness: 0.1 })
    );
    fPanel.rotation.y = Math.PI;
    fPanel.position.set(0, 0.90, -2.846);
    root.add(fPanel);

    const rPanel = new T.Mesh(
      new T.PlaneGeometry(1.92, 0.86),
      new T.MeshStandardMaterial({ map: rearTex, roughness: 0.38, metalness: 0.1 })
    );
    rPanel.position.set(0, 0.86, 2.846);
    root.add(rPanel);
  }

  // 3. Heavy energy-absorbing front & rear wrap bumpers + front bumper corner caps
  const fBumper = new T.Mesh(new T.BoxGeometry(2.14, 0.23, 0.17), rubberMat);
  fBumper.position.set(0, 0.42, -2.88);
  fBumper.castShadow = true;
  root.add(fBumper);

  const rBumper = new T.Mesh(new T.BoxGeometry(2.14, 0.23, 0.16), rubberMat);
  rBumper.position.set(0, 0.42, 2.87);
  rBumper.castShadow = true;
  root.add(rBumper);

  for (const s of [-1, 1]) {
    const fCorner = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.23, 10), rubberMat);
    fCorner.position.set(s * 1.03, 0.42, -2.83);
    root.add(fCorner);
    const rCorner = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.23, 10), rubberMat);
    rCorner.position.set(s * 1.03, 0.42, 2.82);
    root.add(rCorner);
  }

  // 4. Compact Sportworks-style front 2-bike rack mounted neatly on bumper (#102 photo)
  const bikeRack = new T.Group();
  bikeRack.position.set(0, 0.44, -2.96);
  const rackBase = new T.Mesh(new T.BoxGeometry(1.18, 0.04, 0.08), frameMat);
  bikeRack.add(rackBase);
  for (const x of [-0.54, -0.18, 0.18, 0.54]) {
    const rail = new T.Mesh(new T.BoxGeometry(0.032, 0.54, 0.045), frameMat);
    rail.position.set(x, 0.28, 0.01);
    rail.rotation.x = 0.08;
    bikeRack.add(rail);
  }
  for (const y of [0.28, 0.55]) {
    const crossbar = new T.Mesh(new T.BoxGeometry(1.12, 0.032, 0.04), frameMat);
    crossbar.position.set(0, y, 0.025);
    bikeRack.add(crossbar);
  }
  for (const x of [-0.36, 0.36]) {
    const wheelHoops = new T.Mesh(new T.TorusGeometry(0.11, 0.016, 6, 14), metalMat);
    wheelHoops.position.set(x, 0.42, 0.03);
    bikeRack.add(wheelHoops);
  }
  root.add(bikeRack);

  // 5. Sloped panoramic split windshield + center gasket + wipers (#143 & #102)
  const wsBezel = new T.Mesh(new T.BoxGeometry(1.94, 1.08, 0.05), rubberMat);
  wsBezel.position.set(0, 1.84, -2.845);
  wsBezel.rotation.x = 0.045;
  root.add(wsBezel);

  for (const s of [-1, 1]) {
    const pane = new T.Mesh(new T.BoxGeometry(0.90, 0.96, 0.03), glassMat);
    pane.position.set(s * 0.475, 1.84, -2.862);
    pane.rotation.x = 0.045;
    root.add(pane);

    // Wiper arm + blade parked diagonally inward at bottom of each windshield half
    const wiper = new T.Mesh(new T.BoxGeometry(0.025, 0.54, 0.022), rubberMat);
    wiper.position.set(s * 0.34, 1.56, -2.885);
    wiper.rotation.z = s * 0.48;
    root.add(wiper);
  }
  const centerPost = new T.Mesh(new T.BoxGeometry(0.042, 1.04, 0.035), rubberMat);
  centerPost.position.set(0, 1.84, -2.868);
  centerPost.rotation.x = 0.045;
  root.add(centerPost);

  // Visible driver silhouette behind steering wheel on -X left side (#102)
  const driverShirt = new T.Mesh(new T.BoxGeometry(0.38, 0.38, 0.24), new T.MeshLambertMaterial({ color: 0x9fc2db }));
  driverShirt.position.set(-0.56, 1.48, -2.38);
  root.add(driverShirt);
  const driverHead = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), new T.MeshLambertMaterial({ color: 0xd9ad8b }));
  driverHead.position.set(-0.56, 1.76, -2.38);
  root.add(driverHead);
  const driverCap = new T.Mesh(new T.CylinderGeometry(0.115, 0.115, 0.055, 10), rubberMat);
  driverCap.position.set(-0.56, 1.83, -2.38);
  root.add(driverCap);
  const wheelRim = new T.Mesh(new T.TorusGeometry(0.19, 0.02, 6, 16), rubberMat);
  wheelRim.rotation.x = 0.55;
  wheelRim.position.set(-0.56, 1.42, -2.60);
  root.add(wheelRim);

  // Minimal interior seats + grab poles behind glass
  for (let r = 0; r < 5; r++) {
    for (const s of [-1, 1]) {
      const seat = new T.Mesh(new T.BoxGeometry(0.38, 0.42, 0.08), seatMat);
      seat.position.set(s * 0.64, 1.38, -1.6 + r * 0.85);
      root.add(seat);
    }
    const pole = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 1.25, 6), barMat);
    pole.position.set(0.38, 1.85, -1.6 + r * 0.95);
    root.add(pole);
  }

  // 6. Recessed front & rear upper LED destination brows + curb side window sign
  const fSignBezel = new T.Mesh(new T.BoxGeometry(1.78, 0.28, 0.05), rubberMat);
  fSignBezel.position.set(0, 2.54, -2.79);
  fSignBezel.rotation.x = 0.08;
  root.add(fSignBezel);

  const rSignBezel = new T.Mesh(new T.BoxGeometry(1.72, 0.25, 0.05), rubberMat);
  rSignBezel.position.set(0, 2.47, 2.845);
  root.add(rSignBezel);

  // Rear split window + engine hood frame
  for (const s of [-1, 1]) {
    const rw = new T.Mesh(new T.BoxGeometry(0.84, 0.66, 0.03), glassMat);
    rw.position.set(s * 0.45, 1.88, 2.855);
    root.add(rw);
  }
  const rearMid = new T.Mesh(new T.BoxGeometry(0.045, 0.72, 0.04), rubberMat);
  rearMid.position.set(0, 1.88, 2.862);
  root.add(rearMid);

  // 7. Continuous flush passenger window ribbon + rubber mullions + hopper transom bars
  const bayStarts = [-2.06, -1.24, -0.44, 0.36, 1.14, 1.92];
  for (const side of [-1, 1]) {
    if (side === -1) {
      const cabWin = new T.Mesh(new T.BoxGeometry(0.016, 0.88, 0.86), glassMat);
      cabWin.position.set(-1.052, 1.84, -2.28);
      root.add(cabWin);
      const cabBar = new T.Mesh(new T.BoxGeometry(0.022, 0.035, 0.86), frameMat);
      cabBar.position.set(-1.056, 2.08, -2.28);
      root.add(cabBar);
    }
    for (let j = 0; j < bayStarts.length; j++) {
      const zc = bayStarts[j] + 0.36;
      if (side === 1 && j === 3) continue;
      const pane = new T.Mesh(new T.BoxGeometry(0.016, 0.90, 0.76), glassMat);
      pane.position.set(side * 1.052, 1.85, zc);
      root.add(pane);
      const mullion = new T.Mesh(new T.BoxGeometry(0.024, 0.92, 0.042), rubberMat);
      mullion.position.set(side * 1.056, 1.85, bayStarts[j]);
      root.add(mullion);
      const hopper = new T.Mesh(new T.BoxGeometry(0.022, 0.028, 0.75), frameMat);
      hopper.position.set(side * 1.056, 2.06, zc);
      root.add(hopper);
    }
  }

  // 8. Twin Bi-Fold Glazed Curb-Side Transit Doors (+X side: front overhang z=-2.26, mid-rear z=+0.72)
  for (const dz of [-2.26, 0.72]) {
    const doorFrame = new T.Mesh(new T.BoxGeometry(0.024, 2.08, 0.78), bodyMat);
    doorFrame.position.set(1.050, 1.38, dz);
    root.add(doorFrame);
    for (const s of [-0.36, 0, 0.36]) {
      const seal = new T.Mesh(new T.BoxGeometry(0.032, 2.04, 0.042), rubberMat);
      seal.position.set(1.054, 1.38, dz + s);
      root.add(seal);
    }
    for (const leaf of [-0.18, 0.18]) {
      const topGlass = new T.Mesh(new T.BoxGeometry(0.018, 0.92, 0.28), glassMat);
      topGlass.position.set(1.062, 1.82, dz + leaf);
      root.add(topGlass);
      const botGlass = new T.Mesh(new T.BoxGeometry(0.018, 0.68, 0.28), glassMat);
      botGlass.position.set(1.062, 0.88, dz + leaf);
      root.add(botGlass);
    }
  }

  // 9. Sculpted flared wheel arch eyebrows + recessed dark wells + 4 spinning/steering 10-lug wheels
  const wheelAxles = [-1.42, 1.62];
  const wheels = [];
  for (let ai = 0; ai < wheelAxles.length; ai++) {
    const wz = wheelAxles[ai];
    const isFront = ai === 0;
    for (const side of [-1, 1]) {
      // Recessed wheel well arch housing kept strictly above bottom skirt (y >= 0.31)
      const well = new T.Mesh(new T.BoxGeometry(0.24, 0.56, 0.90), rubberMat);
      well.position.set(side * 0.90, 0.59, wz);
      root.add(well);

      // Flared dark black wheel eyebrow arch
      const arch = new T.Mesh(
        new T.TorusGeometry(0.49, 0.038, 6, 14, Math.PI),
        rubberMat
      );
      arch.rotation.y = Math.PI / 2;
      arch.position.set(side * 1.068, 0.44, wz);
      root.add(arch);

      const w = buildWheel(isFront, tireMat, metalMat, hubMat, rubberMat);
      w.pivot.position.set(side * 0.95, 0.425, wz);
      root.add(w.pivot);
      wheels.push({ ...w, isFront });
    }
  }

  // 10. Extended Tubular Side Mirrors (#143 & #102 exact asymmetric transit mounts!)
  // Curb side (+X): upper bracket arm extending forward + tall rectangular vertical mirror pod
  const curbArm = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.36, 8), rubberMat);
  curbArm.rotation.x = Math.PI / 2;
  curbArm.rotation.z = -0.35;
  curbArm.position.set(1.13, 2.24, -2.90);
  root.add(curbArm);
  const curbMirror = new T.Mesh(new T.BoxGeometry(0.10, 0.30, 0.14), rubberMat);
  curbMirror.position.set(1.16, 2.12, -3.02);
  root.add(curbMirror);
  const curbSpotter = new T.Mesh(new T.BoxGeometry(0.09, 0.09, 0.12), metalMat);
  curbSpotter.position.set(1.16, 1.94, -3.02);
  root.add(curbSpotter);

  // Driver side (-X): twin A-pillar arms + tall split mirror head
  for (const dy of [2.18, 1.90]) {
    const drvArm = new T.Mesh(new T.BoxGeometry(0.22, 0.024, 0.024), rubberMat);
    drvArm.position.set(-1.12, dy, -2.72);
    root.add(drvArm);
  }
  const drvMirror = new T.Mesh(new T.BoxGeometry(0.09, 0.34, 0.14), rubberMat);
  drvMirror.position.set(-1.19, 2.04, -2.74);
  root.add(drvMirror);

  // 11. Streamlined Rooftop HVAC Pod + emergency hatches + stubby antenna
  const roofCap = new T.Mesh(new T.BoxGeometry(1.94, 0.05, 5.10), roofMat);
  roofCap.position.set(0, 2.86, 0.02);
  root.add(roofCap);

  const hvacShroud = new T.Mesh(new T.BoxGeometry(1.48, 0.21, 2.12), new T.MeshStandardMaterial({ color: 0xdfe5e6, roughness: 0.48 }));
  hvacShroud.position.set(0, 2.97, 0.62);
  hvacShroud.castShadow = true;
  root.add(hvacShroud);
  for (let i = 0; i < 6; i++) {
    const louver = new T.Mesh(new T.BoxGeometry(1.26, 0.025, 0.10), rubberMat);
    louver.position.set(0, 3.08, -0.14 + i * 0.28);
    root.add(louver);
  }
  const frontHatch = new T.Mesh(new T.BoxGeometry(0.68, 0.05, 0.68), frameMat);
  frontHatch.position.set(0, 2.89, -1.55);
  root.add(frontHatch);

  // 12. Headlights, amber corner turn lamps, 5 roof clearance LEDs, rear tail/brake clusters
  const headMat = new T.MeshBasicMaterial({ color: 0xfff5cc });
  const amberMat = new T.MeshBasicMaterial({ color: 0xffa420 });
  const tailMat = new T.MeshBasicMaterial({ color: 0xd92b28 });
  const brakeMat = new T.MeshBasicMaterial({ color: 0xff4038 });
  const revMat = new T.MeshBasicMaterial({ color: 0xeef3f8 });

  for (const s of [-1, 1]) {
    // Front quad lamps + outboard amber turn lamps (matching #143/#102 horizontal bezel!)
    const lampPlate = new T.Mesh(new T.BoxGeometry(0.42, 0.12, 0.03), rubberMat);
    lampPlate.position.set(s * 0.78, 0.64, -2.86);
    root.add(lampPlate);
    const hl1 = new T.Mesh(new T.BoxGeometry(0.14, 0.085, 0.032), headMat);
    hl1.position.set(s * 0.68, 0.64, -2.872);
    root.add(hl1);
    const hl2 = new T.Mesh(new T.BoxGeometry(0.11, 0.085, 0.032), headMat);
    hl2.position.set(s * 0.81, 0.64, -2.872);
    root.add(hl2);
    const turn = new T.Mesh(new T.BoxGeometry(0.12, 0.085, 0.032), amberMat);
    turn.position.set(s * 0.93, 0.64, -2.872);
    root.add(turn);

    // Side amber marker lamps along beltline & header
    for (const mz of [-2.42, 2.55]) {
      const mkr = new T.Mesh(new T.BoxGeometry(0.025, 0.055, 0.11), amberMat);
      mkr.position.set(s * 1.072, 2.66, mz);
      root.add(mkr);
    }

    // Rear vertical light bars (tail + brake + amber + reverse)
    const rearHousing = new T.Mesh(new T.BoxGeometry(0.18, 0.44, 0.04), rubberMat);
    rearHousing.position.set(s * 0.90, 0.92, 2.86);
    root.add(rearHousing);
    const brakeLamp = new T.Mesh(new T.BoxGeometry(0.13, 0.16, 0.025), brakeMat);
    brakeLamp.position.set(s * 0.90, 1.04, 2.876);
    root.add(brakeLamp);
    const ambLamp = new T.Mesh(new T.BoxGeometry(0.13, 0.11, 0.025), amberMat);
    ambLamp.position.set(s * 0.90, 0.90, 2.876);
    root.add(ambLamp);
    const revLamp = new T.Mesh(new T.BoxGeometry(0.13, 0.09, 0.025), revMat);
    revLamp.position.set(s * 0.90, 0.78, 2.876);
    root.add(revLamp);
  }

  // 5 Amber roof clearance LEDs across front brow + 3 red on rear roof
  for (let i = -2; i <= 2; i++) {
    const fClea = new T.Mesh(new T.BoxGeometry(0.075, 0.038, 0.03), amberMat);
    fClea.position.set(i * 0.24, 2.75, -2.73);
    root.add(fClea);
    if (Math.abs(i) <= 1) {
      const rClea = new T.Mesh(new T.BoxGeometry(0.075, 0.038, 0.03), tailMat);
      rClea.position.set(i * 0.20, 2.73, 2.852);
      root.add(rClea);
    }
  }

  // 13. Triple Dynamic Amber LED Destination & Line Displays (CanvasTexture)
  let setDestination = () => {};
  if (typeof document !== 'undefined') {
    const makeDisplay = (w, h) => {
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const tex = new T.CanvasTexture(cv);
      tex.colorSpace = T.SRGBColorSpace;
      return { ctx: cv.getContext('2d'), tex };
    };
    const fD = makeDisplay(512, 96);
    const rD = makeDisplay(512, 96);
    const sD = makeDisplay(384, 64);

    const fLed = new T.Mesh(new T.PlaneGeometry(1.70, 0.23), new T.MeshBasicMaterial({ map: fD.tex }));
    fLed.rotation.y = Math.PI;
    fLed.rotation.x = -0.08;
    fLed.position.set(0, 2.54, -2.818);
    root.add(fLed);

    const rLed = new T.Mesh(new T.PlaneGeometry(1.64, 0.21), new T.MeshBasicMaterial({ map: rD.tex }));
    rLed.position.set(0, 2.47, 2.874);
    root.add(rLed);

    // Curb-side passenger window amber LED route badge (centered cleanly inside bay 1: z=-1.24..-0.44)
    const sLed = new T.Mesh(new T.PlaneGeometry(0.70, 0.14), new T.MeshBasicMaterial({ map: sD.tex }));
    sLed.rotation.y = Math.PI / 2;
    sLed.position.set(1.066, 1.54, -0.84);
    root.add(sLed);

    setDestination = makeHeadsignUpdater(
      fD.ctx, sD.ctx, rD.ctx, [fD.tex, rD.tex, sD.tex], spec
    );
    setDestination(spec.line, spec.dest, spec.route);
  }

  let spinAngle = 0;
  function updateMotion(speed, steer = 0, dt = 0, braking = false) {
    spinAngle = (spinAngle + (speed * dt) / 0.425) % (Math.PI * 2);
    for (const w of wheels) {
      if (w.isFront) w.pivot.rotation.y = steer * 0.45;
      w.spin.rotation.x = -spinAngle;
    }
    brakeMat.color.setHex(braking ? 0xff4538 : 0xa81f1e);
  }

  root.userData = {
    spec,
    setDestination,
    updateMotion,
  };
  return root;
}
