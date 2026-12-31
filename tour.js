import {viewportWidth,viewportHeight,logicalPoint} from "./orientation.js";
import atrium from "./atrium.webp";
import past from "./past.webp";
import life from "./life.webp";
import ocean from "./whale.webp";
import ages from "./ages.webp";

// Background coordinates are shared by the exhibition, thumbnails and photographs.
const images = [atrium, past, past, past, past, life, life, ocean, life, life];
const quadrants = [-1, 0, 1, 2, 3, 0, 1, -1, 2, 3];
export function scenery(i) {
  const q = quadrants[i];
  return q < 0
    ? "url(" + images[i] + ") center / cover"
    : "url(" +
        images[i] +
        ") " +
        (q % 2) * 100 +
        "% " +
        (q > 1 ? 100 : 0) +
        "% / 201% 201%";
}
export function paintScene(el, i) {
  el.style.background = scenery(i);
}
const names = [
  "大厅",
  "地球历史",
  "矿物宝石",
  "人类文明",
  "科技未来",
  "自然生命",
  "深海世界",
  "海洋咖啡",
  "图书馆",
  "生态花园",
];
// Title, focal point, action or field note, and a question for the family.
export const sites = [
  [
    ["恐龙峡谷", 14, 40, 1],
    ["进入地球内部", 50, 55, "core"],
    ["深海潜航", 86, 41, "dive"],
    ["砗磲", 68, 74, "clam"],
    ["高分四号", 40, 26, "gf4"],
  ],
  [
    ["复原恐龙", 21, 44, "bones"],
    ["穿越 46 亿年", 63, 49, "time"],
    ["化石发掘", 88, 36, "fossil"],
  ],
  [
    ["紫晶洞", 17, 41, "crystal"],
    [
      "自然金",
      52,
      52,
      "黄金可以在自然界以金属单质存在。它能被锤成薄片，黄铁矿受力时则容易碎裂。",
      "如果只看颜色，你能区分这两种矿物吗？",
    ],
    [
      "水晶柱",
      84,
      40,
      "石英晶体的柱面常有六个面。晶体生长时，如果遇到相邻的晶体，外形就可能不完整。",
      "找找哪两根晶柱最先碰到一起。",
    ],
  ],
  [
    [
      "三足鼎",
      16,
      43,
      "鼎能架在火上烹煮食物，也曾用于礼仪。三只脚同时着地时能形成稳定的支撑面。",
      "找三支笔和一块硬纸板，试试把支点排成直线会怎样。",
    ],
    ["拆解楼阁", 52, 53, "tower"],
    [
      "狮身人面像",
      85,
      42,
      "古埃及吉萨的狮身人面像由当地石灰岩雕成。这里的模型把狮身人面像和东方木塔放在同一间展厅。",
      "石材受风沙磨蚀，木材受潮腐朽。你会怎样保护这两件展品？",
    ],
  ],
  [
    ["火箭发射", 19, 48, "launch"],
    [
      "月球车",
      49,
      61,
      "月面没有铺好的道路。独立悬挂和带纹路的车轮能帮助探测车跨过石块，在松软的月壤上行驶。",
      "如果车轮陷进沙里，猛加速会有什么后果？",
    ],
    [
      "太空服",
      85,
      47,
      "太空服为航天员维持气压、提供氧气，还能排出二氧化碳和身体产生的热量。",
      "为什么航天员做体力活时也需要冷却系统？",
    ],
  ],
  [
    ["非洲象", 22, 45, "elephant"],
    [
      "斑马识别",
      52,
      59,
      "每匹斑马都有独特的条纹组合。研究者可以用不同时刻拍到的照片识别同一匹斑马。",
      "如果两台相机拍的是不同侧面，你还能直接比对条纹吗？",
    ],
    [
      "长颈鹿",
      86,
      35,
      "长颈鹿和人通常都有七块颈椎。长颈鹿单块颈椎的长度远超过人。",
      "去恐龙峡谷看看，长颈恐龙的脖子还有什么不同？",
    ],
  ],
  [
    [
      "鲸鲨",
      23,
      26,
      "鲸鲨是鱼。它用鳃呼吸，张开大嘴过滤水中的浮游生物和小鱼。身上的斑点还能用来识别个体。",
      "和咖啡厅的座头鲸相比，谁必须回到水面换气？",
    ],
    ["驾驶潜水艇", 51, 56, "dive"],
    ["绿海龟", 84, 35, "turtle"],
    ["活体砗磲", 66, 74, "livingClam"],
  ],
  [
    ["座头鲸", 40, 34, "exhibit"],
    ["窗边入座", 56, 65, "cafe"],
    ["找咖啡师", 87, 49, "staff"],
  ],
  [
    ["雨林手册", 19, 62, "exhibit"],
    ["旋转地球仪", 55, 52, "core"],
    ["我的自然图鉴", 84, 36, "collection"],
  ],
  [
    [
      "木兰花",
      18,
      34,
      "木兰的花会吸引甲虫等传粉者。观察花时，可以从花瓣的形状、花粉的位置和来访的昆虫找线索。",
      "为什么同一棵树要在不同时间观察好几次？",
    ],
    ["水的旅行", 46, 55, "exhibit"],
    [
      "池畔白鹭",
      84,
      60,
      "长腿让白鹭能在浅水里行走。它常常静静等候，等小鱼靠近后迅速伸颈捕食。",
      "观察它的腿和喙，猜猜哪里最适合它觅食。",
    ],
    ["洛阳牡丹", 24, 72, "peony"],
    ["蝴蝶兰", 68, 32, "orchid"],
    ["组培室", 65, 82, "cultureRoom"],
  ],
];
export function createGallery({ getRoom, go, action, icon, staff }) {
  const $ = (id) => document.getElementById(id);
  const stage = $("gallery"),
    picture = $("picture"),
    trail = $("trail");
  let zoom = 1,
    left = 0,
    top = 0,
    width = 0,
    height = 0,
    drag = null,
    moved = false;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  function transform() {
    left = clamp(left, Math.min(0, viewportWidth() - width), 0);
    top = clamp(top, Math.min(0, viewportHeight() - height), 0);
    picture.style.transform = "translate3d(" + left + "px," + top + "px,0)";
    const points = sites[getRoom()];
    $("panLeft").hidden =
      left + (width * points[0][1]) / 100 >= 45 || left >= -1;
    $("panRight").hidden =
      left + (width * points[2][1]) / 100 <= viewportWidth() - 45 ||
      left + width <= viewportWidth() + 1;
  }
  function pan(direction) {
    const centers = sites[getRoom()].map(
      ([, x]) => viewportWidth() / 2 - (width * x) / 100,
    );
    left =
      direction < 0
        ? (centers.findLast((x) => x > left + 10) ?? 0)
        : (centers.find((x) => x < left - 10) ?? viewportWidth() - width);
    transform();
  }
  $("panLeft").onclick = () => pan(-1);
  $("panRight").onclick = () => pan(1);
  function layout() {
    const aspect = quadrants[getRoom()] < 0 ? 16 / 9 : 1.6;
    height = Math.max(viewportHeight(), viewportWidth() / aspect) * zoom;
    width = height * aspect;
    picture.style.width = width + "px";
    picture.style.height = height + "px";
    left = (viewportWidth() - width) * 0.5;
    top = (viewportHeight() - height) * 0.45;
    transform();
  }
  function render() {
    const room = getRoom();
    zoom = 1;
    layout();
    if (viewportWidth() < viewportHeight()) {
      left = viewportWidth() * 0.5 - (width * sites[room][1][1]) / 100;
      transform();
    }
    paintScene($("artwork"), room);
    $("artwork").animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 420 });
    $("places").replaceChildren();
    sites[room].forEach(([title, x, y], index) => {
      const b = document.createElement("button");
      b.className = "spot" + (index === 1 ? " main" : "");
      b.style.left = x + "%";
      b.style.top = y + "%";
      b.innerHTML = "<i></i><b>" + title + icon("arrow") + "</b>";
      b.onclick = () => {
        if (!moved) action(index);
      };
      $("places").append(b);
    });
    $("host").innerHTML =
      icon("person") + staff[room].role + " · " + staff[room].name;
    [...trail.children].forEach((b, j) =>
      b.setAttribute("aria-current", j === room),
    );
    const active = trail.children[room];
    trail.scrollLeft =
      active.offsetLeft -
      trail.offsetLeft -
      (trail.clientWidth - active.offsetWidth) / 2;
  }
  names.forEach((name, j) => {
    const b = document.createElement("button");
    b.innerHTML = '<div class="thumb"></div><span>' + name + "</span>";
    paintScene(b.firstChild, j);
    b.onclick = () => go(j);
    trail.append(b);
  });
  trail.onwheel = (e) => {
    trail.scrollLeft += e.deltaY;
  };
  stage.onpointerdown = (e) => {
    const point=logicalPoint(e);
    drag = { id: e.pointerId, x: point.x, y: point.y, left, top };
    moved = false;
    if (!e.target.closest("button")) stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const point=logicalPoint(e);
    const dx = point.x - drag.x,dy=point.y-drag.y;
    if (Math.hypot(dx, dy) > 5) moved = true;
    if (!moved) return;
    stage.setPointerCapture(e.pointerId);
    left = drag.left + dx;
    top = drag.top + dy;
    transform();
  };
  stage.onpointerup = stage.onpointercancel = () => {
    drag = null;
    setTimeout(() => {
      moved = false;
    }, 100);
  };
  stage.onwheel = (e) => {
    const point=logicalPoint(e);
    const x=(point.x-left)/width,y=(point.y-top)/height;
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.001), 1, 2.5);
    layout();
    left=point.x-x*width;
    top=point.y-y*height;
    transform();
  };
  window.addEventListener("resize", layout);
  async function photo() {
    const i = getRoom(),
      q = quadrants[i];
    const img = new Image();
    img.src = images[i];
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width / (q < 0 ? 1 : 2);
    canvas.height = img.height / (q < 0 ? 1 : 2);
    const c = canvas.getContext("2d");
    c.drawImage(
      img,
      q < 0 ? 0 : -(q % 2) * canvas.width,
      q < 0 || q < 2 ? 0 : -canvas.height,
    );
    c.fillStyle = "#061618b8";
    c.fillRect(0, canvas.height - 51, canvas.width, 51);
    c.fillStyle = "#ffe4ae";
    c.font = '20px "Songti SC",serif';
    c.fillText("地球自然博物馆   /   " + names[i], 23, canvas.height - 18);
    const a = document.createElement("a");
    a.download = names[i] + ".jpg";
    a.href = canvas.toDataURL("image/jpeg", 0.97);
    a.click();
  }
  return { render, photo };
}

const epochs = [
  [
    "约 46 亿年前",
    "熔融的地球",
    "尘埃和岩块碰撞聚集。撞击释放热量，较重的金属向中心下沉。",
  ],
  ["约 40 亿年前", "原始海洋", "地表逐渐冷却，水蒸气凝结，液态水在低处汇集。"],
  [
    "约 5.2 亿年前",
    "寒武纪海洋",
    "你能找到海底的三叶虫和上方游动的奇虾吗？这时候陆地上还没有森林。",
  ],
  [
    "约 1.5 亿年前",
    "侏罗纪森林",
    "长颈恐龙在蕨类和针叶树间取食。今天的鸟类来自另一支兽脚类恐龙。",
  ],
  ["约 2 万年前", "冰期草原", "猛犸象的浓密体毛和小耳朵有助于减少热量散失。"],
  ["今天", "人类的灯火", "城市只占很小一部分地表，但在夜晚从太空就能看见。"],
];
export function timeline(show, save) {
  show(
    "地球的 46 亿年",
    '<div class="feature"><div class="age"></div><div class="value"></div><div class="instrument"></div></div><input id="year" type="range" min="0" max="5" value="0" aria-label="地质时代"><div class="row"><button id="before">上一站</button><button id="after" class="primary">下一站</button><small>拖动时间轴 · 六个代表时刻，间隔不等</small></div><p id="epoch"></p><div class="row"><button data-dig>挖掘化石</button><button data-explain>恐龙挑战</button></div>',
  );
  const range = document.getElementById("year"),
    area = document.querySelector(".feature");
  function update() {
    const n = +range.value,
      [date, title, note] = epochs[n];
    area.querySelector(".age").style.background =
      "url(" +
      ages +
      ") " +
      (n % 2) * 100 +
      "% " +
      Math.floor(n / 2) * 50 +
      "% / 201% 302%";
    area.querySelector(".value").textContent = date;
    area.querySelector(".instrument").textContent = title;
    document.getElementById("epoch").textContent = note;
    document.getElementById("before").disabled = n === 0;
    document.getElementById("after").disabled = n === 5;
    save(title);
  }
  range.oninput = update;
  document.getElementById("before").onclick = () => {
    range.stepDown();
    update();
  };
  document.getElementById("after").onclick = () => {
    range.stepUp();
    update();
  };
  update();
}
