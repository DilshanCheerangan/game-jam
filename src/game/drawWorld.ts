import { HEIGHT, WIDTH, stations } from "./world";
import type { Point } from "./world";
const box = (
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) => {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};
export function makeWorld() {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const c = canvas.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  let seed = 32;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  box(c, 0, 0, WIDTH, HEIGHT, "#0b1723");
  box(c, 13, 21, 454, 267, "#172f2c");
  box(c, 20, 25, 440, 254, "#274432");
  box(c, 29, 34, 422, 236, "#30533b");
  for (let i = 0; i < 1700; i++) {
    const x = 30 + rand() * 418,
      y = 35 + rand() * 232;
    box(
      c,
      x,
      y,
      rand() > 0.7 ? 3 : 1,
      1,
      ["#375d3f", "#426745", "#284a35", "#456a43"][i % 4],
    );
  }
  // Worn paths connect the places that visitors can actually explore.
  const path = (x: number, y: number, w: number, h: number) => {
    box(c, x - 2, y - 2, w + 4, h + 4, "#4b6042");
    box(c, x, y, w, h, "#847d59");
    for (let i = 0; i < (w * h) / 70; i++)
      box(c, x + rand() * w, y + rand() * h, 2, 1, "#a2996c");
  };
  path(62, 220, 282, 18);
  path(120, 111, 18, 123);
  path(130, 116, 298, 17);
  path(291, 105, 18, 117);
  path(332, 125, 17, 111);
  path(414, 92, 17, 40);
  // Stepped pond with reeds and lily pads, also an actual collision region.
  box(c, 190, 144, 84, 53, "#486a48");
  box(c, 196, 149, 72, 43, "#174855");
  box(c, 202, 153, 60, 33, "#20586a");
  for (let i = 0; i < 20; i++)
    box(
      c,
      200 + rand() * 61,
      155 + rand() * 30,
      3 + Math.floor(rand() * 8),
      1,
      "#437d85",
    );
  for (const [x, y] of [
    [207, 165],
    [248, 176],
    [229, 154],
  ]) {
    box(c, x, y, 8, 3, "#7b9b54");
    box(c, x + 2, y - 2, 4, 3, "#9db765");
  }
  box(c, 230, 151, 2, 3, "#f2b7d5");
  for (let i = 0; i < 9; i++) {
    box(c, 192 + i * 9, 197, 1, 6, "#7d9959");
    box(c, 192 + i * 9, 194, 2, 4, "#b4a968");
  }
  function tree(x: number, y: number, size = 1) {
    box(c, x - 2 * size, y - 8 * size, 4 * size, 14 * size, "#765a3e");
    box(c, x - 14 * size, y - 22 * size, 28 * size, 17 * size, "#173e32");
    box(c, x - 11 * size, y - 30 * size, 22 * size, 17 * size, "#28583d");
    box(c, x - 7 * size, y - 36 * size, 14 * size, 17 * size, "#3b6d45");
    box(c, x - 3 * size, y - 39 * size, 6 * size, 9 * size, "#628951");
  }
  for (let i = 0; i < 16; i++) {
    tree(18 + i * 30, 30, 0.8 + rand() * 0.3);
    tree(16 + i * 30, 292, 0.7 + rand() * 0.3);
  }
  for (let i = 0; i < 6; i++) {
    tree(13, 65 + i * 36, 0.85);
    tree(468, 65 + i * 36, 0.85);
  }
  tree(62, 108, 1.1);
  tree(379, 57, 1);
  tree(173, 238, 0.85);
  tree(380, 260, 0.7);
  // Pip's illuminated cottage.
  box(c, 94, 61, 70, 43, "#725f48");
  box(c, 99, 67, 60, 36, "#b69b70");
  box(c, 88, 56, 82, 10, "#523e57");
  box(c, 94, 47, 70, 11, "#795675");
  box(c, 103, 38, 52, 11, "#996a89");
  box(c, 114, 30, 30, 10, "#b7829e");
  box(c, 146, 33, 8, 19, "#817a6c");
  box(c, 120, 81, 15, 22, "#3a3538");
  box(c, 105, 74, 9, 11, "#fbd483");
  box(c, 142, 74, 9, 11, "#fbd483");
  box(c, 108, 75, 2, 10, "#9e794c");
  box(c, 145, 75, 2, 10, "#9e794c");
  // Open-sided idea workshop, colorful project table and hanging lanterns.
  box(c, 270, 46, 61, 39, "#74635f");
  box(c, 273, 49, 55, 34, "#baa380");
  box(c, 262, 42, 77, 8, "#5b497b");
  box(c, 270, 33, 61, 10, "#8062a1");
  box(c, 280, 25, 41, 10, "#ae88c5");
  box(c, 283, 56, 34, 23, "#433650");
  box(c, 286, 59, 12, 10, "#8bd0c0");
  box(c, 302, 59, 12, 10, "#dab477");
  box(c, 287, 74, 26, 3, "#d2b1e9");
  box(c, 276, 84, 48, 4, "#605348");
  // Camp: tent, tiny firepit, and stools.
  box(c, 308, 211, 35, 5, "#29312a");
  for (let i = 0; i < 6; i++)
    box(
      c,
      325 - i * 3,
      189 + i * 4,
      4 + i * 6,
      5,
      i % 2 ? "#c8a26b" : "#ae895d",
    );
  box(c, 323, 203, 9, 13, "#443d36");
  box(c, 355, 218, 17, 5, "#74604e");
  box(c, 360, 211, 8, 8, "#de8742");
  box(c, 362, 207, 4, 8, "#ffda7c");
  box(c, 347, 230, 8, 4, "#98734c");
  box(c, 373, 224, 8, 4, "#98734c");
  // Ancient gateway; lighting is rendered separately to reflect quest state.
  box(c, 401, 99, 43, 6, "#7c8a78");
  box(c, 405, 61, 6, 38, "#647775");
  box(c, 435, 61, 6, 38, "#647775");
  box(c, 410, 53, 26, 8, "#889686");
  box(c, 415, 48, 16, 6, "#a1ad91");
  for (let i = 0; i < 4; i++) {
    box(c, 405, 64 + i * 9, 6, 1, "#2e4847");
    box(c, 435, 64 + i * 9, 6, 1, "#2e4847");
  }
  // Ground details: mushrooms, flowers, fence posts, and a spawn flag.
  for (let i = 0; i < 70; i++) {
    const x = 35 + rand() * 410,
      y = 42 + rand() * 220;
    if (x > 85 && x < 350 && y < 240) continue;
    box(c, x, y, 1, 3, "#7ca25b");
    box(c, x - 1, y - 1, 3, 2, i % 2 ? "#b9ce6b" : "#c997c2");
  }
  for (const [x, y] of [
    [64, 150],
    [176, 88],
    [383, 164],
    [93, 255],
  ]) {
    box(c, x, y, 2, 5, "#e6cbb2");
    box(c, x - 3, y - 3, 8, 4, "#a98acb");
    box(c, x - 1, y - 5, 4, 3, "#d8b2e7");
  }
  box(c, 59, 207, 2, 17, "#9c956e");
  box(c, 61, 207, 13, 7, "#bef264");
  box(c, 61, 214, 9, 3, "#7ea44c");
  return canvas;
}
function person(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  walk: number,
  face: number,
) {
  x = Math.round(x);
  y = Math.round(y);
  box(c, x - 6, y + 1, 13, 3, "#142a2777");
  box(c, x - 4, y - 19, 8, 4, color);
  box(c, x - 6, y - 16, 12, 3, color);
  box(c, x - 3, y - 13, 7, 6, "#f0d0a2");
  box(c, face < 0 ? x - 3 : x + 2, y - 12, 1, 2, "#172128");
  box(c, x - 4, y - 7, 9, 6, color);
  box(c, x - 6, y - 6, 2, 4, "#f0d0a2");
  box(c, x + 5, y - 6, 2, 4, "#f0d0a2");
  box(c, x - 3, y - 1 + (walk % 2), 3, 3, "#1a222b");
  box(c, x + 2, y - 1 - (walk % 2), 3, 3, "#1a222b");
}
export function drawFrame(
  c: CanvasRenderingContext2D,
  background: HTMLCanvasElement,
  player: Point,
  found: Set<string>,
  time: number,
  moving: boolean,
  face: number,
  target: Point | undefined,
  near: string | null,
  reduced: boolean,
) {
  c.clearRect(0, 0, WIDTH, HEIGHT);
  c.drawImage(background, 0, 0);
  const pulse = reduced ? 0 : Math.sin(time * 3) * 2;
  for (const station of stations) {
    if (station.id === "portal") continue;
    person(c, station.x + 13, station.y - 5, station.color, 0, 1);
    c.font = "7px monospace";
    c.textAlign = "center";
    c.fillStyle = "#d4e3bf";
    c.fillText(
      station.id === "pip" ? "PIP" : station.id === "camp" ? "MOSS" : "NOVA",
      station.x + 13,
      station.y + 11,
    );
    if (!found.has(station.id)) {
      const sy = station.y - 34 + pulse;
      box(c, station.x + 11, sy - 4, 4, 12, "#f7d97b");
      box(c, station.x + 7, sy, 12, 4, "#f7d97b");
      box(c, station.x + 11, sy, 4, 4, "#fff3be");
    } else {
      c.fillStyle = "#bef264";
      c.fillText("✓", station.x + 13, station.y - 30);
    }
  }
  const open = found.size === 3;
  c.globalAlpha = open ? 0.9 : 0.5;
  box(c, 411, 62, 24, 36, open ? "#a67ae9" : "#3c375c");
  box(c, 415, 58, 16, 41, open ? "#ceb0fa" : "#51466c");
  box(c, 420, 64, 6, 35, open ? "#f0ddff" : "#72618c");
  c.globalAlpha = 1;
  if (open && !reduced) {
    for (let i = 0; i < 8; i++) {
      const x = 405 + ((i * 7) % 38),
        y = 95 - ((time * 10 + i * 13) % 47);
      box(c, x, y, 1, 2, "#e4c5ff");
    }
  }
  c.textAlign = "center";
  c.font = "7px monospace";
  c.fillStyle = open ? "#dec4ff" : "#adb8ac";
  c.fillText(open ? "PORTAL OPEN" : "3 SPARKS TO OPEN", 423, 119);
  if (target) {
    c.strokeStyle = "#d7f7a0";
    c.setLineDash([2, 2]);
    c.strokeRect(Math.round(target.x) - 4, Math.round(target.y) - 2, 8, 5);
    c.setLineDash([]);
  }
  person(
    c,
    player.x,
    player.y,
    "#bef264",
    moving && !reduced ? Math.floor(time * 9) : 0,
    face,
  );
  if (near) {
    const station = stations.find((s) => s.id === near)!;
    c.strokeStyle = station.color;
    c.strokeRect(station.x - 9, station.y - 4, 18, 9);
  }
  if (!reduced)
    for (let i = 0; i < 12; i++) {
      c.globalAlpha = 0.25 + (Math.sin(time + i) + 1) * 0.2;
      box(
        c,
        46 + ((i * 37) % 382),
        50 + ((i * 47 + time * 2) % 204),
        1,
        1,
        "#d0e98a",
      );
    }
  c.globalAlpha = 1;
}
