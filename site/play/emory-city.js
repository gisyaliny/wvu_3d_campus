// Emory-aligned procedural facade, PBR masonry, slate roof & canopy renderer for regional districts.
import {roofs58} from './params/roofs58.js';
import * as T from './vendor/three.module.min.js';
import { brickSurface } from './architecture.js';
import { surfaceWeather } from './skin21.js';
import { decodeR32, r32Priors } from './params/r32-inversions.js';

// Emory Virtual Campus STYLES order: [w, h, sill, reveal, panesX, panesY, frame, bar, trimW, course, tint]
export const EMORY_STYLES = [
  /* 0 house  */ [0.96, 1.45, 0.82, 0.08, 3, 4, 0.055, 0.022, 0.09, 0.0,  0.05],
  /* 1 flats  */ [1.62, 1.48, 0.80, 0.09, 2, 2, 0.060, 0.042, 0.06, 0.14, 0.10],
  /* 2 dorm   */ [1.22, 1.72, 0.78, 0.15, 3, 4, 0.060, 0.024, 0.12, 0.20, 0.08],
  /* 3 office */ [1.55, 2.02, 0.86, 0.18, 2, 3, 0.060, 0.035, 0.11, 0.22, 0.18],
  /* 4 lab    */ [-0.55,1.95, 0.92, 0.14, 2, 1, 0.060, 0.048, 0.00, 0.20, 0.48],
  /* 5 shop   */ [-0.68,2.55, 0.46, 0.15, 3, 1, 0.068, 0.048, 0.04, 0.28, 0.12],
  /* 6 hall   */ [1.35, 3.30, 1.05, 0.26, 2, 5, 0.070, 0.030, 0.15, 0.24, 0.10],
  /* 7 shed   */ [1.50, 0.85, 2.15, 0.10, 3, 1, 0.050, 0.030, 0.00, 0.00, 0.15],
  /* 8 tower  */ [1.75, 1.75, 0.72, 0.12, 2, 1, 0.060, 0.050, 0.00, 0.16, 0.36],
];
const STYLE_INDEX = Object.fromEntries(['house','flats','dorm','office','lab','shop','hall','shed','tower'].map((k,i)=>[k,i]));
const STYLE_PITCH = [3.1, 3.4, 3.0, 3.2, 2.8, 3.6, 3.3, 4.5, 2.9];

const SIDING_SWATCHES = ['#e6dcc8', '#d2d4cc', '#b4c3cd', '#c7b49a', '#9f947c', '#ddd1ba', '#bcc3ad', '#e8e4da'];

function isPaleNeutral(hex) {
  if (!hex || hex[0] !== '#') return false;
  const c = new T.Color(hex);
  const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
  return mx > 0.56 && (mx - mn) < 0.09;
}

function pickSurface(rawMat, hexColor, hasCC0) {
  if (rawMat === 'brick' && isPaleNeutral(hexColor)) return 'stucco';
  if (rawMat === 'brick') return 'brick';
  if (rawMat === 'stone' && hasCC0('ashlar')) return 'stone';
  if ((rawMat === 'wood' || rawMat === 'siding') && hasCC0('woodSiding')) return 'siding';
  if (rawMat === 'stucco' && hasCC0('stucco')) return 'stucco';
  if ((rawMat === 'concrete' || rawMat === 'metal') && hasCC0('archConcrete')) return 'archConcrete';
  return hasCC0('stucco') ? 'stucco' : 'brick';
}

function createEmoryMaterials(scene, library, uniforms) {
  const hasCC0 = k => !!library?.pictures?.[k];
  const cc0 = (mapKey, normKey, roughKey, scale = 0.48, roughness = 0.86) => hasCC0(mapKey) ? {
    map: library.texture(mapKey, true, true),
    normalMap: library.texture(normKey, false, true),
    normalScale: new T.Vector2(scale, scale),
    roughnessMap: library.texture(roughKey, false, true),
    roughness,
  } : null;

  const defs = {
    brick: brickSurface(library),
    stucco: cc0('stucco', 'stuccoNormal', 'stuccoRough', 0.22, 0.90) || { map: library.texture('concrete', true, true), roughness: 0.90 },
    stone: cc0('ashlar', 'ashlarNormal', 'ashlarRough', 0.46, 0.85) || { map: library.texture('concrete', true, true), roughness: 0.85 },
    siding: cc0('woodSiding', 'woodNormal', 'woodRough', 0.44, 0.84) || { map: library.texture('concrete', true, true), roughness: 0.84 },
    archConcrete: cc0('archConcrete', 'archConcreteNormal', 'archConcreteRough', 0.34, 0.88) || { map: library.texture('concrete', true, true), roughness: 0.88 },
  };
  const cc0Means = { stucco: [0.83, 0.85], stone: [0.696, 1.05], siding: [0.289, 1.15], archConcrete: [0.723, 0.95] };

  const styleData = new Float32Array(EMORY_STYLES.length * 12);
  EMORY_STYLES.forEach((s, i) => {
    styleData.set([s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[8], s[9], s[10], 0], i * 12);
  });
  const styleVecs = [];
  for (let i = 0; i < styleData.length; i += 4) {
    styleVecs.push(new T.Vector4(styleData[i], styleData[i + 1], styleData[i + 2], styleData[i + 3]));
  }

  const skyUniforms = scene.userData.weatherSky || {
    sky: { value: new T.Color('#5d9ed5') },
    horizon: { value: new T.Color('#f2eadb') },
    day: { value: 1 },
  };

  const mats = {};
  for (const [key, opts] of Object.entries(defs)) {
    const mat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, ...opts });
    const isBrick = key === 'brick';
    const meanGain = cc0Means[key];
    mat.customProgramCacheKey = () => 'emory-dist-' + key;
    mat.onBeforeCompile = (s) => {
      s.uniforms.uStyle = { value: styleVecs };
      s.uniforms.uNight = uniforms.night;
      s.uniforms.emSky = skyUniforms.sky;
      s.uniforms.emHorizon = skyUniforms.horizon;
      s.uniforms.emDay = skyUniforms.day;

      s.vertexShader = `
        attribute vec2 aWallPos;
        attribute vec4 aFac;
        attribute vec3 aTrim;
        attribute vec2 aMeta;
        varying vec2 vWPos;
        varying vec4 vFac;
        varying vec3 vTrim;
        varying vec2 vMeta;
        varying vec3 vWallT;
      ` + s.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vWPos = aWallPos;
        vFac = aFac;
        vTrim = aTrim;
        vMeta = aMeta;
        vWallT = normalize((modelViewMatrix * vec4(cos(aMeta.y), 0.0, sin(aMeta.y), 0.0)).xyz);
      `);

      s.fragmentShader = `
        uniform vec4 uStyle[${EMORY_STYLES.length * 3}];
        uniform float uNight, emDay;
        uniform vec3 emSky, emHorizon;
        varying vec2 vWPos;
        varying vec4 vFac;
        varying vec3 vTrim;
        varying vec2 vMeta;
        varying vec3 vWallT;
        float eHash(vec2 p){
          vec3 v = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
          v += dot(v, v.yzx + 33.33);
          return fract((v.x + v.y) * v.z);
        }
        vec3 eStripes(float x, float fw, float p, vec3 a, vec3 w){
          vec3 u = (x + 0.5 * fw - a) / p, v = (x - 0.5 * fw - a) / p;
          vec3 i = floor(u), j = floor(v);
          return ((i - j) * w + min((u - i) * p, w) - min((v - j) * p, w)) / max(fw, 1e-4);
        }
      ` + s.fragmentShader
        .replace('#include <map_fragment>', `
          #include <map_fragment>
          ${!isBrick && meanGain ? `
            float l0 = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
            // undo vertex color multiplication when reading raw map, or keep palette modulation clean
            vec3 cRaw = texture2D(map, vMapUv).rgb;
            float lRaw = dot(cRaw, vec3(0.2126, 0.7152, 0.0722));
            diffuseColor.rgb = vColor.rgb * clamp(1.0 + ${meanGain[1].toFixed(2)} * (lRaw - ${meanGain[0].toFixed(3)}), 0.68, 1.32);
          ` : ''}
          float eWin = 0.0, eGlassCover = 0.0, eLit = 0.0;
          vec3 eTint = vec3(0.0);
          float rows = vFac.z;
          if (rows > 0.5) {
            float gfStore = step(5.0, vMeta.x);
            float seedVal = fract(vMeta.x);
            int baseSi = clamp(int(vFac.w + 0.5), 0, ${EMORY_STYLES.length - 1});
            int si = (gfStore > 0.5 && vWPos.y < vFac.y + 0.05) ? 15 : baseSi * 3;
            vec4 S0 = uStyle[si], S1 = uStyle[si + 1], S2 = uStyle[si + 2];
            float bay = vFac.x, st = vFac.y;
            float w = S0.x > 0.0 ? min(S0.x, bay - 0.36) : max(0.55, bay + S0.x);
            float h = min(S0.y, st - S0.z - 0.24);
            float ct = S2.x, course = S2.y, tint = S2.z;
            vec2 fw = max(fwidth(vWPos), vec2(0.004));
            vec2 o = vec2((bay - w) * 0.5, S0.z);
            vec2 wp = vec2(vWPos.x, vWPos.y);
            // Stone string course above ground floor
            if (course > 0.0) {
              float cy = wp.y - st - 0.04;
              float band = clamp((min(0.0, cy + 0.5 * fw.y) - max(-course, cy - 0.5 * fw.y)) / fw.y, 0.0, 1.0);
              diffuseColor.rgb = mix(diffuseColor.rgb, vTrim * 0.94, band);
            }
            vec3 X = eStripes(wp.x, fw.x, bay, vec3(o.x, o.x - ct, -0.005), vec3(w, w + 2.0 * ct, 0.01));
            vec3 Y = eStripes(wp.y, fw.y, st, vec3(o.y, o.y - 1.15 * ct, o.y + h + 1.15 * ct), vec3(h, h + 2.15 * ct, 0.01));
            float rangeY = clamp((wp.y - 0.25) / fw.y + 0.5, 0.0, 1.0) * clamp((rows * st - 0.15 - wp.y) / fw.y + 0.5, 0.0, 1.0);
            float rangeX = clamp(wp.x / fw.x + 0.5, 0.0, 1.0);
            float cover = X.x * Y.x * rangeY * rangeX;
            float casing = clamp(X.y * Y.y * rangeY * rangeX - cover, 0.0, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, vTrim, casing);
            vec2 cell = floor(wp / vec2(bay, st));
            vec2 f = wp - cell * vec2(bay, st) - o;
            // Subtle rain-wash patina below window sills
            if (rangeY > 0.5 && f.y < 0.0 && S0.z > 0.35) {
              float inside = min(f.x, w - f.x);
              float streak = smoothstep(-0.10, 0.04, inside) * smoothstep(-0.65, -0.03, f.y + ct);
              diffuseColor.rgb *= 1.0 - 0.11 * streak;
            }
            if (cover > 0.005) {
              vec3 V = normalize(vViewPosition);
              vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
              vec3 geoN = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
              float vis = clamp(1.7 - 4.5 * max(fw.x / max(w, 0.2), fw.y / max(h, 0.2)), 0.0, 1.0);
              vec2 g = f - vec2(dot(V, vWallT), dot(V, upV)) * (S0.w * vis / max(abs(dot(V, geoN)), 0.22));
              vec2 size = vec2(w, h), paneSz = size / S1.xy;
              vec2 e = min(g, size - g);
              vec2 q = clamp(e / fw + 0.5, 0.0, 1.0);
              vec2 r = clamp((e - S1.z) / fw + 0.5, 0.0, 1.0);
              vec2 m = abs(mod(g + 0.5 * paneSz, paneSz) - 0.5 * paneSz);
              vec2 bar = clamp((S1.w * 0.5 - m) / fw + 0.5, 0.0, 1.0) * min(vec2(1.0), S1.w / fw);
              vec2 openR = (1.0 - 2.0 * S1.z / size) * (1.0 - (S1.xy - 1.0) * S1.w / size);
              float glass = cover * mix(1.0, q.x * q.y, vis);
              float frame = mix(1.0 - openR.x * openR.y, max(1.0 - r.x * r.y, max(bar.x, bar.y)), vis);
              eWin = glass * (1.0 - frame);
              eGlassCover = cover;
              // Shadow inside reveal
              diffuseColor.rgb *= 1.0 - (cover - glass) * (g.y > h ? 0.58 : 0.28);
              float rn = eHash(cell + seedVal * 13.7);
              vec3 frameCol = si == 0 ? vec3(0.76, 0.74, 0.70) : vec3(0.11, 0.12, 0.14);
              // Cool glass depth + subtle blinds variation
              float blind = step(0.62, rn) * step(0.55, g.y / max(h, 0.2));
              vec3 paneBase = mix(vec3(0.08, 0.13, 0.18), vec3(0.32, 0.31, 0.27), blind * 0.55);
              paneBase = mix(paneBase, vec3(0.12, 0.19, 0.22), tint);
              diffuseColor.rgb = mix(diffuseColor.rgb, frameCol, glass * frame);
              diffuseColor.rgb = mix(diffuseColor.rgb, paneBase, eWin);
              eLit = step(0.66, fract(rn * 7.31 + cell.x * 0.19 + cell.y * 0.37));
              eTint = mix(vec3(0.95, 0.68, 0.34), vec3(0.98, 0.85, 0.58), fract(rn * 3.7));
            }
          }
        `)
        .replace('#include <normal_fragment_begin>', `
          #include <normal_fragment_begin>
          vec3 emGeoN = normal;
        `)
        .replace('#include <normal_fragment_maps>', `
          #include <normal_fragment_maps>
          normal = normalize(mix(normal, emGeoN, eWin));
        `)
        .replace('#include <roughnessmap_fragment>', `
          #include <roughnessmap_fragment>
          roughnessFactor = mix(roughnessFactor, 0.06, eWin);
        `)
        .replace('#include <emissivemap_fragment>', `
          #include <emissivemap_fragment>
          totalEmissiveRadiance += eWin * eLit * eTint * (uNight * 1.35);
        `)
        .replace('#include <opaque_fragment>', `
          if (eWin > 0.01) {
            vec3 eyeDir = normalize(vViewPosition);
            vec3 skyRay = inverseTransformDirection(reflect(-eyeDir, normal), viewMatrix);
            float glancing = pow(1.0 - clamp(dot(eyeDir, normal), 0.0, 1.0), 4.0);
            float rise = smoothstep(-0.08, 0.38, skyRay.y);
            vec3 daylight = mix(emHorizon, emSky, smoothstep(0.0, 0.76, skyRay.y));
            float canopy = smoothstep(0.16, -0.04, skyRay.y) * smoothstep(-0.34, -0.08, skyRay.y);
            float dapple = 0.85 + 0.15 * sin(skyRay.x * 29.0 + skyRay.z * 31.0);
            vec3 opposite = mix(vec3(0.24, 0.21, 0.18), vec3(0.14, 0.21, 0.11) * dapple, smoothstep(-0.28, -0.04, skyRay.y));
            vec3 envRefl = mix(daylight * vec3(0.62, 0.81, 0.92), opposite, canopy * 0.55);
            float weight = (0.04 + 0.22 * rise + 0.36 * glancing) * emDay * eWin;
            outgoingLight = mix(outgoingLight, envRefl, weight);
          }
          #include <opaque_fragment>
        `);
    };
    surfaceWeather(scene, mat, isBrick ? 'brick' : 'plain', scene.userData.rainFilm ?? { value: 0 });
    mats[key] = mat;
  }

  // CC0 Roof Tiles (grey_roof_tiles_02) for gable, hip & flat roofs
  const slateOpts = cc0('roofTiles', 'roofTilesNormal', 'roofTilesRough', 0.58, 0.86) || { color: '#5c5f66', roughness: 0.88 };
  mats.slate = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, ...slateOpts });
  surfaceWeather(scene, mats.slate, 'plain', scene.userData.rainFilm ?? { value: 0 });

  // Clean architectural trim (parapets, canopies, plinths)
  mats.trim = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.85 });
  surfaceWeather(scene, mats.trim, 'plain', scene.userData.rainFilm ?? { value: 0 });

  return mats;
}

export function buildEmoryDistricts(scene, groups, world, low, library) {
  const uniforms = { night: { value: 0 } };
  const mats = createEmoryMaterials(scene, library, uniforms);
  const hasCC0 = k => !!library?.pictures?.[k];
  const colorTmp = new T.Color();
  const trimTmp = new T.Color();

  const makePool = () => ({
    brick: { p: [], n: [], uv: [], c: [], wp: [], fac: [], tr: [], mt: [], idx: [] },
    stucco: { p: [], n: [], uv: [], c: [], wp: [], fac: [], tr: [], mt: [], idx: [] },
    stone: { p: [], n: [], uv: [], c: [], wp: [], fac: [], tr: [], mt: [], idx: [] },
    siding: { p: [], n: [], uv: [], c: [], wp: [], fac: [], tr: [], mt: [], idx: [] },
    archConcrete: { p: [], n: [], uv: [], c: [], wp: [], fac: [], tr: [], mt: [], idx: [] },
    slate: { p: [], c: [], uv: [], idx: [] },
    trim: { p: [], c: [], idx: [] },
  });

  function pushWallQuad(pool, matKey, a, b, c1, d, wpA, wpB, wpC, wpD, uScale, colLin, trimLin, fac, meta) {
    const t = pool[matKey];
    const k = t.p.length / 3;
    const dx = b[0] - a[0], dz = b[2] - a[2], w = Math.hypot(dx, dz) || 1;
    const nx = dz / w, nz = -dx / w;
    t.p.push(...a, ...b, ...c1, ...d);
    t.n.push(nx, 0, nz, nx, 0, nz, nx, 0, nz, nx, 0, nz);
    t.uv.push(wpA[0] / uScale, wpA[1] / uScale, wpB[0] / uScale, wpB[1] / uScale,
              wpC[0] / uScale, wpC[1] / uScale, wpD[0] / uScale, wpD[1] / uScale);
    for (let i = 0; i < 4; i++) {
      t.c.push(colLin[0], colLin[1], colLin[2]);
      t.tr.push(trimLin[0], trimLin[1], trimLin[2]);
      t.fac.push(...fac);
      t.mt.push(...meta);
    }
    t.wp.push(...wpA, ...wpB, ...wpC, ...wpD);
    t.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }

  function pushWallTri(pool, matKey, a, b, c1, uScale, colLin, trimLin) {
    const t = pool[matKey];
    const k = t.p.length / 3;
    t.p.push(...a, ...b, ...c1);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c1[0] - a[0], vy = c1[1] - a[1], vz = c1[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    t.n.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    t.uv.push(0, 0, Math.hypot(b[0] - a[0], b[2] - a[2]) / uScale, 0, 0.5, Math.abs(c1[1] - a[1]) / uScale);
    for (let i = 0; i < 3; i++) {
      t.c.push(colLin[0], colLin[1], colLin[2]);
      t.tr.push(trimLin[0], trimLin[1], trimLin[2]);
      t.fac.push(3, 3, 0, 0); // rows=0: solid masonry gable end, no windows
      t.mt.push(0, 0);
      t.wp.push(0, 0);
    }
    t.idx.push(k, k + 1, k + 2);
  }

  function pushRoofQuad(pool, a, b, c1, d, su, sv, colLin) {
    const t = pool.slate, k = t.p.length / 3;
    t.p.push(...a, ...b, ...c1, ...d);
    t.uv.push(0, 0, su, 0, su, sv, 0, sv);
    for (let i = 0; i < 4; i++) t.c.push(colLin[0], colLin[1], colLin[2]);
    t.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }

  function pushRoofTri(pool, a, b, c1, su, sv, colLin) {
    const t = pool.slate, k = t.p.length / 3;
    t.p.push(...a, ...b, ...c1);
    t.uv.push(0, 0, su, 0, su * 0.5, sv);
    for (let i = 0; i < 3; i++) t.c.push(colLin[0], colLin[1], colLin[2]);
    t.idx.push(k, k + 1, k + 2);
  }

  function pushBox(pool, x, y, z, w, h, d, angle, colLin) {
    const t = pool.trim, k = t.p.length / 3;
    const cs = Math.cos(angle), sn = Math.sin(angle);
    const pt = (u, v, q) => [x + u * cs + q * sn, y + v, z + u * sn - q * cs];
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const verts = [
      pt(-hw, -hh, -hd), pt(hw, -hh, -hd), pt(hw, hh, -hd), pt(-hw, hh, -hd),
      pt(-hw, -hh, hd), pt(hw, -hh, hd), pt(hw, hh, hd), pt(-hw, hh, hd),
    ];
    for (const v of verts) {
      t.p.push(...v);
      t.c.push(colLin[0], colLin[1], colLin[2]);
    }
    const faces = [
      [0,1,2,3], [5,4,7,6], [4,0,3,7], [1,5,6,2], [3,2,6,7], [4,5,1,0]
    ];
    for (const [f0, f1, f2, f3] of faces) t.idx.push(k + f0, k + f1, k + f2, k + f0, k + f2, k + f3);
  }

  const plain58 = new Set(['way_117980968']); // white store with blank walls, seen from Birch Street
  const roofCol = new T.Color();
  for (const { group, buildings } of groups.values()) {
    if (!buildings.length) continue;
    const pool = makePool();
    for (const b of buildings) {
      const inv = decodeR32(b.id);
      const { ring, base } = b, height = plain58.has(b.id) ? 5.2 : b.height;
      const seed = Number(b.id.split('_')[1]) || 1;
      const seedFrac = ((seed * 2654435761) >>> 0) / 4294967296;

      // Resolve architectural style
      let styleName = inv?.style;
      if (!styleName) {
        if (b.kind === 'house' || b.kind === 'residential') styleName = 'house';
        else if (b.kind === 'apartments') styleName = 'flats';
        else if (b.kind === 'retail' || b.kind === 'commercial') styleName = 'shop';
        else if (b.kind === 'university' || b.kind === 'school' || b.kind === 'college') styleName = height > 12 ? 'office' : 'dorm';
        else if (b.kind === 'church') styleName = 'hall';
        else if (b.kind === 'hospital') styleName = 'lab';
        else if (b.kind === 'industrial' || b.kind === 'warehouse') styleName = 'shed';
        else styleName = height > 18 ? 'tower' : height > 9 ? 'office' : 'house';
      }
      const styleIdx = STYLE_INDEX[styleName] ?? 3;

      // Resolve material & wall tint (using Morgantown Qwen4 residential priors for uncalibrated houses)
      const houseColors = r32Priors?.houseColors?.length ? r32Priors.houseColors : SIDING_SWATCHES;
      const houseMats = r32Priors?.houseMats?.length ? r32Priors.houseMats : ['siding', 'brick'];
      const rawMat = inv?.material || b.material || (b.kind === 'house' ? houseMats[seed % houseMats.length] : 'brick');
      const rawHex = inv?.color || (b.kind === 'house' ? houseColors[seed % houseColors.length] : b.color || '#b8917c');
      const wallKey = pickSurface(rawMat, rawHex, hasCC0);
      colorTmp.set(plain58.has(b.id) ? '#ffffff' : rawHex);
      if (wallKey === 'brick') colorTmp.lerp(new T.Color('#ffffff'), 0.42);
      else if (wallKey === 'siding') colorTmp.lerp(new T.Color('#ffffff'), 0.34);
      else colorTmp.lerp(new T.Color('#ffffff'), 0.12);
      const baseColLin = colorTmp.toArray();

      const trimHex = inv?.trim || (styleIdx === 0 ? '#e6dfd3' : '#cbc2b2');
      const trimLin = trimTmp.set(trimHex).toArray();

      // Determine gable/hip roof (measured LiDAR OR Qwen4 4-edge pitched roof; axis = short edge)
      let gable = b.gable, isHip = false;
      if (!gable && inv && (inv.roof === 'gable' || inv.roof === 'hip') && ring.length === 4 && b.kind !== 'parking') {
        const l0 = Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]);
        const l1 = Math.hypot(ring[2][0] - ring[1][0], ring[2][1] - ring[1][1]);
        const axis = l0 <= l1 ? 0 : 1;
        const span = Math.min(l0, l1);
        const rise = Math.min(2.6, Math.max(1.1, span * 0.21));
        gable = [axis, Math.max(3.0, height - rise * 0.35), rise];
        isHip = inv.roof === 'hip';
      }

      const high = base + (gable ? gable[1] : height);
      const low = base - 2.0;
      const rawFloors = Math.max(1, inv?.floors || b.floors || Math.round((high - base) / 3.2));
      const floors = Math.max(1, Math.min(rawFloors, Math.floor((high - base) / 2.2)));
      const floorH = Math.max(2.35, (high - base) / floors);

      // Find widest edge for canopy/plinth if applicable
      let longestIdx = 0, longestW = 0;
      for (let i = 0; i < ring.length; i++) {
        const [x, z] = ring[i], [a, d] = ring[(i + 1) % ring.length];
        const w = Math.hypot(a - x, d - z);
        if (w > longestW) { longestW = w; longestIdx = i; }
      }

      for (let i = 0; i < ring.length; i++) {
        const [x, z] = ring[i], [a, d] = ring[(i + 1) % ring.length];
        const w = Math.hypot(a - x, d - z);
        if (w < 0.2) continue;

        const frontRec = inv?.front?.[String(i)];
        const edgeMat = frontRec ? pickSurface(frontRec[1], frontRec[2], hasCC0) : wallKey;
        let eColLin = baseColLin;
        if (frontRec?.[2]) {
          colorTmp.set(frontRec[2]);
          if (edgeMat === 'brick') colorTmp.lerp(new T.Color('#ffffff'), 0.42);
          else if (edgeMat === 'siding') colorTmp.lerp(new T.Color('#ffffff'), 0.34);
          else colorTmp.lerp(new T.Color('#ffffff'), 0.12);
          eColLin = colorTmp.toArray();
        }
        const eTrimLin = frontRec?.[3] ? trimTmp.set(frontRec[3]).toArray() : trimLin;

        let eStyle = styleIdx;
        if (inv?.ground === 'storefront' && i === longestIdx && floors <= 2) eStyle = 5; // shop

        const cols = (frontRec && frontRec[0] > 0) ? frontRec[0] : Math.max(1, Math.round(w / (STYLE_PITCH[eStyle] || 3.2)));
        const bay = w / cols;
        const wallRows = (!plain58.has(b.id) && w >= 1.8 && (high - base) >= 2.7) ? floors : 0;
        const uScale = edgeMat === 'brick' ? 1.55 : edgeMat === 'stone' ? 2.2 : 2.1;
        const angle = Math.atan2(d - z, a - x);

        const isStorefrontEdge = (inv?.ground === 'storefront' && (i === longestIdx || w >= 6.0)) ? 10.0 : 0.0;

        pushWallQuad(
          pool, edgeMat,
          [x, low, z], [a, low, d], [a, high, d], [x, high, z],
          [0, low - base], [w, low - base], [w, high - base], [0, high - base],
          uScale, eColLin, eTrimLin, [bay, floorH, wallRows, eStyle], [seedFrac + isStorefrontEdge, angle]
        );

        // Parapet coping cap on flat campus/commercial/apartment buildings
        if (!gable && height >= 5.5 && w >= 2.5) {
          pushBox(pool, (x + a) / 2, high + 0.06, (z + d) / 2, w + 0.14, 0.15, 0.24, angle, eTrimLin);
        }
        // Entrance canopy / porch roof on longest primary edge when inverted
        if (inv && (inv.canopy || inv.ground === 'porch') && i === longestIdx && w >= 5.2 && high - base >= 3.3) {
          const cs = Math.cos(angle), sn = Math.sin(angle);
          const cw = Math.min(4.2, w * 0.36);
          const mx = (x + a) / 2 + sn * 0.52, mz = (z + d) / 2 - cs * 0.52;
          const gy = Math.min(high - 0.9, Math.max(base, world.heightAt((x + a) / 2, (z + d) / 2)) + 2.85);
          pushBox(pool, mx, gy, mz, cw, 0.14, 1.05, angle, eTrimLin);
        }
      }

      // Roof geometry
      const rHex = inv?.roofColor && inv.roofColor !== '#5c5d63' ? inv.roofColor : (gable ? '#6e7278' : '#73767d');
      if (roofs58[b.id] !== undefined) roofCol.set(roofs58[b.id]).multiplyScalar(2.8); // the tile scan is dark: 2.8 gives the aerial tone back
      else roofCol.set(rHex).lerp(new T.Color('#ffffff'), 0.22);
      const rLin = roofCol.toArray();

      if (gable) {
        const [axis, , rise] = gable;
        const [ra, rb, rc, rd] = Array.from({ length: 4 }, (_, idx) => ring[(axis + idx) % 4]);
        const mid = (p, q) => [(p[0] + q[0]) / 2, high + rise, (p[1] + q[1]) / 2];
        const pa = [ra[0], high, ra[1]], pb = [rb[0], high, rb[1]], pc = [rc[0], high, rc[1]], pd = [rd[0], high, rd[1]];
        const pe = mid(ra, rb), pf = mid(rc, rd);
        const shortLen = Math.hypot(rb[0] - ra[0], rb[1] - ra[1]);
        const longLen = Math.hypot(rc[0] - rb[0], rc[1] - rb[1]);
        const span = longLen / 2.4;
        const run = Math.hypot(pe[0] - ra[0], pe[2] - ra[1], rise) / 2.4;
        if (isHip && longLen > 3.5) {
          const t = Math.min(0.42, (shortLen * 0.48) / Math.max(longLen, shortLen));
          const p0 = [pe[0] + (pf[0] - pe[0]) * t, high + rise, pe[2] + (pf[2] - pe[2]) * t];
          const p1 = [pf[0] + (pe[0] - pf[0]) * t, high + rise, pf[2] + (pe[2] - pf[2]) * t];
          pushRoofQuad(pool, pd, pa, p0, p1, span, run, rLin);
          pushRoofQuad(pool, pb, pc, p1, p0, span, run, rLin);
          pushRoofTri(pool, pa, pb, p0, shortLen / 2.4, run, rLin);
          pushRoofTri(pool, pc, pd, p1, shortLen / 2.4, run, rLin);
        } else {
          pushWallTri(pool, wallKey, pa, pb, pe, 2.0, baseColLin, trimLin);
          pushWallTri(pool, wallKey, pc, pd, pf, 2.0, baseColLin, trimLin);
          pushRoofQuad(pool, pa, pe, pf, pd, run, span, rLin);
          pushRoofQuad(pool, pe, pb, pc, pf, run, span, rLin);
        }
      } else {
        const t = pool.slate, k = t.p.length / 3;
        for (const [x, z] of ring) {
          t.p.push(x, high, z);
          t.uv.push(x / 3.0, z / 3.0);
          t.c.push(rLin[0], rLin[1], rLin[2]);
        }
        const tris = T.ShapeUtils.triangulateShape(ring.map(([x, z]) => new T.Vector2(x, z)), []);
        for (const [ta, tb, tc] of tris) t.idx.push(k + tc, k + tb, k + ta);
      }
    }

    // Build GPU meshes per batch in this 256m district tile
    for (const [key, b] of Object.entries(pool)) {
      if (!b.idx.length) continue;
      const geo = new T.BufferGeometry();
      geo.setIndex(b.idx);
      geo.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
      if (b.n) geo.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
      else geo.computeVertexNormals();
      if (b.uv) geo.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2));
      geo.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
      if (b.wp) {
        geo.setAttribute('aWallPos', new T.Float32BufferAttribute(b.wp, 2));
        geo.setAttribute('aFac', new T.Float32BufferAttribute(b.fac, 4));
        geo.setAttribute('aTrim', new T.Float32BufferAttribute(b.tr, 3));
        geo.setAttribute('aMeta', new T.Float32BufferAttribute(b.mt, 2));
      }
      const mesh = new T.Mesh(geo, mats[key]);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.name = 'District / ' + key;
      group.add(mesh);
    }
  }

  return night => {
    uniforms.night.value = night;
  };
}
