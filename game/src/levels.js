// TURNTABLE CAT level data: 48 giant cats on turntables, 10 differences each
// = 480 differences, one candle per level. Five slips face you; five more hide
// round the back, so both cats must be spun before the candle dies.

export const FEATURES = [
  { id: "earL",     u: 0.215, v: 0.150, side: "front", label: "left ear" },
  { id: "earR",     u: 0.825, v: 0.285, side: "front", label: "earring" },
  { id: "bow",      u: 0.700, v: 0.115, side: "front", label: "bow" },
  { id: "stripes",  u: 0.500, v: 0.225, side: "front", label: "forehead stripes" },
  { id: "eyeL",     u: 0.380, v: 0.420, side: "front", label: "left eye" },
  { id: "eyeR",     u: 0.620, v: 0.420, side: "front", label: "right eye" },
  { id: "whiskerL", u: 0.150, v: 0.550, side: "front", label: "left whiskers" },
  { id: "whiskerR", u: 0.850, v: 0.550, side: "front", label: "right whiskers" },
  { id: "nose",     u: 0.500, v: 0.525, side: "front", label: "nose" },
  { id: "blush",    u: 0.275, v: 0.585, side: "front", label: "cheek blush" },
  { id: "freckles", u: 0.685, v: 0.575, side: "front", label: "freckles" },
  { id: "tongue",   u: 0.545, v: 0.640, side: "front", label: "tongue" },
  { id: "tooth",    u: 0.440, v: 0.625, side: "front", label: "fang" },
  { id: "collar",   u: 0.300, v: 0.730, side: "front", label: "collar" },
  { id: "bell",     u: 0.500, v: 0.800, side: "front", label: "bell" },
  { id: "patch",    u: 0.500, v: 0.905, side: "front", label: "belly patch" },
  { id: "paw",      u: 0.295, v: 0.935, side: "front", label: "paw beans" },
  { id: "tail",     u: 0.885, v: 0.710, side: "front", label: "tail tip" },
  { id: "backEar",    u: 0.240, v: 0.160, side: "back", label: "back of the ear" },
  { id: "backStripe", u: 0.500, v: 0.300, side: "back", label: "back head stripes" },
  { id: "backBow",    u: 0.720, v: 0.180, side: "back", label: "back bow" },
  { id: "backPatch",  u: 0.500, v: 0.880, side: "back", label: "back patch" },
  { id: "backStar",   u: 0.280, v: 0.820, side: "back", label: "back star mark" },
  { id: "backSpot",   u: 0.720, v: 0.820, side: "back", label: "back spot" },
  { id: "backCollar", u: 0.500, v: 0.680, side: "back", label: "back collar" },
  { id: "backTail",   u: 0.860, v: 0.660, side: "back", label: "tail rings" },
  { id: "backPaw",    u: 0.320, v: 0.940, side: "back", label: "back paw" },
  { id: "backScarf",  u: 0.680, v: 0.720, side: "back", label: "scarf knot" },
];

const FRONT = FEATURES.filter((f) => f.side === "front");
const BACK = FEATURES.filter((f) => f.side === "back");

// name, fur, dark fur, belly, background pair, pattern, eye colour, collar colour
const CATS = [
  ["MARMALADE", "#ff9f2e", "#e07b12", "#fff1d6", "#ffe259", "#ffa751", "fish",  "#1faa59", "#e63946"],
  ["SNOWBALL",  "#ffffff", "#cfd8e3", "#ffeef5", "#74ebd5", "#9face6", "stars", "#2470c9", "#ff5d8f"],
  ["MIDNIGHT",  "#3b3554", "#262038", "#8f86b8", "#f6d365", "#fda085", "moons", "#ffc93c", "#00b8a9"],
  ["BUBBLEGUM", "#ff9ecb", "#f06ba8", "#fff0f7", "#a8ff78", "#78ffd6", "yarn",  "#7b2ff7", "#ff3860"],
  ["MINTY",     "#5fe3b3", "#2fbf8f", "#eafff5", "#fbc2eb", "#a6c1ee", "fish",  "#ff7b00", "#4361ee"],
  ["SKY",       "#4cc9f0", "#2b9fd8", "#eafaff", "#fddb92", "#d1fdff", "stars", "#3a0ca3", "#f72585"],
  ["GRAPE",     "#9b5de5", "#7b3fd4", "#f3eaff", "#fee440", "#f15bb5", "yarn",  "#00f5d4", "#fee440"],
  ["COCOA",     "#b07d4f", "#8a5a30", "#ffe8cf", "#84fab0", "#8fd3f4", "moons", "#2ec4b6", "#e71d36"],
  ["PEACH",     "#ffb59e", "#f28c6b", "#fff3ec", "#667eea", "#764ba2", "stars", "#118ab2", "#ffd166"],
  ["LIME",      "#b8e62e", "#93c40f", "#f7ffe0", "#ff9a9e", "#fecfef", "fish",  "#6a4c93", "#1982c4"],
  ["ROSE GOLD", "#f4a9a8", "#dd7e7c", "#fff1f0", "#43cea2", "#185a9d", "yarn",  "#5f0f40", "#fb8b24"],
  ["KING CAT",  "#ffc93c", "#f0a500", "#fff7d6", "#8e2de2", "#ff6a00", "moons", "#d90429", "#7209b7"],
];

// Four candle-lit rooms; every cat returns in each room with a fresh set of
// ten slips, so the 48 levels and 480 differences are all really there.
const ROOMS = [
  { tag: "",         bg: null,                   pattern: null },
  { tag: " AT DUSK", bg: ["#ff9a8b", "#ff6a88"], pattern: "stars" },
  { tag: " BY MOON", bg: ["#355c7d", "#6c5b7b"], pattern: "moons" },
  { tag: " IN GOLD", bg: ["#f9d976", "#f39f86"], pattern: "yarn" },
];

export const LEVELS = ROOMS.flatMap((room, r) =>
  CATS.map(([name, fur, dark, belly, bg1, bg2, pattern, eye, collar], i) => {
    const n = r * CATS.length + i;
    return {
      name: name + room.tag, fur, dark, belly, eye, collar,
      bg1: room.bg ? room.bg[0] : bg1,
      bg2: room.bg ? room.bg[1] : bg2,
      pattern: room.pattern || pattern,
      // five slips facing you, five hiding round the back
      diffs: [
        ...[0, 4, 8, 12, 15].map((step) => FRONT[(n * 5 + step) % FRONT.length].id),
        ...[0, 2, 4, 6, 8].map((step) => BACK[(n * 5 + step) % BACK.length].id),
      ],
      radius: 58 - Math.min(18, n * 0.4),   // clicks get stricter as levels rise
      time: 75 - r * 5,                     // one candle: 75s, then 70, 65, 60
    };
  }),
);
