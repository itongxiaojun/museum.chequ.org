import * as T from "three";

// Cross sections along the head, throat, back and narrowing tail stock.
const sections = [
  [-4.3, 0.03, 0.05, 0.11],
  [-4.14, 0.24, 0.44, 0.1],
  [-3.6, 0.47, 0.69, 0.04],
  [-2.6, 0.74, 0.84, 0],
  [-1.4, 0.89, 0.92, 0.02],
  [-0.3, 0.85, 0.78, 0.04],
  [0.75, 0.7, 0.58, 0.03],
  [1.6, 0.51, 0.37, 0.1],
  [2.7, 0.3, 0.17, 0.29],
  [3.6, 0.17, 0.115, 0.54],
  [4.05, 0.095, 0.2, 0.63],
  [4.32, 0.012, 0.08, 0.66],
];
function body() {
  const geo = new T.BufferGeometry();
  const positions = [],
    colors = [],
    indices = [];
  const curve = new T.CatmullRomCurve3(
    sections.map(([x, h, w]) => new T.Vector3(x, h, w)),
  );
  const profile = new T.CatmullRomCurve3(
    sections.map(([x, , , offset]) => new T.Vector3(x, offset, 0)),
  );
  const sides = 96;
  for (let i = 0; i <= 100; i++) {
    const { x, y: h, z: w } = curve.getPoint(i / 100);
    const offset = profile.getPoint(i / 100).y;
    for (let j = 0; j < sides; j++) {
      const a = (j * 2 * Math.PI) / sides,
        up = Math.cos(a);
      const pleat = up < -0.22 && x < 0 ? Math.cos(a * 58) : 0;
      const scale = 1 + 0.016 * pleat;
      positions.push(x, offset + h * up * scale, w * Math.sin(a) * scale);
      const mottle =
        0.03 * Math.sin(x * 9 + Math.sin(a * 6)) + 0.038 * Math.random();
      const skin = new T.Color(0x174166).lerp(
        new T.Color(0x558da1),
        Math.max(0, up) * 0.52 + mottle,
      );
      const pale = new T.Color(0xd7e2de).multiplyScalar(0.83 + 0.17 * pleat);
      const boundary =
        x < -2.2 ? -0.16 - (x + 3.1) * 0.18 : -0.37 - 0.055 * (x + 2);
      skin.lerp(
        pale,
        T.MathUtils.smoothstep(boundary - up + mottle, -0.07, 0.1),
      );
      colors.push(...skin.toArray());
      if (i < 100) {
        const k = i * sides + j,
          l = i * sides + ((j + 1) % sides);
        indices.push(k, l, k + sides, l, l + sides, k + sides);
      }
    }
  }
  geo.setIndex(indices);
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new T.Mesh(
    geo,
    new T.MeshPhongMaterial({
      vertexColors: true,
      shininess: 25,
      specular: 0x345365,
    }),
  );
}
function fin(points, color) {
  const path = new T.Shape();
  path.moveTo(...points[0]);
  for (const p of points.slice(1)) path.quadraticCurveTo(...p);
  const geo = new T.ExtrudeGeometry(path, {
    depth: 0.035,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    bevelSegments: 3,
  });
  return new T.Mesh(
    geo,
    new T.MeshPhongMaterial({ color, side: T.DoubleSide }),
  );
}
export function installWhale(scene) {
  const whale = new T.Group(),
    tail = new T.Group(),
    flippers = [];
  whale.add(body(), tail);
  scene.add(whale);
  tail.position.set(3.69, 0.58, 0);
  for (const sign of [-1, 1]) {
    const lobe = fin(
      [
        [0, 0],
        [0.05, 0.8, 1.04, 1.88],
        [0.63, 0.8, 0.8, 0],
        [0.38, 0.1, 0, 0],
      ],
      0x244966,
    );
    lobe.rotation.x = (sign * Math.PI) / 2;
    tail.add(lobe);
    const wing = fin(
      [
        [0, 0],
        [0.86, 0.06, 2.58, 2.15],
        [1.45, 1.69, -0.3, 0.29],
        [-0.32, 0.04, 0, 0],
      ],
      0x84adb9,
    );
    wing.position.set(-1.49, -0.23, sign * 0.79);
    whale.add(wing);
    flippers.push(wing);
    for (const [radius, color, z] of [
      [0.097, 0x102034, 0.842],
      [0.044, 0x030b14, 0.907],
      [0.016, 0xe9ffff, 0.947],
    ]) {
      const eye = new T.Mesh(
        new T.SphereGeometry(radius, 16, 12),
        new T.MeshPhongMaterial({ color }),
      );
      eye.position.set(-2.39, -0.1, sign * z);
      whale.add(eye);
    }
  }
  const dorsal = fin(
    [
      [0, 0],
      [0.2, 0.21, 0.51, 0.49],
      [0.44, 0.04, 0.93, -0.17],
      [0.5, -0.2, 0, 0],
    ],
    0x254959,
  );
  dorsal.position.set(1.08, 0.64, 0);
  whale.add(dorsal);
  whale.position.set(9, 7.28, 4.5);
  whale.rotation.order = "YXZ";
  whale.rotation.y = -0.19;
  return {
    whale,
    update(t) {
      whale.position.y = 7.3 + Math.sin(t * 0.71) * 0.17;
      whale.rotation.z = 0.08 + 0.05 * Math.sin(0.8 * t);
      tail.rotation.z = 0.19 * Math.sin(0.8 * t - 0.7);
      flippers.forEach(
        (o, i) =>
          (o.rotation.x =
            (i === 0 ? -1 : 1) * (2.04 + 0.1 * Math.sin(t * 0.81))),
      );
    },
  };
}

export function shoal(scene, x, z) {
  const fish = new T.Group();
  const body = new T.Mesh(
    new T.SphereGeometry(0.15, 10, 8),
    new T.MeshPhongMaterial({ color: 0x93ddea, emissive: 0x194754 }),
  );
  body.scale.set(0.42, 0.64, 1.62);
  fish.add(body);
  const fin = new T.Mesh(
    new T.ConeGeometry(0.115, 0.18, 3),
    new T.MeshPhongMaterial({ color: 0xfed15b }),
  );
  fin.position.z = -0.22;
  fin.rotation.x = Math.PI / 2;
  fish.add(fin);
  const group = new T.Group();
  scene.add(group);
  group.position.set(x, 0, z);
  for (let i = 0; i < 25; i++) group.add(fish.clone());
  return (t, visible) => {
    group.visible = visible;
    if (!visible) return;
    group.children.forEach((o, i) => {
      const phase = t * 0.49 + i * 0.081;
      o.position.set(
        Math.sin(phase * 2) * 0.27 + 0.27 * Math.cos(i * 8),
        2.7 + 0.84 * Math.sin(phase * 1.8) + Math.cos(i * 4) * 0.63,
        Math.sin(phase) * 3.42,
      );
      o.rotation.y =
        Math.atan2(0.55 * Math.cos(phase * 2), 3.42 * Math.cos(phase)) +
        0.07 * Math.sin(t * 12 + i);
      o.rotation.x = -0.13 * Math.cos(phase * 1.8);
    });
  };
}
