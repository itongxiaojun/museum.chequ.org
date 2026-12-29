import slab from "./fossils.webp";
const $ = (id) => document.getElementById(id);
export function excavate(show, save) {
  show(
    "化石发掘场",
    `<p>拖动刷子清理砂土，找出三件标本。它们来自不同年代，这里并排放在教学盘里。</p><div class="feature" id="slab" style="height:auto;aspect-ratio:2;cursor:crosshair"><canvas id="dust" width="900" height="450"></canvas></div><div class="row activities"><button id="size">换细刷</button><button id="sweep">轻扫一遍</button><b id="progress">已发现 0 / 3</b></div><p class="statement" id="discovery">试着从岩层露出的纹路刷起。</p><div class="row"><button data-lab="0">拼合恐龙骨架</button><button data-lab="1">前往时间长廊</button></div>`,
  );
  $("slab").style.background = "url(" + slab + ") center / cover";
  const fossils = [
    [
      130,
      219,
      117,
      185,
      "三叶虫",
      "仔细看背甲中间的隆起和两侧的叶片。三叶虫的名字就来自这纵向的三部分。",
    ],
    [
      400,
      225,
      142,
      174,
      "菊石",
      "螺旋外壳里分布着许多小室。菊石和今天的鱿鱼一样，都属于头足类。",
    ],
    [
      720,
      202,
      144,
      93,
      "鱼化石",
      "沿着脊柱找到头骨与尾鳍。平行的细线里，有些是支撑鱼鳍的鳍条。",
    ],
  ];
  const canvas = $("dust"),
    ctx = canvas.getContext("2d", { willReadFrequently: true });
  const dust = ctx.createImageData(900, 450);
  for (let y = 0; y < 450; y++)
    for (let x = 0; x < 900; x++) {
      const k = 4 * (y * 900 + x);
      const value =
        117 +
        Math.random() * 56 +
        13 * Math.sin(y * 0.15 + Math.cos(x * 0.021) * 2) +
        8 * Math.cos(x * 0.018 + y * 0.04);
      dust.data.set([value, value * 0.67, value * 0.41, 245], k);
    }
  ctx.putImageData(dust, 0, 0);
  ctx.globalCompositeOperation = "destination-out";
  function brush(x, y, r) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.64, "#ffffffea");
    g.addColorStop(1, "#fff0");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (const [x, y] of fossils) brush(x, y, 27);
  const found = new Set();
  function check() {
    const data = ctx.getImageData(0, 0, 900, 450).data;
    let message = [];
    for (const [x, y, w, h, title, detail] of fossils) {
      if (found.has(title)) continue;
      let exposed = 0,
        total = 0;
      for (let a = -w; a <= w; a += 13)
        for (let b = -h; b <= h; b += 13) {
          if ((a / w) ** 2 + (b / h) ** 2 > 1) continue;
          total++;
          if (data[4 * ((y + b) * 900 + x + a) + 3] < 100) exposed++;
        }
      if (exposed / total > 0.57) {
        found.add(title);
        save(title);
        message.push(title + " · " + detail);
        brush(x, y, 260);
      }
    }
    $("progress").textContent = "已发现 " + found.size + " / 3";
    if (message.length) $("discovery").textContent = message.join(" ");
    if (found.size === 3) {
      ctx.clearRect(0, 0, 900, 450);
      $("progress").textContent = "三件化石已收入图鉴";
      $("sweep").disabled = true;
    }
  }
  let radius = 64,
    prev = null;
  function stroke(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * 900) / rect.width,
      y = ((e.clientY - rect.top) * 450) / rect.height;
    const steps = prev ? Math.ceil(Math.hypot(prev.x - x, prev.y - y) / 12) : 0;
    for (let j = 0; j < steps; j++)
      brush(
        prev.x + ((x - prev.x) * j) / steps,
        prev.y + ((y - prev.y) * j) / steps,
        radius,
      );
    brush(x, y, radius);
    prev = { x, y };
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    stroke(e);
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) stroke(e);
  };
  canvas.onlostpointercapture = () => {
    prev = null;
    check();
  };
  $("size").onclick = () => {
    radius = radius === 64 ? 34 : 64;
    $("size").textContent = radius === 64 ? "换细刷" : "换宽刷";
  };
  let row = 0;
  $("sweep").onclick = () => {
    for (let x = 0; x < 900; x += 38) brush(x, 80 + row * 75, 60);
    row = (row + 1) % 5;
    check();
  };
}
