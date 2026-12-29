import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
const $ = (id) => document.getElementById(id);
const tau = Math.PI * 2;
let renderer;
function viewport(scene, camera, tick) {
  const box = $("lab");
  renderer ??= new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const canvas = renderer.domElement;
  box.prepend(canvas);
  const timer = new T.Clock();
  let w = 0,
    h = 0;
  function draw() {
    if (!box.isConnected || !$("panel").open || canvas.parentNode !== box)
      return;
    if (w !== box.clientWidth || h !== box.clientHeight) {
      w = box.clientWidth;
      h = box.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    tick(timer.getElapsedTime());
    renderer.render(scene, camera);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return canvas;
}
function stars(scene, count = 850) {
  const pts = [];
  for (let i = 0; i < count; i++)
    pts.push(
      (Math.random() - 0.5) * 65,
      (Math.random() - 0.5) * 45,
      (Math.random() - 0.5) * 60,
    );
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  const field = new T.Points(
    g,
    new T.PointsMaterial({
      size: 0.044,
      transparent: true,
      opacity: 0.67,
      color: 0xc2f7ff,
    }),
  );
  scene.add(field);
  return field;
}
function light(scene) {
  scene.add(new T.HemisphereLight(0xf1fbff, 0xb9adca, 1.55));
  const sun = new T.DirectionalLight(0xfff4da, 2.5);
  sun.position.set(-3, 5, 4);
  scene.add(sun);
  const rim = new T.DirectionalLight(0x6cd4ff, 3);
  rim.position.set(1, 2, -4);
  scene.add(rim);
}
const layers = [
  [
    "地壳",
    "岩石构成的薄薄外壳。海洋下方的地壳往往比大陆地壳薄。模型放大了地壳厚度。",
  ],
  ["地幔", "深至约 2,900 千米，主要是固态岩石。在漫长时间里，它能缓慢流动。"],
  [
    "外核",
    "约 2,900 至 5,150 千米深。这里的液态金属在运动，参与产生地球磁场。",
  ],
  ["内核", "中心深约 6,371 千米。巨大的压力让这里的铁在高温下仍能保持固态。"],
];
function globeSection(model, earth) {
  const full = new T.Mesh(new T.SphereGeometry(2, 96, 64), earth.material);
  full.rotation.y = -Math.PI * 1.14;
  model.add(full);
  const cut = new T.Group();
  model.add(cut);
  const shell = new T.Mesh(
    new T.SphereGeometry(2, 120, 80, Math.PI, Math.PI * 1.5),
    earth.material,
  );
  cut.add(shell);
  const colors = [0xe6c194, 0xe34816, 0xff9e1c, 0xffef9e];
  const circles = [2, 1.92, 1.09, 0.38].map((r, i) => {
    const surface = new T.MeshBasicMaterial({
      side: T.DoubleSide,
      vertexColors: true,
    });
    for (let face = 0; face < 2; face++) {
      const geometry = new T.RingGeometry(
        [1.92, 1.09, 0.38, 0][i],
        r,
        80,
        18,
        -Math.PI / 2,
        Math.PI,
      );
      const points = geometry.attributes.position;
      const palette = [];
      for (let j = 0; j < points.count; j++) {
        const radius = Math.hypot(points.getX(j), points.getY(j));
        const brightness =
          0.74 + 0.12 * Math.sin(radius * 60) + Math.random() * 0.16;
        palette.push(
          ...new T.Color(colors[i])
            .multiplyScalar(brightness * (face ? 0.75 : 1.2))
            .toArray(),
        );
      }
      geometry.setAttribute("color", new T.Float32BufferAttribute(palette, 3));
      const disc = new T.Mesh(geometry, surface);
      disc.rotation.y = face ? -Math.PI / 2 : 0;
      cut.add(disc);
    }
    return surface;
  });
  cut.rotation.set(0.21, -0.34, 0.12);
  function layer(n) {
    full.visible = n < 0;
    cut.visible = n >= 0;
    model.rotation.set(0, 0, 0);
    circles.forEach((c, j) => c.color.setScalar(n === j ? 1.65 : 0.86));
    $("detail").textContent =
      n < 0
        ? "拖动地球，找到亚洲和太平洋。点击下方的地层名称，打开地球剖面。"
        : layers[n][1];
    document
      .querySelectorAll("[data-layer]")
      .forEach((b) => b.classList.toggle("active", +b.dataset.layer === n));
  }
  return layer;
}
const modelNames = {
  core: "从地表到地心",
  bones: "恐龙骨架复原",
  crystal: "水晶实验室",
  tower: "木塔拆解台",
  launch: "发射控制室",
  elephant: "观察非洲象",
  turtle: "观察绿海龟",
};
const tools = {
  bones: "拼合骨架",
  crystal: "分开晶簇",
  tower: "分层拆解",
  launch: "点火发射",
  elephant: "观察扇耳",
  turtle: "观察划水",
};
export function laboratory(
  kind,
  { show, save, earth, construct, rooms, current },
) {
  const cut = kind === "core";
  const actions = cut
    ? ["完整地球", ...layers.map((l) => l[0])]
        .map(
          (l, i) => '<button data-layer="' + (i - 1) + '">' + l + "</button>",
        )
        .join("")
    : '<button class="primary" id="play">' + tools[kind] + "</button>";
  show(
    modelNames[kind],
    '<div class="feature" id="lab"><div class="value">拖动旋转 · 滚轮或双指缩放</div></div><div class="row activities">' +
      actions +
      '<button id="reset">复位</button></div><p id="detail" class="statement"></p><div class="row"><button data-explain>本馆挑战 · 集章</button><button id="keep">收藏模型</button></div>',
  );
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.05, 100);
  const pivot = new T.Group(),
    model = new T.Group();
  scene.add(pivot);
  pivot.add(model);
  light(scene);
  const field = stars(scene);
  let spread = 0,
    active = false,
    start = 0,
    elapsed = 0;
  let select;
  if (cut) {
    select = globeSection(model, earth);
    select(0);
  } else {
    construct(model);
    $("detail").textContent = rooms[current][4];
  }
  const bounds = new T.Box3().setFromObject(model),
    size = bounds.getSize(new T.Vector3());
  model.position.sub(bounds.getCenter(new T.Vector3()));
  const side = kind === "bones";
  pivot.rotation.y = side ? 1.37 : cut ? 0 : 0.44;
  const aspect = $("lab").clientWidth / $("lab").clientHeight;
  const span = Math.max(size.y, (side ? size.z : size.x) / aspect);
  const distance = span * (kind === "tower" ? 2.65 : 1.98);
  camera.position.set(0, side ? 0.5 : cut ? 0 : 1, distance);
  const pieces = model.children.map((mesh) => ({
    mesh,
    base: mesh.position.clone(),
  }));
  const fire = new T.Group();
  if (kind === "launch") {
    for (let i = 0; i < 2; i++) {
      const flame = new T.Mesh(
        new T.ConeGeometry(0.45 - i * 0.21, 2 + i, 32),
        new T.MeshBasicMaterial({
          color: i ? 0xffefc9 : 0xff7a17,
          transparent: true,
          opacity: 0.86,
        }),
      );
      flame.rotation.x = Math.PI;
      flame.position.y = -1 - i * 0.45;
      fire.add(flame);
    }
    model.add(fire);
    fire.visible = false;
  }
  const initialY = model.position.y;
  const canvas = viewport(scene, camera, (t) => {
    elapsed = t;
    field.rotation.y = t * 0.008;
    controls.update();
    const passed = t - start;
    const progress = active ? Math.min(1, passed * 0.75) : 0;
    spread += (progress - spread) * 0.1;
    if (kind === "launch") {
      fire.visible = active;
      fire.scale.y = 1 + 0.1 * Math.sin(t * 36);
      model.position.y =
        initialY + (active ? Math.min(18, passed * passed * 0.72) : 0);
      camera.position.y += model.position.y - initialY - controls.target.y;
      controls.target.y = model.position.y - initialY;
      if (active)
        $("detail").textContent =
          passed < 2
            ? "点火！向下喷出气体，火箭获得向上的推力。"
            : passed < 5
              ? "助推器分离。减轻质量后，相同推力能带来更大的加速度。"
              : "完成模拟升空！试试拖动视角，从下方观察喷口。";
    }
    pieces.forEach(({ mesh, base }, i) => {
      if (kind === "tower") mesh.position.y = base.y + (i - 2) * 0.65 * spread;
      if (kind === "bones")
        mesh.position.y = base.y + (1 - spread) * 0.65 * Math.sin(i * 7.53);
      if (kind === "crystal") {
        mesh.position.x = base.x * (1 + spread);
        mesh.position.z = base.z * (1 + spread);
      }
      if (kind === "elephant" && [2, 6].includes(i))
        mesh.rotation.y =
          (i === 2 ? -1 : 1) * (0.2 + Math.sin(t * 5) * 0.36) * spread;
      if (kind === "turtle" && [5, 8].includes(i))
        mesh.rotation.z = (i === 5 ? -1 : 1) * Math.sin(t * 4) * 0.56 * spread;
      if (kind === "launch" && mesh.isGroup) {
        mesh.visible = !active || passed < 4;
        mesh.position.y =
          base.y - (active ? Math.max(0, passed - 2) ** 2 * 3 : 0);
        mesh.position.x =
          (active ? Math.max(0, passed - 2) : 0) * (i % 2 ? 1 : -1);
      }
    });
  });
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;

  controls.enableDamping = true;
  controls.minDistance = distance * 0.48;
  controls.maxDistance = distance * 2;
  function reset() {
    controls.reset();
    active = false;
    spread = 0;
    if (cut) select(-1);
    else {
      $("play").textContent = tools[kind];
      $("detail").textContent = rooms[current][4];
    }
  }
  $("reset").onclick = reset;
  const collect = () => {
    save(modelNames[kind]);
    $("keep").textContent = "已收藏 ✓";
  };
  $("keep").onclick = collect;
  if (cut) collect();
  if (cut)
    document.querySelectorAll("[data-layer]").forEach(
      (b) =>
        (b.onclick = () => {
          controls.reset();
          select(+b.dataset.layer);
          collect();
        }),
    );
  else
    $("play").onclick = () => {
      if (active) {
        reset();
        return;
      }
      start = elapsed;
      active = true;
      if (kind === "launch") save("火箭升空");
      collect();
      $("play").textContent = "还原模型";
    };
  return () => {
    controls.dispose();
    scene.traverse((o) => {
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.material && o.material !== earth.material) o.material.dispose();
    });
  };
}
