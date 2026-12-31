const endpoint = "https://script.google.com/macros/s/AKfycbxasLzRc9NUwfMCGPnMFRF881rMAI8giPCmqJdHMNT2856ow1KsrzuJ-aJgSnSj8ZiJ/exec";

const course = [
  ["Physics Primer", [
    ["Overview", "AP Physics Course Overview"],
    ["Notes", "How to Take Cornell Notes"],
    ["V0001", "Video 00.01: Course Introduction"],
    ["V0002", "Video 00.02: Variables, Units, and Conversion Factors"],
    ["V0003", "Video 00.03: Algebra Review"],
    ["V0004", "Video 00.04: Trigonometry Review"],
    ["V0005", "Video 00.05: Scalars and Vectors"],
    ["V0006", "Video 00.06: Preparing for the AP Exam"],
    ["V0007", "Video 00.07: GUESS Method"]
  ]],
  ["Unit 01: Kinematics", [
    ["V0101", "Video 01.01: Defining Motion in One Dimension"],
    ["V0102", "Video 01.02: Equations of Motion in One Dimension"],
    ["E0102", "Video Example 01.02: Motion in One Dimension"],
    ["V0103", "Video 01.03: Graphing Motion in One Dimension"],
    ["E0103", "Video Example 01.03: Graphing Motion in One Dimension"],
    ["V0104", "Video 01.04: Free Fall"],
    ["E0104", "Video Example 01.04: Free Fall"]
  ], "Section 1: Motion in One Dimension"],
  ["Unit 01: Kinematics", [
    ["V0201", "Video 02.01: Equations of Motion in Two Dimensions"],
    ["E0201", "Video Example 02.01: Motion in Two Dimensions"],
    ["V0202", "Video 02.02: Projectile Motion Equations"],
    ["V0203", "Video 02.03: Maximum Height and Range"],
    ["E0203", "Video Example 02.03: Max Height and Range"],
    ["V0204", "Video 02.04: Hang Time and Half Time"],
    ["E0204", "Video Example 02.04: Projectiles"],
    ["V0205", "Video 02.05: Relative Motion"],
    ["E0205", "Video Example 02.05: Relative Motion"],
    ["PDF02", "FRQ Review - Kinematics - Prompt PDF"],
    ["V0206", "Video 02.06: FRQ Review - Kinematics"]
  ], "Section 2: Motion in Two Dimensions"],
  ["Unit 02: Dynamics", [
    ["V0301", "Video 03.01: Defining Force"],
    ["V0302", "Video 03.02: Newton's First Law"],
    ["V0303", "Video 03.03: Newton's Second Law"],
    ["V0304", "Video 03.04: Newton's Third Law"],
    ["E0304", "Video Example 03.04: Newton's Laws"]
  ], "Section 3: Newton's Laws"],
  ["Unit 02: Dynamics", [
    ["V0401", "Video 04.01: Air Resistance and Terminal Velocity"],
    ["V0402", "Video 04.02: Inclined Planes"],
    ["V0403", "Video 04.03: Pulleys and Atwood's Machine"],
    ["E0403", "Video Example 04.03: Applications of Newton's Laws"],
    ["PDF04", "FRQ Review - Newton's Laws - Prompt PDF"],
    ["V0404", "Video FRQ Review 04.04: Newton's Laws"]
  ], "Section 4: Applications of Newton's Laws"],
  ["Unit 03: Work, Energy, and Power", [
    ["V0501", "Video 05.01: Work"],
    ["E0501", "Video Example 05.01: Work"],
    ["V0502", "Video 05.02: Kinetic Energy"],
    ["E0502", "Video Example 05.02: Kinetic Energy"]
  ], "Section 5: Work and Kinetic Energy"],
  ["Unit 03: Work, Energy, and Power", [
    ["V0601", "Video 06.01: Conservative Forces"],
    ["V0602", "Video 06.02: Potential Energy"],
    ["E0602", "Video Example 06.02: Potential Energy"]
  ], "Section 6: Conservative Forces and Potential Energy"],
  ["Unit 03: Work, Energy, and Power", [
    ["V0701", "Video 07.01: Conservation of Energy"],
    ["E0701", "Video Example 07.01: Conservation of Energy"],
    ["V0702", "Video 07.02: Power"],
    ["PDF07", "FRQ Review - Energy - Prompt PDF"],
    ["V0703", "Video FRQ Review 07.03: Energy"]
  ], "Section 7: Conservation of Energy and Power"],
  ["Unit 04: Linear Momentum", [
    ["V0801", "Video 08.01: Center of Mass"],
    ["E0801", "Video Example 08.01: Center of Mass"],
    ["V0802", "Video 08.02: Momentum and Impulse"],
    ["E0802", "Video Example 08.02: Impulse"]
  ], "Section 08: Understanding Momentum"],
  ["Unit 04: Linear Momentum", [
    ["V0901", "Video 09.01: Conservation of Momentum and Elastic Collisions"],
    ["V0902", "Video 09.02: Inelastic Collisions"],
    ["V0903", "Video 09.03: Explosive Collisions"],
    ["E0903", "Video Example 09.03: Conservation of Momentum"],
    ["PDF09", "FRQ Review - Momentum - Prompt PDF"],
    ["V0904", "Video FRQ Review 09.04: Momentum"]
  ], "Section 09: Application of Momentum in Systems"]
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
  document.querySelectorAll("#units details").forEach((section, index) => {
    const items = course[index][1];
    for (const name of people) {
      const count = items.filter(([id]) => progress[name][id]).length;
      section.querySelector(`small[data-name="${name}"]`).textContent = `${count}/${items.length}`;
    }
  });
}

function buildChecklist() {
  byId("units").innerHTML = course.map(([unit, items, section], index) => `
    <details class="unit" ${index === 0 ? "open" : ""}>
      <summary class="row heading">
        <span class="topic">${section ? `<small>${unit}</small>${section}` : unit}</span>
        ${people.map(name => `<span>${name === selected ? "You" : name}<small data-name="${name}">—</small></span>`).join("")}
      </summary>
      ${items.map(([id, title]) => `
        <div class="row">
          <label for="${id}">${title}</label>
          ${people.map(name => `<input type="checkbox" disabled data-name="${name}" value="${id}"
            ${name === selected ? `id="${id}"` : ""} aria-label="${name}: ${title}">`).join("")}
        </div>`).join("")}
    </details>`).join("");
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
    if (data.Andy && "S1" in data.Andy) {
      message.textContent = "The old checklist is still connected. Run setup and deploy the new Apps Script version, then refresh.";
      return;
    }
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
