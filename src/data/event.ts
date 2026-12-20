export const event = {
  name: "GDA CUSAT Teen Game Jam",
  host: "GDA CUSAT",
  title: "Tiny Worlds ’26",
  tagline: "Build a tiny world in eight hours.",
  date: "6 December 2026",
  shortDate: "6 DEC 2026",
  time: "10 AM – 6 PM",
  venue: "CUSAT campus",
  ages: "13–19",
  teams: "2–3",
  capacity: 40,
  entry: "Free entry",
  registration: "Register through the link in bio",
};
export const worlds = [
  {
    id: "forest",
    name: "Enchanted Forest",
    label: "01 / THE WILD",
    color: "#bef264",
    subtitle: "Micro-ecosystems and hidden paths.",
    description:
      "Zoom in on a single square foot of forest floor. Design a stealth, puzzle, or survival game around glowing fungi, bugs, and mossy ruins.",
    prompt: "Imagine a village inside an ancient tree.",
  },
  {
    id: "cosmic",
    name: "Cosmic Frontier",
    label: "02 / THE UNKNOWN",
    color: "#c4a0ff",
    subtitle: "Tiny orbits. Big gravity.",
    description:
      "Build around a planet you can cross in ten seconds. Play with low-gravity jumps, asteroid hops, and compact space stations.",
    prompt: "Imagine a planet you can walk around in a minute.",
  },
  {
    id: "ocean",
    name: "Ocean Kingdom",
    label: "03 / THE DEEP",
    color: "#67e8f9",
    subtitle: "A whole ecosystem in a tide pool.",
    description:
      "Turn a shallow rock pool or seashell into a playable map—current puzzles, deep-sea critters, and hidden reefs.",
    prompt: "Imagine an underwater city inside a seashell.",
  },
  {
    id: "city",
    name: "Micro Metropolis",
    label: "04 / THE FUTURE",
    color: "#f9a8d4",
    subtitle: "A city built on a circuit board.",
    description:
      "Scale a city down to silicon and solder. Route tiny bots, dodge static sparks, and build a skyline inside a desktop.",
    prompt: "Imagine a bustling city on your desktop.",
  },
] as const;
export type WorldId = (typeof worlds)[number]["id"];
export const programme = [
  {
    title: "Welcome & check-in",
    tag: "SPAWN POINT",
    description:
      "Check in at CUSAT campus, grab your badge, and meet the other jammers.",
  },
  {
    title: "Team formation",
    tag: "FIND YOUR PARTY",
    description:
      "Pitch quick ideas and pair up into teams of 2–3—solo sign-ups welcome.",
  },
  {
    title: "Theme briefing",
    tag: "UNLOCK THE WORLD",
    description:
      "Unpack the Tiny Worlds theme, pick a scope that fits one day, and start prototyping.",
  },
  {
    title: "Game building",
    tag: "THE MAIN QUEST",
    description:
      "Code, draw sprites, design levels, and playtest. Ship something playable by evening.",
  },
  {
    title: "Showcase",
    tag: "SHARE YOUR STORY",
    description:
      "Play every team’s build, trade feedback, and see how different teams tackled the same theme.",
  },
];
export const faqs = [
  [
    "What is a game jam?",
    "A game jam is a creative challenge where people team up to build a game within a limited time. This jam runs from 10 AM to 6 PM, with team formation, a theme briefing, game building, and a showcase.",
  ],
  [
    "Can I join without experience?",
    "Yes! No prior jam experience needed. You can contribute code, art, sound, or level design—and learn as you build.",
  ],
  [
    "Who can participate?",
    "The GDA CUSAT Teen Game Jam is for teenagers aged 13–19, with a participant capacity of 40.",
  ],
  [
    "Can I register alone?",
    "You can express a solo preference in this demonstration. The event includes team formation so participants can form teams of 2–3. This demo does not reserve a place.",
  ],
  [
    "How many people are in a team?",
    "Each team consists of 2–3 participants. Work together and combine your creative interests.",
  ],
  ["Is participation free?", "Yes. Entry to the sample event is free."],
  [
    "Where and when is the event?",
    "The sample event is on 6 December 2026, from 10 AM to 6 PM, at CUSAT campus. This date is part of the fictional recruitment brief.",
  ],
  [
    "How does this demo registration work?",
    "Try the character-creation wizard using fictional information. Everything stays temporarily in this page’s React state and is cleared on reset or reload. No real registration is submitted. The sample registration instruction is “Register through the link in bio”; no live registration link is provided in this exercise.",
  ],
];
