import * as T from './vendor/three.module.min.js';
import { extras } from './params/extras45.js';

export function addDetails45(scene) {
  const meshes = [];

  // 'R45 cross' held a slab in the air at the planter of corner68.js and a second kerb wall with rail 1.3 m out in the street.
  // Of 'R45 annex' only the yellow road dashes remain; statler69.js draws the building.
  const dashes = e => { const keep = e.colors.flatMap((c, i) => c === 0xd5aa36 ? [i] : []); return { ...e, colors: keep.map(i => e.colors[i]), tri: keep.flatMap(i => e.tri.slice(3 * i, 3 * i + 3)) }; };
  sites: for (const obj of extras.filter(e => e.name !== 'R45 cross').map(e => e.name === 'R45 annex' ? dashes(e) : e)) {
    const { name, xyz, tri, colors } = obj;

    // Validate xyz is a flat array of finite numbers
    if (!Array.isArray(xyz) || xyz.length === 0 || xyz.length % 3 !== 0) {
      console.warn(`addDetails45: skipping "${name}" – invalid xyz`);
      continue;
    }
    for (let i = 0; i < xyz.length; i++) {
      if (!Number.isFinite(xyz[i])) {
        console.warn(`addDetails45: skipping "${name}" – non-finite value in xyz at index ${i}`);
        continue sites;
      }
    }

    // Validate tri is a flat array of non-negative integers
    if (!Array.isArray(tri) || tri.length === 0 || tri.length % 3 !== 0) {
      console.warn(`addDetails45: skipping "${name}" – invalid tri`);
      continue;
    }
    const vertexCount = xyz.length / 3;
    for (let i = 0; i < tri.length; i++) {
      if (!Number.isInteger(tri[i]) || tri[i] < 0 || tri[i] >= vertexCount) {
        console.warn(`addDetails45: skipping "${name}" – tri index out of range at ${i}`);
        continue sites;
      }
    }

    // Validate colors: one integer hex RGB per triangle
    const triCount = tri.length / 3;
    if (!Array.isArray(colors) || colors.length !== triCount) {
      console.warn(`addDetails45: skipping "${name}" – colors length mismatch`);
      continue;
    }
    for (let i = 0; i < colors.length; i++) {
      if (!Number.isInteger(colors[i]) || colors[i] < 0 || colors[i] > 0xffffff) {
        console.warn(`addDetails45: skipping "${name}" – invalid color hex at ${i}`);
        continue sites;
      }
    }

    // Build non-indexed position array by expanding tri indices into xyz triplets
    const positions = new Float32Array(tri.length * 3);
    for (let i = 0; i < tri.length; i++) {
      const vi = tri[i] * 3;
      positions[i * 3]     = xyz[vi];
      positions[i * 3 + 1] = xyz[vi + 1];
      positions[i * 3 + 2] = xyz[vi + 2];
    }

    // Build per-vertex color attribute (one color per triangle, replicated to 3 vertices)
    const colorArray = new Float32Array(triCount * 3 * 3);
    const c = new T.Color();
    for (let t = 0; t < triCount; t++) {
      c.setHex(colors[t]);
      for (let v = 0; v < 3; v++) {
        colorArray[(t * 3 + v) * 3]     = c.r;
        colorArray[(t * 3 + v) * 3 + 1] = c.g;
        colorArray[(t * 3 + v) * 3 + 2] = c.b;
      }
    }

    // Create non-indexed BufferGeometry
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new T.BufferAttribute(colorArray, 3));

    // Compute normals and bounding sphere
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();

    // Shared material
    const material = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.8,
      side: T.DoubleSide
    });

    const mesh = new T.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    scene.add(mesh);
    meshes.push(mesh);
  }

  return meshes;
}
