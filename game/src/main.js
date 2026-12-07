// The Ember Archive — main wiring: loop, walking, verbs, puzzles, UI.
import { ITEMS, OBJECTIVES, SCENES } from "./data.js";
import { addJournal, createState, hasSave, loadGame, objectiveIndex, saveGame } from "./state.js";
import { drawScene } from "./render.js";
import { clampWalk, hotspotAt, toStage, verbLabel } from "./input.js";
import { dialogueOpen, openDialogue } from "./dialogue.js";
import * as sfx from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const objectiveEl = document.getElementById("objective");
const hoverEl = document.getElementById("hoverlabel");
const messageEl = document.getElementById("message");
const statusEl = document.getElementById("status");
const inventoryEl = document.getElementById("inventory");

let state = createState();
let started = false;
let messageTimer = null;
let lastStepSound = 0;

function announce(text) {
  statusEl.textContent = text;
}

function showMessage(text, ms = 4200) {
  messageEl.textContent = text;
  messageEl.hidden = false;
  announce(text);
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { messageEl.hidden = true; }, ms);
}

function refreshObjective() {
  objectiveEl.textContent = OBJECTIVES[objectiveIndex(state)];
}

function refreshInventory() {
  inventoryEl.innerHTML = "";
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "item" + (state.selectedItem === id ? " selected" : "");
    btn.innerHTML = `<span class="icon" style="color:${item.color}">● ${item.badge}</span>${item.name}`;
    btn.title = item.look;
    btn.addEventListener("click", () => {
      sfx.click();
      if (state.selectedItem === id) {
        state.selectedItem = null;
        state.selectedItemName = null;
        showMessage(item.look, 3200);
      } else {
        state.selectedItem = id;
        state.selectedItemName = item.name;
        showMessage(`Using ${item.name}. Now click what to use it on.`, 2800);
      }
      refreshInventory();
    });
    inventoryEl.appendChild(btn);
  }
}

function giveItem(id) {
  if (!state.inventory.includes(id)) {
    state.inventory.push(id);
    sfx.take();
    refreshInventory();
  }
}

function setVerb(verb) {
  state.verb = verb;
  document.querySelectorAll(".verb").forEach((b) => {
    b.classList.toggle("selected", b.dataset.verb === verb);
  });
}

function walkTo(x, y, pending = null) {
  const p = clampWalk(state, x, y);
  state.target = p;
  state.pending = pending;
  state.walking = true;
  state.dir = p.x >= state.x ? 1 : -1;
  state.moves++;
}

function gotoScene(id) {
  state.scene = id;
  state.hotspotTags = SCENES[id].hotspots;
  const start = SCENES[id].start;
  state.x = start.x;
  state.y = start.y;
  state.target = null;
  state.pending = null;
  state.walking = false;
  announce(`You enter the ${SCENES[id].name}.`);
}

function finishGame() {
  state.finished = true;
  sfx.chime();
  const minutes = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
  document.getElementById("end-stats").textContent =
    `Dawn restored in about ${minutes} minute${minutes === 1 ? "" : "s"} and ${state.moves} walks. Journal entries: ${state.journal.length}.`;
  document.getElementById("end-screen").hidden = false;
}

function useItemOn(itemId, hotspot) {
  const id = hotspot.id;
  if (itemId === "oilcan" && id === "owl") {
    if (state.flags.owlOiled) { showMessage("Professor Hoot's wing is already gliding beautifully."); return; }
    state.flags.owlOiled = true;
    sfx.squeak();
    giveItem("brasskey");
    addJournal(state, "Oiled Professor Hoot's wing. He fetched the brass key from the key hook.");
    showMessage("A drop of oil, a triumphant flap — Professor Hoot sails to the key hook and returns with the brass key. 'Competence,' he says, 'is so rare these days.'", 5600);
    refreshObjective();
    return;
  }
  if (itemId === "oilcan" && id === "desk") {
    if (state.flags.drawerOpen) { showMessage("The drawer is open. The oil has done its work."); return; }
    state.flags.drawerOpen = true;
    sfx.unlock();
    addJournal(state, "Oiled the rusty desk drawer open. Inside: a star chart of Lyra.");
    showMessage("Oil creeps into the rusted runners. The drawer sighs open — a star chart lies inside.", 4600);
    return;
  }
  if (itemId === "brasskey" && id === "door-observatory") {
    if (state.flags.observatoryOpen) { gotoScene("observatory"); return; }
    state.flags.observatoryOpen = true;
    sfx.unlock();
    addJournal(state, "Unlocked the observatory door with the brass key.");
    showMessage("The brass key turns with a star-shaped click. The observatory is open.");
    gotoScene("observatory");
    return;
  }
  if (itemId === "lens" && id === "telescope") {
    if (state.flags.lensFitted) { lookThroughTelescope(); return; }
    state.flags.lensFitted = true;
    sfx.unlock();
    addJournal(state, "Fitted the lens to the great telescope.");
    showMessage("The lens seats into the mount with a soft, certain click. The telescope can see again.");
    return;
  }
  if (itemId === "starchart" && id === "telescope") {
    if (!state.flags.lensFitted) { showMessage("The chart shows Lyra — but the telescope still needs its lens."); return; }
    lookThroughTelescope();
    return;
  }
  if (itemId === "emberkey" && id === "clock") {
    state.flags.clockWound = true;
    sfx.chime();
    addJournal(state, "Wound the great clock with the Ember Key. Dawn returned to the archive.");
    refreshObjective();
    showMessage("The Ember Key turns. Somewhere above, gears remember their purpose.", 3600);
    setTimeout(finishGame, 1400);
    return;
  }
  sfx.thunk();
  showMessage(`Using the ${ITEMS[itemId].name} on the ${hotspot.label.toLowerCase()} does not seem to help.`);
}

function lookThroughTelescope() {
  if (!state.flags.lensFitted) {
    showMessage("The telescope's eyepiece mount is empty. Without a lens, Lyra is just a rumour.");
    return;
  }
  if (!state.flags.chartTaken) {
    showMessage("Lyra fills the eyepiece, three stars bright — but in what order? A chart would tell you.");
    return;
  }
  state.flags.telescopeSeen = true;
  sfx.chime();
  addJournal(state, "Through the telescope, Lyra's three ringed stars pulse in the chart's order. The star safe has heard them.");
  showMessage("Through the lens, Lyra's three ringed stars pulse one after another — exactly as the chart describes. Below, the star safe clicks softly, listening.", 5600);
}

function actOn(hotspot) {
  const verb = state.verb;
  const id = hotspot.id;
  if (state.selectedItem) {
    useItemOn(state.selectedItem, hotspot);
    state.selectedItem = null;
    state.selectedItemName = null;
    refreshInventory();
    return;
  }
  if (verb === "look") {
    sfx.click();
    if (id === "desk" && state.flags.drawerOpen && !state.flags.chartTaken) {
      showMessage("Inside the open drawer: a star chart of Lyra, three stars ringed in red ink. Take it.");
      return;
    }
    if (id === "globe" && !state.flags.lensTaken) {
      showMessage("The loose panel near Lyra clicks open. A telescope lens rests inside, wrapped in felt. Take it.");
      return;
    }
    if (id === "telescope") { lookThroughTelescope(); return; }
    if (id === "starsafe" && state.flags.safeOpen) {
      showMessage(state.inventory.includes("emberkey") ? "The star safe stands open and empty." : "The star safe is open. The Ember Key glows inside — take it.");
      return;
    }
    showMessage(hotspot.look);
    return;
  }
  if (verb === "talk") {
    if (id === "owl") {
      sfx.squeak();
      openDialogue("start", state, () => announce("Dialogue closed."));
      return;
    }
    showMessage(`The ${hotspot.label.toLowerCase()} has nothing to say.`);
    return;
  }
  if (verb === "take") {
    if (id === "oilcan" && hotspot.take && !state.inventory.includes("oilcan")) {
      giveItem("oilcan");
      addJournal(state, "Took the brass oil can from the maintenance shelf.");
      showMessage("Taken: the brass oil can, still half full.");
      refreshObjective();
      return;
    }
    if (id === "desk" && state.flags.drawerOpen && !state.flags.chartTaken) {
      state.flags.chartTaken = true;
      giveItem("starchart");
      addJournal(state, "Took the star chart. It rings three stars in Lyra, in order.");
      showMessage("Taken: the star chart. Three stars in Lyra are ringed in red ink, numbered in a careful hand.");
      return;
    }
    if (id === "globe" && !state.flags.lensTaken) {
      state.flags.lensTaken = true;
      giveItem("lens");
      addJournal(state, "Found the telescope lens hidden in the star globe's loose panel.");
      showMessage("Taken: the telescope lens, polished and patient.");
      return;
    }
    if (id === "starsafe" && state.flags.safeOpen && !state.inventory.includes("emberkey")) {
      giveItem("emberkey");
      addJournal(state, "Recovered the Ember Key from the star safe.");
      showMessage("Taken: the Ember Key. It is warm, like a held breath released.");
      refreshObjective();
      return;
    }
    showMessage(`You cannot take the ${hotspot.label.toLowerCase()}.`);
    return;
  }
  if (verb === "use") {
    if (hotspot.goto) { useDoor(hotspot); return; }
    if (id === "owl") { openDialogue("start", state, () => {}); return; }
    if (id === "desk") {
      if (!state.flags.drawerOpen) showMessage("The drawer is rusted shut. It needs oil, not optimism.");
      else if (!state.flags.chartTaken) showMessage("The star chart is inside. Take it.");
      else showMessage("The drawer holds only dust and good intentions now.");
      return;
    }
    if (id === "globe") {
      if (!state.flags.lensTaken) showMessage("The loose panel clicks. Something glassy glints inside — look closer, then take it.");
      else showMessage("The globe turns smoothly. Lyra rides at its heart.");
      return;
    }
    if (id === "telescope") { lookThroughTelescope(); return; }
    if (id === "starsafe") {
      if (state.flags.safeOpen) { showMessage("The safe is open."); return; }
      if (!state.flags.telescopeSeen) {
        sfx.thunk();
        showMessage("The three star dials refuse to turn. 'The sky remembers the order' — perhaps the sky must speak first.");
        return;
      }
      state.flags.safeOpen = true;
      sfx.unlock();
      addJournal(state, "The star safe opened after the telescope showed Lyra's order.");
      showMessage("Dial by dial, the safe repeats the sky's order — and opens. The Ember Key glows within.");
      return;
    }
    if (id === "clock") {
      if (state.inventory.includes("emberkey")) { useItemOn("emberkey", hotspot); return; }
      showMessage("The winding socket is empty. The clock needs its Ember Key.");
      return;
    }
    showMessage(`You fiddle with the ${hotspot.label.toLowerCase()}, but nothing changes.`);
    return;
  }
  // walk verb: doors travel, owl talks, others look
  if (hotspot.goto) { useDoor(hotspot); return; }
  if (id === "owl") { openDialogue("start", state, () => {}); return; }
  showMessage(hotspot.look);
}

function useDoor(hotspot) {
  if (hotspot.lockedBy && !state.flags.observatoryOpen) {
    if (state.inventory.includes("brasskey")) {
      useItemOn("brasskey", hotspot);
    } else {
      sfx.thunk();
      showMessage("Locked. The keyhole is star-shaped, and the brass key hangs on Professor Hoot's key hook.");
    }
    return;
  }
  sfx.click();
  gotoScene(hotspot.goto);
}

canvas.addEventListener("pointermove", (event) => {
  if (!started) return;
  const { x, y } = toStage(canvas, event);
  const h = hotspotAt(state, x, y);
  state.hover = h;
  if (h) {
    hoverEl.textContent = verbLabel(state, h);
    const rect = canvas.getBoundingClientRect();
    hoverEl.style.left = `${event.clientX - rect.left + 14}px`;
    hoverEl.style.top = `${event.clientY - rect.top - 30}px`;
    hoverEl.style.opacity = "1";
    canvas.style.cursor = "pointer";
  } else {
    hoverEl.style.opacity = "0";
    canvas.style.cursor = "crosshair";
  }
});

canvas.addEventListener("pointerdown", (event) => {
  if (!started || dialogueOpen() || state.finished) return;
  const { x, y } = toStage(canvas, event);
  const h = hotspotAt(state, x, y);
  sfx.click();
  if (h) {
    walkTo(h.stand[0], h.stand[1], h);
  } else {
    walkTo(x, y, null);
  }
});

document.querySelectorAll(".verb").forEach((btn) => {
  btn.addEventListener("click", () => {
    sfx.click();
    setVerb(btn.dataset.verb);
  });
});

function refreshJournal() {
  const list = document.getElementById("journal-list");
  list.innerHTML = "";
  for (const entry of state.journal) {
    const li = document.createElement("li");
    li.textContent = entry;
    list.appendChild(li);
  }
}

document.getElementById("btn-journal").addEventListener("click", () => {
  sfx.click();
  refreshJournal();
  document.getElementById("journal").hidden = false;
});
document.getElementById("journal-close").addEventListener("click", () => {
  document.getElementById("journal").hidden = true;
});
document.getElementById("btn-save").addEventListener("click", () => {
  showMessage(saveGame(state) ? "Night saved in the archive ledger." : "The ledger refuses the ink. Saving failed.");
});
document.getElementById("btn-load").addEventListener("click", () => {
  const loaded = loadGame();
  if (!loaded) { showMessage("No saved night in the ledger yet."); return; }
  state = loaded;
  started = true;
  document.getElementById("title-screen").hidden = true;
  document.getElementById("end-screen").hidden = true;
  refreshInventory();
  refreshObjective();
  showMessage("Saved night restored from the ledger.");
});
document.getElementById("btn-mute").addEventListener("click", (event) => {
  sfx.setMuted(!sfx.isMuted());
  event.target.textContent = sfx.isMuted() ? "Sound: off" : "Sound: on";
});

function begin(fresh) {
  if (fresh) state = createState();
  started = true;
  document.getElementById("title-screen").hidden = true;
  document.getElementById("end-screen").hidden = true;
  refreshInventory();
  refreshObjective();
  showMessage("The clock room is cold and silent. Professor Hoot watches you from his perch.", 4600);
}

document.getElementById("btn-start").addEventListener("click", () => begin(true));
document.getElementById("btn-continue").addEventListener("click", () => {
  const loaded = loadGame();
  if (loaded) { state = loaded; begin(false); }
  else showMessage("No saved night yet. Begin the night first.");
});
document.getElementById("btn-how").addEventListener("click", () => {
  showMessage("Click the floor to walk. Pick LOOK, TALK, TAKE or USE, then click a hotspot — Wren walks over and acts. Click an inventory item, then a hotspot, to use it. Doors travel between the three rooms. The journal records every clue; Hoot gives hints when asked.", 9000);
});
document.getElementById("btn-again").addEventListener("click", () => begin(true));

function applyShotPreset() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  if (!shot) return;
  if (shot === "start") {
    started = false;
    return;
  }
  started = true;
  document.getElementById("title-screen").hidden = true;
  if (shot === "cover") {
    state.scene = "clock";
    state.hotspotTags = SCENES.clock.hotspots;
    state.x = 420; state.y = 600; state.dir = 1;
    state.inventory = ["oilcan", "brasskey"];
    state.flags.owlOiled = true;
    addJournal(state, "Oiled Professor Hoot's wing. He fetched the brass key from the key hook.");
    refreshInventory();
    refreshObjective();
    openDialogue("hint", state, () => {});
  }
  if (shot === "obs") {
    state.scene = "observatory";
    state.hotspotTags = SCENES.observatory.hotspots;
    state.x = 680; state.y = 590;
    state.inventory = ["oilcan", "brasskey", "lens", "starchart"];
    state.flags.owlOiled = true;
    state.flags.drawerOpen = true;
    state.flags.chartTaken = true;
    state.flags.lensTaken = true;
    state.flags.observatoryOpen = true;
    state.flags.lensFitted = true;
    state.flags.telescopeSeen = true;
    state.flags.safeOpen = true;
    refreshInventory();
    refreshObjective();
    showMessage("The star safe opens. The Ember Key glows within — take it, then wind the great clock.", 60000);
  }
  if (shot === "play") {
    state.scene = "library";
    state.hotspotTags = SCENES.library.hotspots;
    state.x = 630; state.y = 590;
    state.inventory = ["oilcan", "brasskey", "starchart"];
    state.flags.owlOiled = true;
    state.flags.drawerOpen = true;
    state.flags.chartTaken = true;
    addJournal(state, "Oiled Professor Hoot's wing. He fetched the brass key from the key hook.");
    addJournal(state, "Took the star chart. It rings three stars in Lyra, in order.");
    refreshInventory();
    refreshObjective();
    showMessage("The star chart rings three stars in Lyra. The globe's loose panel glints nearby.", 60000);
  }
  if (shot === "end") {
    state.scene = "clock";
    state.hotspotTags = SCENES.clock.hotspots;
    state.x = 640; state.y = 590;
    state.inventory = ["oilcan", "brasskey", "lens", "starchart", "emberkey"];
    state.flags.owlOiled = true;
    state.flags.drawerOpen = true;
    state.flags.chartTaken = true;
    state.flags.lensTaken = true;
    state.flags.observatoryOpen = true;
    state.flags.lensFitted = true;
    state.flags.telescopeSeen = true;
    state.flags.safeOpen = true;
    state.flags.clockWound = true;
    refreshInventory();
    refreshObjective();
    document.getElementById("end-stats").textContent = "Dawn restored. Journal entries: 6.";
    document.getElementById("end-screen").hidden = false;
  }
}

let tabIndex = -1;
document.addEventListener("keydown", (event) => {
  if (!started) return;
  const verbs = ["walk", "look", "talk", "take", "use"];
  if (event.key >= "1" && event.key <= "5") { setVerb(verbs[Number(event.key) - 1]); return; }
  if (event.key === "j" || event.key === "J") {
    refreshJournal();
    document.getElementById("journal").hidden = false;
    return;
  }
  if (event.key === "Escape") {
    document.getElementById("journal").hidden = true;
    return;
  }
  if (dialogueOpen()) return;
  const hotspots = SCENES[state.scene].hotspots;
  if (event.key === "Tab") {
    event.preventDefault();
    tabIndex = (tabIndex + 1) % hotspots.length;
    state.hover = hotspots[tabIndex];
    announce(verbLabel(state, state.hover));
    return;
  }
  if (event.key === "Enter" && state.hover) {
    walkTo(state.hover.stand[0], state.hover.stand[1], state.hover);
    return;
  }
  const step = 46;
  if (event.key === "ArrowLeft") walkTo(state.x - step, state.y, null);
  if (event.key === "ArrowRight") walkTo(state.x + step, state.y, null);
  if (event.key === "ArrowUp") walkTo(state.x, state.y - step, null);
  if (event.key === "ArrowDown") walkTo(state.x, state.y + step, null);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  if (started && state.walking && state.target) {
    const dx = state.target.x - state.x;
    const dy = state.target.y - state.y;
    const dist = Math.hypot(dx, dy);
    const speed = 0.34 * dt;
    if (dist <= speed) {
      state.x = state.target.x;
      state.y = state.target.y;
      state.walking = false;
      const pending = state.pending;
      state.target = null;
      state.pending = null;
      if (pending) actOn(pending);
    } else {
      state.x += (dx / dist) * speed;
      state.y += (dy / dist) * speed;
      state.dir = dx >= 0 ? 1 : -1;
      if (now - lastStepSound > 240) { sfx.step(); lastStepSound = now; }
    }
  }
  drawScene(ctx, state, now);
  requestAnimationFrame(frame);
}

if (!hasSave()) document.getElementById("btn-continue").disabled = true;
state.hotspotTags = SCENES[state.scene].hotspots;
refreshObjective();
applyShotPreset();
requestAnimationFrame(frame);
