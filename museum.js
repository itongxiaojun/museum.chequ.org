import {compatLandscape,viewportWidth,viewportHeight,logicalPoint,elementPoint,updateCompatViewport,setCompatLandscape} from "./orientation.js";
import * as T from "three";
import { makeClam } from "./clam.js";
import { botanicalGame } from "./botany.js";
import { gf4Challenge } from "./satellite.js";
import { installClockSky } from "./sky.js";
import clamArt from "./clam-art.jpg";
import zebraOriginal from "./keke-zebra-original.png";
import clamSourcePhoto from "./xiaoyi-clam-photo.jpg";
import zebraSourcePhoto from "./keke-zebra-photo.jpg";
import { choices, sit } from "./cafe.js";
import { installWhale, shoal } from "./ocean.js";
import eraImage from "./ages.webp";
import { createGallery, paintScene, sites, timeline } from "./tour.js";
import { laboratory } from "./lab.js";
import { excavate } from "./fossils.js";
import { dive } from "./dive.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import earthURL from "./earth.jpg";
import cloudURL from "./clouds.png";
import normalURL from "./normal.jpg";
import atlasURL from "./murals.png";

const $ = (id) => document.getElementById(id);
const pi = Math.PI,
  v = (...coords) => new T.Vector3(...coords);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(55, 1, 0.05, 130);
const renderer = new T.WebGLRenderer({ canvas: $("view"), antialias: true });
renderer.setClearColor(0xbde3ed);
const hemi = new T.HemisphereLight(0xfff6e7, 0xe1c4a4, 1.8);
const sun = new T.DirectionalLight(0xfff1cd, 2.2);
sun.position.set(-12, 24, 9);
scene.add(hemi, sun);
const shine = new T.DirectionalLight(0xcceeff, 1.3);
shine.position.set(8, 7, -12);
scene.add(shine);
// Report completed texture items rather than guessing a time-based percentage.
T.DefaultLoadingManager.onProgress = (_url, loaded, total) => {
  window.museumLoading?.("正在加载展馆素材 · " + loaded + "/" + total, 24 + 69*loaded/Math.max(1,total));
};
const loader = new T.TextureLoader();
function colorMap(url) {
  const map = loader.load(url);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
const atlas = colorMap(atlasURL);
const art = [];
const murals = [0, 1, 2, 5, 6, 3, 4, 7, 8, 8];
const image = new Image();
image.onload = () => {
  for (let i = 0; i < 9; i++) {
    const canvas = document.createElement("canvas");
    canvas.width = 504;
    canvas.height = 332;
    canvas
      .getContext("2d")
      .drawImage(
        image,
        (i % 3) * 512 + 4,
        Math.floor(i / 3) * 341 + 5,
        504,
        332,
        0,
        0,
        504,
        332,
      );
    art.push(canvas.toDataURL("image/jpeg", 0.93));
  }
};
image.src = atlasURL;
function paint(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
const clockSky=installClockSky(T,scene,paint);
function stone(base, tile = false) {
  const map = paint(512, 512, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = i % 2 ? "#54240705" : "#ffffff0c";
      ctx.fillRect(
        Math.random() * w,
        Math.random() * h,
        Math.random() * 16,
        Math.random() * 8,
      );
    }
    for (let i = 0; i < 60; i++) {
      ctx.strokeStyle = "#6f45140a";
      ctx.beginPath();
      let y = Math.random() * 1000;
      for (let x = 0; x < 520; x += 5) {
        y -= Math.random() * 10;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    if (tile) {
      ctx.strokeStyle = "#675338";
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, w, h);
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}
const flat = (color, options = {}) =>
  new T.MeshBasicMaterial({ color, ...options });
const lit = (color, options = {}) =>
  new T.MeshPhongMaterial({ color, ...options });
const ivory = lit(0xffffff, { map: stone("#d8c5a7") });
const buff = lit(0xb89b77),
  trim = lit(0xe9d7b9),
  bronze = lit(0x543c2c),
  gold = lit(0xd19b53, { specular: 0xffdc97, shininess: 26 });
const warm = flat(0xffe5a3),
  white = flat(0xfff9dc),
  ink = lit(0x143236),
  wood = lit(0x8d5031),
  leaf = lit(0x326949);
const unit = new T.BoxGeometry(),
  round = new T.SphereGeometry(1, 20, 14);
unit.userData.shared = true;
round.userData.shared = true;
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function mesh(parent, geo, mat, x, y, z) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function box(p, m, x, y, z, w, h, d) {
  const o = mesh(p, unit, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function ball(p, m, x, y, z, a, b = a, c = a) {
  const o = mesh(p, round, m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}
function cyl(p, m, x, y, z, r, h, top = r, n = 48) {
  return mesh(p, new T.CylinderGeometry(top, r, h, n), m, x, y, z);
}
function rod(p, m, a, b, r) {
  const delta = b.clone().sub(a),
    mid = a.clone().lerp(b, 0.5);
  const o = cyl(p, m, ...mid.toArray(), r, delta.length(), r, 10);
  o.quaternion.setFromUnitVectors(v(0, 1, 0), delta.normalize());
  return o;
}
function ring(p, m, x, y, z, r, t) {
  const o = mesh(p, new T.TorusGeometry(r, t, 8, 100), m, x, y, z);
  o.rotation.x = pi / 2;
  return o;
}
function picture(p, i, x, y, z, w, h) {
  const map = atlas.clone();
  map.repeat.set(0.326, 0.324);
  map.offset.set((i % 3) / 3 + 0.003, (2 - Math.floor(i / 3)) / 3 + 0.005);
  box(p, bronze, x, y, z - 0.09, w + 0.32, h + 0.32, 0.15);
  box(p, gold, x, y, z, w + 0.15, h + 0.15, 0.06);
  return mesh(
    p,
    new T.PlaneGeometry(w, h),
    flat(0xffffff, { map }),
    x,
    y,
    z + 0.04,
  );
}
// Mount the original artwork intact, with an archival mat and a physical frame.
function framedOriginal(p,url,w,h,title,enhance=false){
  const mat=flat(0xfff5e4);
  box(p,bronze,0,0,-.052,w+.46,h+.46,.14);
  box(p,gold,0,0,.024,w+.38,h+.38,.06);
  box(p,mat,0,0,.066,w+.26,h+.26,.025);
  const tex=colorMap(url);tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const artMaterial=flat(0xffffff,{map:tex});
  if(enhance){
    // Reversible display-only sharpening, never rewrite or synthesize the photograph.
    artMaterial.onBeforeCompile=(shader)=>{
      shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>", `
        #include <map_fragment>
        vec2 detailStep=vec2(3.0/2752.0,3.0/3669.0);
        vec3 neighbors=(texture2D(map,vMapUv+vec2(detailStep.x,0.0)).rgb+texture2D(map,vMapUv-vec2(detailStep.x,0.0)).rgb+texture2D(map,vMapUv+vec2(0.0,detailStep.y)).rgb+texture2D(map,vMapUv-vec2(0.0,detailStep.y)).rgb)*0.25;
        vec3 center=texture2D(map,vMapUv).rgb;
        diffuseColor.rgb=clamp(diffuseColor.rgb+clamp((center-neighbors)*0.85,vec3(-0.055),vec3(0.055)),0.0,1.0);
      `);
    };
    artMaterial.customProgramCacheKey=()=>"original-photo-gentle-detail-v1";
  }
  mesh(p,new T.PlaneGeometry(w,h),artMaterial,0,0,.084);
  print(p,title,0,-h/2-.37,.09,w+.66,.38);
}
function print(p, label, x, y, z, w, h, bg = "#123438") {
  const map = paint(1024, 256, (c, W, H) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "#c29c62";
    c.lineWidth = 5;
    c.strokeRect(12, 12, W - 24, H - 24);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#ffe7b6";
    c.font = 'bold 112px "Songti SC",serif';
    c.fillText(label, W / 2, H / 2 + 6, 940);
  });
  return mesh(p, new T.PlaneGeometry(w, h), flat(0xffffff, { map }), x, y, z);
}
const shadow = flat(0x241708, {
  transparent: true,
  depthWrite: false,
  opacity: 0.62,
  map: paint(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.5, "#ffffffaa");
    g.addColorStop(1, "#fff0");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  }),
});
function shade(p, x, z, w, d) {
  mesh(p, new T.PlaneGeometry(w, d), shadow, x, 0.025, z).rotation.x = -pi / 2;
}
// Batch the building by material, leaving movable exhibits separate.
function batch(root) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert(),
    sets = new Map();
  root.traverse((o) => {
    if (!o.isMesh || o.material.transparent) return;
    if (!sets.has(o.material)) sets.set(o.material, []);
    sets.get(o.material).push(o);
  });
  for (const [mat, objects] of sets) {
    if (objects.length < 2) continue;
    const parts = objects.map((o) => {
      const geo = o.geometry.index
        ? o.geometry.toNonIndexed()
        : o.geometry.clone();
      geo.applyMatrix4(
        new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld),
      );
      return geo;
    });
    const merged=mergeGeometries(parts);
    for(const part of parts)part.dispose();
    // If future geometry attributes differ, keep the original meshes rather than crashing.
    if(!merged)continue;
    for(const o of objects)o.removeFromParent();
    mesh(root, merged, mat, 0, 0, 0);
  }
}
const hall = group(scene);
const floorTex = stone("#b8a48c", true);
floorTex.repeat.set(22, 19);
const floor = mesh(
  hall,
  new T.PlaneGeometry(44, 38),
  lit(0xffffff, { map: floorTex }),
  0,
  0,
  5,
);
floor.rotation.x = -pi / 2;
floor.material.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `
 #include <map_fragment>
 vec2 tile = vMapUv - vec2(11.,9.5);
 vec2 skylight = abs(fract((tile + vec2(.25*tile.y,0.))/1.8)-.5);
 float shafts = 1.0-smoothstep(.35,.5,max(skylight.x,skylight.y));
 float light = 1.0-smoothstep(3.,10.,abs(tile.x));
 diffuseColor.rgb *= .42 + light*(.36+.38*shafts);`,
  );
};
const reflection = new Reflector(new T.PlaneGeometry(44, 38), {
  textureWidth: 640,
  textureHeight: 360,
  multisample: 0,
  color: 0x808080,
});
reflection.rotation.x = -pi / 2;
reflection.position.set(0, 0.01, 5);
reflection.material.transparent = true;
reflection.material.depthWrite = false;
reflection.material.fragmentShader = reflection.material.fragmentShader.replace(
  "#include <tonemapping_fragment>",
  "gl_FragColor.a=0.34;\n#include <tonemapping_fragment>",
);
scene.add(reflection);
const barriers = [];
function block(x, z, w, d) {
  barriers.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]);
}
function pillar(x, z) {
  box(hall, ivory, x, 7.5, z, 1.4, 15, 1.4);
  for (const [y, width, h, material] of [
    [0.35, 1.94, 0.7, bronze],
    [0.8, 1.7, 0.2, gold],
    [1.05, 1.52, 0.32, buff],
    [12.8, 1.6, 0.16, gold],
    [13.15, 1.76, 0.55, buff],
    [13.55, 2.1, 0.25, gold],
    [14.4, 2.4, 1.5, trim],
  ]) {
    box(hall, material, x, y, z, width, h, width);
  }
  for (const dx of [-0.58, 0.58])
    box(hall, gold, x + dx, 7, z + 0.701, 0.035, 11.5, 0.02);
  shade(hall, x, z, 5, 5);
  block(x, z, 2, 2);
}
for (const side of [-1, 1]) {
  for (const z of [-10, -2, 6, 14, 22]) pillar(side * 13, z);
  for (const x of [5, 5.18, 12, 12.25])
    box(hall, x % 1 ? gold : bronze, side * x, 0.014, 5, 0.06, 0.012, 38);
  for (const z of [-10, -2, 6, 14, 22]) {
    box(hall, trim, side * 17.5, 13.9, z, 9, 1, 1.6);
    box(hall, gold, side * 17.5, 13.38, z, 9, 0.09, 1.2);
  }
  box(hall, bronze, side * 13, 14, 5, 2, 1.2, 38);
  box(hall, warm, side * 12, 13.9, 5, 0.06, 0.12, 38);
  for (const x of [14, 18, 21])
    box(hall, gold, side * x, 14.8, 5, 0.2, 0.3, 38);
}
box(hall, ivory, 0, 7.5, -14.2, 44, 15, 0.4);

box(hall, trim, 0, 15.2, 5, 44, 0.4, 38);
box(hall, flat(0xe1f5ff), 0, 14.98, 5, 24, 0.03, 38);
for (let x = -12; x <= 12; x += 3) {
  box(hall, bronze, x, 14.72, 5, 0.28, 0.55, 38);
  box(hall, gold, x, 14.42, 5, 0.13, 0.05, 38);
}
for (let z = -14; z <= 24; z += 3) {
  box(hall, bronze, 0, 14.73, z, 24, 0.52, 0.23);
  box(hall, gold, 0, 14.44, z, 24, 0.05, 0.12);
  for (const s of [-1, 1])
    for (const x of [15.5, 19.5]) cyl(hall, white, s * x, 14.93, z, 0.26, 0.16);
}
{
  const wall = group(hall, 0, 0, -13.7);
  for (let x = -18; x <= 18; x += 6) {
    if (x === 0) continue;
    picture(wall, x > 0 ? 0 : 8, x, 9.8, 0, 5.4, 7.8);
    box(wall, bronze, x, 2.4, 0, 5.45, 4.8, 0.2);
    for (let j = -2; j <= 2; j++)
      box(wall, gold, x + j, 2.4, 0.12, 0.035, 4.8, 0.04);
  }
  box(wall, ink, 0, 7, 0, 5.8, 14, 0.1);
  for (let j = -6; j <= 6; j++)
    box(wall, gold, j * 0.42, 7, 0.12, 0.05, 14, 0.06);
  print(wall, "地 球 自 然 博 物 馆", 0, 4, 0.2, 5.7, 1.2);
}
box(hall, buff, 0, 4.65, -12.38, 44, 0.7, 3.24);
box(hall, gold, 0, 4.4, -10.72, 44, 0.09, 0.1);
box(hall, warm, 0, 4.26, -10.76, 44, 0.1, 0.1);
for (const s of [-1, 1]) {
  const x = 8 * s;
  for (let i = 0; i < 25; i++) {
    const h = (i + 1) * 0.2;
    box(hall, trim, x, h / 2, -1.2 - i * 0.4, 5, h, 0.4);
    box(hall, bronze, x, h - 0.035, -0.99 - i * 0.4, 5, 0.04, 0.035);
  }
  for (const edge of [x - 2.5, x + 2.5]) {
    rod(hall, bronze, v(edge, 0.13, -1), v(edge, 5, -11), 0.22);
    rod(hall, gold, v(edge, 1.25, -1), v(edge, 6.1, -11), 0.085);
    for (let j = 0; j <= 10; j++)
      cyl(hall, bronze, edge, 0.65 + j * 0.49, -1 - j, 0.045, 1.1);
  }
  for (const [a, b] of [
    [0, 5.5],
    [10.5, 22],
  ]) {
    box(hall, gold, (s * (a + b)) / 2, 6, -10.82, b - a, 0.1, 0.1);
    for (let j = a; j <= b; j += 0.5)
      box(hall, bronze, s * j, 5.5, -10.82, 0.045, 1, 0.045);
  }
}
function banner(s, label, en) {
  const map = paint(384, 1280, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 8; i++)
      grad.addColorStop(i / 8, i % 2 ? "#184348" : "#0d3036");
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#dcbc80";
    c.lineWidth = 3;
    c.strokeRect(16, 16, w - 32, h - 32);
    c.fillStyle = "#ffdfa2";
    c.textAlign = "center";
    c.font = 'bold 133px "Songti SC",serif';
    Array.from(label).forEach((t, i) => c.fillText(t, w / 2, 245 + 170 * i));
    c.font = "24px Georgia";
    c.fillText(en, w / 2, 885);
    for (let i = 0; i < 32; i++) {
      c.beginPath();
      c.lineWidth = 1.6;
      for (let j = 0; j < w; j += 3)
        c.lineTo(
          j,
          1030 + 6 * i + (Math.sin(j / 65 + i / 16) + Math.sin(j / 30)) * 32,
        );
      c.stroke();
    }
  });
  const cloth = flat(0xffffff, { map });
  for (const angle of [0, pi]) {
    const face = mesh(
      hall,
      new T.PlaneGeometry(2.28, 6.5),
      cloth,
      s * 8.4,
      9.25,
      3.5,
    );
    face.rotation.y = angle;
  }
  for (const y of [6, 12.5]) box(hall, gold, s * 8.4, y, 3.5, 2.55, 0.1, 0.1);
}
banner(-1, "地球历史", "EARTH HISTORY");
banner(1, "自然生命", "LIFE ON EARTH");
shade(hall, 0, 0, 15, 15);
for (const [r, y, h, m] of [
  [5, 0.1, 0.2, bronze],
  [4.95, 0.22, 0.05, warm],
  [4.8, 0.32, 0.16, gold],
  [4.68, 0.55, 0.34, ink],
  [4.7, 0.75, 0.06, warm],
  [4.6, 0.83, 0.1, bronze],
  [4.3, 0.9, 0.055, gold],
  [4.1, 0.94, 0.05, ink],
])
  cyl(hall, m, 0, y, 0, r, h, r, 100);
for (const r of [3, 3.4, 5.7, 6, 6.1, 7.4])
  ring(hall, r < 5 ? warm : gold, 0, r < 5 ? 1 : 0.02, 0, r, 0.029);
for (let j = 0; j < 120; j++) {
  const g = group(hall);
  g.rotation.y = (j * pi) / 60;
  box(g, bronze, 0, 0.02, 6.43, 0.04, 0.017, j % 5 ? 0.3 : 0.64);
}
// Buildable exhibit concept: a single lower-polar spindle and hidden motor.
// No unsupported shell or hanging physical moon. Engineering dimensions are illustrative.
const axisTilt = 0.33;
const groundBase = group(hall,0,0,-1.67);
cyl(groundBase,bronze,0,1.035,0,.91,.19,.76,48);
cyl(groundBase,ink,0,1.22,0,.58,.29,.44,48);
ring(groundBase,gold,0,1.13,0,.64,.035);
ring(groundBase,warm,0,1.08,0,.79,.019);
const fixedAxis = group(scene,0,6.1,0);
fixedAxis.rotation.x = axisTilt;
// The exposed spindle is aligned with the actual tilted axis of rotation.
rod(fixedAxis,bronze,v(0,-5.30,0),v(0,-4.53,0),.22);
rod(fixedAxis,gold,v(0,-5.00,0),v(0,-4.59,0),.205);
cyl(fixedAxis,ink,0,-4.83,0,.29,.25,.29,36);
ring(fixedAxis,gold,0,-4.72,0,.29,.028);
const globe = group(scene, 0, 6.1, 0);
const earth = mesh(
  globe,
  new T.SphereGeometry(4.62, 112, 80),
  lit(0xdffaff, {
    map: colorMap(earthURL),
    normalMap: loader.load(normalURL),
    normalScale: new T.Vector2(0.5, 0.5),
    specular: 0x102030,
    emissive: 0x092448,
    emissiveMap: colorMap(earthURL),
    emissiveIntensity: 2.7,
  }),
  0,
  0,
  0,
);
earth.rotation.y = -pi * 0.96;
globe.rotation.x = axisTilt;
earth.material.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <map_fragment>",
    `
 #include <map_fragment>
 float ocean = smoothstep(.005,.041,diffuseColor.b-diffuseColor.r);
 diffuseColor.rgb = mix(diffuseColor.rgb * 1.4, diffuseColor.rgb * vec3(1.3,2.9,3.8) + vec3(.002,.03,.095), ocean);`,
  );
};
const clouds = mesh(
  globe,
  new T.SphereGeometry(4.66, 96, 64),
  lit(0xffffff, {
    map: colorMap(cloudURL),
    transparent: true,
    opacity: 0.91,
    depthWrite: false,
  }),
  0,
  0,
  0,
);
clouds.rotation.y = earth.rotation.y;
mesh(
  globe,
  new T.SphereGeometry(4.69, 96, 64),
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader:
      "varying float rim; void main(){vec4 mv=modelViewMatrix*vec4(position,1.);rim=1.-max(0.,dot(normalMatrix*normal,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}",
    fragmentShader:
      "varying float rim;void main(){gl_FragColor=vec4(.23,.66,1.,pow(rim,2.)*.94);}",
  }),
  0,
  0,
  0,
);
const orbit = group(globe);
orbit.rotation.z = 0.31;
// The orbit animation belongs to the earlier virtual astronomy version;
// a physically grounded freestanding globe should not show a floating ring.
orbit.visible = false;
// Exhibit motion is deliberately sped up and not to astronomical scale.
ring(orbit, flat(0xffd891), 0, 0, 0, 5.85, 0.043);
const moonMap=paint(512,256,(c,w,h)=>{
  c.fillStyle="#c8c5be";c.fillRect(0,0,w,h);
  let seed=81;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  for(let i=0;i<1200;i++){
    const x=rand()*w,y=rand()*h,r=1+rand()*10;
    c.fillStyle=i%3?"#a49e9538":"#eeede444";
    c.beginPath();c.arc(x,y,r,0,2*pi);c.fill();
  }
  for(let i=0;i<46;i++){
    const x=rand()*w,y=rand()*h,r=3+rand()*12;
    c.fillStyle="#77746d";c.beginPath();c.arc(x,y,r,0,2*pi);c.fill();
    c.strokeStyle="#ddd9cc";c.lineWidth=1.7;c.beginPath();c.arc(x,y,r,0,2*pi);c.stroke();
  }
});
const moon=mesh(orbit,new T.SphereGeometry(.43,28,20),
  lit(0xffffff,{map:moonMap,shininess:5,emissive:0x171a19,emissiveIntensity:.5}),
  5.85,0,0);


// Gaofen-4 public civil Earth-observation exhibit; a stylized model, not an
// engineering replica. Radius and time are compressed for museum display.
const gfRail = group(globe);
const gfRailRadius = 6.22;
ring(gfRail,museumGold,0,.43,0,gfRailRadius,.018);
ring(gfRail,flat(0xcceaff),0,.416,0,gfRailRadius,.006);
// Suspended ring with transparent-looking slim ceiling rods; the moving
// scale model hangs from its carriage beneath the rail.
for(const angle of [0,2*pi/3,4*pi/3]){
  const local=v(gfRailRadius*Math.cos(angle),.43,gfRailRadius*Math.sin(angle));
  local.applyAxisAngle(v(1,0,0),axisTilt).add(v(0,6.1,0));
  rod(hall,trim,v(local.x,14.49,local.z),local,.012);
  ball(hall,museumGold,local.x,local.y,local.z,.034);
}
const gfOrbit=group(globe);
// The equirectangular map starts at -180°; Three sphere +X is Greenwich.
const nominalLongitude=105.6;
const gfPhase=pi/2+T.MathUtils.degToRad(nominalLongitude);
gfOrbit.rotation.y=earth.rotation.y+gfPhase; // educational nominal slot, not live telemetry
const gfSatellite=group(gfOrbit,0,-.02,gfRailRadius);
const foil=lit(0xcda45e,{shininess:38,specular:0xffe3b5});
const panelBlue=lit(0x123e83,{shininess:28,specular:0xa4cef5});
const aluminium=lit(0xd7dee2,{shininess:29});
box(gfSatellite,foil,0,0,0,.59,.56,.58);
box(gfSatellite,aluminium,0,.31,0,.62,.065,.62);
box(gfSatellite,ink,0,0,-.295,.34,.34,.08);
mesh(gfSatellite,new T.CylinderGeometry(.18,.18,.085,24),aluminium,0,0,-.36).rotation.x=pi/2;
mesh(gfSatellite,new T.CylinderGeometry(.132,.132,.045,24),flat(0x233c57),0,0,-.413).rotation.x=pi/2;
for(const side of [-1,1]){
  box(gfSatellite,aluminium,side*.54,0,0,.52,.05,.05);
  box(gfSatellite,aluminium,side*1.02,0,0,1.02,.53,.045);
  for(let col=0;col<5;col++)for(let row=0;row<3;row++)
    box(gfSatellite,panelBlue,side*(.61+col*.203),-.17+row*.17,-.031,.187,.152,.016);
}
rod(gfSatellite,aluminium,v(0,.30,0),v(0,.44,0),.035);
ball(gfSatellite,bronze,0,.46,0,.083,.065,.083);
const gfLabel=group(hall,0,.63,4.99);
print(gfLabel,"高分四号 · 互动挑战",0,0,0,3.9,.38);
print(gfLabel,"地球静止轨道 · 距地约36000公里",0,.31,.009,3.9,.23);
// A separate, visibly supported lunar track avoids collision with the GF-4 rail.
const lunarTrack=group(globe);
lunarTrack.rotation.z=.09;
const lunarRadius=7.65;
ring(lunarTrack,museumGold,0,.43,0,lunarRadius,.017);
ring(lunarTrack,flat(0xfff0ce),0,.417,0,lunarRadius,.006);
for(const angle of [pi/3,pi,5*pi/3]){
  const local=v(lunarRadius*Math.cos(angle),.43,lunarRadius*Math.sin(angle));
  local.applyAxisAngle(v(0,0,1),.09).applyAxisAngle(v(1,0,0),axisTilt).add(v(0,6.1,0));
  rod(hall,trim,v(local.x,14.49,local.z),local,.012);
  ball(hall,museumGold,local.x,local.y,local.z,.033);
}
const lunarOrbit=group(lunarTrack);
lunarOrbit.rotation.y=-.88;
lunarOrbit.add(moon);
moon.position.set(0,-.18,lunarRadius);
moon.scale.setScalar(1.27);
rod(lunarOrbit,aluminium,v(0,.32,lunarRadius),v(0,.43,lunarRadius),.034);
ball(lunarOrbit,bronze,0,.44,lunarRadius,.07);
print(gfLabel,"月球与卫星轨道 · 演示非等比例",0,-.26,.009,3.9,.22);
const rooms = [
  [
    "中央大厅",
    "Grand Hall",
    "蓝色星球",
    "从太空看，蓝色的海洋覆盖了地球表面约七成的面积。看看云层和大陆，你能找到中国吗？",
    "地球自转让各地轮流迎向太阳。地轴倾斜，加上地球绕太阳公转，让同一地点的日照长度和太阳高度随季节变化。",
    "地球上昼夜交替主要靠什么？",
    "自转",
    "公转",
  ],
  [
    "地球历史馆",
    "Earth History",
    "长颈恐龙骨架",
    "从头走到尾，数数颈部的一节节骨头。蜥脚类恐龙能伸出长脖子，够到远处的树叶。",
    "部分蜥脚类恐龙的椎骨内部有气腔，能在保持一定强度的同时减轻重量。这里展示的是简化骨架，科学家还会用足迹推测它们的步态。",
    "哪一种证据更适合估算恐龙的步幅？",
    "连续的脚印",
    "牙齿形状",
  ],
  [
    "矿物宝石馆",
    "Minerals",
    "紫水晶簇",
    "绕到侧面看看，晶柱有几条棱？紫水晶和透明的白水晶都属于石英。",
    "石英的主要成分是二氧化硅。规则排列的原子让晶体形成特定的外形，微量铁和天然辐射共同影响紫水晶的颜色。",
    "两块石英颜色不同，主要成分能相同吗？",
    "可以",
    "一定不同",
  ],
  [
    "人类文明馆",
    "Civilizations",
    "木构楼阁",
    "每一层向外伸出的屋檐都像一把伞，保护着下方的木柱和墙面。",
    "传统木构建筑常用榫卯连接构件。柱头上的斗拱可以逐层向外挑出，把屋顶的重量传给柱子。试着从屋顶往下追踪力的传递。",
    "斗拱通常把屋顶荷载传给哪里？",
    "柱子",
    "门窗",
  ],
  [
    "科技未来馆",
    "Future Lab",
    "运载火箭",
    "火箭把高速气体向后喷出，自己就向前加速。它甚至能在没有空气的太空中工作。",
    "火箭和喷出的气体交换动量。多级火箭抛掉耗尽燃料的部分，可以减少后续加速时需要携带的质量。",
    "火箭在真空中能加速吗？",
    "能",
    "必须有空气",
  ],
  [
    "自然生命馆",
    "Life on Earth",
    "非洲象",
    "大象用鼻子卷起树枝，也会把水吸进鼻子再喷到嘴里。看看它的大耳朵！",
    "象耳表面分布着许多血管。在环境温度合适时，扇动耳朵能增加空气流动，帮助血液散热。",
    "象耳扇动能帮助大象做什么？",
    "散热",
    "储水",
  ],
  [
    "深海世界馆",
    "Ocean Depths",
    "海龟与珊瑚礁",
    "海龟是爬行动物。它的前肢像两把大船桨，能在水中游很远，但它得回到水面呼吸。",
    "许多浅海造礁珊瑚与藻类共生。藻类利用光合作用提供营养，所以这样的珊瑚礁更常见于有阳光的浅海。",
    "海龟游到水面换气时用什么？",
    "肺",
    "鳃",
  ],
  [
    "海洋咖啡厅",
    "Ocean Café",
    "鲸鱼观景席",
    "在窗前坐一会儿，观察座头鲸的尾巴。鲸的尾鳍是水平的，游泳时主要上下摆动。",
    "鲸是哺乳动物，需要浮到水面换气。座头鲸用口中的鲸须板过滤小鱼和磷虾，长长的胸鳍帮助它转向。",
    "鲸游泳时尾鳍主要怎样摆动？",
    "上下摆动",
    "左右摆动",
  ],
  [
    "地球图书馆",
    "Earth Library",
    "雨林观察手册",
    "热带雨林就像一幢大楼。最上面的树冠能晒到阳光，下面的幼苗要在树叶间寻找光斑。",
    "大树倒下后形成的林窗能改变林下的光照、温度和湿度，给喜光的幼苗带来生长机会。你会怎样比较林窗和树荫下的幼苗？",
    "森林出现林窗时，地面通常会怎样？",
    "光照增加",
    "光照减少",
  ],
  [
    "地球生态花园",
    "Earth Garden",
    "喷泉与水循环",
    "看看喷泉顶端的小水滴。太阳加热水面，水蒸发后以看不见的水蒸气进入空气。",
    "潮湿的空气抬升降温后，水蒸气可以凝结成微小的水滴。云中水滴或冰晶长到一定大小时，可能成为降水。",
    "水变成水蒸气的过程叫做什么？",
    "蒸发",
    "凝结",
  ],
];
const advanced = [
  ["当北半球向太阳倾斜时，上海和悉尼哪里白昼更长？", "上海", "悉尼"],
  [
    "两种同样大小的椎骨，哪一种结构更有利于减轻长颈负担？",
    "内部有气腔",
    "内部完全致密",
  ],
  [
    "能凭紫色深浅判断两块石英的主要成分不同吗？",
    "还需要成分证据",
    "可以直接判断",
  ],
  ["若屋檐要挑得更远，最值得研究哪个构件的受力？", "柱头的斗拱", "窗格的花纹"],
  ["相同推力下，抛掉用尽的助推器后加速度怎样变化？", "增大", "减小"],
  ["比较扇耳对散热的影响，两组实验应保持哪一项相同？", "环境温度", "扇动频率"],
  [
    "海水长期变浑浊，哪一过程会最直接受到光照不足的影响？",
    "藻类光合作用",
    "海龟用肺呼吸",
  ],
  [
    "如果水中磷虾密度下降，鲸想获得相同食量通常要怎样做？",
    "过滤更多海水",
    "过滤更少海水",
  ],
  [
    "想检验光照对幼苗的影响，怎样分组更可靠？",
    "同种幼苗，改变光照",
    "同时改变树种和光照",
  ],
  ["湿空气上升后降温，云滴形成与哪一过程有关？", "水蒸气凝结", "液态水蒸发"],
];
const amethyst = [0x7a4baf, 0xab76cd, 0x704188, 0x9662ba].map((c) =>
  lit(c, { flatShading: true, specular: 0xffeaff }),
);
function crystals(p) {
  for (let i = 0; i < 27; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i) * 0.23,
      h = 2.4 - r * 1.1 + 0.4 * Math.sin(i * 35);
    const prism = group(p, Math.sin(a) * r, 0, Math.cos(a) * r);
    prism.rotation.z = -0.39 * prism.position.x;
    prism.rotation.x = 0.4 * prism.position.z;
    cyl(prism, amethyst[i % 4], 0, h / 2, 0, 0.245, h, 0.245, 6);
    cyl(prism, amethyst[i % 4], 0, h + 0.21, 0, 0.245, 0.42, 0, 6);
  }
}
function vessel(p) {
  const jade = lit(0x417065);
  cyl(p, jade, 0, 1.2, 0, 0.68, 1.14, 1.24);
  for (const y of [1.22, 1.38, 1.7, 1.85])
    ring(p, gold, 0, y, 0, 0.68 + (y - 0.63) * 0.5, 0.056);
  for (let i = 0; i < 24; i++) {
    const piece = group(p);
    piece.rotation.y = (i * pi) / 12;
    box(piece, gold, 0, 1.55, 1.14, 0.11, 0.2, 0.065);
    if (i % 8 === 0) cyl(piece, jade, 0, 0.42, 0.68, 0.15, 0.96, 0.24);
  }
  for (const s of [-1, 1]) {
    for (const z of [-0.34, 0.34]) box(p, jade, s, 2, z, 0.15, 0.7, 0.13);
    box(p, gold, s, 2.35, 0, 0.16, 0.12, 0.8);
  }
}
for (const s of [-1, 1]) {
  const stand = group(hall, s * 8, 0, 6);
  shade(stand, 0, 0, 7, 6);
  box(stand, bronze, 0, 0.45, 0, 3.75, 0.9, 3.15);
  box(stand, gold, 0, 0.94, 0, 3.8, 0.1, 3.2);
  box(stand, white, 0, 1.02, 0, 3.55, 0.06, 3);
  for (const x of [-1.8, 1.8])
    for (const z of [-1.5, 1.5])
      box(stand, gold, x, 2.82, z, 0.044, 3.6, 0.044);
  box(stand, bronze, 0, 4.65, 0, 3.8, 0.15, 3.2);
  box(stand, warm, 0, 4.55, 0, 3.55, 0.055, 3.05);
  box(
    stand,
    flat(0xc9f4ff, { transparent: true, opacity: 0.09, depthWrite: false }),
    0,
    2.8,
    0,
    3.6,
    3.5,
    3,
  );
  const specimen = group(stand, 0, 1.05, 0);
  if (s < 0) crystals(specimen);
  else vessel(specimen);
  print(stand, s < 0 ? "紫 水 晶 簇" : "青 铜 鼎", 0, 0.49, 1.59, 1.9, 0.48);
  block(s * 8, 6, 3.85, 3.2);
}
function skeleton(p) {
  const bone = lit(0xedd59e);
  const spine = [];
  for (let j = 0; j <= 34; j++) {
    const z = j * 0.32 - 5.4,
      y =
        1.88 +
        Math.tanh(z) * 0.29 +
        0.36 * Math.sin(z * 0.7) +
        Math.max(z - 1, 0) * 0.66 +
        Math.min(z + 2, 0) * 0.45;
    const pt = v(0, y, z);
    spine.push(pt);
    ball(p, bone, 0, y, z, 0.14, 0.14, 0.18);
    if (j) rod(p, bone, spine[j - 1], pt, 0.09);
    if (Math.abs(z) < 1.65) {
      const size = Math.sqrt(1 - (z * z) / 3);
      for (const s of [-1, 1]) {
        const curve = new T.CatmullRomCurve3([
          pt,
          v(s * 0.65 * size, y - 0.18, z),
          v(s * 0.78 * size, y - 0.65 * size, z - 0.14),
          v(s * 0.32 * size, y - 1.22 * size, z - 0.3),
        ]);
        mesh(p, new T.TubeGeometry(curve, 10, 0.053, 6), bone, 0, 0, 0);
      }
    }
  }
  const last = spine.at(-1);
  ball(p, bone, 0, last.y, last.z + 0.24, 0.26, 0.26, 0.54);
  for (const s of [-1, 1]) {
    ball(p, bronze, s * 0.23, last.y + 0.06, last.z + 0.19, 0.07);
    for (const z of [-1.16, 1.15]) {
      const hip = v(s * 0.53, z > 0 ? 1.95 : 1.56, z),
        knee = v(s * 0.65, 0.79, z + 0.18),
        foot = v(s * 0.65, 0.11, z);
      rod(p, bone, hip, knee, 0.17);
      rod(p, bone, knee, foot, 0.12);
      for (const point of [hip, knee, foot])
        ball(p, bone, ...point.toArray(), 0.21);
      ball(p, bone, s * 0.65, 0.1, z + 0.14, 0.23, 0.12, 0.37);
    }
  }
}
function pagoda(p) {
  for (let i = 0; i < 5; i++) {
    const level = group(p, 0, i * 0.95, 0),
      r = 1.67 - i * 0.18;
    cyl(level, wood, 0, 0.45, 0, r * 0.69, 0.9, r * 0.69, 8);
    for (let j = 0; j < 8; j++) {
      const side = group(level);
      side.rotation.y = (j * pi) / 4;
      box(side, gold, 0, 0.44, r * 0.65, 0.33, 0.52, 0.03);
      cyl(side, bronze, r * 0.34, 0.43, r * 0.69, 0.065, 0.9);
    }
    cyl(level, ink, 0, 1, 0, r, 0.56, r * 0.4, 8);
    cyl(level, gold, 0, 0.73, 0, r, 0.07, r, 8);
  }
  cyl(p, gold, 0, 5.4, 0, 0.22, 1, 0);
}
function rocket(p) {
  const red = lit(0xaa392a);
  cyl(p, trim, 0, 2.42, 0, 0.62, 4.35);
  cyl(p, red, 0, 5.23, 0, 0.62, 1.3, 0);
  for (const y of [1, 3.3, 4.37]) cyl(p, red, 0, y, 0, 0.635, 0.16);
  for (let i = 0; i < 4; i++) {
    const booster = group(p);
    booster.rotation.y = (i * pi) / 2;
    cyl(booster, trim, 0, 1.37, 0.9, 0.31, 2.3);
    cyl(booster, red, 0, 2.89, 0.9, 0.31, 0.78, 0);
    cyl(booster, bronze, 0, 0.15, 0.9, 0.3, 0.3, 0.2);
  }
}
function elephant(p) {
  const skin = lit(0x817770, { flatShading: true });
  ball(p, skin, 0, 1.96, -0.36, 1.15, 1.19, 1.73);
  ball(p, skin, 0, 2.33, 1.14, 0.85, 0.9, 0.85);
  for (const s of [-1, 1]) {
    ball(p, skin, s * 0.98, 2.35, 1, 0.78, 0.98, 0.2).rotation.z = s * 0.25;
    ball(p, ink, s * 0.46, 2.51, 1.83, 0.072);
    for (const z of [-1.25, 0.49])
      cyl(p, skin, s * 0.61, 0.72, z, 0.32, 1.46, 0.4);
    rod(p, trim, v(s * 0.39, 1.94, 1.66), v(s * 0.49, 1.38, 2.44), 0.095);
  }
  const trunk = new T.CatmullRomCurve3([
    v(0, 2.45, 1.78),
    v(0, 1.72, 2.14),
    v(0.09, 0.71, 2.23),
    v(0.35, 0.48, 2.6),
    v(0.42, 0.76, 2.83),
  ]);
  mesh(p, new T.TubeGeometry(trunk, 25, 0.184, 12), skin, 0, 0, 0);
}
function turtle(p) {
  ball(p, leaf, 0, 0, 0, 1.16, 0.56, 1.53);
  ball(p, buff, 0, -0.18, 0, 1.09, 0.39, 1.43);
  ball(p, leaf, 0, 0, 1.66, 0.45, 0.39, 0.58);
  for (const s of [-1, 1]) {
    ball(p, ink, s * 0.31, 0.12, 1.98, 0.08);
    for (const z of [-1, 0.68])
      ball(
        p,
        leaf,
        s * 1.24,
        -0.15,
        z,
        z > 0 ? 0.99 : 0.53,
        0.134,
        0.35,
      ).rotation.y = s * 0.56;
  }
  for (let i = 0; i < 6; i++)
    ball(
      p,
      lit(0x687439),
      0.54 * Math.sin((i * pi) / 3),
      0.44,
      0.75 * Math.cos((i * pi) / 3),
      0.33,
      0.085,
      0.44,
    );
}
const movers = [];
const spaces = [];
const aquatic = [];
let livingClam=null;
const clamBubbles=[];
const livingWalls=[];
let wallFishGeo,wallFishMat;
function animateOceanWall(gallery, side, roomId=6){
  if(!wallFishGeo){
    wallFishGeo=new T.PlaneGeometry(.70,.35);
    const fishMap=paint(128,64,(c)=>{
      const g=c.createLinearGradient(0,9,0,56);
      g.addColorStop(0,"#9fcdce");g.addColorStop(.48,"#e4dab4");g.addColorStop(1,"#628e9d");
      c.fillStyle=g;c.beginPath();c.ellipse(74,32,33,13,-.08,0,2*pi);c.fill();
      c.beginPath();c.moveTo(41,32);c.lineTo(12,14);c.lineTo(18,32);c.lineTo(11,52);c.closePath();c.fill();
      c.fillStyle="#9dc5c6";c.beginPath();c.moveTo(70,20);c.lineTo(59,5);c.lineTo(83,18);c.fill();
      c.fillStyle="#20394a";c.beginPath();c.arc(93,29,2.5,0,2*pi);c.fill();
    });
    wallFishMat=flat(0xffffff,{map:fishMap,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide});
  }
  const waterMat=new T.ShaderMaterial({
    uniforms:{uTime:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:"varying vec2 wallUV;void main(){wallUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:"uniform float uTime;varying vec2 wallUV;void main(){float a=sin(wallUV.x*38.+wallUV.y*17.+uTime*.7);float b=sin(wallUV.x*20.-wallUV.y*43.-uTime*.5);float glimmer=pow(.5+.5*a*b,4.);gl_FragColor=vec4(.34,.85,.95,.075*glimmer);}"
  });
  const water=mesh(gallery,new T.PlaneGeometry(14.8,6.9),waterMat,0,0,.055);
  water.renderOrder=2;
  const school=group(gallery,0,0,.09);
  const fish=[];
  for(let i=0;i<7;i++){
    const f=mesh(school,wallFishGeo,wallFishMat,-i*.23,((i%3)-1)*.20,0);
    f.scale.setScalar(.85+(i%3)*.15);
    f.renderOrder=3;
    fish.push(f);
  }
  livingWalls.push({side,roomId,waterMat,water,school,fish});
}
function updateOceanWalls(t,roomId){
  for(const w of livingWalls){
    const active=w.roomId===roomId;
    w.school.visible=active;
    w.water.visible=active;
    w.waterMat.uniforms.uTime.value=active?t:0;
    if(!active)continue;
    const speed=w.roomId===7?.39:.55;
    const travel=(t*speed+(w.side>0?6:0)+(w.roomId===7?3.1:0))%17.8-8.9;
    w.school.position.x=travel*w.side;
    w.school.position.y=.8+.45*Math.sin(t*.36+w.side)+(w.roomId===7&&w.side>0?.62:0);
    w.school.scale.x=w.side;
    w.fish.forEach((f,i)=>{
      f.position.y=((i%3)-1)*.20+.055*Math.sin(t*1.5+i*.7);
      f.visible=Math.abs(w.school.position.x+f.position.x*w.side)<7.25;
    });
  }
}

const rockGeo = new T.DodecahedronGeometry(1, 0);
const foliage = [0x315a33, 0x739339, 0x597544, 0x99ab5a].map((c) => lit(c));
function rock(p, m, x, y, z, w, h, d) {
  const o = mesh(p, rockGeo, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function tree(p, x, z, h, bloom = false) {
  const trunk = group(p, x, 0, z);
  cyl(trunk, wood, 0, h * 0.36, 0, 0.15, h * 0.72, 0.07, 9);
  const leaves = bloom
    ? [lit(0xffb4bd), lit(0xf6ced3), lit(0xdd7086)]
    : foliage;
  for (let j = 0; j < 11; j++) {
    const branch = group(trunk, 0, h * (0.39 + j * 0.027), 0);
    branch.rotation.y = j * 2.4;
    const end = v(h * (0.34 - j * 0.017), h * 0.31, 0);
    rod(branch, wood, v(), end, 0.055);
    for (let k = 0; k < 6; k++) {
      rock(
        branch,
        leaves[(j + k) % leaves.length],
        end.x + 0.43 * Math.cos(k),
        end.y + 0.15 * Math.sin(k * 7),
        0.44 * Math.sin(k),
        0.59,
        0.35,
        0.55,
      );
    }
  }
}
function oceanWindow(p, id) {
  const waterMap = paint(256, 512, (c) => {
    const gradient = c.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#83eff8");
    gradient.addColorStop(0.28, "#067999");
    gradient.addColorStop(1, "#001c39");
    c.fillStyle = gradient;
    c.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 35; i++) {
      c.fillStyle = "#bff9ff0c";
      c.beginPath();
      c.moveTo(i * 11, 0);
      c.lineTo(i * 11 + 9, 0);
      c.lineTo(i * 11 - 80, 468);
      c.fill();
    }
  });
  mesh(
    p,
    new T.PlaneGeometry(9, 8),
    flat(0xffffff, { map: waterMap }),
    0,
    4,
    -12,
  );
  for (const side of [-1, 1]) {
    box(p, lit(0x064665), side * 4.44, 4, -10, 0.1, 8, 4);
    box(p, bronze, side * 4.25, 4, -7.9, 0.14, 8, 0.16);
  }
  box(p, ink, 0, 0.35, -7.88, 9, 0.7, 0.24);
  box(p, warm, 0, 0.72, -7.88, 9, 0.04, 0.22);
  box(p, ink, 0, 0, -10, 9, 0.15, 4);
  const reef = [0x165968, 0xba5553, 0xff9963, 0x366867].map((c) => lit(c));
  for (let j = 0; j < 58; j++) {
    const x = Math.sin(j * 18) * 4;
    if(id===6 && Math.abs(x)<1.65 && j%7<4) continue;
    rock(
      p,
      reef[j % 4],
      x,
      0.54 + Math.abs(x) * 0.12,
      -8.6 - (j % 7) * 0.38,
      0.48,
      0.53,
      0.45,
    );
    const stem = group(p, x, 0.7, -8.5 - (j % 7) * 0.37);
    stem.rotation.z = 0.19 * Math.sin(j);
    const h = 0.5 + Math.abs(x) * 0.35;
    rod(stem, foliage[j % 4], v(), v(0, h, 0), 0.023);
    for (let i = 0; i < 6; i++)
      rock(
        stem,
        foliage[(j + i) % 4],
        i % 2 ? 0.095 : -0.095,
        (h * i) / 6,
        0,
        0.13,
        0.29,
        0.04,
      ).rotation.z = i % 2 ? -0.52 : 0.52;
  }
  const pod = group(scene, 30, 0, id === 7 ? 9 : 0);
  pod.rotation.y = -pi / 2;
  const animal = installWhale(pod).whale;
  animal.scale.setScalar(0.79);
  animal.rotation.y = -0.15;
  if(id===6){
    // A fictional reef display below the whale, with the shell on a solid rock.
    const sand=lit(0xa6a489,{shininess:5});
    cyl(p,sand,0,.36,-9.05,1.27,.60,1.10,24);
    livingClam=group(pod,0,.67,-9.05);
    livingClam.scale.setScalar(.65);
    livingClam.rotation.y=.12;
    makeClam(T,livingClam,true);
    print(p,"活 体 砗 磲 · 珊 瑚 礁",0,.92,-7.82,2.65,.32);
    const bubbleMat=flat(0xa7edff,{transparent:true,opacity:.5,depthWrite:false});
    const bubbleGeo=new T.SphereGeometry(1,9,7);
    // Few shared-geometry bubbles, visible only in the whale tank.
    for(let k=0;k<12;k++){
      const b=mesh(pod,bubbleGeo,bubbleMat,0,0,0);
      const r=.045+(k%3)*.016;b.scale.setScalar(r);
      clamBubbles.push(b);
    }
  }
  aquatic.push({ pod, animal, id });
}
function furnish(p, i) {
  if (i === 1 || i === 2) {
    const colors = (
      i === 1
        ? [0x7e3821, 0xb56735, 0xda9661, 0x934829]
        : [0x35203d, 0x70449a, 0x493266, 0xa97ac6]
    ).map((c) => lit(c));
    for (const s of [-1, 1])
      for (let k = 0; k < 14; k++) {
        const z = k * 1.12 - 7.4;
        for (let j = 0; j < 7; j++) {
          const y = j * 0.47 + 5.04;
          rock(
            p,
            colors[(j + k) % 4],
            s * (4.39 - j * 0.19),
            y,
            z,
            0.78,
            0.55,
            1.26,
          ).rotation.x = 0.12 * Math.cos(k);
        }
        for (let j = 0; j < 3; j++)
          rock(p, colors[j], s * 4.17, 0.27 + j * 0.39, z, 0.39, 0.36, 1.1);
        if (i === 2) {
          const spike = group(p, s * 3.86, 5, z);
          spike.rotation.z = s * (0.7 + 0.5 * Math.sin(k));
          cyl(spike, colors[k % 4], 0, 0, 0, 0.38, 2, 0.36, 6);
          cyl(spike, colors[3], 0, 1.31, 0, 0.36, 0.62, 0, 6);
        }
      }
    if (i === 1) {
      for (let j = 0; j < 28; j++)
        box(
          p,
          warm,
          2.64,
          0.014,
          6.8 - j * 0.5,
          j % 4 ? 0.17 : 0.39,
          0.015,
          0.035,
        );
    } else {
      for (let k = 0; k < 16; k++)
        rock(
          p,
          gold,
          Math.sin(k) * 0.47,
          0.97 + 0.28 * Math.cos(k),
          1.5 + 0.3 * Math.cos(k * 4),
          0.36,
          0.33,
          0.32,
        );
    }
  }
  if (i === 3) {
    const ding = group(p, -1.22, 0.58, 1.56);
    ding.scale.setScalar(0.56);
    vessel(ding);
    const lion = group(p, 1.14, 0.62, 1.45);
    box(lion, buff, 0, 0.25, 0, 0.96, 0.45, 1.25);
    ball(lion, buff, 0, 0.64, -0.1, 0.5, 0.48, 0.7);
    for (const s of [-1, 1]) {
      box(lion, buff, s * 0.31, 0.49, 0.56, 0.27, 0.3, 0.76);
      ball(lion, bronze, s * 0.116, 1.39, 0.654, 0.039);
      box(lion, gold, s * 0.3, 1.27, 0.35, 0.16, 0.76, 0.38).rotation.z =
        s * 0.21;
    }
    ball(lion, buff, 0, 1.33, 0.41, 0.27, 0.38, 0.27);
    cyl(lion, gold, 0, 1.66, 0.35, 0.36, 0.24, 0.29, 8);
    for (const s of [-1, 1])
      for (const z of [-5, 0, 5]) {
        cyl(p, wood, s * 3.99, 3.8, z, 0.21, 7.6);
        for (const y of [0.3, 6.2, 6.5])
          cyl(p, gold, s * 3.99, y, z, 0.32, 0.13);
      }
  }
  if (i === 4) {
    const rover = group(p, 0.5, 0.65, 1.72);
    box(rover, trim, 0, 0.39, 0, 1, 0.34, 0.6);
    for (const x of [-0.46, 0, 0.46])
      for (const s of [-1, 1])
        cyl(rover, ink, x, 0.16, s * 0.37, 0.17, 0.12).rotation.x = pi / 2;
    rod(rover, bronze, v(0, 0.4, 0), v(0, 1.05, 0), 0.035);
    box(rover, white, 0, 1.1, 0, 0.37, 0.17, 0.19);
    for (const x of [-0.09, 0.09]) ball(rover, ink, x, 1.1, 0.1, 0.06);
    ball(p, trim, 2.24, 5.99, -3, 1.13);
  }
  if (i === 5) {
    const calf = group(p, -1.26, 0.58, 1.07);
    calf.scale.setScalar(0.38);
    elephant(calf);
    const giraffe = group(p, 1.35, 0.6, -0.45);
    const ochre = lit(0xeab266);
    ball(giraffe, ochre, 0, 1.36, 0, 0.39, 0.5, 0.75);
    for (const x of [-0.21, 0.21])
      for (const z of [-0.4, 0.4])
        cyl(giraffe, ochre, x, 0.66, z, 0.062, 1.31, 0.105, 10);
    rod(giraffe, ochre, v(0, 1.57, 0.34), v(0, 3.45, 0.68), 0.164);
    ball(giraffe, ochre, 0, 3.58, 0.85, 0.23, 0.22, 0.44);
    for (const s of [-1, 1]) {
      ball(giraffe, ink, s * 0.2, 3.63, 0.87, 0.042);
      cyl(giraffe, bronze, s * 0.1, 3.84, 0.68, 0.035, 0.28);
      for (let j = 0; j < 8; j++)
        rock(
          giraffe,
          wood,
          s * 0.14,
          1.8 + j * 0.21,
          0.38 + j * 0.04,
          0.04,
          0.084,
          0.091,
        );
    }
    tree(p, -2.47, -5.4, 5.4);
    tree(p, 2.55, -5.44, 5);
    block(35.4, -11.47, 0.6, 0.6);
    block(35.44, -6.45, 0.6, 0.6);
  }
  if (i === 7) {
    for (const s of [-1, 1])
      for (let j = 0; j < 13; j++)
        box(p, wood, s * 4.16, 1, j * 0.97 - 6, 0.15, 2, 0.82);
    for (let j = 0; j < 17; j++)
      box(p, bronze, 0, 7.42, j * 0.92 - 7, 8.8, 0.45, 0.19);
  }
  if (i === 8) {
    for (const s of [-1, 1]) {
      box(p, wood, s * 3.49, 4.33, 0, 1.8, 0.3, 14);
      for (let j = 0; j < 31; j++) {
        const railZ=j*.45-6.8;
        if(s===1 && railZ>-4.95 && railZ<-2.95) continue;
        cyl(p,gold,s*2.67,4.95,railZ,.03,1);
      }
      if(s===1){
        box(p,bronze,s*2.67,5.52,-5.98,.1,.11,2.04);
        box(p,bronze,s*2.67,5.52,2.03,.1,.11,9.94);
      } else box(p,bronze,s*2.67,5.52,0,.1,.11,14);
    }
    const globeStand = group(p, 0, 1.32, -0.55);
    cyl(globeStand, gold, 0, 0.24, 0, 0.07, 0.5);
    mesh(
      globeStand,
      new T.SphereGeometry(0.47, 40, 32),
      earth.material,
      0,
      0.67,
      0,
    );
    ring(globeStand, gold, 0, 0.67, 0, 0.55, 0.019).rotation.x = 1.24;
    // Functional, wider spiral staircase. Top tread meets the existing mezzanine.
    const railPoints=[];
    for (let j=0;j<28;j++){
      const angle=-pi/2+j*pi/12;
      const step=group(p,1.8,(j+1)*.16-.055,-4.7);
      step.rotation.y=angle;
      box(step,wood,1.13,0,0,1.54,.11,.64);
      box(step,gold,1.86,.065,0,.045,.025,.58);
      cyl(step,gold,1.83,.51,0,.028,1.02);
      railPoints.push(v(1.8+1.83*Math.cos(angle),(j+1)*.16+.96,-4.7-1.83*Math.sin(angle)));
    }
    mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(railPoints),84,.045,7,false),bronze,0,0,0);
    cyl(p,bronze,1.8,2.29,-4.7,.15,4.58);
    // Keep only the center post blocked: tread area is navigable.
    block(34.7,19.8,.32,.32);
    print(p,"二 楼 阅 览 区",2.65,2.6,-6.62,2.1,.45);
  }
}

const hovering = installWhale(scene);
const reefFish = shoal(scene, 36.92, 0),
  cafeFish = shoal(scene, 36.95, 9);
const timelineMap = colorMap(eraImage);
function habitat(room, id) {
  // A walk along the strata follows the same sequence as the time controller.
  if (id === 1) {
    for (let k = 0; k < 6; k++) {
      const side = k < 3 ? -1 : 1;
      const slot = group(
        room,
        4.12 * side,
        3.45,
        side * (k < 3 ? k - 1 : k - 4) * 4.9,
      );
      slot.rotation.y = (-side * pi) / 2;
      const tile = timelineMap.clone();
      tile.repeat.set(0.49, 0.322);
      tile.offset.set(
        (k % 2) * 0.5 + 0.005,
        (2 - Math.floor(k / 2)) / 3 + 0.006,
      );
      box(slot, gold, 0, 0, 0, 4.78, 3.64, 0.09);
      mesh(
        slot,
        new T.PlaneGeometry(4.62, 3.48),
        flat(0xffffff, { map: tile }),
        0,
        0,
        0.054,
      );
      print(
        slot,
        ["地球形成", "原始海洋", "寒武纪", "侏罗纪", "冰期草原", "今天"][k],
        0,
        -2.15,
        0.1,
        2.74,
        0.6,
      );
    }
  }
  if (id === 4) {
    const black = lit(0x142039);
    box(room, black, 0, 7.67, 0, 8.8, 0.2, 15.9);
    for (let i = 0; i < 135; i++) {
      const radius = 0.014 + Math.random() * 0.035;
      mesh(
        room,
        new T.IcosahedronGeometry(radius, 0),
        white,
        Math.random() * 8 - 4,
        7.54,
        Math.random() * 15 - 7.5,
      );
    }
    for (let i = 0; i < 4; i++)
      ring(room, warm, 0, 7.47, 0, 1 + i * 0.92, 0.018);
  }
  if (id === 6) {
    for (let z = -6; z <= 6; z += 3) {
      for (const s of [-1, 1]) {
        cyl(room, bronze, s * 4, 0.96, z, 0.058, 1.92);
        box(room, ink, s * 3.93, 0.44, z, 0.14, 0.88, 0.18);
      }
      for (const [r, m, t] of [
        [4, ink, 0.099],
        [3.89, warm, 0.021],
      ]) {
        mesh(room, new T.TorusGeometry(r, t, 8, 64, pi), m, 0, 1.9, z);
      }
    }
  }
  if ([1, 2, 5, 6, 8].includes(id)) {
    for (const s of [-1, 1]) {
      for (const originalZ of [-6.65, 6.35]) {
        if (id === 1 && originalZ > 0) continue;
        // Keep the ocean entrance's framed artwork and its viewing space clear.
        const z=id===6 && s===1 && originalZ>0 ? 3.55 : originalZ;
        const base = group(room, s * 3.46, 0, z);
        block(
          room.position.x + (id < 5 ? z : -z),
          room.position.z + (id < 5 ? -1 : 1) * s * 3.46,
          1.28,
          1.28,
        );
        if (id === 2) {
          base.scale.set(0.55, 1.6, 0.55);
          crystals(base);
          continue;
        }
        cyl(base, bronze, 0, 0.38, 0, 0.49, 0.77, 0.64, 14);
        ring(base, gold, 0, 0.75, 0, 0.65, 0.038);
        const green = id === 6 ? lit(0x28a28c) : leaf;
        for (let j = 0; j < 17; j++) {
          const frond = group(base, 0, 0.72, 0);
          frond.rotation.y = j * 2.4;
          frond.rotation.z = 0.3 + (j % 7) * 0.15;
          const length = 0.83 + 0.45 * Math.sin(12 * j) + 0.39;
          const blade = mesh(
            frond,
            new T.OctahedronGeometry(1, 1),
            green,
            0,
            length * 0.62,
            0,
          );
          blade.scale.set(0.14, length * 0.72, 0.25);
        }
      }
    }
  }
}

const roomInfo = [{ x: 0, z: 0 }];
function furniture(p, cafe) {
  if (cafe) {
    for (const z of [-3.7, 1.3]) {
      for (const x of [-2.4, 2.4]) {
        cyl(p, wood, x, 1, z, 1, 0.16);
        cyl(p, bronze, x, 0.49, z, 0.11, 1);
        cyl(p, bronze, x, 0.045, z, 0.54, 0.08);
        for (const side of [-1, 1]) {
          if (x < 0 && z < 0 && side === 1) continue;
          box(p, wood, x, 0.53, z + side * 1.43, 0.83, 0.12, 0.79);
          box(p, wood, x, 0.81, z + side * 1.78, 0.84, 0.56, 0.1);
          for (const dx of [-0.34, 0.34])
            for (const dz of [-0.3, 0.3])
              box(
                p,
                bronze,
                x + dx,
                0.25,
                z + side * 1.43 + dz,
                0.06,
                0.5,
                0.06,
              );
          cyl(p, trim, x, 1.24, z + side * 0.52, 0.12, 0.3, 0.155);
          cyl(p, bronze, x, 1.395, z + side * 0.52, 0.133, 0.01);
        }
        cyl(p, bronze, x, 5.8, z, 0.02, 3.6);
        cyl(p, wood, x, 4, z, 0.68, 0.52, 0.2);
        ball(p, warm, x, 3.73, z, 0.24);
      }
    }
  } else {
    for (const s of [-1, 1]) {
      for (let y = 0; y < 5; y++) {
        box(p, wood, s * 3.8, y * 0.84, 0, 1, 0.1, 13);
        for (let j = 0; j < 56; j++)
          box(
            p,
            [ink, bronze, buff, leaf, wood][(j * j + y + j) % 5],
            s * 3.8,
            y * 0.84 + 0.38,
            j * 0.22 - 6,
            0.75,
            0.65 + 0.1 * Math.cos(j),
            0.18,
          );
      }
    }
    box(p, wood, 0, 0.59, 0, 2, 1.18, 1.8);
    for (const s of [-1, 1])
      box(p, trim, s * 0.45, 1.23, 0, 0.9, 0.08, 1.2).rotation.z = s * 0.08;
  }
}
const exhibits = [null, skeleton, crystals, pagoda, rocket, elephant, turtle];
for (let i = 1; i <= 8; i++) {
  const side = i < 5 ? -1 : 1,
    z = -9 + ((i - 1) % 4) * 9,
    x = side * 30;
  roomInfo.push({ x, z, side });
  const room = group(scene, x, 0, z);
  room.rotation.y = (-side * pi) / 2;
  const dark = i === 6 || i === 7;
  const wall = dark
    ? lit(0x133742)
    : [ink, wood, bronze, ink, ink, leaf][i] || bronze;
  box(room, i === 7 ? wood : buff, 0, -0.11, 0, 9, 0.22, 16);
  if (!dark) box(room, wall, 0, 4, -8, 9, 8, 0.16);
  box(room, wall, 0, 8, 0, 9, 0.2, 16);
  if (dark) oceanWindow(room, i);
  else picture(room, murals[i], 0, 3.68, -7.83, 8.52, 6.88);
  for (const s of [-1, 1]) {
    box(room, wall, s * 4.43, 4, 0, 0.14, 8, 16);
    box(room, gold, s * 4.3, 0.25, 0, 0.13, 0.5, 16);
    box(room, warm, s * 3.5, 7.85, 0, 0.17, 0.12, 16);
    box(room, ivory, s * 3.48, 7.5, 8, 2.04, 15, 0.36);
    box(room, gold, s * 2.42, 2.63, 8, 0.14, 5.26, 0.52);
    if (i !== 8 && i !== 1) {
      const gallery = group(room, s * 4.21, dark ? 3.93 : 2.45, 0);
      gallery.rotation.y = (-s * pi) / 2;
      if (dark) {
        picture(gallery, 4, 0, 0, 0, 14.8, 6.9);
        animateOceanWall(gallery,s,i);
      } else {
        const facts = rooms[i][s > 0 ? 4 : 3];
        const map = paint(1536, 768, (c, w, h) => {
          c.fillStyle = "#132f33";
          c.fillRect(0, 0, w, h);
          c.strokeStyle = "#c6975a";
          c.lineWidth = 5;
          c.strokeRect(20, 20, w - 40, h - 40);
          c.fillStyle = "#eaca96";
          c.font = "42px Georgia";
          c.fillText(rooms[i][1].toUpperCase(), 106, 128);
          c.font = 'bold 84px "Songti SC",serif';
          c.fillText(rooms[i][2], 103, 257);
          c.fillStyle = "#fff8eb";
          c.font = "48px sans-serif";
          for (let row = 0; row < 4; row++)
            c.fillText(
              facts.slice(row * 26, (row + 1) * 26),
              106,
              395 + row * 78,
            );
        });
        mesh(
          gallery,
          new T.PlaneGeometry(5.1, 2.55),
          flat(0xffffff, { map }),
          0,
          0,
          0,
        );
      }
    }
  }
  box(room, ivory, 0, 10.1, 8, 5, 9.8, 0.36);
  box(room, bronze, 0, 5.36, 8, 5.25, 0.28, 0.69);
  print(room, rooms[i][0], 0, 6.37, 8.23, 5.7, 1.46);
  print(room, "返 回 大 厅", 0, 6, 7.76, 4, 1).rotation.y = pi;
  if (i <= 6) {
    const length = i === 1 ? 11.75 : 4.5;
    box(room, ink, 0, 0.24, 0, 3.86, 0.48, length);
    box(room, warm, 0, 0.49, 0, 3.88, 0.055, length);
    box(room, bronze, 0, 0.54, 0, 3.88, 0.06, length);
    const model = group(room, 0, i === 6 ? 2.4 : 0.58, 0);
    exhibits[i](model);
    if (i === 1) model.rotation.y = pi;
    if (i === 6) {
      batch(model);
      scene.attach(model);
      movers.push(model);
    }
    print(room, rooms[i][2], 0, 0.27, length / 2 + 0.02, 2.28, 0.41);
    block(x, z, length, 3.88);
  } else {
    furniture(room, i === 7);
    if (i === 8) block(x, z, 1.8, 2);
    else
      for (const localZ of [-3.7, 1.3])
        for (const dx of [-2.4, 2.4]) block(x - side * localZ, z + dx, 3.8, 2);
  }
  if(i===5){
    const originalFrame=group(room,-4.19,3.02,4.75);
    originalFrame.rotation.y=pi/2;
    framedOriginal(originalFrame,zebraOriginal,1.28,3.84,"可可 · 长颈斑马（印刷展示版）");
  }
  if(i===8){
    // Small original-art gallery on the accessible upper library balcony.
    // Balcony floor is y=4.48, and the exhibits are mounted against the wall.
    const originalGallery=group(room,4.29,6.47,-1.65);
    originalGallery.rotation.y=-pi/2;
    box(originalGallery,wood,0,0,-.065,1.58,.82,.085);
    box(originalGallery,gold,0,-.42,0,1.62,.035,.035);
    const photoFrame=group(originalGallery,-.37,0,.012);
    photoFrame.scale.setScalar(.40/(2.12*3669/2752));
    framedOriginal(photoFrame,zebraSourcePhoto,2.12,2.12*3669/2752,"可可原画",true);
    const clamPhotoFrame=group(originalGallery,.37,0,.012);
    clamPhotoFrame.scale.setScalar(.21/(2.12*3669/2752));
    framedOriginal(clamPhotoFrame,clamSourcePhoto,2.12,2.12*3669/2752,"小YI · 砗磲原画");
    print(originalGallery,"儿 童 原 画",0,.30,.018,.72,.10);
  }
  furnish(room, i);
  spaces[i] = room;
  habitat(room, i);
  batch(room);
}
// South entrance opens directly onto the garden and fountain court.
for (const [y, z] of [
  [0, -9],
  [5, -12.25],
]) {
  cyl(hall, bronze, 0, y + 0.045, z, 1.35, 0.08);
  ring(hall, warm, 0, y + 0.1, z, 1.23, 0.034);
  print(
    hall,
    y ? "下 行 · 中 央 大 厅" : "上 行 · 观 景 台",
    0,
    y + 2.2,
    y ? -13.35 : -10.55,
    3.75,
    0.94,
  );
}
const garden = group(scene);
const grass = lit(0x719451),
  water = lit(0x49abc3, { specular: 0xbbeeff });
box(garden, grass, 0, -0.2, 41.25, 60, 0.36, 39.5);
box(garden, trim, 0, -0.07, 37, 12, 0.14, 27);
cyl(garden, buff, 0, 0.025, 39, 10, 0.06, 10, 64);
for (const r of [5, 9.6]) ring(garden, bronze, 0, 0.058, 39, r, 0.065);
cyl(garden, ivory, 0, 0.32, 39, 3.76, 0.55);
cyl(garden, water, 0, 0.603, 39, 3.54, 0.04);
ring(garden, gold, 0, 0.62, 39, 3.68, 0.134);
cyl(garden, bronze, 0, 1.49, 39, 0.64, 1.87, 0.23);
cyl(garden, trim, 0, 2.53, 39, 0.37, 0.54, 1.4);
ball(garden, gold, 0, 3.1, 39, 0.42);
for (let i = 0; i < 16; i++) {
  const angle = (i * pi) / 8;
  const curve = new T.QuadraticBezierCurve3(
    v(0, 2.88, 39),
    v(Math.sin(angle) * 2, 5, 39 + Math.cos(angle) * 2),
    v(Math.sin(angle) * 3, 0.6, 39 + Math.cos(angle) * 3),
  );
  mesh(garden, new T.TubeGeometry(curve, 14, 0.04, 6), flat(0xc1eeff), 0, 0, 0);
}
for (const s of [-1, 1]) {
  box(garden, ivory, s * 13.25, 7.5, 24, 17.5, 15, 0.55);
  box(garden, bronze, s * 4.48, 3, 24, 0.28, 6, 0.8);
  box(garden, trim, s * 11, 9, 24.4, 1.4, 13, 1.6);
  for (let i = 0; i < 12; i++) {
    const z = 26 + 2.4 * i,
      x = s * (13.8 + 2 * Math.sin(i * 2.1));
    const tree = group(garden, x, 0, z);
    cyl(tree, wood, 0, 2, 0, 0.34, 4, 0.17, 10);
    for (let j = 0; j < 3; j++)
      cyl(
        tree,
        j === 1 ? grass : leaf,
        0,
        3.1 + j * 1.33,
        0,
        2.35 - 0.37 * j,
        3.65,
        0,
        10,
      );
    shade(garden, x, z, 6, 6);
  }
  for (const z of [29, 48]) {
    const x = s * 7.8;
    box(garden, wood, x, 0.56, z, 1.16, 0.16, 4);
    box(garden, wood, x + s * 0.58, 1, z, 0.15, 0.88, 4);
    for (const dz of [-1.5, 1.5])
      box(garden, bronze, x, 0.3, z + dz, 0.8, 0.6, 0.14);
    block(x, z, 1.3, 4);
  }
  for (let i = 1; i < 6; i++) {
    const x = s * (2 + i * 3.7), z = i===1 ? 59.3 : 53;
    cyl(garden, wood, x, 2, z, 0.28, 4);
    ball(garden, leaf, x, 4, z, 2.95, 3 + (i % 3), 2.6);
  }
}
box(garden, ivory, 0, 10.5, 24, 9, 9, 0.6);
box(garden, gold, 0, 6, 24, 9.7, 0.24, 0.96);
print(garden, "地球生态花园", 0, 7, 23.62, 6, 1.46).rotation.y = pi;
print(garden, "地 球 自 然 博 物 馆", 0, 7.9, 24.42, 10, 2.14);
for (const s of [-1, 1]) {
  for (const z of [32, 40, 45]) tree(garden, s*9.82,z,5.25,true);
}
const greenhouse = flat(0x8cd8de, {
  transparent: true,
  opacity: 0.18,
  side: T.DoubleSide,
  depthWrite:false,
});
const roof = mesh(
  garden,
  new T.CylinderGeometry(5, 5, 8, 36, 1, true, 0, pi),
  greenhouse,
  0,
  0,
  55,
);
roof.rotation.x = pi / 2;
roof.rotation.y = pi / 2;
for (let n = 0; n <= 12; n++) {
  const a = (n * pi) / 12;
  rod(
    garden,
    bronze,
    v(5 * Math.cos(a), 5 * Math.sin(a), 51),
    v(5 * Math.cos(a), 5 * Math.sin(a), 59),
    0.05,
  );
}
for (let i = 0; i < 11; i++) {
  const arch = group(garden, 0, 0, 51 + i * 0.8);
  mesh(arch, new T.TorusGeometry(5, 0.084, 6, 60, pi), bronze, 0, 0, 0);
}
// Two compact botanical exhibits, outside the main entrance path.
function flowerPetal(p,mat,angle,length,width,cup,offset=0){
  const pos=[],uv=[],idx=[]; const rows=10,cols=8;
  for(let i=0;i<=rows;i++){
    const t=i/rows,profile=Math.pow(Math.sin(pi*t),.65);
    for(let j=0;j<=cols;j++){
      const q=j/cols*2-1;
      pos.push(q*width*profile,offset+length*t,cup*t*t+width*.27*q*q*profile+width*.035*Math.cos(q*9+t*5)*profile);uv.push(j/cols,t);
    }
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j;idx.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const o=mesh(p,geo,mat,0,0,0);o.rotation.z=angle;return o;
}
const flowerColors=[0xf1a1b1,0xe66d93,0xca3d70,0xf9c8d3,0xf5e4ed,0xfaf1f2,0xb14791,0xf9ca54].map(color=>lit(color,{side:T.DoubleSide,shininess:22}));
const plantGreen=lit(0x32683c,{side:T.DoubleSide}),plantLight=lit(0x587d36,{side:T.DoubleSide}),soil=lit(0x49382b),ceramic=lit(0x356a62,{shininess:43});
function botanicalLeaf(parent,start,end,width,mat){
  const d=end.clone().sub(start),o=ball(parent,mat,...start.clone().lerp(end,.5).toArray(),width,d.length()/2,.034);
  o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize()); return o;
}
function plantStand(x,z,title){
  const p=group(garden,x,0,z);p.rotation.y=x<0?2.35:-2.35;
  cyl(p,bronze,0,.12,0,.86,.24,.92,32);cyl(p,trim,0,.37,0,.9,.28,.83,32);
  cyl(p,ceramic,0,.76,0,.45,.53,.66,32);cyl(p,soil,0,1.035,0,.60,.035,.60,32);
  ring(p,gold,0,1.025,0,.645,.022);print(p,title,0,.37,.90,1.42,.28);
  block(x,z,2.02,2.02);return p;
}
const peony=plantStand(-2.65,53.55,'洛 阳 牡 丹');
for(const [x,y,z,s] of [[-.31,1.82,.0,.78],[.23,1.88,.08,.88],[.02,2.18,-.14,1.0]]){
  const root=v(x*.12,1.03,z*.12),tip=v(x,y,z);rod(peony,plantGreen,root,tip,.025);
  for(let k=0;k<3;k++){
    const a=k*2.4+x*4,start=root.clone().lerp(tip,.25+k*.16),end=start.clone().add(v(Math.cos(a)*.43,.20,Math.sin(a)*.37));
    botanicalLeaf(peony,start,end,.105,k%2?plantLight:plantGreen);
    for(const side of [-1,1])botanicalLeaf(peony,start.clone().lerp(end,.40),end.clone().add(v(side*.12,-.045,side*.10)),.066,plantGreen);
  }
  const bloom=group(peony,x,y,z);bloom.rotation.x=-.80;bloom.rotation.y=x*.3;bloom.scale.setScalar(s);
  for(const [count,len,w,cup,color,base] of [[11,.37,.145,.085,0,.035],[10,.30,.115,.135,1,.028],[8,.22,.092,.175,0,.015],[7,.15,.067,.195,2,.006]]){
    for(let i=0;i<count;i++)flowerPetal(bloom,flowerColors[(i%4===0&&color===0)?3:color],2*pi*i/count+len*2,len,w,cup,base);
  }
  for(let j=0;j<11;j++)ball(bloom,flowerColors[7],.056*Math.cos(j*2.4),.056*Math.sin(j*2.4),.135,.020,.020,.026);
}
const orchid=plantStand(2.65,53.55,'蝴 蝶 兰');
for(let i=0;i<7;i++){
  const a=i*2.399,end=v(Math.cos(a)*(.43+i%2*.14),1.18+i%3*.065,Math.sin(a)*(.43+i%2*.14));
  botanicalLeaf(orchid,v(0,1.05,0),end,.145,i%2?plantLight:plantGreen);
}
for(const side of [-1,1]){
  const curve=new T.QuadraticBezierCurve3(v(side*.08,1.05,0),v(side*.20,2.67,-.10),v(side*.68,2.18,.08));
  mesh(orchid,new T.TubeGeometry(curve,20,.022,6,false),plantGreen,0,0,0);
  for(let k=0;k<4;k++){
    const tip=curve.getPoint(.39+k*.18);tip.z+=.10;const bloom=group(orchid,...tip.toArray());
    bloom.rotation.y=side*.15;bloom.rotation.z=side*(.08+k*.10);bloom.scale.setScalar(1.0-k*.08);
    for(const a of [0,2*pi/3,4*pi/3])flowerPetal(bloom,flowerColors[4],a,.21,.065,.045);
    for(const a of [-1.16,1.16])flowerPetal(bloom,flowerColors[5],a,.22,.115,.048);
    flowerPetal(bloom,flowerColors[6],pi,.135,.052,.085);
    ball(bloom,flowerColors[7],0,-.035,.071,.032,.033,.032);
  }
}
// Convert the central barrel-vault greenhouse to a walk-in ecological garden.
const cultureRoom=group(garden,0,0,55);
const labFrame=lit(0x375854,{shininess:35}),labWhite=lit(0xe8eddd),media=lit(0xcad9ab),bottleGlass=flat(0xd5f8ea,{transparent:true,opacity:.31,side:T.DoubleSide,depthWrite:false});
box(cultureRoom,trim,0,.025,0,9.92,.05,8.03);
box(garden,trim,0,.015,50.2,4,.05,1.8);
// The glass follows the vaulted profile, with a generous central walk-in opening.
function endGlass(z,x0,x1){
  const shape=new T.Shape();shape.moveTo(x0,0);shape.lineTo(x1,0);
  for(let i=0;i<=22;i++){const x=x1+(x0-x1)*i/22;shape.lineTo(x,Math.sqrt(Math.max(0,25-x*x)));}
  shape.closePath();mesh(cultureRoom,new T.ShapeGeometry(shape),greenhouse,0,0,z);
}
endGlass(-4,-5,-1.65);endGlass(-4,1.65,5);endGlass(4,-5,5);
for(const x of [-1.65,1.65])box(cultureRoom,labFrame,x,1.64,-4,.10,3.28,.12);
box(cultureRoom,labFrame,0,3.27,-4,3.42,.13,.15);
const ecogate=print(cultureRoom,'生 态 园',0,3.62,-4.09,3.35,.54);ecogate.rotation.y=pi;
const labTitle=print(cultureRoom,'植物组织培养实验室',0,2.68,3.78,4.5,.46);labTitle.rotation.y=pi;
const dendroPetal=lit(0xcddd73,{side:T.DoubleSide}),dendroLip=lit(0xfffae8,{side:T.DoubleSide}),dendroMark=lit(0x974381,{side:T.DoubleSide}),roseRed=lit(0xd82e54,{side:T.DoubleSide}),rosePink=lit(0xf17b94,{side:T.DoubleSide});
function floweringCulture(bottle,kind,stage,i){
  if(kind==='dendro'){
    // Jointed stems and paired-looking alternate leaves, yellow-green orchid blooms.
    for(const x of [-.033,.035]){
      const h=.13+stage*.035,top=v(x,h+.065,-.020);rod(bottle,plantGreen,v(x,.07,-.02),top,.011);
      for(let j=0;j<3+stage;j++){
        const y=.085+j*(h-.018)/(3+stage),a=j%2?-1:1;
        botanicalLeaf(bottle,v(x,y,-.02),v(x+a*.063,y+.027,-.012),.017,plantLight);
        cyl(bottle,dendroMark,x,y,-.02,.0115,.005,.0115,8);
      }
      if(stage>0){
        for(let k=0;k<(stage===2?2:1);k++){
          const fx=x+(k?-.043:.027),fy=h+.086+k*.046;rod(bottle,plantGreen,top,v(fx,fy,.024),.006);
          const f=group(bottle,fx,fy,.028);
          for(let q=0;q<5;q++)flowerPetal(f,dendroPetal,q*2*pi/5,.043,.013,.011);
          flowerPetal(f,dendroLip,pi,.034,.014,.018);ball(f,dendroMark,0,-.017,.021,.009,.010,.005);
        }
      }
    }
  }else{
    const h=.14+stage*.045;rod(bottle,plantGreen,v(0,.07,0),v(0,h+.07,0),.009);
    for(let j=0;j<4;j++){
      const y=.095+j*.032,side=j%2?-1:1;
      botanicalLeaf(bottle,v(0,y,0),v(side*.07,y+.028,0),.029,plantGreen);
      botanicalLeaf(bottle,v(side*.035,y+.014,0),v(side*.075,y+.008,.023),.016,plantLight);
    }
    if(stage>0){
      const bloom=group(bottle,0,h+.075,.005);bloom.rotation.x=-.70;
      for(const [n,len,w,cup,mat] of [[7,.049,.022,.013,rosePink],[6,.038,.017,.021,roseRed],[5,.026,.014,.030,rosePink],[4,.016,.009,.035,roseRed]]){
        for(let j=0;j<n;j++)flowerPetal(bloom,mat,j*2*pi/n+len*10,len,w,cup,.004);
      }
      if(stage===2){rod(bottle,plantGreen,v(0,.14,0),v(.058,.225,.023),.007);ball(bottle,roseRed,.058,.235,.023,.024,.030,.024);}
    }
  }
}
function cultureShelf(x,z,angle,kind){
  const p=group(garden,x,0,z);p.rotation.y=angle;
  const label=kind==='dendro'?'铁 皮 石 斛':'迷 你 玫 瑰';
  print(p,label,0,2.39,.34,2.12,.23);
  for(const x of [-1.03,1.03])box(p,labFrame,x,1.25,0,.065,2.45,.65);
  for(const [stage,y] of [.48,1.15,1.82].entries()){
    box(p,labWhite,0,y,0,2.12,.09,.62);box(p,warm,0,y+.49,0,2.06,.035,.31);
    for(let i=0;i<5;i++){
      const bottle=group(p,-.79+i*.395,y+.065,0);
      cyl(bottle,bottleGlass,0,.195,0,.135,.38,.135,12);
      cyl(bottle,media,0,.04,0,.126,.07,.126,12);cyl(bottle,labWhite,0,.395,0,.144,.035,.144,12);
      floweringCulture(bottle,kind,stage,i);
    }
  }
}
cultureShelf(-3.45,57.1,pi/2,'dendro');cultureShelf(3.45,57.1,-pi/2,'rose');
block(-3.45,57.1,.72,2.2);block(3.45,57.1,.72,2.2);
// Demonstration bench against the back, visible from the central aisle.
box(cultureRoom,labWhite,0,.84,3.48,2.75,.12,.86);
for(const x of [-1.24,1.24])box(cultureRoom,labFrame,x,.42,3.48,.10,.78,.65);
// A glove-port aseptic demonstration box, not an operating laboratory apparatus.
const instrumentSteel=lit(0xbfcbd0,{shininess:70,specular:0xe5f6fa}),instrumentDark=lit(0x213a43),gloveMat=lit(0x607d91,{shininess:18}),instrumentGlass=flat(0xc4f6ec,{transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false});
const glovebox=group(cultureRoom,-.53,.9,3.49);
box(glovebox,instrumentSteel,0,.055,0,1.57,.11,.76);
box(glovebox,instrumentSteel,0,.79,0,1.57,.10,.76);
box(glovebox,labWhite,0,.42,.36,1.48,.67,.06);
for(const x of [-.75,.75]){
  box(glovebox,instrumentGlass,x,.42,0,.025,.68,.72);
  for(const z of [-.36,.36])box(glovebox,instrumentSteel,x,.42,z,.055,.72,.055);
}
const portFace=new T.Shape();portFace.moveTo(-.72,.10);portFace.lineTo(.72,.10);portFace.lineTo(.72,.73);portFace.lineTo(-.72,.73);portFace.closePath();
for(const x of [-.32,.32]){const hole=new T.Path();hole.absarc(x,.39,.137,0,2*pi,true);portFace.holes.push(hole);}
mesh(glovebox,new T.ShapeGeometry(portFace,32),instrumentGlass,0,0,-.365);
for(const x of [-.32,.32]){
  mesh(glovebox,new T.TorusGeometry(.141,.024,10,32),instrumentDark,x,.39,-.382);
  mesh(glovebox,new T.TorusGeometry(.163,.009,8,32),instrumentSteel,x,.39,-.389);
  rod(glovebox,gloveMat,v(x,.39,-.335),v(x*.78,.32,.05),.092);
  ball(glovebox,gloveMat,x*.78,.31,.11,.071,.078,.105);
  for(let j=0;j<4;j++)ball(glovebox,gloveMat,x*.78+(j-1.5)*.031,.295,.18,.014,.021,.048);
  ball(glovebox,gloveMat,x*.78+(x<0?.072:-.072),.32,.12,.03,.025,.060);
}
box(glovebox,warm,0,.729,.01,1.38,.023,.11);
for(const x of [-.16,.15]){cyl(glovebox,instrumentGlass,x,.119,.13,.102,.024,.102,22);cyl(glovebox,media,x,.109,.13,.088,.014,.088,22);}
print(glovebox,'无 菌 接 种 箱',0,.79,-.389,1.47,.09).rotation.y=pi;
// Independent small desktop sequencing instrument, with screen and sample drawer.
const sequencer=group(cultureRoom,.83,.90,3.48);
box(sequencer,instrumentSteel,0,.31,0,.80,.62,.66);
box(sequencer,labWhite,0,.64,0,.78,.075,.63);
box(sequencer,instrumentDark,0,.345,-.337,.67,.47,.028);
const seqScreen=paint(384,200,(c,w,h)=>{c.fillStyle='#152f38';c.fillRect(0,0,w,h);c.fillStyle='#b9f2de';c.font='bold 24px sans-serif';c.fillText('DNA  /  READY',22,38);for(let j=0;j<4;j++){c.strokeStyle=['#73d19a','#43bfe2','#e69a64','#dd86bb'][j];c.lineWidth=3;c.beginPath();for(let i=0;i<68;i++){const x=18+i*5.0,y=125+j*9-Math.abs(Math.sin(i*.63+j*1.7))*38;if(i)c.lineTo(x,y);else c.moveTo(x,y)}c.stroke();}});
mesh(sequencer,new T.PlaneGeometry(.53,.276),flat(0xffffff,{map:seqScreen}),0,.425,-.356).rotation.y=pi;
box(sequencer,labWhite,0,.15,-.358,.55,.11,.027);box(sequencer,instrumentDark,0,.15,-.378,.29,.026,.017);
ball(sequencer,flat(0x6de2a3),.285,.218,-.363,.018);
print(sequencer,'基 因 测 序 仪',0,.68,-.342,.76,.11).rotation.y=pi;
print(cultureRoom,'无菌接种 · 基因测序',0,.78,3.035,2.55,.23).rotation.y=pi;
block(0,58.48,2.75,.86);
// Front flanks and rear are physical barriers; the middle doorway stays open.
block(-3.325,51,3.35,.10);block(3.325,51,3.35,.10);block(0,59,10,.10);
batch(garden);
const skeletonDisplay = group(hall, -9.4, 5.18, 5.4);
skeletonDisplay.rotation.y = 1.55;
skeletonDisplay.scale.setScalar(0.87);
skeleton(skeletonDisplay);

// Grand Hall V2: a coherent wayfinding and astronomical lighting design.
const museumGold = lit(0xc5a06a, {shininess: 42, specular: 0xffdb9a});
const blueGlow = flat(0xb1e8ff), pearlGlow = flat(0xfff4cd);
const ceilingDesign = group(hall, 0, 0, 0);
for (const z of [9, 18]) {
  // Suspended rings, well above the visitor route; no added dynamic lights.
  for (const [r,y] of [[3.8,12.75],[2.7,12.28],[1.6,11.85]]) {
    ring(ceilingDesign,museumGold,0,y,z,r,0.087);
    ring(ceilingDesign,pearlGlow,0,y-0.075,z,r,0.036);
    for(const side of [-1,1]) {
      rod(ceilingDesign,bronze,v(side*r,y,z),v(side*r,14.68,z),0.025);
    }
  }
}
for (const side of [-1,1]) {
  // Recessed accent strips and illuminated column details.
  for (const z of [-10,-2,6,14,22]) {
    box(hall,bronze,side*12.22,7,z,0.12,10.8,0.24);
    box(hall,blueGlow,side*12.15,7,z,0.045,10.25,0.085);
    for(const y of [2.2,11.6]) box(hall,museumGold,side*12.13,y,z,0.14,0.09,0.28);
  }
  for(const z of [-6,2,10,18]) {
    box(hall,museumGold,side*16.8,13.09,z,6.5,0.12,0.16);
    box(hall,pearlGlow,side*16.8,13.02,z,6.30,0.015,0.12);
  }
}
const medallion = paint(768,768,(c,w,h)=>{
  const cx=w/2,cy=h/2;
  c.translate(cx,cy);
  c.fillStyle="#153c48"; c.beginPath(); c.arc(0,0,355,0,2*pi); c.fill();
  c.strokeStyle="#dfbb7f"; c.lineWidth=6;
  for(const r of [348,320,244]){c.beginPath();c.arc(0,0,r,0,2*pi);c.stroke();}
  for(let i=0;i<24;i++){c.save();c.rotate(i*pi/12);c.beginPath();c.moveTo(0,320);c.lineTo(0, i%6===0?283:304);c.stroke();c.restore();}
  for(let i=0;i<8;i++){
    c.save();c.rotate(i*pi/4);c.fillStyle=i%2?"#8ac7d4":"#e8c483";
    c.beginPath();c.moveTo(0,-235);c.lineTo(36,-40);c.lineTo(0,-66);c.lineTo(-36,-40);c.closePath();c.fill();c.restore();
  }
  c.fillStyle="#e8d7b4";c.textAlign="center";c.font="bold 33px sans-serif";
  c.fillText("EARTH",0,-10);c.font="22px sans-serif";c.fillText("探索 · 发现 · 守护",0,25);
});
const floorCompass=mesh(hall,new T.PlaneGeometry(5.0,5.0),flat(0xffffff,{map:medallion,transparent:true,depthWrite:false}),0,.026,17);
floorCompass.rotation.x=-pi/2;
const entranceSign=group(hall,0,6.8,20.4);
box(entranceSign,bronze,0,0,0,8.8,.85,.20);
box(entranceSign,museumGold,0,.47,0,9,.07,.22);
box(entranceSign,pearlGlow,0,-.47,0,8.8,.045,.16);
print(entranceSign,"地 球 自 然 博 物 馆",0,0,.125,8.25,.7);
const signBack=print(entranceSign,"WELCOME · 探 索 我 们 的 星 球",0,0,-.125,8.25,.7);
signBack.rotation.y=pi;
for(const side of [-1,1])rod(entranceSign,bronze,v(side*4,0,0),v(side*4,7.9,0),.04);
// Extra captions mounted to existing display plinths, no new obstructions.
for (const side of [-1,1]) {
  const board=group(hall,side*8,.92,7.62);
  box(board,ink,0,0,0,3.34,.36,.035);
  print(board,side<0?"MINERALS · 地球的结晶":"CIVILIZATION · 文明的印记",0,0,.026,3.22,.30);
}
// Xiao Yi's hand-drawn shell, rendered as a physical museum sculpture.
const clamStand = group(hall, 5.6, 0, 12.1);
clamStand.rotation.y = -.38;
shade(clamStand,0,0,5.1,3.8);
box(clamStand,ink,0,.48,0,4.2,.90,2.9);
box(clamStand,museumGold,0,.10,0,4.31,.09,3.01);
box(clamStand,museumGold,0,.96,0,4.35,.09,3.05);
box(clamStand,trim,0,1.04,0,4.18,.10,2.88);
const clamSpecimen=group(clamStand,0,1.09,0);
makeClam(T,clamSpecimen);
print(clamStand,"砗 磲",0,.62,1.47,3.7,.46);
print(clamStand,"海洋艺术 · 立体复原",0,.31,1.47,3.0,.26);
block(5.6,12.1,5.1,4.4);

batch(hall);
// Invisible hit area matches the existing label, without adding a physical obstacle.
const gfTouch=mesh(scene,new T.PlaneGeometry(3.9,.86),flat(0xffffff,{transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),0,.68,5.02);

const icons = {
  star: "M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.7-4.6 6.5-.9z",
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16",
  book: "M6 3h12a2 2 0 012 2v16H6a2 2 0 01-2-2V5a2 2 0 012-2M5 18h15M8 10a4 4 0 108 0 4 4 0 10-8 0M8 10h8M12 6q-3 4 0 8 3-4 0-8",
  muted: "M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5",
  music: "M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14",
  full: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
  person: "M8 7a4 4 0 108 0 4 4 0 10-8 0M4 21a8 7 0 0116 0",
  photo:
    "M3 7h4l2-3h6l2 3h4a1 1 0 011 1v11a1 1 0 01-1 1H3a1 1 0 01-1-1V8a1 1 0 011-1M8 13a4 4 0 108 0 4 4 0 10-8 0",
  help: "M2 12a10 10 0 1020 0 10 10 0 10-20 0M9 9a3 3 0 116 0c0 2-3 2-3 5M12 17h.01",
  mouse: "M5 9a7 7 0 0114 0v6a7 7 0 01-14 0zM12 6v4",
  pin: "M4 10a8 8 0 0116 0q0 5-8 12Q4 15 4 10M9 10a3 3 0 106 0 3 3 0 10-6 0",
  arrow: "M8 5l7 7-7 7",
  globe:
    "M2 12a10 10 0 1020 0 10 10 0 10-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
};
const icon = (key) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  icons[key] +
  '"/></svg>';
document.querySelectorAll("[data-icon]").forEach((el) => {
  el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon));
  if (el.title) el.setAttribute("aria-label", el.title);
});
const player = v(0, 0, 19),
  keys = new Set();
const panel = $("panel");
let yaw = 0,
  pitch = 0.17,
  current = 0,
  third = false,
  frontView = false,
  seated = false,
  depth = 0,
  profile = 0,
  toastTimer;
let joyX = 0,
  joyY = 0,
  drag,
  station = "globe",
  lastAction = "";
// Keep existing passport storage slots intact; only display names and order change.
const names = ["弟弟", "姐姐", "爸爸", "妈妈", "奶奶"];
const passportOrder = [1, 0, 2, 3, 4];
const visited = names.map((_, i) => {
  try {
    return new Set(JSON.parse(localStorage.getItem("earth-pass-" + i) || "[]"));
  } catch {
    return new Set();
  }
});
function notify(msg) {
  $("toast").textContent = msg;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").hidden = true), 2800);
}
function show(title, body) {
  closeActivity?.();
  closeActivity = null;
  destination = null;
  $("content").innerHTML = "<h2>" + title + "</h2>" + body;
  if (!panel.open) {
    if(compatLandscape()) { panel.show(); $("compat-backdrop").hidden=false; }
    else panel.showModal();
  }
  panel.scrollTop = 0;
  keys.clear();
  joyX = joyY = 0;
  drag = null;
}
$("close").onclick = () => panel.close();
$("compat-backdrop").onclick = () => panel.close();
panel.onclick = (e) => {
  if (e.target === panel) {
    const r = panel.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      panel.close();
  }
};
function setRoom(i) {
  current = i;
  $("activities").replaceChildren();
  $("activities").classList.toggle("botany-actions",i===9||i===0);
  const activityOrder=i===9?[3,4,5,0,1,2]:i===0?[4,0,1,2,3]:sites[i].map((_,n)=>n);
  activityOrder.forEach(n => {
    const [label]=sites[i][n];
    const btn = document.createElement("button");
    btn.textContent = label;
    btn.onclick = () => galleryAction(n);
    $("activities").append(btn);
  });
  $("place").textContent = rooms[i][0];
  $("english").textContent = rooms[i][1];
}
function go(i) {
  if (exploring) {
    seated = false;
    setRoom(i);
    panel.close();
    gallery.render();
    return;
  }
  const { x, z, side } = roomInfo[i] || roomInfo[0];
  seated = false;
  destination = null;
  lift = null;
  $("toast").hidden = true;
  if (i === 9) {
    player.set(0, 0, 27);
    pitch = 0.025;
    yaw = pi;
    setRoom(i);
    panel.close();
    return;
  }
  player.set(i ? x - side * 6.88 : 0, 0, i ? z + (i === 1 ? 3 : 0) : 19);
  pitch = i ? (i === 4 ? 0.19 : i === 3 ? 0.17 : i === 1 ? 0.19 : 0.055) : 0.17;
  yaw = i ? (-side * pi) / 2 + (i === 1 ? -0.49 : 0) : 0;
  setRoom(i);
  panel.close();
}
function map() {
  show(
    "全馆导览",
    '<div class="grid">' +
      [0, 1, 5, 2, 6, 3, 7, 4, 8, 9]
        .map(
          (i) =>
            '<button data-go="' +
            i +
            '" class="card ' +
            (i && i !== 9 ? "" : "wide") +
            '"><div class="thumb"></div><span>' +
            (i === current ? icon("pin") : "") +
            rooms[i][0] +
            "</span></button>",
        )
        .join("") +
      '</div><div class="row activities"><button class="primary" data-service>联系工作人员</button><button data-lift>乘观景电梯</button></div>',
  );
  document
    .querySelectorAll("#panel .card")
    .forEach((b) => paintScene(b.firstChild, +b.dataset.go));
}
function passport() {
  const stamps = visited[profile];
  show(
    "参观护照 · " + stamps.size + " / 10",
    '<div class="row">' +
      passportOrder
        .map(
          (i) =>
            '<button data-profile="' +
            i +
            '" class="' +
            (profile === i ? "active" : "") +
            '">' +
            names[i] +
            "</button>",
        )
        .join("") +
      '</div><p>答对展品问题，收集纪念章。点选展馆即可前往。<button data-finds>我的自然图鉴</button></p><div class="grid">' +
      rooms
        .map(
          (r, i) =>
            '<button data-go="' +
            i +
            '" class="' +
            (stamps.has(i) ? "active" : "") +
            '">' +
            (stamps.has(i) ? "✓ " : "") +
            r[0] +
            "</button>",
        )
        .join("") +
      "</div>" +
      (stamps.size === 10 ? "<h3>恭喜你获得「地球博物学家」称号！</h3>" : ""),
  );
}
function exhibit(i) {
  const [, , label, intro, deep] = rooms[i];
  const [question, yes, no] = depth ? advanced[i] : rooms[i].slice(5);
  const answers = Math.random() < 0.5 ? [no, yes] : [yes, no];
  const activity = i === 1 ? "<button data-dig>挖掘化石</button>" : "";
  show(
    label,
    '<div class="hero" style="background-image:url(' +
      art[murals[i]] +
      ')"></div><div class="row">' +
      ["探索版", "研究版"]
        .map(
          (name, n) =>
            '<button data-level="' +
            n +
            '" class="' +
            (n === depth ? "active" : "") +
            '">' +
            name +
            "</button>",
        )
        .join("") +
      activity +
      '</div><div class="row activities">' +
      sites[i]
        .map(([label, , , key], n) =>
          [
            "dive",
            "time",
            "bones",
            "core",
            "crystal",
            "turtle",
            "elephant",
            "tower",
            "launch",
            "collection",
          ].includes(key)
            ? '<button data-lab="' + n + '">' + label + "</button>"
            : "",
        )
        .join("") +
      "</div><p>" +
      intro +
      (depth ? "<br>" + deep : "") +
      "</p><h3>" +
      question +
      '</h3><div class="row">' +
      answers
        .map(
          (answer) =>
            '<button data-correct="' +
            (answer === yes) +
            '">' +
            answer +
            "</button>",
        )
        .join("") +
      '</div><p id="feedback">' +
      (visited[profile].has(i)
        ? "✓ " + names[profile] + " 已获得本馆印章"
        : "当前护照 · " + names[profile]) +
      "</p>",
  );
}
function dig() {
  excavate(show, saveFind);
}
const drinks = [
  "蓝色星球气泡水",
  "火山热巧克力",
  "极地冰牛奶",
  "雨林抹茶拿铁",
  "银河星空果汁",
  "赤道精品咖啡",
];
const treats = [
  "地球慕斯",
  "熔岩蛋糕",
  "冰川冰淇淋",
  "森林水果塔",
  "星空马卡龙",
  "恐龙饼干",
];
let drink = 0,
  treat = 0;
function cafe() {
  show(
    "海洋咖啡厅 · 窗边下午茶",
    "<h3>饮品</h3>" +
      choices(drinks, "drink", drink) +
      "<h3>甜点</h3>" +
      choices(treats, "treat", treat) +
      '<div class="row activities"><button class="primary" data-seat>点单并坐到窗边</button><button data-whale>了解座头鲸 · 集章</button></div>',
  );
}
const tray = group(scene);
const cup = lit(0x51b1c6),
  cake = lit(0xffb776);
cyl(tray, cup, 0, 1.26, 0, 0.14, 0.34, 0.18);
cyl(tray, trim, 0.39, 1.1, -0.32, 0.27, 0.04);
cyl(tray, cake, 0.39, 1.22, -0.32, 0.18, 0.2, 0.18, 8);
tray.position.set(33.7, 0, 6.6);
tray.visible = false;
$("content").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if ("lab" in d) galleryAction(+d.lab);
  if ("mission" in d) {
    const [, target, spot] = quests[+d.mission];

    go(target);
    galleryAction(spot);
  }
  if ("finds" in d) collection();
  if ("keepClam" in d) { saveFind("砗磲"); b.textContent = "已收藏 ✓"; }
  if ("service" in d) talkToStaff();
  if ("tour" in d) map();
  if ("passport" in d) passport();
  if ("order" in d) cafe();
  if ("explain" in d) exhibit(current);
  if ("go" in d) go(+d.go);
  if ("lift" in d) {
    if (exploring) mode(false);
    go(0);
    player.set(0, 0, -8);
    yaw = pi;
    pitch = 0.2;
    updateAction();
  }
  if ("profile" in d) {
    profile = +d.profile;
    depth = profile ? 1 : 0;
    passport();
  }
  if ("dig" in d) dig();
  if ("return" in d) exhibit(1);
  if ("level" in d) {
    depth = +d.level;
    exhibit(current);
  }
  if ("correct" in d) {
    if (d.correct === "true") {
      saveFind(rooms[current][2]);
      const stamps = visited[profile];
      stamps.add(current);
      $("feedback").textContent =
        "答对了！" + names[profile] + " 已集章 " + stamps.size + " / 10";
      try {
        localStorage.setItem(
          "earth-pass-" + profile,
          JSON.stringify([...stamps]),
        );
      } catch {
        $("feedback").textContent += "（仅本次有效）";
      }
    } else $("feedback").textContent = "再看看上面的线索，换个答案试试。";
  }
  if ("drink" in d) {
    drink = +d.drink;
    cafe();
  }
  if ("treat" in d) {
    treat = +d.treat;
    cafe();
  }
  if ("whale" in d) exhibit(7);
  if ("seat" in d) {
    if (exploring) {
      panel.close();
      sit(drink, treat, drinks[drink] + " · " + treats[treat], cafe);
      return;
    }
    panel.close();
    third = false;
    frontView = false;
    seated = true;
    player.set(32.27, 0, 6.6);
    yaw = -pi / 2 - 0.39;
    pitch = 0.21;
    tray.visible = true;
    cup.color.set(
      [0x4cbdff, 0x78452f, 0xeeeeee, 0x76ac45, 0xa768db, 0x643829][drink],
    );
    cake.color.set(
      [0x4bacc9, 0x7b3523, 0xefeaf3, 0xe95030, 0xce82be, 0xeab56c][treat],
    );
    notify(drinks[drink] + " · " + treats[treat] + " 已上桌");
  }
};
$("map").onclick = map;
$("book").onclick = passport;
$("help").onclick = () =>
  show(
    "参观指南",
    "<p>点击探险任务加入地球探险队。五项任务可按任意顺序完成，记录随家庭成员分别保存。</p><p>光影探馆中，点击光点探索展品。拖动画面可查看两侧，滚轮可放大。底部图片能切换展馆。星形按钮打开个人图鉴。</p><p>选择 3D 自由漫游，按 W A S D 或方向键行走，拖动画面环视。触屏用方向摇杆移动，手机竖屏底部居中、横屏在左下；点击横屏/竖屏按钮切换，微信等不支持强制旋转的浏览器会启用网页兼容横屏，再次点击恢复竖屏。点击地面也能走向目标。</p><p>点击绿制服工作人员或头顶的岗位牌就能交谈。也可以在全馆导览里联系当前区域的工作人员。</p><p>走到展厅门前，点击提示或按 E 进入。到大厅后方的楼梯可以登上观景台。按 M 打开全馆导览，按 Esc 关闭弹窗。</p><p>先在参观护照里选择家庭成员，每个人有独立的三维头像、集章和图鉴。用右下角的相机保存照片，人像按钮依次切换第一人称、背面和正面，F键或正面按钮直接查看角色。</p><p>地球贴图取自 Three.js 示例资源。展馆壁画为艺术想象图，展品为教学示意模型。</p>",
  );
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    notify("此浏览器不支持网页全屏");
  }
};
// Native orientation first; use reversible, named compatibility mode in WebViews.
const orientationButton=$("orientation-toggle");
const landscapeQuery=matchMedia("(orientation: landscape)");
function syncOrientationButton(){
  const landscape=compatLandscape()||landscapeQuery.matches;
  orientationButton.textContent=landscape?"竖 ↻":"横 ↻";
  orientationButton.title=landscape?"切换竖屏":"切换横屏";
  orientationButton.setAttribute("aria-label",orientationButton.title);
  orientationButton.setAttribute("aria-pressed",String(landscape));
}
function onViewportOrientation(){
  const wasCompat=compatLandscape();
  updateCompatViewport();
  if(wasCompat&&!compatLandscape()&&panel.open){ panel.close(); }
  syncOrientationButton();
}
updateCompatViewport();
syncOrientationButton();
window.addEventListener("resize",onViewportOrientation);
landscapeQuery.addEventListener?.("change",onViewportOrientation);
let switchingOrientation=false;
orientationButton.onclick=async()=>{
  if(switchingOrientation)return;
  if(compatLandscape()){
    if(panel.open)panel.close();
    setCompatLandscape(false);syncOrientationButton();notify("已恢复竖屏");return;
  }
  const target=landscapeQuery.matches?"portrait":"landscape";
  switchingOrientation=true;
  try{
    if(target==="landscape"&&/MicroMessenger/i.test(navigator.userAgent))throw Error("wechat webview");
    if(typeof screen.orientation?.lock!=="function")throw Error("browser does not support locking");
    if(!document.fullscreenElement && document.documentElement.requestFullscreen)
      await document.documentElement.requestFullscreen();
    await screen.orientation.lock(target);
    await new Promise(resolve=>setTimeout(resolve,350));
    if(landscapeQuery.matches!==(target==="landscape"))throw Error("orientation unchanged");
    syncOrientationButton();
  }catch{
    if(target==="landscape"&&innerWidth<innerHeight){
      if(panel.open)panel.close();
      setCompatLandscape(true);syncOrientationButton();
      notify("已开启兼容横屏，请横拿手机");
    }else notify("请把手机转成竖屏");
  }finally{switchingOrientation=false;}
};
let audio, musicTimer;
$("sound").onclick = async () => {
  if (!audio) audio = new AudioContext();
  if (audio.state === "suspended" || !musicTimer) {
    await audio.resume();
    let note = 0;
    const play = () => {
      const osc = audio.createOscillator(),
        gain = audio.createGain(),
        t = audio.currentTime;
      osc.frequency.value = [
        196, 293.66, 369.99, 440, 329.63, 246.94, 220, 293.66, 392, 493.88, 440,
        329.63,
      ][note++ % 12];
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.043, t + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 5);
      osc.connect(gain).connect(audio.destination);
      osc.start();
      osc.stop(t + 5);
    };
    play();
    musicTimer = setInterval(play, 1250);
  } else {
    clearInterval(musicTimer);
    musicTimer = null;
    await audio.suspend();
  }
  $("sound").innerHTML = icon(musicTimer ? "music" : "muted");
  $("sound").title = musicTimer ? "关闭音乐" : "开启音乐";
  $("sound").setAttribute("aria-label", $("sound").title);
};
$("photo").onclick = () => {
  if (exploring) {
    gallery.photo();
    return;
  }
  renderer.render(scene, camera);
  const a = document.createElement("a");
  a.download = rooms[current][0] + "-" + Date.now() + ".jpg";
  a.href = renderer.domElement.toDataURL("image/jpeg", 0.96);
  a.click();
};
// Visitors face local -Z. Each moving part shares a draw call across its colours.
const visitorSurface = lit(0xffffff, { vertexColors: true, shininess: 8 });
function combinePart(part) {
  part.updateWorldMatrix(true, true);
  const inverse = part.matrixWorld.clone().invert();
  const pieces = [];
  part.traverse((obj) => {
    if (!obj.isMesh) return;
    const geo = obj.geometry.toNonIndexed();
    geo.applyMatrix4(
      new T.Matrix4().multiplyMatrices(inverse, obj.matrixWorld),
    );
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3)
      obj.material.color.toArray(colors, i);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    pieces.push(geo);
  });
  part.clear();
  mesh(part, mergeGeometries(pieces), visitorSurface, 0, 0, 0);
}

const people = [];
function personModel({
  x,
  z,
  yaw,
  scale = 1,
  coat,
  hair,
  complexion = 0xf1b989,
  style,
  pack,
  pose,
  gaze = 0,
  route,
  uniform = false,
  playable = false,
  face = "round",
}) {
  const root = group(scene, x, 0, z);
  root.rotation.y = yaw;
  root.scale.setScalar(scale);
  const sitting = pose === "sit";
  const hips = group(root, 0, sitting ? 0.7 : 0.82, 0);
  const torso = group(hips);
  const head = group(hips, 0, 0.76, 0);
  const shirt = lit(coat),
    skin = lit(complexion),
    locks = lit(hair);
  const pants = lit(playable ? (style === "ponytail" ? 0x494b75 : style === "swept" ? 0x314248 : 0x263e68) : 0x253850),
    black = lit(0x241c20),
    linen = lit(0xffedce);
  shade(root, 0, 0, 1.14, 0.87);

  // Rounded jacket, ribbed hem and collar.
  ball(torso, shirt, 0, 0.33, 0, 0.245, 0.36, 0.164);
  cyl(torso, shirt, 0, 0.26, 0, 0.24, 0.39, 0.222, 16).scale.z = 0.66;
  cyl(torso, linen, 0, 0.071, 0, 0.244, 0.036, 0.244, 16).scale.z = 0.68;
  cyl(torso, skin, 0, 0.61, 0, 0.095, 0.2, 0.095, 12);
  ball(torso, linen, 0, 0.58, 0, 0.152, 0.056, 0.147);
  box(torso, linen, 0, 0.33, -0.164, 0.014, 0.42, 0.015);
  if (uniform) {
    for (const s of [-1, 1]) {
      rod(torso, gold, v(s * 0.115, 0.595, -0.09), v(0, 0.32, -0.196), 0.015);
      box(torso, gold, s * 0.194, 0.516, -0.068, 0.085, 0.034, 0.131);
    }
    box(torso, gold, 0, 0.25, -0.195, 0.142, 0.165, 0.02);
    box(torso, linen, 0, 0.25, -0.208, 0.126, 0.143, 0.01);
    ball(torso, ink, 0, 0.274, -0.215, 0.031, 0.031, 0.005);
    box(torso, ink, 0, 0.214, -0.215, 0.086, 0.012, 0.006);
    if (pose === "barista") {
      box(torso, wood, 0, 0.174, -0.173, 0.367, 0.384, 0.02);
      box(torso, gold, 0, 0.097, -0.186, 0.223, 0.025, 0.012);
    }
  }
  if (pack) {
    const bag = lit(pack);
    ball(torso, bag, 0, 0.34, 0.185, 0.21, 0.273, 0.115);
    box(torso, bag, 0, 0.29, 0.202, 0.37, 0.32, 0.15);
    box(torso, bronze, 0, 0.231, 0.289, 0.275, 0.142, 0.047);
    box(torso, gold, 0, 0.283, 0.315, 0.26, 0.012, 0.01);
    box(torso, linen, 0, 0.43, 0.298, 0.088, 0.06, 0.012);
    for (const s of [-1, 1]) {
      ball(torso, bag, s * 0.155, 0.51, 0, 0.042, 0.116, 0.16);
      rod(
        torso,
        bag,
        v(s * 0.156, 0.57, -0.124),
        v(s * 0.185, 0.18, -0.117),
        0.026,
      );
    }
  }
  if (playable) {
    // Explorer jacket seams, contrasting cuffs and embroidered badge.
    const seam = lit(0xd6e6e7);
    for (const side of [-1, 1]) {
      box(torso, seam, side * 0.115, 0.24, -0.167, 0.10, 0.022, 0.014);
      box(torso, shirt, side * 0.115, 0.19, -0.169, 0.103, 0.088, 0.025);
      rod(torso, linen, v(side * 0.08, 0.57, -0.14), v(side * 0.15, 0.42, -0.166), 0.012);
    }
    ball(torso, gold, 0.127, 0.43, -0.173, 0.045, 0.045, 0.009);
    ball(torso, ink, 0.127, 0.43, -0.181, 0.029, 0.029, 0.007);
  }
  if (playable && face === "teen") torso.scale.x = 0.89;
  combinePart(torso);

  if (!playable) {
  ball(head, skin, 0, 0, 0, 0.215, 0.227, 0.203);
  ball(head, locks, 0, 0.105, 0.027, 0.229, 0.166, 0.222);
  ball(head, locks, 0, 0.02, 0.093, 0.224, 0.206, 0.157);
  ball(head, locks, 0.092, 0.125, -0.14, 0.135, 0.073, 0.068).rotation.z =
    -0.42;
  for (const s of [-1, 1]) {
    ball(head, skin, s * 0.21, -0.016, 0, 0.038, 0.056, 0.041);
    ball(head, black, s * 0.079, -0.012, -0.191, 0.014, 0.022, 0.012);
    ball(head, lit(0xd28766), s * 0.119, -0.057, -0.155, 0.031, 0.014, 0.016);
    if (style === "bob")
      ball(head, locks, s * 0.193, -0.043, 0.04, 0.062, 0.203, 0.15);
    if (style === "glasses") {
      mesh(
        head,
        new T.TorusGeometry(0.058, 0.008, 6, 20),
        ink,
        s * 0.077,
        -0.013,
        -0.207,
      );
    }
  }
  if (style === "glasses")
    box(head, ink, 0, -0.007, -0.208, 0.04, 0.012, 0.012);
  ball(head, bronze, 0, -0.088, -0.188, 0.028, 0.007, 0.006);
  if (style === "bun") ball(head, locks, 0, 0.246, 0.132, 0.127, 0.116, 0.119);
  if (style === "cap") {
    ball(head, shirt, 0, 0.16, 0.013, 0.243, 0.159, 0.246);
    ball(head, shirt, 0, 0.106, -0.208, 0.209, 0.029, 0.152);
    ball(head, linen, 0, 0.315, 0.015, 0.038, 0.02, 0.038);
  }
  if (style === "braids") {
    for (const s of [-1, 1]) {
      ball(head, locks, s * 0.19, -0.118, 0.138, 0.074, 0.187, 0.08);
      ball(head, shirt, s * 0.19, -0.22, 0.14, 0.077, 0.039, 0.077);
    }
  }
  } else {
    // Friendly stylized vinyl-toy faces: no prominent whites, layered eyeballs
    // or separate jaw pieces. Tiny highlights and a curved smile read clearly.
    const shape={
      round:{w:.218,h:.226,d:.207,eye:.083,ew:.024,eh:.028,smile:.047},
      teen:{w:.193,h:.242,d:.197,eye:.077,ew:.025,eh:.029,smile:.046},
      adult:{w:.210,h:.235,d:.203,eye:.082,ew:.020,eh:.023,smile:.045},
      soft:{w:.202,h:.230,d:.202,eye:.080,ew:.023,eh:.027,smile:.044},
      little:{w:.231,h:.218,d:.206,eye:.087,ew:.026,eh:.033,smile:.043}
    }[face];
    const {w,h,d,eye,ew,eh,smile}=shape;
    const eyeY=face==="teen"?.012:-.005;
    const matteSkin=lit(complexion,{shininess:4,specular:0x191919});
    const eyeInk=lit(0x302422,{shininess:12});
    const highlight=lit(0xfff8eb), rosy=lit(face==="teen"?0xd99480:0xd7987d), mouthInk=lit(0x805449);
    const surface=(x,y)=>-d*Math.sqrt(Math.max(.10,1-(x/w)**2-(y/h)**2));
    ball(head,matteSkin,0,0,0,w,h,d);
    ball(head,locks,0,h*.64,.045,w+.016,h*.58,d+.018);
    ball(head,locks,0,.023,d*.66,w+.010,h*.88,d*.55);
    for(const side of [-1,1]){
      ball(head,matteSkin,side*(w-.015),-.020,.016,.031,.048,.032);
      const x=side*eye,z=surface(x,eyeY);
      const dot=ball(head,eyeInk,x,eyeY,z-.003,ew,eh,.011);
      dot.rotation.y=side*.27;
      dot.rotation.z=side*(face==="teen"?.12:.02);
      ball(head,highlight,x-.006,eyeY+.009,z-.014,.0055);
      const by=eyeY+eh+.037;
      const brow=ball(head,locks,x,by,surface(x,by)-.004,ew*.94,.006,.006);
      brow.rotation.z=side*.10;
      const cheekX=side*w*.61,cy=-h*.30;
      ball(head,rosy,cheekX,cy,surface(cheekX,cy)-.002,.025,.009,.005).rotation.y=side*.25;
    }
    // A small rounded nose and a shallow upward-curving smile.
    ball(head,matteSkin,0,-.044,surface(0,-.044)-.004,.024,.024,.016);
    const my=-h*.43;
    const smilePoints=[
      v(-smile,my+.009,surface(-smile,my+.009)-.006),
      v(0,my-.005,surface(0,my-.005)-.006),
      v(smile,my+.009,surface(smile,my+.009)-.006)
    ];
    mesh(head,new T.TubeGeometry(new T.CatmullRomCurve3(smilePoints),12,.005,6,false),mouthInk,0,0,0);
    if(style==="glasses"){
      for(const side of [-1,1]) mesh(head,new T.TorusGeometry(.055,.007,6,24),ink,side*eye,eyeY,surface(side*eye,eyeY)-.022);
      box(head,ink,0,eyeY+.005,-d-.023,.065,.009,.01);
    }
    if(style==="swept"){
      for(let i=0;i<5;i++)
        ball(head,locks,-w*.73+i*w*.3,h*.62+i*.006,-d*.62,.071,.078,.083).rotation.z=-.62;
    } else if(style==="ponytail"){
      for(const side of [-1,1]) ball(head,locks,side*(w-.014),h*.04,d*.18,.043,h*.78,.097);
      ball(head,locks,-w*.30,h*.48,-d*.67,w*.72,.048,.058).rotation.z=.27;
      ball(head,locks,0,-.02,d+.025,.112,.168,.102);
      ball(head,locks,0,-.192,d+.092,.095,.205,.089).rotation.x=-.32;
      ball(head,shirt,0,.081,d+.06,.095,.037,.088);
    } else if(style==="cap"){
      ball(head,shirt,0,h*.68,.012,w+.025,h*.64,d+.029);
      ball(head,shirt,0,h*.42,-d-.03,w+.012,.029,.13);
      ball(head,linen,0,h*1.29,.014,.032,.016,.031);
      for(const side of [-1,1]) ball(head,locks,side*w*.76,-.006,.01,.036,.10,.07);
    } else if(style==="bob"){
      for(const side of [-1,1]) ball(head,locks,side*(w-.01),-.035,.036,.050,h*.85,.13);
      ball(head,locks,-w*.23,h*.53,-d*.66,w*.78,.054,.06).rotation.z=.22;
    }
  }
  combinePart(head);

  const arms = [],
    legs = [];
  for (const s of [-1, 1]) {
    const arm = group(hips, s * (playable && face === "teen" ? 0.206 : 0.231), 0.478, 0);
    const elbow = v(s * 0.058, -0.265, -0.02);
    const hand = v(s * 0.042, -0.505, -0.105);
    if (pose === "welcome" && s === 1) {
      elbow.set(0.18, -0.06, -0.08);
      hand.set(0.24, 0.196, -0.167);
    } else if (pose === "barista") {
      elbow.set(s * 0.06, -0.21, -0.05);
      hand.set(-s * 0.13, -0.075, -0.338);
    } else if (pose === "camera") {
      elbow.set(s * 0.066, -0.169, -0.194);
      hand.set(-s * 0.105, 0.203, -0.31);
    } else if (sitting || pose === "read") {
      elbow.set(s * 0.04, -0.226, -0.05);
      hand.set(-s * 0.09, -0.13, -0.355);
    } else if (pose === "point" && s === 1) {
      elbow.set(0.04, 0.092, -0.224);
      hand.set(0.049, 0.243, -0.456);
    }
    ball(arm, shirt, 0, 0, 0, 0.091);
    rod(arm, shirt, v(), elbow, 0.09);
    ball(arm, shirt, ...elbow.toArray(), 0.09);
    rod(arm, shirt, elbow, hand, 0.073);
    ball(arm, skin, ...hand.toArray(), 0.078);
    if (playable) {
      const cuff = elbow.clone().lerp(hand, 0.83);
      ball(arm, linen, ...cuff.toArray(), 0.079, 0.036, 0.079);
      ball(arm, skin, hand.x - s * 0.045, hand.y + 0.016, hand.z - 0.035, 0.032, 0.044, 0.033);
    }
    combinePart(arm);
    arms.push(arm);

    const leg = group(hips, s * 0.113, 0, 0);
    const knee = sitting ? v(0, -0.023, -0.4) : v(0, -0.354, -0.008);
    const ankle = sitting ? v(0, -0.49, -0.43) : v(0, -0.722, 0);
    rod(leg, pants, v(), knee, 0.106);
    ball(leg, pants, ...knee.toArray(), 0.105);
    rod(leg, pants, knee, ankle, 0.092);
    ball(leg, linen, 0, ankle.y - 0.021, ankle.z - 0.05, 0.105, 0.076, 0.162);
    box(leg, shirt, 0, ankle.y - 0.035, ankle.z + 0.049, 0.177, 0.045, 0.086);
    if (playable) {
      box(leg, black, 0, ankle.y - 0.078, ankle.z - 0.063, 0.19, 0.033, 0.30);
      for (let i = 0; i < 3; i++)
        box(leg, linen, 0, ankle.y + 0.037, ankle.z - 0.083 + i * 0.023, 0.091, 0.009, 0.009);
    }
    combinePart(leg);
    legs.push(leg);
  }
  if (pose === "camera") {
    box(hips, ink, 0, 0.713, -0.313, 0.31, 0.198, 0.137);
    box(hips, black, 0, 0.835, -0.311, 0.12, 0.052, 0.11);
    rod(hips, black, v(0, 0.71, -0.36), v(0, 0.747, -0.54), 0.084);
    rod(hips, gold, v(0, 0.744, -0.51), v(0, 0.746, -0.523), 0.09);
  }
  if (pose === "read") {
    for (const s of [-1, 1]) {
      const page = group(hips, s * 0.092, 0.376, -0.36);
      page.rotation.set(-0.74, -s * 0.24, 0);
      box(page, ink, 0, 0, -0.015, 0.2, 0.254, 0.028);
      box(page, linen, 0, 0, 0.004, 0.187, 0.24, 0.022);
    }
  }
  if (pose === "barista") {
    cyl(hips, linen, 0, 0.404, -0.348, 0.077, 0.158, 0.097, 18);
    cyl(hips, bronze, 0, 0.485, -0.348, 0.084, 0.006, 0.084, 18);
  }
  const model = {
    root,
    hips,
    head,
    arms,
    legs,
    gaze,
    pose,
    route,
    yaw,
    x,
    z,
    uniform,
  };
  if (!playable) people.push(model);
  return model;
}

personModel({
  x: -3.92,
  z: 10.15,
  yaw: -0.38,
  coat: 0xb54c36,
  hair: 0x392226,
  style: "bun",
  gaze: 0.27,
});
personModel({
  x: -3.04,
  z: 9.87,
  yaw: -0.29,
  scale: 0.78,
  coat: 0xf4b22f,
  hair: 0x302126,
  style: "cap",
  pack: 0x216da2,
  pose: "point",
  gaze: 0.38,
});
personModel({
  x: 4.03,
  z: 10.65,
  yaw: 0.38,
  coat: 0x2a8181,
  hair: 0x25222a,
  pack: 0xb77539,
  pose: "camera",
  gaze: 0.2,
});
personModel({
  x: 6.58,
  z: 8.98,
  yaw: 1.02,
  coat: 0xd9c6aa,
  hair: 0x31201a,
  style: "bob",
  pack: 0x8f3c35,
  route: [2.52, 6.48],
  gaze: 0.24,
});
personModel({
  x: -28.3,
  z: -11.96,
  yaw: pi,
  scale: 0.81,
  coat: 0x60aaa3,
  hair: 0x38272a,
  style: "braids",
  pack: 0xad3f54,
  gaze: 0.46,
});
personModel({
  x: 29.4,
  z: 20.53,
  yaw: pi,
  coat: 0x4a638e,
  hair: 0x262130,
  style: "glasses",
  pose: "read",
  gaze: -0.37,
});
personModel({
  x: 30.13,
  z: 6.6,
  yaw: pi / 2,
  coat: 0x438373,
  hair: 0xb4aaa0,
  style: "glasses",
  pose: "sit",
});
personModel({
  x: 27.27,
  z: 11.4,
  yaw: -pi / 2,
  coat: 0xd58041,
  hair: 0x382321,
  complexion: 0xb67651,
  style: "bob",
  pose: "sit",
});

// The desk faces the entrance and keeps the central aisle clear.
const reception = group(scene, -4.51, 0, 12.06);
reception.rotation.y = 0.47;
box(reception, ink, 0, 0.45, 0, 1.65, 0.9, 0.59);
box(reception, gold, 0, 0.095, 0, 1.69, 0.078, 0.63);
box(reception, gold, 0, 0.905, 0, 1.79, 0.054, 0.71);
box(reception, trim, 0, 0.961, 0, 1.83, 0.072, 0.73);
print(reception, "咨 询 台", 0, 0.635, 0.302, 1.12, 0.307);
for (let i = 0; i < 4; i++)
  box(
    reception,
    i % 2 ? trim : ink,
    -0.57,
    1.01 + 0.024 * i,
    0,
    0.32,
    0.022,
    0.25,
  );
shade(reception, 0, 0, 2.7, 1.4);
block(-4.51, 12.06, 1.86, 1.32);

// Each entry corresponds to the same index in rooms.
const staff = [
  {
    role: "接待员",
    name: "小可可",
    x: -4.76,
    z: 11.57,
    yaw: -pi + 0.47,
    style: "bun",
    pose: "welcome",
    greeting:
      "欢迎来到地球自然博物馆！第一次来，可以先去地球历史馆挖化石。想收集纪念章的话，记得先选好自己的参观护照。",
    options:
      '<button data-tour>全馆导览</button><button data-passport>选择护照</button><button data-go="1">去地球历史馆</button><button data-go="7">去咖啡厅</button>',
  },
  {
    role: "化石老师",
    name: "小YI",
    x: -28.85,
    z: -6.12,
    yaw: -1.21,
    style: "glasses",
    greeting:
      "看看长颈恐龙的尾巴，越往末端，骨头有什么变化？一起来找出埋在岩层里的五种骨骼吧。",
    options: "<button data-dig>开始挖掘</button>",
  },
  {
    role: "矿物讲解员",
    name: "小晶",
    x: -27.65,
    z: -2.82,
    yaw: -1.92,
    style: "bob",
    pose: "welcome",
    greeting:
      "挑一根完整的紫水晶，绕到侧面数数它有几个柱面。然后看看旁边的小晶体，它们的大小不同，外形有什么共同点？",
  },
  {
    role: "建筑讲解员",
    name: "陈老师",
    x: -27.7,
    z: 11.82,
    yaw: -1.07,
    style: "glasses",
    greeting:
      "先看最高一层的屋檐，再看最下面一层。哪一层伸得更远？试着用手指沿屋顶、斗拱和柱子，一路找到地面。",
  },
  {
    role: "科技辅导员",
    name: "小军老师",
    x: -27.7,
    z: 15.18,
    yaw: -2.02,
    style: "cap",
    greeting:
      "如果你是火箭设计师，会让已经用空的助推器继续跟着飞吗？想想背着空箱子爬楼梯的感觉。",
  },
  {
    role: "自然讲解员",
    name: "小鹿",
    x: 27.7,
    z: -6.18,
    yaw: 1.09,
    style: "bun",
    pose: "welcome",
    greeting:
      "请你找出大象身上可以当扇子的部位。再想一想，除了扇风，它还能怎么帮助大象散热？",
  },
  {
    role: "海洋讲解员",
    name: "周老师",
    x: 25.65,
    z: -3.12,
    yaw: .35,
    style: "glasses",
    greeting:
      "看一看海龟的前肢，像不像两支船桨？猜猜海龟和鲸鱼有什么共同点，再去咖啡厅找找答案。",
    options: '<button data-go="7">去看座头鲸</button>',
  },
  {
    role: "咖啡师",
    name: "阿宁",
    x: 26.62,
    z: 7.98,
    yaw: 1.91,
    style: "cap",
    pose: "barista",
    greeting:
      "欢迎来海洋咖啡厅！今天想试试蓝色星球气泡水，还是火山热巧克力？选好饮品和甜点，我帮你安排窗边的座位。",
    options: "<button data-order>看菜单，选座点单</button>",
  },
  {
    role: "图书管理员",
    name: "许老师",
    x: 27.91,
    z: 16.12,
    yaw: 2.12,
    style: "bob",
    pose: "read",
    greeting:
      "桌上摊开的是《雨林观察手册》。如果你喜欢追踪一滴水的旅行，可以接着去花园观察喷泉。想认识动物，可以去自然生命馆。",
    options:
      '<button data-go="9">去生态花园</button><button data-go="5">去自然生命馆</button>',
  },
  {
    role: "生态老师",
    name: "阿紫老师",
    x: 3.3,
    z: 32.5,
    yaw: 0.57,
    style: "bun",
    pose: "welcome",
    greeting:
      "绕过喷泉，走进正对大门的生态园，观察洛阳牡丹和蝴蝶兰，再看看组培室里培养瓶中的小苗如何长大。",
    options: '<button data-lab="3">牡丹养护</button><button data-lab="4">蝴蝶兰组培</button><button data-lab="5">组培室</button><button data-go="8">去读雨林手册</button>',
  },
];
for (const member of staff) {
  const model = personModel({
    ...member,
    uniform: true,
    coat: 0x10545a,
    hair: 0x30232a,
  });
  member.root = model.root;
  block(member.x, member.z, 0.53, 0.53);
}

const staffButton = $("staff");
const projected = v();
function updateStaffLabel() {
  const member = staff[current];
  const position = member.root.position;
  if (seated || lift || position.distanceToSquared(player) > 81) {
    staffButton.hidden = true;
    return;
  }
  camera.updateMatrixWorld();
  projected.copy(position).y += 2.02;
  projected.project(camera);
  const left = ((projected.x + 1) * viewportWidth()) / 2;
  const top = ((1 - projected.y) * viewportHeight()) / 2;
  if (
    Math.abs(projected.z) > 1 ||
    top < 110 ||
    top > viewportHeight() - 75 ||
    left < 48 ||
    left > viewportWidth() - 48
  ) {
    staffButton.hidden = true;
    return;
  }
  if (staffButton.dataset.role !== member.role) {
    staffButton.dataset.role = member.role;
    staffButton.innerHTML = icon("person") + member.role;
    staffButton.title = "与" + member.name + "交谈";
  }
  staffButton.style.left = left + "px";
  staffButton.style.top = top + "px";
  staffButton.hidden = false;
}
function talkToStaff() {
  destination = null;
  const { role, name, greeting, options = "" } = staff[current];
  const label = current === 7 ? "认识座头鲸" : "讲解" + rooms[current][2];
  show(
    role + " · " + name,
    "<p>" +
      greeting +
      '</p><div class="row">' +
      options +
      "<button data-explain>" +
      label +
      "</button></div>",
  );
}
staffButton.onclick = talkToStaff;

let visitTime = 0;
function updatePeople(dt) {
  visitTime += dt;
  people.forEach((guest, index) => {
    const {
      root,
      hips,
      head,
      arms,
      legs,
      gaze,
      pose,
      route,
      x,
      z,
      yaw,
      uniform,
    } = guest;
    const phase = visitTime + index * 1.83;
    head.rotation.x = gaze + Math.sin(phase * 1.1) * 0.04;
    head.rotation.y =
      Math.sin(phase * 0.65) * (pose === "camera" ? 0.025 : 0.24);
    if (route) {
      // Turn at each end, then pause to look at the display.
      const time = visitTime % 20;
      const back = time >= 10;
      const section = time % 10;
      const progress = T.MathUtils.smoothstep(section, 0, 6);
      const mix = back ? 1 - progress : progress;
      root.position.set(
        T.MathUtils.lerp(x, route[0], mix),
        0,
        T.MathUtils.lerp(z, route[1], mix),
      );
      const turn = T.MathUtils.smoothstep(section, 8.6, 10);
      if (back) {
        // Face the bronze vessel before turning back toward the globe.
        const atCase = T.MathUtils.smoothstep(section, 5.4, 6.7);
        root.rotation.y =
          T.MathUtils.lerp(yaw - pi, -0.45, atCase) + turn * (yaw + 0.45);
      } else {
        root.rotation.y = yaw - turn * pi;
      }
      const stride = Math.sin(progress * 8 * pi);
      hips.position.y = 0.82 + stride * stride * 0.027;
      for (let i = 0; i < 2; i++) {
        const swing = (i ? 1 : -1) * stride;
        legs[i].rotation.x = swing * 0.4;
        arms[i].rotation.x = -swing * 0.27;
      }
    }
    if (pose === "point") arms[1].rotation.x = Math.sin(phase * 1.6) * 0.085;
    const distance = root.position.distanceToSquared(player);
    if (uniform) {
      root.visible = distance < 625;
      if (pose === "welcome") arms[1].rotation.z = 0.18 * Math.sin(phase * 3);
      if (distance < 49) {
        const angle = Math.atan2(x - player.x, z - player.z) - yaw;
        head.rotation.y = T.MathUtils.clamp(
          Math.atan2(Math.sin(angle), Math.cos(angle)),
          -0.65,
          0.65,
        );
        head.rotation.x += 0.07;
      }
      return;
    }
    root.visible =
      distance < 900 &&
      distance > 0.49 &&
      root.position.distanceToSquared(camera.position) > 5;
  });
}

// Each passport has its own character; original four save keys remain intact.
const avatarProfiles = [
  {face: "round", scale: 0.82, coat: 0x317fca, hair: 0x2b2420, style: "swept", pack: 0xf3b644},
  {face: "teen", scale: 0.99, coat: 0xb46bb5, hair: 0x3b2829, style: "ponytail", pack: 0x6ac0c3},
  {face: "adult", scale: 1.07, coat: 0x366d52, hair: 0x29232c, style: "glasses", pack: 0xc08848},
  {face: "soft", scale: 1.02, coat: 0xc46a55, hair: 0x372729, style: "bob", pack: 0x4b7396},
  {face: "little", scale: 0.73, coat: 0xe0883c, hair: 0x272123, style: "cap", pack: 0x458f70},
];
const avatars = avatarProfiles.map(config => {
  const model = personModel({x: 0, z: 0, yaw: 0, playable: true, ...config});
  model.root.visible = false;
  return model;
});
$("person").onclick = () => {
  if (seated) go(7);
  if (!third) { third = true; frontView = false; }
  else if (!frontView) { frontView = true; }
  else { third = false; frontView = false; }
  notify(frontView ? "正面视角 · 看看你的角色" : third ? "第三人称背面视角" : "第一人称视角");
};
$("frontview").onclick = () => {
  if (seated) go(7);
  if (exploring) mode(false);
  third = true;
  frontView = !frontView;
  notify(frontView ? "正面视角 · 看看你的角色" : "第三人称背面视角");
};

let destination = null,
  lift = null;
function updateAction() {
  station = "globe";
  let text = "进入地球内部";
  const botanySpot=current===9?[[-2.65,53.55,3,"洛阳牡丹 · 互动"],[2.65,53.55,4,"蝴蝶兰 · 互动"],[0,57.0,5,"组培室"]].find(([x,z])=>Math.hypot(player.x-x,player.z-z)<2.7):null;
  if(botanySpot){station="botany-"+botanySpot[2];text=botanySpot[3];}
  else if (
    !staffButton.hidden &&
    staff[current].root.position.distanceToSquared(player) < 6.25
  ) {
    station = "staff";
    text = "询问" + staff[current].role;
  } else if (current) {
    station = "room";
    text = seated
      ? "离开座位"
      : [
          "",
          "穿越 46 亿年",
          "水晶实验室",
          "拆解楼阁",
          "火箭发射",
          "观察非洲象",
          "驾驶潜水艇",
          "入座点单",
          "雨林观察手册",
          "水的旅行",
        ][current];
  } else {
    if(Math.abs(player.x)<2.7&&player.z>5.4&&player.z<8.5&&Math.cos(yaw)>.35){station="gf4";text="高分四号";}
    const door = roomInfo.findIndex(
      (r, i) =>
        i && Math.abs(player.x - r.x) < 13 && Math.abs(player.z - r.z) < 3,
    );
    if(station==="gf4"){}
    else if (Math.abs(player.x) < 3 && player.z < -6) {
      station = "lift";
      text = player.y > 3 ? "下行至大厅" : "乘电梯上观景台";
    } else if (player.z > 20 && Math.abs(player.x) < 5 && Math.cos(yaw) < 0) {
      station = 9;
      text = "走进生态花园";
    } else if (door > 0) {
      station = door;
      text = "进入" + rooms[door][0];
    } else if (
      Math.abs(player.z - 6) < 4 &&
      Math.abs(Math.abs(player.x) - 8) < 3
    ) {
      station = player.x < 0 ? 2 : "bronze";
      text = station === 2 ? "前往矿物宝石馆" : "青铜鼎";
    } else if (Math.abs(player.x) > 11 || player.z < 0) {
      station = "map";
      text = "选择展馆";
    }
  }
  if (text !== lastAction) {
    for (const btn of $("activities").children)
      btn.hidden = btn.textContent === text;
    $("activities").hidden = seated;
    lastAction = text;
    $("action").innerHTML =
      icon(station === "globe" ? "globe" : "pin") + text + icon("arrow");
  }
}
$("action").onclick = () => {
  destination = null;
  if (lift) return;
  if (station === "lift") {
    lift = { up: player.y < 3, elapsed: 0 };
    third = false;
    frontView = false;
    yaw = pi;
    pitch = lift.up ? -0.09 : 0.15;
    return;
  }
  if (seated) go(7);
  else if (station === "staff") talkToStaff();
  else if (station === "map") map();
  else if (station === "gf4") galleryAction(4);
  else if (typeof station === "string" && station.startsWith("botany-")) galleryAction(Number(station.slice(7)));
  else if (station === "bronze")
    show(
      "青铜鼎",
      '<p>鼎最初是烹煮食物的器具，也曾用于祭祀和典礼。绕着这件示意模型走一圈，看看三条腿怎样稳稳托住圆形的鼎身。</p><button data-go="3">前往人类文明馆</button>',
    );
  else if (typeof station === "number") go(station);
  else if (current === 7) cafe();
  else galleryAction([1, 1, 0, 1, 0, 0, 1, 1, 0, 1][current]);
};
window.addEventListener("keydown", (e) => {
  if ($("windowSeat")) {
    if (e.code === "Escape") $("leave").click();
    return;
  }
  if (panel.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (
    exploring &&
    ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowDown", "ArrowUp"].includes(e.code)
  )
    mode(false);
  if (exploring && e.code === "KeyE") {
    galleryAction(1);
    return;
  }
  if (exploring && ["ArrowRight", "ArrowLeft"].includes(e.code)) {
    go((current + (e.code === "ArrowRight" ? 1 : 9)) % 10);
    return;
  }
  if (e.code === "KeyF" && !e.repeat) { $("frontview").click(); return; }
  if (e.code === "KeyM") map();
  else if (e.code === "KeyE" && !e.repeat) $("action").click();
  else {
    destination = null;
    keys.add(e.code);
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("blur", () => {
  keys.clear();
  joyX = joyY = 0;
  drag = null;
});
const view = $("view");
view.onpointerdown = (e) => {
  view.setPointerCapture(e.pointerId);
  const point=logicalPoint(e);
  drag = { id: e.pointerId, x: point.x, y: point.y, yaw, pitch };
  destination = null;
};
view.onpointermove = (e) => {
  if (drag?.id !== e.pointerId) return;
  const point=logicalPoint(e);
  yaw = drag.yaw - (point.x - drag.x) * 0.005;
  pitch = T.MathUtils.clamp(
    drag.pitch - (point.y - drag.y) * 0.004,
    -1.15,
    1.27,
  );
};
view.onpointerup = (e) => {
  const point=logicalPoint(e);
  if (
    drag &&
    Math.hypot(point.x - drag.x, point.y - drag.y) < 5 &&
    !seated
  ) {
    const ray = new T.Raycaster();
    ray.setFromCamera(
      {
        x: (2 * point.x) / viewportWidth() - 1,
        y: 1 - (2 * point.y) / viewportHeight(),
      },
      camera,
    );
    if (
      !lift &&
      ray
        .intersectObject(staff[current].root, true)
        .some((hit) => hit.distance < 12 && hit.point.y > 0.08)
    )
      talkToStaff();
    else if (!current && (ray.intersectObject(gfSatellite,true).some(hit=>hit.distance<22)||ray.intersectObject(gfTouch).some(hit=>hit.distance<8))) galleryAction(4);
    else if (!current && ray.intersectObject(hovering.whale, true).length)
      galleryAction(2);
    else if (!current && ray.intersectObject(earth).length) galleryAction(1);
    else
      destination = ray.ray.intersectPlane(
        new T.Plane(v(0, 1, 0), -player.y),
        v(),
      );
  }
  drag = null;
};
view.onpointercancel = () => (drag = null);
const stick = $("stick");
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId);
  destination = null;
  stick.onpointermove(e);
};
stick.onpointermove = (e) => {
  if (!stick.hasPointerCapture(e.pointerId)) return;
  const p=elementPoint(e,stick);
  let x=p.x-p.width/2,y=p.y-p.height/2;
  const range = Math.max(30, Math.hypot(x, y));
  joyX = x / range;
  joyY = y / range;
  stick.firstElementChild.style.transform =
    "translate(" + joyX * 28 + "px," + joyY * 28 + "px)";
};
stick.onlostpointercapture = () => {
  joyX = joyY = 0;
  stick.firstElementChild.style.transform = "";
};
// World coordinates of library spiral: room (30,18), rotated -90 degrees.
function libraryHeight(x,z,y){
  if(x<22.55||x>37.25||z<14.0||z>22.0)return null;
  const dx=x-34.7,dz=z-19.8,r=Math.hypot(dx,dz);
  const candidates=[];
  if(r>=.48&&r<=1.94){
    const angle=Math.atan2(dx,dz);
    for(let j=0;j<28;j++){
      const center=-pi/2+j*pi/12;
      const diff=Math.atan2(Math.sin(angle-center),Math.cos(angle-center));
      if(Math.abs(diff)<=pi/24+.035)candidates.push((j+1)*.16);
    }
  }
  // Upper balcony is reached only from the stairs, not teleported from ground level.
  if(y>4.05 && z>=20.59 && z<=22 && x>=23&&x<=37)candidates.push(4.48);
  const near=candidates.filter(h=>Math.abs(h-y)<=.36).sort((a,b)=>Math.abs(a-y)-Math.abs(b-y));
  return near.length?near[0]:0;
}
function height(x, z) {
  const lib=libraryHeight(x,z,player.y);
  if(lib!==null)return lib;
  if (z <= -10.8 && Math.abs(x) < 21.6) return 5;
  if (Math.abs(x) > 5.5 && Math.abs(x) < 10.5 && z < -1)
    return Math.min(5, (-z - 1) * 0.5 + 0.12);
  return 0;
}
function legal(x, z) {
  if (z > 23.28) {
    if (
      z > 59.0 ||
      Math.abs(x) > (z < 25 ? 3.9 : z > 50.7 ? 4.65 : 10.8) ||
      Math.hypot(x, z - 39) < 4.12
    )
      return false;
    return !barriers.some(
      ([left, right, back, front]) =>
        x > left - 0.32 &&
        x < right + 0.32 &&
        z > back - 0.32 &&
        z < front + 0.32,
    );
  }
  if (
    (Math.abs(x) > 20.8 && Math.abs(x) < 22.6 && z < -10.5) ||
    z < -13.35 ||
    Math.abs(x) > 37.25 ||
    Math.hypot(x, z) < 5.36
  )
    return false;
  if (Math.abs(height(x, z) - player.y) > 0.35) return false;
  if (Math.abs(x) > 21.45) {
    const dist = Math.abs(z - 9 * Math.round(z / 9));
    if (z > 22 || z < -13 || dist > (Math.abs(x) < 22.6 ? 2 : 4)) return false;
  }
  return !barriers.some(
    ([left, right, back, front]) =>
      x > left - 0.32 &&
      x < right + 0.32 &&
      z > back - 0.32 &&
      z < front + 0.32,
  );
}
function move(dt, t) {
  const held = (a, b) => Number(keys.has(a) || keys.has(b));
  const forward = held("KeyW", "ArrowUp") - held("KeyS", "ArrowDown") - joyY;
  const right = held("KeyD", "ArrowRight") - held("KeyA", "ArrowLeft") + joyX;
  const delta = v(right, 0, -forward).applyAxisAngle(v(0, 1, 0), yaw);
  if (destination) {
    delta.subVectors(destination, player);
    delta.y = 0;
    if (delta.length() < 0.16) destination = null;
    else delta.normalize();
  }
  if (panel.open || seated || lift) delta.set(0, 0, 0);
  delta.clampLength(0, 1).multiplyScalar(dt * 5.6);
  const prev = player.clone();
  for (const axis of ["x", "z"]) {
    const next = player.clone();
    next[axis] += delta[axis];
    if (legal(next.x, next.z)) {
      player.copy(next);
      player.y = height(next.x, next.z);
    }
  }
  if (lift) {
    lift.elapsed += dt;
    const fraction = T.MathUtils.smoothstep(lift.elapsed, 0, 1.55);
    const progress = lift.up ? fraction : 1 - fraction;
    player.set(0, progress * 5, -9 - Math.max(0, progress - 0.72) * 11.6);
    if (fraction >= 1) lift = null;
  }
  const walking = player.distanceTo(prev) > 0.0001;
  if (!walking) destination = null;
  const avatar = avatars[profile] || avatars[0];
  for (const model of avatars) model.root.visible = third && model === avatar;
  avatar.legs.forEach((leg, i) => {
    const swing = walking ? Math.sin(t * 10 + i * pi) : 0;
    leg.rotation.x = swing * 0.46;
    avatar.arms[i].rotation.x = -swing * 0.30;
  });
  avatar.hips.position.y = 0.82 + (walking ? Math.abs(Math.sin(t * 10)) * 0.025 : 0);
  const room =
    player.z > 24
      ? 9
      : Math.abs(player.x) > 22
        ? roomInfo.findIndex(
            (r, i) =>
              i &&
              Math.abs(player.x - r.x) < 8.1 &&
              Math.abs(player.z - r.z) < 4.5,
          )
        : 0;
  if (room >= 0 && room !== current) setRoom(room);
  avatar.root.position.copy(player);
  avatar.root.rotation.y = yaw;
  camera.position.copy(player);
  camera.position.y += seated ? 1.62 : 2.12;
  camera.rotation.set(pitch, yaw, 0, "YXZ");
  if (third) {
    const direction = v(0, 0, frontView ? -0.15 : 0.15).applyAxisAngle(v(0, 1, 0), yaw);
    for (let j = 0; j < (frontView ? 17 : 22); j++) {
      const next = camera.position.clone().add(direction);
      if (!legal(next.x, next.z)) break;
      camera.position.copy(next);
    }
    if (frontView) {
      // If a wall is directly ahead, use the rear camera and turn the display model.
      if (Math.hypot(camera.position.x - player.x, camera.position.z - player.z) < 1.35) {
        camera.position.copy(player);
        const back = direction.clone().negate();
        for (let j = 0; j < 17; j++) {
          const next = camera.position.clone().add(back);
          if (!legal(next.x, next.z)) break;
          camera.position.copy(next);
        }
        avatar.root.rotation.y = yaw + pi;
      }
      camera.position.y = player.y + 1.38 * avatar.root.scale.x;
      camera.lookAt(player.x, player.y + 1.05 * avatar.root.scale.x, player.z);
    } else {
      camera.position.y += 0.45;
      camera.rotation.x -= 0.16;
    }
  }
}
function resize() {
  const w=viewportWidth(),h=viewportHeight();
  camera.aspect = w / h;
  camera.fov = T.MathUtils.clamp(55 / Math.min(1, camera.aspect * 1.1), 55, 97);
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.65,
      Math.sqrt(3000000 / (w * h)),
    ),
  );
  renderer.setSize(w, h, false);
}
let exploring = true;
let closeActivity;
const finds = names.map((_, i) => {
  try {
    return new Map(
      JSON.parse(localStorage.getItem("earth-field-" + i) || "[]").map(([title,source])=>[title==="小YI的砗磲"?"砗磲":title,source]),
    );
  } catch {
    return new Map();
  }
});
function saveFind(title, source = current) {
  const journal = finds[profile];
  journal.set(title, source);
  try {
    localStorage.setItem(
      "earth-field-" + profile,
      JSON.stringify([...journal]),
    );
  } catch {
    notify("图鉴仅保存在本次参观中");
  }
}
const quests = [
  ["打开地球剖面", 0, 1, "从地表到地心"],
  ["抵达冰期草原", 1, 1, "冰期草原"],
  ["刷出菊石", 1, 2, "菊石"],
  ["扫描深海鮟鱇", 6, 1, "深海鮟鱇"],
  ["模拟发射", 4, 0, "火箭升空"],
];
function collection() {
  const entries = [...finds[profile]].reverse();
  const marks = quests.filter((q) => finds[profile].has(q[3])).length;
  const mission =
    '<section class="mission"><strong>' +
    (marks === quests.length
      ? "远征完成 · 地球探险家"
      : "地球探险队　" + marks + " / " + quests.length) +
    '</strong><div class="row">' +
    quests
      .map(([task, , , name], i) => {
        const done = finds[profile].has(name);
        return (
          '<button class="' +
          (done ? "done" : "") +
          '" data-mission="' +
          i +
          '">' +
          (done ? "✓ " : "") +
          task +
          "</button>"
        );
      })
      .join("") +
    "</div></section>";
  show(
    names[profile] + "的自然图鉴",
    '<div class="row"><button data-passport>切换护照</button><button data-tour>继续参观</button></div>' +
      mission +
      "<p>已收藏 " +
      entries.length +
      ' 项发现。点选记录可回到对应的展馆。</p><div class="grid collection">' +
      entries
        .map(
          ([name, i]) =>
            '<button data-go="' +
            i +
            '">' +
            name +
            "<small>" +
            rooms[i][0] +
            "</small></button>",
        )
        .join("") +
      "</div>" +
      (entries.length
        ? ""
        : "<p>从大厅进入地球内部，或者下潜扫描海洋生物，收集第一条记录吧。</p>"),
  );
}
function galleryAction(index) {
  const [title, , , key, question] = sites[current][index];
  if (typeof key === "number") {
    go(key);
    return;
  }
  if (key === "dive") {
    if (current !== 6) go(6);
    closeActivity = dive(show, saveFind);
    return;
  }
  if (key === "time") {
    timeline(show, saveFind);
    return;
  }
  if (key === "fossil") {
    dig();
    return;
  }
  if (key === "collection") {
    collection();
    return;
  }
  if (key === "livingClam") {
    show("活体砗磲 · 珊瑚礁","<p>到3D自由漫游中的海洋观景窗下方看看！这里有轻轻开合的贝壳、蓝绿色外套膜和粉红珍珠；珍珠和气泡是艺术化的水族景观效果。现实中的砗磲不一定有珍珠。砗磲通常生活在阳光充足的热带浅海珊瑚礁，而不是深海海底。</p><p>它与大厅的艺术雕塑不同，是自然生物示意模型。</p>");
    return;
  }
  if (key === "clam") {
    show("砗磲",
      '<p>原画的米白贝壳、蓝色轮廓和波浪纹，变成了大厅内可绕行观看的三维雕塑。图书馆二楼的儿童原画展区展示找回的原始照片。</p><img alt="砗磲原画照片" src="' + clamSourcePhoto + '" style="display:block;max-width:100%;max-height:42vh;margin:12px auto;border-radius:6px"><p>下图为后来设计的海洋书签展示版：</p><img alt="海洋主题插画及手绘砗磲" src="' + clamArt + '" style="display:block;max-width:100%;max-height:54vh;width:auto;margin:12px auto;border-radius:8px;"><p>砗磲是生活在热带海洋中的大型双壳贝类。这里展出的是艺术复原模型，并不是真实标本。</p><button data-keep-clam>收入自然图鉴</button>');
    return;
  }
  if (key === "gf4") {closeActivity=gf4Challenge({show,save:saveFind});return;}
  if (key === "peony" || key === "orchid") {
    closeActivity=botanicalGame(key,{show,save:saveFind});return;
  }
  if (key === "cultureRoom") {
    show("植物组织培养实验室", '<p>植物组织培养是利用植物的细胞、组织或器官，在无菌条件下让它们生长成新植株的技术。培养瓶里的培养基提供水分和营养，实验人员观察芽和根的生长，最后让小苗逐步适应瓶外环境。</p><p>蝴蝶兰常用组织培养来繁殖优良品种。左侧展示铁皮石斛的节状茎、黄绿色花和白色唇瓣，右侧展示迷你玫瑰组培苗；在特定条件下，研究者可以诱导部分玫瑰瓶内开花。开花瓶为科普示意，不代表所有组培苗都会在瓶内开花。实验台上摆有双操作口的无菌接种箱和桌面基因测序仪示意模型；测序仪通过读取 DNA 的碱基序列帮助研究植物遗传信息。</p><button class="primary" data-lab="4">挑战 · 蝴蝶兰组培步骤</button>');return;
  }
  if (key === "exhibit") {
    exhibit(current);
    return;
  }
  if (key === "cafe") {
    cafe();
    return;
  }
  if (key === "staff") {
    talkToStaff();
    return;
  }
  if (question) {
    show(
      title,
      '<div class="exhibitArt" id="focus"></div><p>' +
        key +
        '</p><p class="aside">一起想一想</p><p>' +
        question +
        '</p><div class="row"><button class="primary" id="keep">收入图鉴</button><button data-explain>本馆挑战</button></div>',
    );
    paintScene($("focus"), current);
    $("keep").onclick = () => {
      saveFind(title);
      $("keep").textContent = "已收藏 ✓";
    };
    return;
  }
  const models = {
    bones: skeleton,
    tower: pagoda,
    launch: rocket,
    crystal: crystals,
    elephant,
    turtle,
  };
  closeActivity = laboratory(key, {
    show,
    save: saveFind,
    earth,
    construct: models[key],
    rooms,
    current,
  });
}
const gallery = createGallery({
  getRoom: () => current,
  go,
  action: galleryAction,
  icon,
  staff,
});
function mode(tour) {
  exploring = tour;
  document.body.classList.toggle("tour", tour);
  $("mode").textContent = tour ? "3D 自由漫游" : "光影探馆";
  keys.clear();
  destination = null;
  drag = null;
  joyX = joyY = 0;
  lift = null;
  if (tour) {
    seated = false;
    gallery.render();
  } else go(current);
}
$("host").onclick = talkToStaff;
$("mode").onclick = () => mode(!exploring);
$("finds").onclick = collection;
$("mission").onclick = collection;
panel.addEventListener("close", () => {
  if (!panel.open) {
    $("compat-backdrop").hidden=true;
    closeActivity?.();
    closeActivity = null;
  }
});
mode(false);

window.addEventListener("resize", resize);
resize();
let last = performance.now();
function draw(time) {
  const dt = Math.min(0.05, (time - last) * 0.001),
    t = time * 0.001;
  last = time;
  if (panel.open || exploring || document.getElementById("windowSeat")) {
    requestAnimationFrame(draw);
    return;
  }
  earth.rotation.y += dt * 0.075;
  gfOrbit.rotation.y = earth.rotation.y + gfPhase;
  lunarOrbit.rotation.y += dt * 0.022;
  clouds.rotation.y += dt * 0.12;
  orbit.rotation.y += dt * 0.24;
  moon.rotation.y += dt * 0.035;
  for (const m of movers) {
    m.position.y = 2.38 + Math.sin(t) * 0.19;
    m.rotation.y = -pi / 2 + Math.sin(t * 0.39) * 0.5;
  }
  move(dt, t);
  updatePeople(dt);
  for (const { pod, animal, id } of aquatic) {
    pod.visible = current === id || Math.abs(player.x - 20) < 4;
    animal.position.set(
      Math.sin(t * 0.37) * 0.53,
      3.45 + Math.sin(t * 0.73) * 0.26,
      -9.66,
    );
    animal.rotation.z = 0.07 * Math.cos(t * 0.8);
    animal.children[1].rotation.z = 0.23 * Math.sin(t * 1.1);
  }
  updateOceanWalls(t,current);
  if(current===6 && livingClam){
    livingClam.userData.clamHinge.rotation.x=-.43-.055*Math.sin(t*.72);
    clamBubbles.forEach((b,k)=>{
      const q=((t*.37+k/12)%1+1)%1;
      b.position.set(.12+.17*Math.sin(k*2+t*.8),1.35+q*2.7,-8.70+.12*Math.cos(k+t));
      b.visible=true;
    });
  } else clamBubbles.forEach(b=>b.visible=false);
  spaces.forEach(
    (space, i) => (space.visible = current === 0 || current === i),
  );
  garden.visible = current === 0 || current === 9;
  hovering.update(t);
  cafeFish(t, current === 7);
  reefFish(t, current === 6);
  updateStaffLabel();
  updateAction();
  reflection.visible = !current;
  const skyState=clockSky.update(camera);
  // Keep indoor exhibition lighting unchanged; outdoor twilight is softly lit.
  const outdoorLight=current===9?skyState.daylight:1;
  hemi.intensity=.85+.95*outdoorLight;
  sun.intensity=.28+1.92*outdoorLight;
  shine.intensity=.60+.70*outdoorLight;
  renderer.render(scene, camera);
  requestAnimationFrame(draw);
}
window.museumLoading?.("场景准备完成 · 正在等待素材", 24);
T.DefaultLoadingManager.onLoad = () => {
  window.museumLoading?.("正在绘制第一帧", 96);
  requestAnimationFrame(() => {
    try {
      draw(performance.now());
      window.museumLoading?.("欢迎参观", 100);
      requestAnimationFrame(() => document.getElementById("museum-loading")?.remove());
    } catch (err) {
      window.museumLoadError?.(err);
      console.error(err);
    }
  });
};
