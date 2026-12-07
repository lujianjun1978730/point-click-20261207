// Game state, journal and save/load for The Ember Archive.
import { JOURNAL_SEED } from "./data.js";

const SAVE_KEY = "ember-archive-save-v1";

export function createState() {
  return {
    scene: "clock",
    x: 640,
    y: 590,
    dir: 1,
    walking: false,
    target: null,
    pending: null,
    verb: "walk",
    selectedItem: null,
    hover: null,
    inventory: [],
    flags: {
      owlOiled: false,
      drawerOpen: false,
      chartTaken: false,
      lensTaken: false,
      observatoryOpen: false,
      lensFitted: false,
      telescopeSeen: false,
      safeOpen: false,
      clockWound: false,
    },
    journal: [...JOURNAL_SEED],
    startedAt: Date.now(),
    moves: 0,
    finished: false,
  };
}

export function addJournal(state, text) {
  if (!state.journal.includes(text)) state.journal.push(text);
}

export function objectiveIndex(state) {
  if (state.flags.clockWound) return 3;
  if (state.flags.owlOiled) return 2;
  if (state.inventory.includes("oilcan") || state.flags.owlOiled) return 1;
  return 0;
}

export function saveGame(state) {
  const data = {
    scene: state.scene,
    x: state.x,
    y: state.y,
    inventory: state.inventory,
    flags: state.flags,
    journal: state.journal,
    moves: state.moves,
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const state = createState();
    Object.assign(state, data);
    state.flags = { ...createState().flags, ...data.flags };
    return state;
  } catch {
    return null;
  }
}

export function hasSave() {
  try {
    return Boolean(localStorage.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}
