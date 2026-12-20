export const event = {
  name: "GDA CUSAT Teen Game Jam",
  host: "GDA CUSAT",
  title: "Tiny Worlds ’26",
  tagline: "Small worlds. Infinite possibilities.",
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
    subtitle: "A little wild. A lot of wonder.",
    description:
      "What if an entire adventure lived beneath a single leaf? Build a hidden ecosystem of glowing mushrooms, curious creatures, and very big possibilities.",
    prompt: "Imagine a village inside an ancient tree.",
  },
  {
    id: "cosmic",
    name: "Cosmic Frontier",
    label: "02 / THE UNKNOWN",
    color: "#c4a0ff",
    subtitle: "One small planet. Your whole universe.",
    description:
      "Hop between pocket-sized planets, collect fallen stars, and make a home at the edge of the cosmos. Even the smallest orbit can hold an epic story.",
    prompt: "Imagine a planet you can walk around in a minute.",
  },
  {
    id: "ocean",
    name: "Ocean Kingdom",
    label: "03 / THE DEEP",
    color: "#67e8f9",
    subtitle: "Tiny tides. Hidden treasures.",
    description:
      "Dive into a civilization in a tide pool. Follow lanternfish through coral streets and discover the extraordinary world beneath an ordinary ripple.",
    prompt: "Imagine an underwater city inside a seashell.",
  },
  {
    id: "city",
    name: "Micro Metropolis",
    label: "04 / THE FUTURE",
    color: "#f9a8d4",
    subtitle: "A big city on a very small scale.",
    description:
      "Turn a circuit board into a neon neighborhood. Give tiny robots a place to belong, invent impossible transport, and make every pixel feel alive.",
    prompt: "Imagine a bustling city on your desktop.",
  },
] as const;
export type WorldId = (typeof worlds)[number]["id"];
export const programme = [
  {
    title: "Welcome & check-in",
    tag: "SPAWN POINT",
    description:
      "Arrive at CUSAT campus, get your bearings, and meet the other creators setting out on the adventure.",
  },
  {
    title: "Team formation",
    tag: "FIND YOUR PARTY",
    description:
      "Form a team of 2–3 participants. Combine different ideas and creative interests to imagine something together.",
  },
  {
    title: "Theme briefing",
    tag: "UNLOCK THE WORLD",
    description:
      "Explore Tiny Worlds, brainstorm possibilities, and decide on a small idea your team wants to bring to life.",
  },
  {
    title: "Game building",
    tag: "THE MAIN QUEST",
    description:
      "Sketch, experiment, code, and create. Turn your team’s tiny idea into a playable game, one decision at a time.",
  },
  {
    title: "Showcase",
    tag: "SHARE YOUR STORY",
    description:
      "Show what you made, explore other teams’ creations, and celebrate a day of learning and imagination.",
  },
];
export const faqs = [
  [
    "What is a game jam?",
    "A game jam is a creative challenge where people team up to build a game within a limited time. This jam runs from 10 AM to 6 PM, with team formation, a theme briefing, game building, and a showcase.",
  ],
  [
    "Can I join without experience?",
    "Yes! Beginners are welcome. Curiosity and imagination are a great place to start. You can explore coding, art, design, and storytelling with your team.",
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
