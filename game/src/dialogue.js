// Dialogue runner: renders a node, follows choices, reports close.
import { OWL_DIALOGUE } from "./data.js";

let closeCallback = null;

export function openDialogue(nodeId, state, onClose) {
  closeCallback = onClose;
  showNode(nodeId, state);
}

function showNode(nodeId, state) {
  const node = OWL_DIALOGUE[nodeId];
  const box = document.getElementById("dialogue");
  const speaker = document.getElementById("dialogue-speaker");
  const text = document.getElementById("dialogue-text");
  const choices = document.getElementById("dialogue-choices");
  box.hidden = false;
  speaker.textContent = node.speaker;
  text.textContent = typeof node.text === "function" ? node.text(state) : node.text;
  choices.innerHTML = "";
  if (!node.choices || node.choices.length === 0) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Continue";
    btn.addEventListener("click", closeDialogue);
    choices.appendChild(btn);
    return;
  }
  for (const choice of node.choices) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = choice.text;
    btn.addEventListener("click", () => {
      if (choice.goto === "bye") {
        showNode("bye", state);
      } else {
        showNode(choice.goto, state);
      }
    });
    choices.appendChild(btn);
  }
}

export function closeDialogue() {
  document.getElementById("dialogue").hidden = true;
  const cb = closeCallback;
  closeCallback = null;
  if (cb) cb();
}

export function dialogueOpen() {
  return !document.getElementById("dialogue").hidden;
}
