const endpoint = "https://script.google.com/macros/s/AKfycbxasLzRc9NUwfMCGPnMFRF881rMAI8giPCmqJdHMNT2856ow1KsrzuJ-aJgSnSj8ZiJ/exec";

const course = [
  ["Kinematics", [
    ["S1", "Motion in One Dimension"],
    ["S2", "Motion in Two Dimensions"]
  ]],
  ["Dynamics, Newton's Laws", [
    ["S3", "Newton's Laws"],
    ["S4", "Applications of Newton's Laws"]
  ]],
  ["Work, Energy, and Power", [
    ["S5", "Work and Work-Energy Theorem"],
    ["S6", "Conservative Forces and Potential Energy"],
    ["S7", "Conservation of Energy & Power"]
  ]],
  ["Linear Momentum", [
    ["L11", "Understanding Momentum"],
    ["L12", "Application of Momentum in Systems"]
  ]]
];
const lessons = course.flatMap(([, items]) => items);
const people = ["Andy", "Grace"];
const date = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles", dateStyle: "medium"
});
const byId = id => document.getElementById(id);
const message = byId("status");
let selected;
let progress;
let busy = false;
let reloadPending = false;

function render() {
  byId("summary").innerHTML = people.map(name => {
    const done = lessons.filter(([id]) => progress[name][id])
      .sort(([a], [b]) => progress[name][b] - progress[name][a]);
    const percent = Math.round(100 * done.length / lessons.length);
    const latest = done.length
      ? `Latest: ${done[0][1]} · ${date.format(progress[name][done[0][0]])}`
      : "Nothing completed yet";
    return `<article data-name="${name}">
      <strong>${name}${selected === name ? " · You" : ""}</strong>
      <div class="score">${percent}% <small>${done.length} / ${lessons.length} completed</small></div>
      <progress aria-label="${name}" value="${done.length}" max="${lessons.length}"></progress>
      <small>${latest}</small></article>`;
  }).join("");
  for (const input of document.querySelectorAll("#units input")) {
    const time = progress[input.dataset.name][input.value];
    input.checked = Boolean(time);
    input.title = time ? `Completed ${date.format(time)}` : "Not completed";
  }
}

function buildChecklist() {
  byId("units").innerHTML = course.map(([unit, items], index) => `
    <section class="unit">
      <div class="row heading">
        <h3><small>Unit ${index + 1}</small>${unit}</h3>
        ${people.map(name => `<span>${name === selected ? "You" : name}</span>`).join("")}
      </div>
      ${items.map(([id, title]) => `
        <div class="row">
          <label for="${id}"><small>${id.startsWith("S") ? "Section" : "Lesson"} ${id.slice(1)}</small>${title}</label>
          ${people.map(name => `<input type="checkbox" disabled data-name="${name}" value="${id}"
            ${name === selected ? `id="${id}"` : ""} aria-label="${name}: ${title}">`).join("")}
        </div>`).join("")}
    </section>`).join("");
}

async function sync(change) {
  if (!endpoint) {
    message.textContent = "Not connected. Set the Google Apps Script URL in app.js to enable tracking.";
    byId("refresh").disabled = true;
    return;
  }
  if (busy) {
    reloadPending = true;
    return;
  }
  busy = true;
  byId("refresh").disabled = byId("switch").disabled = true;
  const inputs = document.querySelectorAll(`#units input[data-name="${selected}"]`);
  inputs.forEach(input => input.disabled = true);
  message.textContent = change ? "Saving…" : "Loading progress…";
  try {
    const options = change ? { method: "POST", body: new URLSearchParams(change) } : {};
    const response = await fetch(endpoint, {
      ...options, cache: "no-store", signal: AbortSignal.timeout(30000)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    for (const name of people) {
      for (const [id] of lessons) {
        const t = data[name]?.[id];
        if (t !== null && !(Number.isSafeInteger(t) && t > 0 && t <= 8640000000000000)) {
          throw new Error("Invalid progress data");
        }
      }
    }
    if (change && Boolean(data[selected][change.id]) !== change.done) {
      throw new Error("Unexpected saved state");
    }
    progress = data;
    render();
    message.textContent = change ? "Saved" : "Up to date";
    inputs.forEach(input => input.disabled = false);
  } catch (error) {
    console.error(error);
    message.textContent = (change ? "Save not confirmed." : "Could not load progress.") +
      " Check your connection and click Refresh before editing.";
  } finally {
    busy = false;
    byId("refresh").disabled = byId("switch").disabled = false;
    if (reloadPending) {
      reloadPending = false;
      sync();
    }
  }
}

byId("units").addEventListener("change", event => {
  const input = event.target;
  const done = input.checked;
  input.checked = !done;
  sync({ name: selected, id: input.value, done });
});

for (const button of document.querySelectorAll("#welcome button")) {
  button.onclick = () => {
    selected = button.dataset.name;
    byId("welcome").hidden = true;
    byId("dashboard").hidden = byId("switch").hidden = false;
    byId("question").textContent = `${selected}, what have you finished?`;
    byId("summary").replaceChildren();
    buildChecklist();
    sync();
  };
}
byId("switch").onclick = () => {
  byId("dashboard").hidden = byId("switch").hidden = true;
  byId("welcome").hidden = false;
};
byId("refresh").onclick = () => sync();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !byId("dashboard").hidden) sync();
});
