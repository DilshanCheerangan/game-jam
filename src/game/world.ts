import { event } from "../data/event";
export const WIDTH = 480;
export const HEIGHT = 300;
export type Point = { x: number; y: number };
export type StationId = "pip" | "workshop" | "camp" | "portal";
export const stations = [
  {
    id: "pip",
    name: "Pip’s cottage",
    guide: "PIP · YOUR QUEST GUIDE",
    title: "Curiosity is your superpower.",
    spark: "Curiosity",
    x: 130,
    y: 126,
    color: "#bef264",
    text: `Welcome, adventurer! A game jam is a challenge where you team up and build a game in a limited time. This one welcomes beginners aged ${event.ages}. No legendary skills needed — just curiosity.`,
    detail: `${event.date} · ${event.time} · ${event.venue}`,
  },
  {
    id: "workshop",
    name: "Idea workshop",
    guide: "NOVA · WORLD DREAMER",
    title: "A tiny idea can be a whole world.",
    spark: "Imagination",
    x: 300,
    y: 112,
    color: "#c4a0ff",
    text: "Our theme is Tiny Worlds. A village in a leaf? A civilization in a seashell? A tiny planet with a very big story? These are inspiration, not official categories. Your team decides what to create.",
    detail: "Dream it. Build it. Share it at the showcase.",
  },
  {
    id: "camp",
    name: "Team camp",
    guide: "MOSS · PARTY BUILDER",
    title: "Good adventures need good company.",
    spark: "Teamwork",
    x: 340,
    y: 235,
    color: "#fbbf24",
    text: `Teams have ${event.teams} participants. You can come with a team or explore the solo option and meet people during team formation. Entry is free, and the sample event has space for ${event.capacity} teenagers — this is capacity, not a live seat count.`,
    detail: "Team formation → theme briefing → game building → showcase.",
  },
  {
    id: "portal",
    name: "Creation portal",
    guide: "THE PORTAL · YOUR NEXT CHAPTER",
    title: "Your world is ready to begin.",
    spark: "",
    x: 423,
    y: 102,
    color: "#c4a0ff",
    text: "You found curiosity, imagination, and teamwork. Now create your character and try the registration demo with fictional information.",
    detail:
      "No real registration is submitted. Your profile stays in temporary page state.",
  },
] as const;
export type Station = (typeof stations)[number];
export const obstacles = [
  { x: 94, y: 55, w: 70, h: 49 },
  { x: 268, y: 39, w: 65, h: 48 },
  { x: 193, y: 147, w: 78, h: 48 },
  { x: 308, y: 189, w: 35, h: 27 },
];
export function canWalk(x: number, y: number) {
  return (
    x >= 24 &&
    x <= WIDTH - 24 &&
    y >= 38 &&
    y <= HEIGHT - 24 &&
    !obstacles.some(
      (r) =>
        x > r.x - 5 && x < r.x + r.w + 5 && y > r.y - 3 && y < r.y + r.h + 4,
    )
  );
}
/** Small four-neighbour route finder: click-to-walk safely goes around the pond and buildings. */
export function findRoute(from: Point, to: Point): Point[] {
  const size = 10,
    cols = WIDTH / size,
    rows = HEIGHT / size;
  const point = (index: number) => ({
    x: (index % cols) * size + size / 2,
    y: Math.floor(index / cols) * size + size / 2,
  });
  const closest = (target: Point) => {
    let best = -1,
      distance = Infinity;
    for (let i = 0; i < cols * rows; i++) {
      const p = point(i);
      if (!canWalk(p.x, p.y)) continue;
      const d = Math.hypot(p.x - target.x, p.y - target.y);
      if (d < distance) {
        best = i;
        distance = d;
      }
    }
    return best;
  };
  const start = closest(from),
    goal = closest(to);
  if (start < 0 || goal < 0) return [];
  const queue = [start],
    previous = new Map<number, number>([[start, -1]]);
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    if (current === goal) break;
    const x = current % cols,
      y = Math.floor(current / cols);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx,
        ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const next = ny * cols + nx,
        p = point(next);
      if (previous.has(next) || !canWalk(p.x, p.y)) continue;
      previous.set(next, current);
      queue.push(next);
    }
  }
  if (!previous.has(goal)) return [];
  const route: Point[] = [];
  for (let p = goal; p !== start; p = previous.get(p)!) route.push(point(p));
  return route.reverse();
}
