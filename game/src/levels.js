// BIG CAT level data: 12 giant cats, 5 differences each = 60 differences, 90 seconds a level.
// Every difference lives ON the cat: ears, eyes, whiskers, collar, fur, tail and paws.

export const FEATURES = [
  { id: "earL",     u: 0.215, v: 0.150, label: "left ear" },
  { id: "earR",     u: 0.825, v: 0.285, label: "earring" },
  { id: "bow",      u: 0.700, v: 0.115, label: "bow" },
  { id: "stripes",  u: 0.500, v: 0.225, label: "forehead stripes" },
  { id: "eyeL",     u: 0.380, v: 0.420, label: "left eye" },
  { id: "eyeR",     u: 0.620, v: 0.420, label: "right eye" },
  { id: "whiskerL", u: 0.150, v: 0.550, label: "left whiskers" },
  { id: "whiskerR", u: 0.850, v: 0.550, label: "right whiskers" },
  { id: "nose",     u: 0.500, v: 0.525, label: "nose" },
  { id: "blush",    u: 0.275, v: 0.585, label: "cheek blush" },
  { id: "freckles", u: 0.685, v: 0.575, label: "freckles" },
  { id: "tongue",   u: 0.545, v: 0.640, label: "tongue" },
  { id: "tooth",    u: 0.440, v: 0.625, label: "fang" },
  { id: "collar",   u: 0.300, v: 0.730, label: "collar" },
  { id: "bell",     u: 0.500, v: 0.800, label: "bell" },
  { id: "patch",    u: 0.500, v: 0.905, label: "belly patch" },
  { id: "paw",      u: 0.295, v: 0.935, label: "paw beans" },
  { id: "tail",     u: 0.885, v: 0.710, label: "tail tip" },
];

// name, fur, dark fur, belly, background pair, pattern, eye colour, collar colour
export const LEVELS = [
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
].map(([name, fur, dark, belly, bg1, bg2, pattern, eye, collar], i) => ({
  name, fur, dark, belly, bg1, bg2, pattern, eye, collar,
  // five rotating features per level, spread over the whole cat
  diffs: [0, 4, 8, 12, 15].map((step) => FEATURES[(i * 5 + step) % FEATURES.length].id),
  radius: 56 - i * 1.6,          // clicks get stricter as levels rise
  time: 90,                      // 90 seconds, every level
}));
