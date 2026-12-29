"use strict";
/* ---------- 可以直接改的資料 ---------- */

// 各層高度（公尺），由 1 樓到 14 樓。出處：使用執照存根 67 使字第 1403 號
const FLOORS = [4.85, 3, 3, 2.95, 2.95, 2.95, 2.95, 2.9, 2.9, 2.9, 2.9, 2.85, 2.85, 2.85];

// 每章的視角：from 是眼睛位置，to 是看向哪裡。[東, 高, 南]，單位公尺
const VIEWS = [
  { from: [150, 235, 215], to: [0, 12, 0] },            // 封面：斜上方看整個街區
  { from: [0, 190, 82], to: [0, 0, 4] },             // 案子介紹：俯視，看長寬和街道
  { from: [-122, 122, 160], to: [0, 37, 0], sun: true },// 設計重點：看南面和太陽路徑
  { from: [-120, 82, -150], to: [0, 14, -6] },         // 成果圖：從北側街區看，影子落在這一面
];

// 建築輪廓 [東, 北]，單位公尺。出處：© OpenStreetMap 貢獻者（ODbL）
const SITE = [[24.2,-14.1],[-21.5,-13.7],[-24.7,-10.3],[-24.1,14.1],[24.7,13.3]];

// 周圍建築：[樓層數, 輪廓]。後面有「估」的，是依專案提供的截圖推估，誤差可能有幾層；
// 其中 3 層的，是樓層圖標為 1–4 層的建築。查到實際樓層後，改數字並刪掉「估」即可
const CONTEXT = [
  [3,[[16.8,-112.2],[16.5,-137.4],[65.0,-138.2],[65.3,-113.0]],"估"],
  [14,[[-192.4,-3.4],[-191.9,27.9],[-173.9,27.8],[-173.9,5.6],[-157.7,6.0],[-157.9,-11.0],[-186.2,-10.7]]],
  [11,[[-196.6,-74.3],[-196.4,-57.2],[-190.7,-51.8],[-167.2,-51.9],[-167.6,-76.8],[-191.8,-77.1]]],
  [13,[[-94.0,-11.9],[-66.1,-12.0],[-46.5,-12.0],[-41.5,-8.0],[-41.1,8.5],[-45.5,8.6],[-45.3,11.2],[-51.6,11.4],[-51.9,21.3],[-76.4,21.8],[-76.7,17.4],[-80.8,17.2],[-80.8,12.0],[-86.3,11.7],[-86.3,8.1],[-89.5,8.2],[-89.7,2.5],[-93.3,2.2]]],
  [3,[[-152.1,-88.1],[-152.1,-101.2],[-157.2,-101.2],[-157.2,-103.2],[-163.4,-103.1],[-163.2,-105.0],[-165.3,-105.0],[-165.3,-106.7],[-167.9,-106.7],[-167.9,-109.3],[-185.1,-108.8],[-185.3,-111.7],[-192.4,-111.9],[-192.6,-109.6],[-195.7,-109.6],[-195.4,-102.7],[-194.7,-83.5],[-189.8,-83.5],[-189.7,-81.1],[-167.4,-81.8],[-167.4,-84.1],[-164.8,-83.9],[-165.0,-85.8],[-163.1,-86.0],[-163.1,-88.1]],"估"],
  [3,[[-161.2,-77.1],[-161.2,-72.5],[-157.0,-72.5],[-157.0,-66.3],[-155.3,-66.3],[-155.3,-51.3],[-138.4,-51.3],[-138.4,-77.2]],"估"],
  [15,[[-191.9,27.9],[-191.7,56.5],[-164.5,56.4],[-164.6,27.8],[-173.9,27.8]]],
  [1,[[-81.4,106.1],[-78.1,106.6],[-37.9,106.3],[-37.4,137.0],[-76.7,137.3],[-81.2,137.3]]],
  [3,[[-166.3,70.4],[-158.7,70.2],[-158.4,79.5],[-170.3,79.8],[-170.4,74.3]],"估"],
  [3,[[-171.0,96.8],[-171.1,89.9],[-155.7,89.7],[-155.6,96.7]],"估"],
  [3,[[-167.5,119.1],[-155.4,118.9],[-155.8,97.6],[-167.9,97.8]],"估"],
  [3,[[94.3,114.6],[94.6,103.1],[92.2,102.6],[92.7,98.2],[91.4,94.4],[93.8,94.5],[93.8,88.6],[102.9,88.4],[104.9,92.1],[108.2,92.9],[108.6,102.5],[107.3,103.9],[103.8,104.1],[103.8,115.5],[107.3,113.3],[122.9,114.3],[122.9,110.2],[130.0,110.2],[132.5,113.2],[131.9,119.9],[134.3,122.3],[132.1,124.7],[132.1,129.7],[95.8,129.3],[95.9,123.3],[94.0,123.3],[92.9,118.5]],"估"],
  [3,[[87.9,18.4],[87.9,10.8],[65.1,10.9],[65.1,18.4]],"估"],
  [10,[[98.1,-15.1],[98.0,1.6],[58.2,1.3],[58.4,-15.5]],"估"],
  [16,[[130.5,14.2],[130.6,-8.5],[129.4,-11.7],[127.4,-14.2],[124.1,-15.7],[100.3,-15.5],[99.8,8.9],[108.1,8.8],[107.9,14.7]],"估"],
  [16,[[26.1,-13.7],[31.7,-13.5],[56.3,-13.6],[56.3,15.1],[28.5,15.0],[28.5,8.2],[26.1,8.2]],"估"],
  [3,[[104.6,-145.4],[104.9,-136.4],[112.8,-136.7],[112.9,-131.1],[126.1,-131.5],[125.9,-139.1],[125.7,-145.6],[123.6,-145.5],[123.6,-147.3],[109.7,-146.9],[109.8,-145.6]],"估"],
  [3,[[-28.4,-172.8],[-28.5,-180.6],[-9.0,-180.8],[-8.9,-172.9]],"估"],
  [5,[[8.5,-184.7],[8.7,-171.9],[-7.0,-171.6],[-7.2,-181.4],[-5.7,-184.3]]],
  [8,[[-131.2,-78.2],[-131.1,-51.2],[-120.0,-51.2],[-120.1,-78.2]]],
  [10,[[-103.8,-52.3],[-104.7,-82.7],[-84.9,-83.3],[-84.0,-52.9],[-93.7,-52.6]],"估"],
  [13,[[56.2,-86.6],[56.5,-74.7],[49.9,-74.6],[50.2,-57.1],[87.8,-57.8],[87.2,-87.2]],"估"],
  [11,[[-19.6,-79.2],[-19.3,-58.2],[-30.2,-58.2],[-29.9,-83.9],[-19.6,-84.1]],"估"],
  [9,[[-59.0,-52.5],[-47.6,-52.8],[-48.1,-77.8],[-59.6,-77.5]],"估"],
  [12,[[-83.2,-52.4],[-83.8,-72.8],[-59.9,-73.5],[-59.2,-53.2],[-70.7,-52.7]],"估"],
  [8,[[-166.6,-52.3],[-166.7,-67.4],[-160.9,-67.5],[-160.9,-64.0],[-157.9,-64.0],[-157.8,-52.3]]],
  [13,[[-9.9,-58.4],[12.6,-58.9],[11.3,-82.3],[1.4,-82.6],[1.4,-85.5],[-10.3,-85.3]],"估"],
  [15,[[13.7,-87.0],[14.8,-56.9],[46.8,-57.9],[50.0,-58.0],[49.4,-87.8],[37.1,-88.0],[37.0,-84.1],[34.2,-84.0],[34.4,-78.3],[31.1,-78.2],[30.9,-83.2],[28.0,-83.1],[27.8,-87.6]]],
  [11,[[94.5,-57.2],[94.1,-70.2],[111.8,-70.7],[112.1,-61.5],[108.3,-57.6]],"估"],
  [3,[[125.8,-57.0],[131.1,-64.0],[130.9,-73.9],[112.8,-73.4],[113.0,-56.9]],"估"],
  [3,[[79.7,-184.2],[79.8,-165.4],[93.1,-165.5],[93.1,-163.7],[104.3,-163.8],[104.3,-158.5],[119.1,-158.6],[118.9,-187.7],[103.2,-187.6],[103.2,-184.3]],"估"],
  [9,[[-18.2,-58.8],[-18.2,-78.2],[-11.9,-78.2],[-11.9,-58.7]],"估"],
  [3,[[-81.0,-95.4],[-68.1,-95.9],[-67.8,-86.9],[-80.7,-86.4]],"估"],
  [7,[[-29.4,-97.1],[-25.4,-100.5],[-13.9,-100.5],[-13.6,-84.7],[-29.2,-84.4]]],
  [3,[[26.1,-178.3],[35.6,-178.4],[35.7,-166.4],[35.4,-159.0],[25.9,-159.0],[25.8,-163.1],[25.9,-165.5]],"估"],
  [3,[[36.0,-158.4],[56.2,-158.7],[56.5,-166.4],[56.3,-172.0],[50.9,-171.8],[48.4,-172.7],[43.6,-173.3],[38.9,-171.3],[36.4,-171.2],[36.0,-165.7]],"估"],
  [3,[[56.3,-177.8],[60.0,-179.3],[64.2,-179.1],[64.3,-177.9],[65.9,-177.9],[66.1,-171.3],[67.2,-171.4],[67.5,-167.6],[67.5,-160.4],[66.0,-160.3],[66.0,-159.7],[56.8,-159.5],[56.6,-167.2]],"估"],
  [3,[[119.7,101.1],[119.3,78.0],[132.2,77.8],[132.6,100.9]],"估"],
  [3,[[62.2,170.1],[62.4,155.3],[75.4,155.6],[75.4,170.1]],"估"],
  [3,[[59.5,122.6],[77.5,122.6],[78.4,132.3],[76.8,133.4],[59.1,134.0]],"估"],
  [3,[[-104.9,81.2],[-87.1,81.1],[-87.1,70.5],[-104.9,70.6]],"估"],
  [3,[[-96.1,58.6],[-93.1,58.5],[-93.1,61.4],[-81.2,61.2],[-81.4,48.7],[-100.0,49.1],[-99.8,58.7]],"估"],
  [3,[[-62.0,54.0],[-61.7,45.7],[-40.3,45.7],[-40.3,53.7]],"估"],
  [3,[[-44.1,62.1],[-40.4,58.9],[-40.3,53.7],[-62.0,54.0],[-61.9,61.9]],"估"],
  [3,[[-129.9,87.5],[-112.3,87.2],[-112.6,100.7],[-130.5,100.7],[-130.5,87.5]],"估"],
  [3,[[-80.4,148.6],[-59.0,148.5],[-58.9,161.5],[-80.3,161.6]],"估"],
  [3,[[-53.7,148.7],[-58.1,148.8],[-57.9,161.2],[-53.5,161.1]],"估"],
  [3,[[-46.4,148.4],[-51.9,148.5],[-51.8,160.9],[-46.3,160.8]],"估"],
  [3,[[-38.9,148.7],[-36.2,150.4],[-36.3,162.0],[-44.8,161.9],[-45.2,148.3]],"估"],
  [3,[[-128.4,82.5],[-128.3,71.5],[-147.5,71.3],[-147.5,82.3]],"估"],
  [3,[[-148.7,100.5],[-148.8,90.5],[-133.4,90.4],[-133.4,100.4]],"估"],
  [3,[[-18.4,152.8],[-12.1,152.8],[-12.2,161.0],[-2.7,161.1],[-2.7,166.2],[-18.5,166.0]],"估"],
  [3,[[-126.8,70.8],[-106.3,70.7],[-106.3,82.0],[-126.8,82.1]],"估"],
  [3,[[-149.3,106.7],[-129.6,106.5],[-129.5,120.3],[-149.1,120.5]],"估"],
  [3,[[-127.3,118.8],[-127.4,106.6],[-108.2,106.5],[-108.2,118.7]],"估"],
  [3,[[-107.8,118.5],[-107.8,106.4],[-88.2,106.4],[-88.2,118.5]],"估"],
  [3,[[-44.3,-182.3],[-62.8,-181.6],[-62.3,-167.4],[-43.8,-168.1]],"估"],
  [3,[[105.8,-126.1],[117.9,-126.1],[117.9,-108.9],[105.8,-108.9]],"估"],
  [3,[[99.4,-106.7],[126.9,-107.2],[127.0,-97.4],[99.6,-97.0]],"估"],
  [3,[[-132.3,-98.4],[-123.6,-98.6],[-123.1,-80.7],[-131.8,-80.5]],"估"],
  [3,[[-122.2,-98.7],[-103.7,-99.1],[-103.3,-83.1],[-121.9,-82.6]],"估"],
  [3,[[-133.1,-145.1],[-116.6,-145.6],[-115.7,-104.5],[-130.6,-103.5],[-132.7,-106.0]],"估"],
  [3,[[-12.1,68.1],[-2.0,67.8],[-1.7,79.5],[-3.4,79.6],[-3.3,84.5],[-11.7,84.7]],"估"],
  [4,[[-111.1,-52.5],[-111.1,-75.4],[-104.7,-75.3],[-104.8,-52.5]]],
  [3,[[84.0,-123.6],[66.4,-123.2],[66.6,-112.5],[87.4,-113.0],[87.3,-119.9],[84.1,-119.8]],"估"],
  [3,[[-66.2,-182.4],[-65.7,-158.0],[-80.8,-157.7],[-81.0,-166.2],[-82.0,-166.1],[-82.3,-178.2],[-80.2,-178.2],[-80.3,-182.1]],"估"],
  [3,[[35.0,68.8],[15.9,69.0],[16.0,81.5],[35.1,81.4]],"估"],
  [6,[[-43.2,-154.9],[-43.7,-164.8],[-65.0,-163.8],[-64.8,-158.7],[-61.7,-158.9],[-61.5,-154.1]]],
  [3,[[-140.6,30.7],[-148.0,30.7],[-148.0,38.4],[-139.0,38.4],[-135.2,38.4],[-135.2,35.8],[-132.7,35.8],[-132.7,30.7]],"估"],
  [3,[[-89.0,-163.8],[-89.0,-149.8],[-102.9,-149.8],[-102.9,-163.8]],"估"],
  [3,[[-26.5,-105.6],[-15.7,-105.6],[-15.7,-107.4],[-11.4,-107.4],[-11.4,-120.1],[-10.1,-120.1],[-10.1,-124.5],[-26.6,-124.4]],"估"],
  [3,[[-28.5,-142.2],[-26.3,-144.4],[-13.3,-144.5],[-13.6,-126.1],[-28.3,-125.7]],"估"],
  [3,[[-101.5,-96.9],[-89.9,-96.8],[-90.0,-87.9],[-101.6,-88.0]],"估"],
  [3,[[-24.1,110.5],[-21.4,107.5],[-5.5,107.4],[-5.5,115.1],[-24.0,115.3]],"估"],
  [3,[[-5.4,57.1],[-5.5,61.6],[-21.6,62.1],[-24.0,60.1],[-23.8,57.2]],"估"],
  [3,[[-5.4,53.6],[-5.4,57.1],[-23.8,57.2],[-23.9,53.7]],"估"],
  [3,[[-5.4,49.3],[-5.4,53.6],[-23.9,53.7],[-23.9,49.4]],"估"],
  [3,[[-5.3,44.9],[-5.4,49.3],[-23.9,49.4],[-23.7,45.1]],"估"],
  [3,[[-5.3,41.1],[-5.3,44.9],[-23.7,45.1],[-23.8,41.1]],"估"],
  [3,[[-5.3,37.4],[-5.3,41.1],[-23.8,41.1],[-23.8,37.4]],"估"],
  [3,[[-5.3,32.8],[-5.3,37.4],[-23.8,37.4],[-23.6,32.7]],"估"],
  [3,[[-20.6,28.9],[-5.5,29.1],[-5.3,32.8],[-23.6,32.7],[-22.6,30.6]],"估"],
  [3,[[-12.2,68.9],[-19.7,69.1],[-23.9,72.3],[-24.3,86.3],[-12.2,86.4]],"估"],
  [3,[[77.6,65.4],[78.1,79.2],[58.0,80.0],[57.5,66.1]],"估"],
  [5,[[-78.2,182.2],[-46.8,181.1],[-47.4,164.2],[-78.8,165.3]]],
  [5,[[86.8,84.2],[112.8,83.3],[112.2,66.4],[86.2,67.4]]],
  [5,[[-21.6,140.3],[-3.9,139.9],[-3.9,123.9],[-5.4,123.9],[-5.5,115.1],[-24.0,115.3],[-24.0,137.1],[-23.7,138.6],[-23.0,139.7]]],
  [5,[[16.7,98.7],[58.3,97.2],[57.8,83.7],[16.2,85.1]]],
  [5,[[14.7,180.4],[24.8,180.4],[24.8,166.5],[14.7,166.5]]],
  [3,[[8.8,153.7],[1.5,153.9],[1.7,164.7],[19.5,164.3],[19.3,153.5],[13.7,153.6],[13.8,161.6],[9.3,162.0]],"估"],
  [5,[[-19.3,181.0],[-9.2,181.0],[-9.2,167.1],[-19.2,167.1]]],
  [5,[[-6.3,180.9],[3.7,180.9],[3.7,167.0],[-6.3,167.0]]],
  [5,[[4.2,180.9],[14.2,180.9],[14.2,167.0],[4.2,167.0]]],
  [3,[[25.9,140.0],[30.7,140.0],[30.7,124.0],[25.9,124.0]],"估"],
  [3,[[21.0,140.0],[25.9,140.0],[25.9,124.0],[21.0,124.0]],"估"],
  [3,[[15.7,140.0],[21.0,140.0],[21.0,124.0],[15.7,124.0]],"估"],
  [3,[[10.8,140.0],[15.7,140.0],[15.7,124.0],[10.8,123.9]],"估"],
  [3,[[6.0,139.9],[10.8,140.0],[10.8,123.9],[6.0,123.9]],"估"],
  [3,[[1.0,139.9],[6.0,139.9],[6.0,123.9],[1.0,123.9]],"估"],
  [3,[[-3.9,139.9],[1.0,139.9],[1.0,123.9],[-3.9,123.9]],"估"],
  [9,[[-132.0,-59.9],[-124.7,-59.4],[-124.7,-70.9],[-132.0,-70.9]]],
  [5,[[39.2,165.1],[39.0,155.6],[56.1,155.2],[56.3,164.8]]],
  [3,[[-164.1,-117.6],[-144.2,-117.5],[-144.1,-134.4],[-164.0,-134.5]],"估"],
  [3,[[85.6,165.6],[85.8,180.1],[101.0,179.9],[100.8,165.4]],"估"],
  [3,[[100.8,150.5],[86.0,151.0],[86.3,162.3],[101.2,161.9]],"估"],
  [3,[[115.7,150.0],[100.8,150.5],[101.2,161.9],[116.1,161.4]],"估"],
  [2,[[118.9,42.6],[129.1,42.5],[129.2,51.7],[119.0,51.8]]],
  [3,[[36.9,124.0],[36.9,135.6],[36.9,140.0],[30.7,140.0],[30.7,124.0]],"估"],
  [2,[[38.3,135.5],[52.8,135.4],[52.8,129.6],[45.7,129.7],[45.6,124.3],[38.2,124.4]]]
];
const CONTEXT_FLOOR = 42.8 / 14;  // 周圍每層的示意高度（公尺）：借用本案的平均層高
const LATITUDE = 25.052;

/* ---------- 章節切換 ---------- */

const $ = (s) => document.querySelector(s);
const pages = [...document.querySelectorAll("#panel article")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let current = 0;
let onChapter = () => {};

pages.forEach((page, i) => {
  const li = document.createElement("li");
  const b = document.createElement("button");
  const n = document.createElement("span");
  b.type = "button";
  n.textContent = String(i).padStart(2, "0");
  b.append(n, page.dataset.title);
  b.addEventListener("click", () => go(i));
  li.append(b);
  $("#chapters").append(li);
});
const tabs = [...document.querySelectorAll("#chapters button")];

function go(i, instant = false) {
  current = Math.max(0, Math.min(pages.length - 1, i));
  pages.forEach((p, k) => p.classList.toggle("on", k === current));
  tabs.forEach((t, k) => k === current ? t.setAttribute("aria-current", "step") : t.removeAttribute("aria-current"));
  $("#prev").disabled = current === 0;
  $("#next").disabled = current === pages.length - 1;
  $("#panel").scrollTop = 0;
  history.replaceState(null, "", "#" + current);
  onChapter(instant || reduced.matches);
}
$("#prev").addEventListener("click", () => go(current - 1));
$("#next").addEventListener("click", () => go(current + 1));
addEventListener("keydown", (e) => {
  if ($("#viewer").open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "ArrowRight") go(current + 1);
  if (e.key === "ArrowLeft") go(current - 1);
});
addEventListener("hashchange", () => go(Number(location.hash.slice(1)) || 0));

/* ---------- 圖片放大 ---------- */

const viewer = $("#viewer");
document.querySelectorAll(".zoom").forEach((b) => b.addEventListener("click", () => {
  const img = b.querySelector("img");
  viewer.querySelector("img").src = img.src;
  viewer.querySelector("img").alt = img.alt;
  viewer.querySelector("p").textContent = b.parentElement.querySelector("figcaption").textContent.replace(/；?橘圈是本案。?/, "。");
  viewer.showModal();
}));
viewer.querySelector("button").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });

/* ---------- 3D 量體 ---------- */

try { startModel(); } catch (err) {
  console.error(err);
  $("#model").classList.add("failed");
}
go(Number(location.hash.slice(1)) || 0, true);

function startModel() {
  const box = $("#model");
  const renderer = new THREE.WebGLRenderer({ canvas: $("#gl"), antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#eef0ee");
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 1500);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = 70;
  controls.maxDistance = 480;
  controls.maxPolarAngle = Math.PI / 2 - 0.01;

  const shapeOf = (pts) => {
    const s = new THREE.Shape();
    pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    return s;
  };

  // 太陽方向：北緯 25.052 度，由赤緯和時角（弧度）換算成 [東, 高, 南]
  const phi = LATITUDE * Math.PI / 180;
  const sunAt = (dec, hour) => new THREE.Vector3(
    -Math.cos(dec) * Math.sin(hour),
    Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hour),
    Math.sin(phi) * Math.cos(dec) * Math.cos(hour) - Math.cos(phi) * Math.sin(dec));
  const TILT = 23.44 * Math.PI / 180;

  scene.add(new THREE.HemisphereLight("#ffffff", "#c3c9c6", 2.1));
  const sun = new THREE.DirectionalLight("#fff3df", 2.2);
  sun.position.copy(sunAt(-TILT, 0)).multiplyScalar(300);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -230, right: 230, top: 230, bottom: -230, near: 10, far: 620 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.3;
  scene.add(sun);

  // 周圍建築灰模：有樓層資料的畫深一點，依截圖推估的畫淺一點
  const known = new THREE.MeshLambertMaterial({ color: "#b3bab9" });
  const unknown = new THREE.MeshLambertMaterial({ color: "#dfe3e1" });
  const knownEdge = new THREE.LineBasicMaterial({ color: "#7d8786" });
  const unknownEdge = new THREE.LineBasicMaterial({ color: "#b4bcba" });
  for (const [floors, pts, guess] of CONTEXT) {
    const g = new THREE.ExtrudeGeometry(shapeOf(pts), { depth: floors * CONTEXT_FLOOR, bevelEnabled: false });
    const m = new THREE.Mesh(g, guess ? unknown : known);
    m.rotation.x = -Math.PI / 2;
    m.castShadow = m.receiveShadow = true;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), guess ? unknownEdge : knownEdge));
    scene.add(m);
  }
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ opacity: 0.24 }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.15;
  shade.receiveShadow = true;
  scene.add(shade);

  // 大樓：每層一個方塊，層與層之間留 0.25 公尺的縫，方便數樓層
  const wall = new THREE.MeshLambertMaterial({ color: "#f4f1ea" });
  const ground = new THREE.MeshLambertMaterial({ color: "#d3dcdf" });
  const edge = new THREE.LineBasicMaterial({ color: "#1b2326" });
  const GAP = 0.25;
  let level = 0;
  FLOORS.forEach((height, i) => {
    const last = i === FLOORS.length - 1;
    const g = new THREE.ExtrudeGeometry(shapeOf(SITE), { depth: height - (last ? 0 : GAP), bevelEnabled: false });
    const m = new THREE.Mesh(g, i ? wall : ground);
    m.rotation.x = -Math.PI / 2;
    m.position.y = level;
    m.castShadow = m.receiveShadow = true;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edge));
    scene.add(m);
    level += height;
  });

  // 太陽路徑（只在「設計重點」出現）
  const sunGroup = new THREE.Group();
  const R = 76;
  const arc = (dec, color) => {
    const end = Math.acos(-Math.tan(phi) * Math.tan(dec));
    const pts = Array.from({ length: 81 }, (_, i) => sunAt(dec, end * (i / 40 - 1)).multiplyScalar(R));
    sunGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color })));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 16), new THREE.MeshBasicMaterial({ color }));
    ball.position.copy(sunAt(dec, 0)).multiplyScalar(R);
    sunGroup.add(ball);
    return ball.position;
  };
  const summer = arc(TILT, "#c96a12");
  const winter = arc(-TILT, "#2f68b0");
  scene.add(sunGroup);

  // 文字標籤
  const labels = [
    { text: "南京東路二段", at: new THREE.Vector3(-8, 0, 36), on: [1] },
    { text: "伊通街", at: new THREE.Vector3(-34, 0, -6), on: [1] },
    { text: "北 ↑", at: new THREE.Vector3(0, 0, -62), on: [1] },
    { text: "夏至正午", at: summer, on: [2], cls: "summer" },
    { text: "冬至正午", at: winter, on: [2], cls: "winter" },
  ];
  for (const l of labels) {
    l.el = document.createElement("span");
    l.el.textContent = l.text;
    if (l.cls) l.el.className = l.cls;
    $("#labels").append(l.el);
  }

  const goalPos = new THREE.Vector3(), goalTo = new THREE.Vector3();
  const fromPos = new THREE.Vector3(), fromTo = new THREE.Vector3();
  let moveStart = 0, moving = false, queued = false;

  const setGoal = () => {
    const v = VIEWS[current];
    goalTo.fromArray(v.to);
    // 畫面越窄，鏡頭退越遠，讓整棟都看得到
    const back = Math.max(1, 1.12 / camera.aspect);
    goalPos.fromArray(v.from).sub(goalTo).multiplyScalar(back).add(goalTo);
    goalPos.y = Math.max(goalPos.y, 3);
  };
  const jump = () => {
    moving = false;
    camera.position.copy(goalPos);
    controls.target.copy(goalTo);
    controls.update();
    request();
  };
  const request = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(draw);
  };
  const p = new THREE.Vector3();
  function draw(now) {
    queued = false;
    if (moving) {
      const t = Math.min(1, Math.max(0, now - moveStart) / 1300);
      const k = t * t * (3 - 2 * t);
      controls.target.lerpVectors(fromTo, goalTo, k);
      camera.position.lerpVectors(fromPos, goalPos, k);
      // 直線移動會穿過大樓，所以保持和目標的距離
      const dist = fromPos.distanceTo(fromTo) * (1 - k) + goalPos.distanceTo(goalTo) * k;
      camera.position.sub(controls.target).setLength(dist).add(controls.target);
      camera.position.y = Math.max(camera.position.y, 3);
      controls.update();
      if (t < 1) request(); else moving = false;
    }
    renderer.render(scene, camera);
    const w = box.clientWidth, h = box.clientHeight;
    for (const l of labels) {
      p.copy(l.at).project(camera);
      const show = l.on.includes(current) && p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1;
      l.el.hidden = !show;
      if (show) l.el.style.transform = `translate(${(p.x + 1) * w / 2}px,${(1 - p.y) * h / 2}px) translate(-50%,${l.cls ? "-190%" : "-50%"})`;
    }
  }

  onChapter = (instant) => {
    sunGroup.visible = !!VIEWS[current].sun;
    $("#reset").hidden = true;
    $("#hint").hidden = false;
    setGoal();
    if (instant) return jump();
    fromPos.copy(camera.position);
    fromTo.copy(controls.target);
    moveStart = performance.now();
    moving = true;
    request();
  };
  controls.addEventListener("change", request);
  controls.addEventListener("start", () => {
    moving = false;
    $("#hint").hidden = true;
    $("#reset").hidden = false;
  });
  $("#reset").addEventListener("click", () => onChapter(reduced.matches));

  new ResizeObserver(() => {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    setGoal();
    if ($("#reset").hidden) jump(); else request();
  }).observe(box);
}
