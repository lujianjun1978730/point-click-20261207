// The Ember Archive — game data: scenes, hotspots, items, dialogue.
// Coordinates are in the 1280x720 stage space. Each hotspot has a click
// rectangle and a stand point Wren walks to before acting.

export const ITEMS = {
  oilcan: { name: "Oil can", badge: "O", color: "#c96a2e", look: "A brass oil can, still half full. It smells of warm machinery." },
  brasskey: { name: "Brass key", badge: "K", color: "#c9a24b", look: "A heavy brass key with a star-shaped bow. It fits the observatory door." },
  lens: { name: "Telescope lens", badge: "L", color: "#7fd4c1", look: "A polished telescope lens wrapped in green felt. Someone hid it well." },
  starchart: { name: "Star chart", badge: "S", color: "#8fa8e8", look: "A chart of the Lyra constellation, with three stars ringed in red ink." },
  emberkey: { name: "Ember Key", badge: "E", color: "#ffb84d", look: "The Ember Key. It is warm to the touch, as if it remembers every dawn." },
};

export const OBJECTIVES = [
  "Find a way to restart the great clock.",
  "Help Professor Hoot reach the key hook.",
  "Open the observatory and recover the Ember Key.",
  "Wind the great clock before dawn.",
];

export const SCENES = {
  clock: {
    name: "Clock Room",
    walk: { x1: 90, x2: 1190, y1: 500, y2: 650 },
    start: { x: 640, y: 590 },
    hotspots: [
      { id: "clock", label: "Great clock", rect: [520, 110, 240, 350], stand: [640, 545],
        look: "The great clock stands silent at 5:12. Its winding socket is empty — the Ember Key is gone." },
      { id: "owl", label: "Professor Hoot", rect: [930, 170, 170, 190], stand: [980, 540],
        look: "Professor Hoot, clockwork owl and self-appointed head archivist. One wing joint squeaks when he turns." },
      { id: "oilcan", label: "Oil can on shelf", rect: [110, 230, 170, 100], stand: [210, 545],
        look: "A brass oil can on the maintenance shelf.", take: "oilcan" },
      { id: "window", label: "Tower window", rect: [70, 80, 190, 180], stand: [170, 545],
        look: "The town below is dark and quiet. Dawn is due in less than an hour — if the clock lets it come." },
      { id: "toolbox", label: "Toolbox", rect: [300, 420, 140, 90], stand: [370, 560],
        look: "Screwdrivers, spare gears, and a note in Hoot's handwriting: 'Do not let Wren wind the clock with a spoon again.'" },
      { id: "door-library", label: "Door to library", rect: [1120, 290, 120, 250], stand: [1150, 570],
        look: "The library door. Lamplight leaks under it.", goto: "library" },
    ],
  },
  library: {
    name: "Library",
    walk: { x1: 90, x2: 1190, y1: 500, y2: 650 },
    start: { x: 1120, y: 590 },
    hotspots: [
      { id: "desk", label: "Archivist's desk", rect: [470, 350, 320, 170], stand: [630, 560],
        look: "Your desk. The deep drawer is rusted shut, and something papery rattles inside when you shake it." },
      { id: "globe", label: "Star globe", rect: [170, 290, 160, 200], stand: [250, 560],
        look: "A brass star globe. One panel near Lyra looks newer than the rest, as if it opens." },
      { id: "bookshelf", label: "Tall bookshelf", rect: [870, 140, 320, 280], stand: [1010, 560],
        look: "Ledgers of every dawn since the archive was founded. The newest entry is tonight's, unfinished." },
      { id: "candle", label: "Candle", rect: [750, 320, 70, 90], stand: [770, 560],
        look: "A steady candle. Its flame leans toward the observatory door, as if listening." },
      { id: "door-observatory", label: "Observatory door", rect: [80, 270, 120, 270], stand: [150, 570],
        look: "The observatory door, locked with a star-shaped keyhole.", goto: "observatory", lockedBy: "brasskey" },
      { id: "door-clock", label: "Door to clock room", rect: [1120, 290, 120, 250], stand: [1150, 570],
        look: "Back to the clock room.", goto: "clock" },
    ],
  },
  observatory: {
    name: "Observatory",
    walk: { x1: 90, x2: 1190, y1: 500, y2: 650 },
    start: { x: 180, y: 590 },
    hotspots: [
      { id: "telescope", label: "Great telescope", rect: [550, 210, 260, 260], stand: [680, 560],
        look: "The great telescope points at Lyra. Its eyepiece mount is empty — the lens is missing." },
      { id: "starsafe", label: "Star safe", rect: [970, 310, 190, 170], stand: [1050, 560],
        look: "A safe with three star dials. A plaque reads: 'The sky remembers the order.'" },
      { id: "charttable", label: "Chart table", rect: [140, 390, 230, 120], stand: [250, 560],
        look: "A chart table covered in constellation sketches. Lyra appears on every page." },
      { id: "dome", label: "Open dome", rect: [410, 50, 460, 160], stand: [640, 545],
        look: "Through the open dome, Lyra burns bright and patient. Three of its stars seem to pulse in turn." },
      { id: "door-library2", label: "Door to library", rect: [80, 270, 120, 270], stand: [150, 570],
        look: "Back to the library.", goto: "library" },
    ],
  },
};

export const OWL_DIALOGUE = {
  start: {
    speaker: "Professor Hoot",
    text: (s) => s.flags.owlOiled
      ? "Ah, Wren. My wing moves like a well-kept secret now. What does the night require?"
      : "Wren! The clock has stopped, my wing squeaks like a haunted gate, and dawn is being held hostage. A normal Tuesday.",
    choices: [
      { text: "Where is the Ember Key?", goto: "key" },
      { text: "What is wrong with your wing?", goto: "wing" },
      { text: "I need a hint.", goto: "hint" },
      { text: "Never mind.", goto: "bye" },
    ],
  },
  key: {
    speaker: "Professor Hoot",
    text: () => "Locked in the star safe, in the observatory. The safe opens when the telescope sees Lyra in the order the old chart describes. And the observatory door? Its brass key hangs on my key hook — which I cannot reach with this wing.",
    choices: [
      { text: "What is wrong with your wing?", goto: "wing" },
      { text: "I need a hint.", goto: "hint" },
      { text: "Never mind.", goto: "bye" },
    ],
  },
  wing: {
    speaker: "Professor Hoot",
    text: (s) => s.flags.owlOiled
      ? "Oiled, oiled, beautifully oiled. I have already fetched your brass key, as any competent head archivist would."
      : "The joint is dry as a sermon. A drop of oil and I could fly to the key hook myself. There is a can on the maintenance shelf, if the night archivist can be bothered.",
    choices: [
      { text: "Where is the Ember Key?", goto: "key" },
      { text: "I need a hint.", goto: "hint" },
      { text: "Never mind.", goto: "bye" },
    ],
  },
  hint: {
    speaker: "Professor Hoot",
    text: (s) => {
      if (!s.inventory.includes("oilcan") && !s.flags.owlOiled) return "Start with the oil can on the shelf, Wren. Even I cannot fly on good intentions.";
      if (!s.flags.owlOiled) return "You have oil. I have a squeaky wing. The rest is arithmetic.";
      if (!s.flags.drawerOpen) return "Oil works on rusty desk drawers too. Your desk hides the star chart, I believe.";
      if (!s.inventory.includes("lens")) return "The star globe in the library has a loose panel near Lyra. Archivists hide lenses in the oddest places.";
      if (!s.flags.lensFitted) return "Fit the lens to the telescope, then look at Lyra. The safe listens to the sky.";
      if (!s.inventory.includes("emberkey")) return "Look through the telescope, Wren. Then try the star safe.";
      return "You have the Ember Key. Wind the great clock, and try to look surprised when it works.";
    },
    choices: [
      { text: "Where is the Ember Key?", goto: "key" },
      { text: "Never mind.", goto: "bye" },
    ],
  },
  bye: {
    speaker: "Professor Hoot",
    text: () => "Do try to save dawn before breakfast.",
    choices: [],
  },
};

export const JOURNAL_SEED = [
  "The great clock stopped at 5:12. Its winding socket is empty — the Ember Key is missing.",
];
