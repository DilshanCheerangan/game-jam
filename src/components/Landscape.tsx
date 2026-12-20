import { useEffect, useRef, useState } from "react";
import type { WorldId } from "../data/event";
import { useReducedMotion } from "../hooks/useReducedMotion";

function random(seed: number) {
  let n = seed;
  return () => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
export function Landscape({
  world = "forest",
  variant = "hero",
}: {
  world?: WorldId;
  variant?: "hero" | "world" | "footer";
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [mobile, setMobile] = useState(
    () => window.matchMedia("(max-width: 600px)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(max-width: 600px)");
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const w = 960,
      h = 560;
    canvas.width = w;
    canvas.height = h;
    ctx.imageSmoothingEnabled = false;
    const rng = random(184);
    const rect = (
      x: number,
      y: number,
      width: number,
      height: number,
      color: string,
    ) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(x),
        Math.round(y),
        Math.round(width),
        Math.round(height),
      );
    };
    const poly = (points: number[][], color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fill();
    };
    const colors =
      world === "cosmic"
        ? ["#111129", "#1e183b", "#382958", "#6d4481", "#c4a0ff"]
        : world === "ocean"
          ? ["#071c2a", "#0d3041", "#145064", "#237c84", "#67e8f9"]
          : world === "city"
            ? ["#161027", "#241a39", "#3b2651", "#79416b", "#f9a8d4"]
            : ["#0b1420", "#102331", "#173b3d", "#326451", "#a4d96b"];
    ctx.clearRect(0, 0, w, h);
    if (variant !== "hero") rect(0, 0, w, h, colors[0]);
    for (let i = 0; i < 155; i++) {
      const x = rng() * w,
        y = rng() * 420;
      rect(x, y, rng() > 0.9 ? 2 : 1, 1, rng() > 0.5 ? "#6a798c" : "#33485b");
    }
    // A stepped, hand-shaded pixel moon.
    const mx = variant === "hero" ? 805 : 780,
      my = variant === "hero" ? 110 : 85;
    rect(mx - 13, my - 28, 26, 56, "#9caeb0");
    rect(mx - 24, my - 19, 48, 38, "#bdcec1");
    rect(mx - 28, my - 10, 56, 20, "#d9e2c5");
    rect(mx - 14, my - 23, 26, 46, "#d9e2c5");
    rect(mx - 13, my - 8, 9, 8, "#a6b9af");
    rect(mx + 9, my + 7, 8, 5, "#b7c7b5");
    rect(mx + 4, my - 18, 9, 4, "#e8edd2");
    // Jagged ridges, each formed on a consistent four-pixel grid.
    for (let layer = 0; layer < 3; layer++) {
      const points: number[][] = [
        [0, 560],
        [0, 300 + layer * 55],
      ];
      for (let x = 0; x <= 960; x += 16) {
        const y =
          Math.round(
            (320 +
              layer * 51 -
              Math.sin(x * 0.008 + layer) * 33 -
              rng() * (50 - layer * 8)) /
              4,
          ) * 4;
        points.push([x, y], [x + 16, y]);
      }
      points.push([960, 560]);
      poly(points, colors[layer]);
    }
    function tree(x: number, y: number, scale: number, color: string) {
      rect(x - 2 * scale, y - 48 * scale, 4 * scale, 54 * scale, "#152c2c");
      for (let j = 0; j < 6; j++) {
        const width = (10 + j * 7) * scale;
        rect(x - width / 2, y - (66 - j * 8) * scale, width, 11 * scale, color);
        rect(
          x - width / 2 + 4 * scale,
          y - (68 - j * 8) * scale,
          width - 8 * scale,
          3 * scale,
          color,
        );
      }
    }
    for (let i = 0; i < 44; i++)
      tree(
        i * 24,
        410 + Math.sin(i) * 24,
        0.55 + rng() * 0.45,
        i % 2 ? colors[1] : colors[2],
      );
    function island(x: number, y: number, width: number) {
      poly(
        [
          [x, y],
          [x + width, y],
          [x + width, y + 11],
          [x + width - 12, y + 11],
          [x + width - 12, y + 23],
          [x + width - 30, y + 23],
          [x + width - 30, y + 39],
          [x + width / 2, y + 65],
          [x + 28, y + 40],
          [x + 15, y + 40],
          [x + 15, y + 18],
          [x, y + 18],
        ],
        "#182e32",
      );
      rect(x, y - 5, width, 7, "#5a8655");
      rect(x + 6, y - 8, width - 12, 5, colors[4]);
      for (let j = 0; j < 40; j++)
        rect(
          x + 10 + rng() * (width - 20),
          y + 4 + rng() * 23,
          3 + rng() * 8,
          3,
          rng() > 0.6 ? "#426052" : "#263f3c",
        );
      for (let j = 0; j < 6; j++) {
        const vx = x + rng() * width;
        rect(vx, y + 9, 2, 20 + rng() * 35, "#3e7155");
        rect(vx - 3, y + 18, 4, 3, "#6a9b5a");
      }
    }
    island(105, 318, 146);
    tree(145, 310, 0.87, "#326b54");
    tree(177, 312, 0.65, "#417f5b");
    rect(208, 300, 4, 12, "#ddceb5");
    rect(202, 295, 16, 6, "#bc78da");
    rect(206, 292, 8, 3, "#e7bbf4");
    island(650, 265, 64);
    tree(679, 258, 0.48, "#39694f");
    island(352, 406, 76);
    rect(380, 388, 4, 12, "#d8b2ba");
    rect(373, 382, 18, 6, "#c98bd0");
    // Foreground riverbank and rock strata.
    poly(
      [
        [0, 420],
        [50, 420],
        [50, 428],
        [110, 428],
        [110, 439],
        [190, 439],
        [190, 452],
        [290, 452],
        [290, 470],
        [400, 470],
        [400, 481],
        [540, 481],
        [540, 470],
        [650, 470],
        [650, 437],
        [730, 437],
        [730, 425],
        [820, 425],
        [820, 416],
        [960, 416],
        [960, 560],
        [0, 560],
      ],
      "#122a2b",
    );
    for (let x = 0; x < 960; x += 4) {
      const y =
        x < 290
          ? 440 + Math.sin(x / 100) * 13
          : x < 650
            ? 485 + Math.sin(x / 70) * 8
            : 430 + Math.sin(x / 90) * 10;
      rect(x, y, 4, 7, "#42684b");
      if (rng() > 0.5) rect(x, y - 3 - rng() * 6, 2, 7, "#6b9759");
    }
    for (let i = 0; i < 650; i++) {
      const x = rng() * 960,
        y = 460 + rng() * 100;
      rect(
        x,
        y,
        2 + rng() * 9,
        2,
        ["#1c3832", "#244035", "#34503d", "#102428"][i % 4],
      );
    }
    for (let i = 0; i < 14; i++) {
      const x = i < 7 ? i * 22 : 810 + (i - 7) * 25;
      tree(
        x,
        445 + rng() * 50,
        1.1 + rng() * 1.1,
        i % 2 ? "#102a2a" : "#193c32",
      );
    }
    // Small flowers and luminous mushrooms, deliberately varied silhouettes.
    for (let i = 0; i < 45; i++) {
      const x = rng() * w,
        y = 492 + rng() * 50;
      rect(x, y, 2, 6, "#4c7951");
      rect(x - 2, y - 2, 6, 3, i % 3 ? "#77a65a" : "#bd95dc");
    }
    // Ancient portal: chunky stone arch and a luminous inner doorway.
    const px = mobile && variant === "hero" ? 570 : 735,
      py = mobile && variant === "hero" ? 480 : 426;
    rect(px - 48, py, 96, 8, "#426150");
    rect(px - 39, py - 5, 78, 6, "#839777");
    rect(px - 31, py - 78, 62, 76, "#56358d");
    rect(px - 25, py - 88, 50, 88, "#704fc3");
    rect(px - 16, py - 94, 32, 94, "#9a74ef");
    rect(px - 24, py - 77, 48, 75, "#9f78e4");
    rect(px - 19, py - 70, 38, 68, "#c1a0ff");
    rect(px - 11, py - 62, 22, 60, "#dec4ff");
    for (let j = 0; j < 9; j++) {
      rect(px - 39, py - j * 10 - 10, 11, 8, j % 2 ? "#53636c" : "#697577");
      rect(px + 28, py - j * 10 - 10, 11, 8, j % 2 ? "#74817d" : "#53636c");
    }
    rect(px - 30, py - 100, 13, 13, "#7e8c82");
    rect(px + 17, py - 100, 13, 13, "#7e8c82");
    rect(px - 18, py - 108, 36, 12, "#8a9588");
    rect(px - 5, py - 106, 10, 8, "#c7b0f5");
    for (let i = 0; i < 16; i++)
      rect(px - 25 + rng() * 50, py - rng() * 90, 2, 3, "#efdcff");
    // World-specific miniature scenery.
    if (world === "cosmic") {
      for (let i = 0; i < 9; i++) {
        const x = 80 + rng() * 560,
          y = 110 + rng() * 200;
        rect(x - 10, y - 7, 20, 14, "#8967ad");
        rect(x - 6, y - 11, 12, 22, "#9c7bbd");
        rect(x - 19, y, 38, 3, "#e5b5e8");
      }
      rect(460, 325, 24, 60, "#c6becf");
      poly(
        [
          [454, 343],
          [472, 307],
          [490, 343],
        ],
        "#947bb3",
      );
      rect(467, 345, 10, 14, "#8ed1da");
      rect(454, 370, 8, 23, "#81649f");
      rect(482, 370, 8, 23, "#81649f");
    } else if (world === "ocean") {
      for (let i = 0; i < 22; i++) {
        const x = 40 + rng() * 850,
          y = 100 + rng() * 300;
        rect(x, y, 8, 4, "#77bac8");
        rect(x - 3, y - 2, 3, 8, "#b0dee0");
      }
      for (let i = 0; i < 12; i++) {
        const x = 260 + i * 30,
          y = 430 + rng() * 30;
        rect(x, y - 35, 5, 35, "#c778ab");
        rect(x - 10, y - 25, 25, 4, "#da91ba");
        rect(x - 10, y - 40, 4, 15, "#da91ba");
      }
      rect(450, 340, 72, 95, "#2e7481");
      rect(440, 332, 92, 12, "#69b6b4");
      for (let i = 0; i < 3; i++) rect(460 + i * 20, 360, 10, 60, "#9fd5c0");
    } else if (world === "city") {
      for (let i = 0; i < 12; i++) {
        const x = 270 + i * 32,
          height = 45 + rng() * 125;
        rect(x, 430 - height, 26, height, i % 2 ? "#50385b" : "#342b50");
        rect(x, 430 - height, 26, 3, "#c58bbf");
        for (let j = 0; j < height / 10 - 1; j++)
          for (let k = 0; k < 2; k++)
            rect(
              x + 5 + k * 12,
              438 - height + j * 10,
              4,
              4,
              rng() > 0.5 ? "#e9b784" : "#6cbcc7",
            );
      }
    } else if (variant !== "hero") {
      // A tiny woodland cottage.
      rect(455, 357, 86, 69, "#b5976d");
      rect(463, 362, 70, 63, "#c7b085");
      poly(
        [
          [443, 362],
          [443, 350],
          [454, 350],
          [454, 338],
          [467, 338],
          [467, 326],
          [480, 326],
          [480, 314],
          [510, 314],
          [510, 326],
          [525, 326],
          [525, 338],
          [538, 338],
          [538, 350],
          [550, 350],
          [550, 362],
        ],
        "#794d75",
      );
      rect(486, 388, 23, 38, "#4c3c46");
      rect(468, 373, 13, 14, "#f7d37c");
      rect(516, 373, 13, 14, "#f7d37c");
      rect(521, 320, 10, 25, "#8f8179");
      tree(402, 432, 1.7, "#35644b");
      tree(586, 428, 1.45, "#36664e");
    }
    if (variant === "footer") {
      rect(465, 490, 34, 5, "#70513b");
      rect(471, 480, 22, 10, "#e58f3f");
      rect(477, 467, 10, 20, "#fbd178");
    }
  }, [world, variant, mobile]);
  return (
    <canvas
      ref={ref}
      className={`landscape landscape-${variant}`}
      aria-hidden="true"
    />
  );
}

export function ParticleField({ color = "#bef264" }: { color?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    let frame = 0,
      visible = true,
      last = 0,
      time = 0;
    const resize = () => {
      canvas.width = Math.min(canvas.clientWidth, 1100);
      canvas.height = Math.min(canvas.clientHeight, 800);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const rng = random(44);
    const points = Array.from(
      { length: window.innerWidth < 600 ? 16 : 36 },
      () => ({
        x: rng(),
        y: rng(),
        speed: 0.1 + rng() * 0.3,
        phase: rng() * 6,
      }),
    );
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!visible || now - last < 42) return;
      time += Math.min(now - last, 60) / 1000;
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color;
      points.forEach((p) => {
        ctx.globalAlpha =
          0.25 + (Math.sin(time * p.speed + p.phase) + 1) * 0.25;
        const y = (((p.y - time * 0.009 * p.speed) % 1) + 1) % 1;
        ctx.fillRect(
          Math.round(p.x * canvas.width + Math.sin(time * 0.3 + p.phase) * 8),
          Math.round(y * canvas.height),
          2,
          2,
        );
      });
    };
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibility.observe(canvas);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
    };
  }, [reduced, color]);
  return <canvas ref={ref} className="particles" aria-hidden="true" />;
}
