// site/play/details44.js
import * as T from './vendor/three.module.min.js';
import { pieces } from './params/pieces44.js';
import { kept65 } from './params/evansdale65.js';

export function addDetails44(scene) {
  const meshes = [];
  const unitBox = new T.BoxGeometry(1, 1, 1);

  for (const site in pieces) {
    const prisms = site === 'engineering' ? pieces[site].filter(p => kept65(p) && p[0] < -1620) : pieces[site];
    if (!prisms || prisms.length === 0) continue;

    const material = new T.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72
    });

    const count = prisms.length;
    const instancedMesh = new T.InstancedMesh(unitBox, material, count);
    instancedMesh.name = 'R44 / ' + site;
    instancedMesh.castShadow = true;
    instancedMesh.receiveShadow = true;

    const dummy = new T.Object3D();
    const color = new T.Color();

    for (let i = 0; i < count; i++) {
      const [x, y, z, w, h, d, theta, hexColor] = prisms[i];

      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(0, -theta, 0);
      dummy.updateMatrix();

      instancedMesh.setMatrixAt(i, dummy.matrix);

      color.set(hexColor);
      instancedMesh.setColorAt(i, color);
    }

    instancedMesh.instanceMatrix.needsUpdate = true;
    if (instancedMesh.instanceColor) {
      instancedMesh.instanceColor.needsUpdate = true;
    }

    instancedMesh.computeBoundingSphere();

    scene.add(instancedMesh);
    meshes.push(instancedMesh);
  }

  return meshes;
}
