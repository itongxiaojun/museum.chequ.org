const $ = (id) => document.getElementById(id);
const tau = Math.PI * 2;
const encounters = [
  [30, "绿海龟", "海龟会潜入水下觅食，也必须回到海面换气。"],
  [190, "鱼群", "阳光越来越弱，银亮的身体能反射周围微光。"],
  [450, "水母", "透明的身体不容易被发现。观察它怎样收缩伞体前进。"],
  [820, "灯笼鱼", "身体两侧成排的发光器，像夜航的小灯。"],
  [1340, "深海鮟鱇", "这条雌鱼头顶有发光的诱饵，能把猎物吸引到大嘴前。"],
  [
    2400,
    "热液喷口",
    "这里没有阳光。一些微生物利用化学反应获取能量，支撑周围的食物网。",
  ],
];
function ellipse(c, x, y, w, h, color, rotation = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, rotation, 0, tau);
  c.fill();
}
function line(c, points, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
}
function fish(c, t, kind) {
  const angler = kind === 4;
  c.save();
  c.scale(1, angler ? 1.3 : 1);
  c.fillStyle = angler ? "#442c40" : "#4b9dbc";
  c.beginPath();
  c.moveTo(-43, 0);
  c.lineTo(-76, -21);
  c.lineTo(-69, Math.sin(t * 6) * 5);
  c.lineTo(-75, 22);
  c.closePath();
  c.fill();
  const g = c.createLinearGradient(0, -35, 0, 30);
  g.addColorStop(0, angler ? "#ae7e62" : "#2d5681");
  g.addColorStop(0.52, angler ? "#4a3044" : "#77d1de");
  g.addColorStop(1, angler ? "#251d30" : "#d4edda");
  ellipse(c, 0, 0, 58, angler ? 39 : 22, g);
  ellipse(c, -6, 6, 21, 6, "#225472", -0.44 + Math.sin(t * 6) * 0.13);
  ellipse(c, 34, -7, 6, 6, "#b9eddf");
  ellipse(c, 35, -7, 4, 4, "#081928");
  if (kind === 3)
    for (let i = -4; i < 4; i++)
      ellipse(c, i * 8, 15 - i * i * 0.23, 1.8, 1.8, "#d9ffff");
  if (angler) {
    c.strokeStyle = "#9a9784";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(1, -27);
    c.bezierCurveTo(-5, -72, 71, -75, 73, -39);
    c.stroke();
    c.shadowColor = "#77ffdc";
    c.shadowBlur = 24;
    ellipse(c, 73, -38, 7, 7, "#c4ffda");
    c.shadowBlur = 0;
    ellipse(c, 41, 14, 20, 9, "#170b17", -0.3);
    for (let j = 0; j < 6; j++)
      line(
        c,
        [
          [24 + j * 6, 10 - j],
          [28 + j * 6, 19 - j],
        ],
        "#e7d6ab",
        2,
      );
  }
  c.restore();
}
function animal(c, t, i) {
  if (i === 0) {
    ellipse(c, -14, 4, 58, 29, "#d0be7a");
    ellipse(c, -14, -6, 55, 30, "#345953");
    for (let j = 0; j < 5; j++)
      ellipse(c, -50 + j * 17, -10, 8, 14, "#72854d", -0.2);
    ellipse(c, 51, -7, 21, 13, "#91a553");
    ellipse(c, 60, -10, 3, 3, "#081925");
    ellipse(c, -62, 18, 23, 7, "#7f924d", -0.6);
    c.translate(19, 2);
    c.rotate(Math.sin(t * 2) * 0.62);
    ellipse(c, -23, 18, 42, 10, "#719b68", -0.69);
  } else if (i === 1) {
    for (let n = 0; n < 13; n++) {
      c.save();
      c.translate(Math.cos(n * 1.67) * 85, Math.sin(n * 4.5) * 40);
      c.scale(0.34, 0.34);
      fish(c, t + n, i);
      c.restore();
    }
  } else if (i === 2) {
    for (let j = -4; j <= 4; j++)
      line(
        c,
        Array.from({ length: 29 }, (_, k) => [
          j * 8 + Math.sin(k * 0.21 - t * 3 + j) * 6,
          k * 3 - 9,
        ]),
        "#c3edffac",
        1.8,
      );
    c.scale(0.9 + 0.1 * Math.cos(t * 4), 1);
    const g = c.createRadialGradient(0, -24, 5, 0, -20, 54);
    g.addColorStop(0, "#ffdec2");
    g.addColorStop(0.6, "#ce94ea94");
    g.addColorStop(1, "#98f6ff");
    c.beginPath();
    c.arc(0, -9, 49, Math.PI, tau);
    c.fillStyle = g;
    c.fill();
    ellipse(c, 0, -10, 49, 8, "#abe3ffe6");
  } else if (i === 5) {
    for (let j = 0; j < 3; j++) {
      const x = j * 50 - 50,
        y = j === 1 ? -25 : 17;
      for (let k = 0; k < 16; k++)
        ellipse(
          c,
          x + Math.sin(k * 0.7 + t) * 8,
          y - ((t * 28 + k * 5) % 82),
          13 + k,
          9,
          "#8b9ba322",
        );
      line(
        c,
        [
          [x, y],
          [x - 3, 34],
          [x + 3, 73],
        ],
        "#505460",
        32,
      );
      ellipse(c, x, y, 17, 5, "#a78b70");
      for (let k = 0; k < 4; k++)
        ellipse(
          c,
          x - 18 + k * 11,
          45 + Math.sin(k) * 6,
          8,
          15,
          "#858084",
          0.5,
        );
    }
    ellipse(c, 0, 75, 148, 18, "#3f4349");
  } else fish(c, t, i);
}
export function dive(show, save) {
  show(
    "深海潜航 · 海星号",
    '<div class="feature"><canvas id="sea"></canvas><div id="meter" class="value"></div><div class="instrument" id="sonar"></div></div><input id="depth" type="range" aria-label="目标深度（米）" min="0" max="2400" value="30" step="10"><div class="row"><button id="rise">上浮</button><button id="sink">下潜</button><button class="primary" id="scan">扫描目标</button><button data-explain>本馆挑战</button></div><p class="statement" id="log">拖动深度杆或按上下潜按钮。移动探照灯，点中生物就能记录它。</p>',
  );
  const canvas = $("sea"),
    c = canvas.getContext("2d"),
    range = $("depth");
  const found = new Set(),
    particles = Array.from({ length: 190 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
  let depth = 30,
    index = 0,
    x = 0,
    y = 0,
    aimX = 0.5,
    aimY = 0.5,
    last = performance.now(),
    running = true;
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  function frame(now) {
    if (!running || !canvas.isConnected) return;
    const t = now / 1000,
      dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    depth += clamp(range.value - depth, -dt * 470, dt * 470);
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (canvas.width !== w * 2 || canvas.height !== h * 2) {
      canvas.width = 2 * w;
      canvas.height = 2 * h;
    }
    c.setTransform(2, 0, 0, 2, 0, 0);
    const light = Math.exp(-depth / 350);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(
      0,
      "rgb(5," + (16 + 165 * light) + "," + (38 + 175 * light) + ")",
    );
    g.addColorStop(1, "#010813");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.save();
    c.globalAlpha = light * 0.13;
    for (let j = 0; j < 16; j++) {
      const a = (w * j) / 14 + Math.cos(t * 0.5 + j) * 8;
      c.fillStyle = "#8efaff";
      c.beginPath();
      c.moveTo(a, 0);
      c.lineTo(a + Math.sin(j) * 26, 0);
      c.lineTo(a - w * 0.22, h);
      c.lineTo(a - w * 0.29, h);
      c.fill();
    }
    c.restore();
    for (const [a, b, r] of particles)
      ellipse(
        c,
        ((a + t * 0.008) % 1) * w,
        ((b + 1 - ((t * 0.012) % 1) + depth * 0.002) % 1) * h,
        r * 1.7,
        r * 1.7,
        "#bdfafe69",
      );
    const glow = c.createRadialGradient(
      w * aimX,
      h * aimY,
      4,
      w * aimX,
      h * aimY,
      160,
    );
    glow.addColorStop(0, "#7ae4fb57");
    glow.addColorStop(1, "#78eafe00");
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    index = encounters.findIndex(([d]) => Math.abs(d - depth) < 68);
    x = w * (0.5 + Math.sin(t * 0.44) * 0.22);
    y = h * (0.48 + 0.1 * Math.sin(t * 0.9));
    if (index >= 0) {
      if (index === 5) {
        x = w * 0.5;
        y = h * 0.61;
      }
      const scale = Math.min(1.4, w / 380, h / 244);
      c.save();
      c.translate(x, y + (depth - encounters[index][0]) * h * 0.006);
      c.scale(scale, scale);
      animal(c, t, index);
      c.restore();
      y += (depth - encounters[index][0]) * h * 0.006;
    }
    const ax = w * aimX,
      ay = h * aimY;
    c.strokeStyle = "#acffecd9";
    c.lineWidth = 1;
    c.beginPath();
    c.arc(ax, ay, 38, 0, tau);
    c.stroke();
    for (let j = 0; j < 4; j++)
      line(
        c,
        [
          [
            ax + Math.cos((j * tau) / 4) * 31,
            ay + Math.sin((j * tau) / 4) * 31,
          ],
          [
            ax + Math.cos((j * tau) / 4) * 46,
            ay + Math.sin((j * tau) / 4) * 46,
          ],
        ],
        "#d3fff0",
        2,
      );
    $("meter").textContent =
      Math.round(depth) +
      " m   ·   约 " +
      (1 + depth / 10).toFixed(0) +
      " 个大气压";
    $("sonar").textContent =
      "已记录 " +
      found.size +
      " / 6　" +
      (index === -1
        ? "搜索中…"
        : found.has(index)
          ? encounters[index][1]
          : "发现目标");
    requestAnimationFrame(frame);
  }
  function scan() {
    if (index < 0) {
      $("log").textContent = "附近没有目标。用上浮或下潜按钮停靠下一个观测点。";
      return;
    }
    const [d, title, info] = encounters[index];
    found.add(index);
    save(title);
    $("log").textContent =
      (found.size === 6 ? "全部找到！ " : "") +
      title +
      " · " +
      d +
      " 米　" +
      info;
  }
  function aim(e) {
    const r = canvas.getBoundingClientRect();
    aimX = (e.clientX - r.left) / r.width;
    aimY = (e.clientY - r.top) / r.height;
  }
  canvas.onpointermove = aim;
  canvas.onpointerdown = (e) => {
    aim(e);
    if (
      Math.hypot(
        aimX * canvas.clientWidth - x,
        aimY * canvas.clientHeight - y,
      ) < 85
    )
      scan();
  };
  $("scan").onclick = scan;
  $("sink").onclick = () =>
    (range.value = encounters.find(([d]) => d > +range.value)?.[0] ?? 2400);
  $("rise").onclick = () =>
    (range.value = encounters.findLast(([d]) => d < +range.value)?.[0] ?? 30);
  requestAnimationFrame(frame);
  return () => (running = false);
}
