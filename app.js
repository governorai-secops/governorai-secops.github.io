const FRIENDS = {
  rex: { name: "Rex", kind: "T. rex", skill: "Type", hello: "Hi Jordan. Let’s find letters on the keys.", portrait: "grove/rex.jpg" },
  lens: { name: "Lens", kind: "raptor", skill: "Look", hello: "Look close. Then tap the word.", portrait: "grove/lens.jpg" },
  ptera: { name: "Ptera", kind: "pterosaur", skill: "Read", hello: "See the picture. Tap the word that matches.", portrait: "grove/ptera.jpg" },
  quill: { name: "Quill", kind: "robot", skill: "Write", hello: "I’ll show a word. You write the whole thing.", portrait: "grove/quill.jpg" },
  echo: { name: "Echo", kind: "dino", skill: "Words", hello: "Finish the sentence. No talking needed.", portrait: "grove/echo.jpg" },
  bit: { name: "Bit", kind: "robot", skill: "Computer", hello: "This is a tiny computer. Click the right thing.", portrait: "grove/bit.jpg" },
  terra: { name: "Terra", kind: "triceratops", skill: "Learn", hello: "Something true. Then pick who it’s about.", portrait: "grove/terra.jpg" },
};
const ORDER = Object.keys(FRIENDS);
const PICS = [
  { id: "dino", word: "dino", src: "grove/dino.jpg" },
  { id: "robot", word: "robot", src: "grove/robot.jpg" },
  { id: "egg", word: "egg", src: "grove/egg.jpg" },
  { id: "fossil", word: "fossil", src: "grove/fossil.jpg" },
  { id: "volcano", word: "volcano", src: "grove/volcano.jpg" },
  { id: "rocket", word: "rocket", src: "grove/rocket.jpg" },
];
const LETTERS = ["a", "s", "d", "f", "j", "k", "l"];
const WORDS = ["sad", "all", "egg", "rex"];
const KEYS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];
const SENTENCES = [
  { before: "The ", after: " is huge.", answer: "dino" },
  { before: "A ", after: " follows code.", answer: "robot" },
  { before: "A baby dino hatches from an ", after: ".", answer: "egg" },
  { before: "A ", after: " is bone turned to stone.", answer: "fossil" },
  { before: "A ", after: " can fly to space.", answer: "rocket" },
];
const FACTS = [
  { text: "T. rex had tiny arms — and one of the strongest bites of any land animal.", answer: "rex" },
  { text: "Some dinosaurs had feathers, like birds do now.", answer: "lens" },
  { text: "Pterosaurs could fly. They were reptiles, not dinosaurs.", answer: "ptera" },
  { text: "A robot only does what a person tells it to do.", answer: "bit" },
  { text: "Triceratops had three horns and a wide bony frill.", answer: "terra" },
  { text: "A fossil is a bone (or print) that turned into stone.", answer: "fossil" },
  { text: "When lava cools, it becomes new rock.", answer: "volcano" },
];
const COMP = [
  { id: "star", prompt: "Click the yellow star." },
  { id: "folder", prompt: "Click the folder." },
  { id: "space", prompt: "Press the space bar — the long key at the bottom." },
  { id: "enter", prompt: "Press Enter. That’s how you say go." },
];

const SAVE = "jordan-grove-mac-v1";
const state = load();
let parentOpen = false;
let parentMode = "lock";
let digits = "";
let parentErr = "";
let away = false;
let petTick = 0;
let hits = 0;
let i = 0;
let buf = "";
let typed = "";
let note = "";

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE) || "{}");
    return {
      current: raw.current || "rex",
      stars: Object.fromEntries(ORDER.map((id) => [id, raw.stars?.[id] || 0])),
      pin: raw.pin || "",
      locked: !!raw.locked,
      petLine: "Hi Jordan. I’m Dot. Pick a friend.",
      petMood: "talk",
    };
  } catch {
    return {
      current: "rex",
      stars: Object.fromEntries(ORDER.map((id) => [id, 0])),
      pin: "",
      locked: false,
      petLine: "Hi Jordan. Let’s find letters on the keys.",
      petMood: "talk",
    };
  }
}
function persist() {
  localStorage.setItem(SAVE, JSON.stringify({ current: state.current, stars: state.stars, pin: state.pin, locked: state.locked }));
}
function say(line, mood = "talk") {
  state.petLine = line;
  state.petMood = mood;
  render();
}
function mark(id) {
  hits += 1;
  if (hits % 2 === 0) {
    state.stars[id] = Math.min(3, (state.stars[id] || 0) + 1);
    persist();
    say("Star for you, Jordan.", "yes");
  } else say("Yes.", "yes");
}
function shuffle(arr) {
  const a = [...arr];
  for (let n = a.length - 1; n > 0; n--) {
    const j = Math.floor(Math.random() * (n + 1));
    [a[n], a[j]] = [a[j], a[n]];
  }
  return a;
}
function stars(n) {
  return `<span class="dots">${[0, 1, 2].map((k) => `<span class="dot${k < n ? " on" : ""}"></span>`).join("")}</span>`;
}

function hub() {
  const earned = ORDER.reduce((n, id) => n + (state.stars[id] || 0), 0);
  return `<div class="wrap">
    <img class="map" src="grove/map.jpg" alt="Jordan’s dinosaur valley" />
    <div class="row">
      <div>
        <p class="kicker">A valley of dinos and robots</p>
        <h1>Jordan’s Grove</h1>
        <p class="lede">For Jordan. Type with Rex. Click with Bit. Learn something true with Terra. Quiet — no talking robots.</p>
      </div>
      <p class="chip">${earned} of 21 stars</p>
    </div>
    <div class="grid">
      ${ORDER.map((id) => {
        const f = FRIENDS[id];
        return `<button class="card" data-open="${id}">
          <img src="${f.portrait}" alt="" />
          <span><span class="name">${f.name}</span><span class="meta">${f.kind} · ${f.skill}</span>${stars(state.stars[id] || 0)}</span>
        </button>`;
      }).join("")}
    </div>
    ${state.locked ? "" : `<button class="ghost" data-act="reset">Start the grove over</button>`}
  </div>`;
}

function shell(friend, prompt, inner) {
  const f = FRIENDS[friend];
  return `<div class="wrap play">
    <div class="head">
      <button class="back" data-act="home">Grove</button>
      <img class="avatar" src="${f.portrait}" alt="" />
      <div><div class="name">${f.name}</div><div class="meta">${f.hello}</div>${stars(state.stars[friend] || 0)}</div>
    </div>
    <p class="prompt">${prompt}</p>
    ${inner}
  </div>`;
}

function lesson() {
  const id = state.current;
  if (id === "rex") {
    const letter = i < LETTERS.length;
    const target = letter ? LETTERS[i] : WORDS[(i - LETTERS.length) % WORDS.length];
    const prompt = letter ? `Type ${target.toUpperCase()}` : `Type the word “${target}”`;
    const inner = letter
      ? `<p class="huge">${target.toUpperCase()}</p><p class="note">${note || "Use the keyboard — or tap a key."}</p>
         <div class="home">${LETTERS.map((k) => `<button class="key${k === target ? " on" : ""}" data-key="${k}">${k.toUpperCase()}</button>`).join("")}</div>`
      : `<p class="huge" style="font-size:4.5rem">${target}</p><p class="typed">${buf || "…"}</p><p class="note">${note}</p>
         <div class="board">${KEYS.map((row) => `<div class="kb">${row.map((k) => `<button class="key${k === target[buf.length] ? " on" : ""}" data-key="${k}">${k}</button>`).join("")}</div>`).join("")}</div>`;
    return shell(id, prompt, inner);
  }
  if (id === "lens" || id === "ptera") {
    const pic = PICS[i % PICS.length];
    const others = PICS.filter((p) => p.id !== pic.id);
    const choices = shuffle([pic, others[i % others.length], others[(i + 2) % others.length]]);
    return shell(
      id,
      id === "lens" ? "What is this?" : "Read this. Tap the matching word.",
      `<img class="pic" src="${pic.src}" alt="" /><div class="stack">${choices.map((c) => `<button class="choice" data-pick="${c.word}">${c.word}</button>`).join("")}</div>`,
    );
  }
  if (id === "quill") {
    const pic = PICS[i % PICS.length];
    return shell(id, `Write: ${pic.word}`, `<img class="pic" src="${pic.src}" alt="" style="width:8rem;height:8rem" />
      <input class="field" id="write" value="${typed}" autocomplete="off" autocapitalize="none" spellcheck="false" />
      <button class="btn" data-act="check">Check</button><p class="note">${note}</p>`);
  }
  if (id === "echo") {
    const s = SENTENCES[i % SENTENCES.length];
    const others = PICS.filter((p) => p.word !== s.answer);
    const choices = shuffle([s.answer, others[i % others.length].word, others[(i + 2) % others.length].word]);
    return shell(id, `${s.before}____${s.after}`, `<div class="stack">${choices.map((w) => `<button class="choice" data-pick="${w}">${w}</button>`).join("")}</div>`);
  }
  if (id === "bit") {
    const step = COMP[i % COMP.length];
    return shell(id, step.prompt, `<div class="desk"><div class="desk-bar">Bit’s computer</div>
      <div class="desk-body">
        <button class="icon star" data-click="star">★</button>
        <button class="icon folder" data-click="folder">▤</button>
      </div>
      ${step.id === "space" || step.id === "enter" ? `<div style="padding:0 1rem 1rem"><button class="btn" data-click="${step.id}">${step.id === "space" ? "Space" : "Enter"}</button></div>` : ""}
    </div>`);
  }
  if (id === "terra") {
    const fact = FACTS[i % FACTS.length];
    const extra = {
      fossil: { id: "fossil", name: "a fossil", src: "grove/fossil.jpg" },
      volcano: { id: "volcano", name: "a volcano", src: "grove/volcano.jpg" },
    };
    const pool = ["rex", "lens", "ptera", "bit", "terra"].map((fid) => ({ id: fid, name: FRIENDS[fid].name, src: FRIENDS[fid].portrait }));
    const answer = extra[fact.answer] || pool.find((p) => p.id === fact.answer);
    const decoys = shuffle([...pool, ...Object.values(extra)].filter((c) => c.id !== answer.id)).slice(0, 2);
    const choices = shuffle([answer, ...decoys]);
    return shell(id, fact.text, `<p class="note">Who is this about?</p><div class="facts">${choices.map((c) => `<button data-pick="${c.id}"><img src="${c.src}" alt=""><span>${c.name}</span></button>`).join("")}</div>`);
  }
  return hub();
}

function petHtml() {
  const src =
    state.petMood === "yes"
      ? "grove/pet/yes.png"
      : state.petMood === "talk"
        ? "grove/pet/talk.png"
        : petTick % 2
          ? "grove/pet/idle-b.png"
          : "grove/pet/idle-a.png";
  return `<div class="pet"><div class="bubble">${state.petLine}</div><div><img src="${src}" alt="Dot" /><div class="who">Dot</div></div></div>`;
}

function parentHtml() {
  if (parentOpen) {
    if (parentMode === "help") {
      return `<div class="modal"><div class="sheet">
        <p class="name">Help</p>
        <div class="meta" style="max-height:18rem;overflow:auto">
          <p><b>Put it on an iPad.</b> Open this game in Safari → Share (square with arrow) → Add to Home Screen. Then open the Jordan icon. Electron cannot run on iPad.</p>
          <p><b>Won’t go full screen.</b> Allow it when the Mac asks. Then lock again. On iPad, Add to Home Screen instead.</p>
          <p><b>TV not listed.</b> Same Wi‑Fi. Control Center → Screen Mirroring. Turn AirPlay on the TV. Office networks sometimes block it.</p>
          <p><b>AirDrop is off.</b> USB, iCloud, email, Slack, or a shared folder. Copy the whole Jordan-Grove folder.</p>
          <p><b>.command blocked.</b> Right-click → Open → Open. Or Settings → Privacy & Security → Open Anyway.</p>
          <p><b>Blank / no pictures.</b> grove folder must sit next to the Open file. Leave Terminal open. No private window.</p>
          <p><button class="ghost" data-act="forgot" style="margin-top:.5rem">I forgot the code</button></p>
        </div>
        <button class="ghost" data-act="parents-close">Close</button>
      </div></div>`;
    }
    if (parentMode === "forgot") {
      return `<div class="modal"><div class="sheet">
        <p class="name">Forgot the code</p>
        <p class="meta">This clears the lock only. Stars stay. Then set a new code.</p>
        <button class="moss-btn" data-act="reset-lock">Reset lock</button>
        <button class="ghost" data-act="parents-close">Close</button>
      </div></div>`;
    }
    const title = parentMode === "set" ? "Set a 4-digit parent code" : parentMode === "lock" ? "Lock full screen" : "Unlock";
    const help =
      parentMode === "set"
        ? "Jordan stays in the grove until you unlock."
        : parentMode === "lock"
          ? "Enter your code. Then AirPlay from this Mac to the TV (Control Center → Screen Mirroring)."
          : "Enter the parent code to leave full screen.";
    return `<div class="modal"><div class="sheet">
      <p class="name">${title}</p><p class="meta">${help}</p>
      ${parentMode === "lock" && state.pin ? `<ol class="steps"><li>Lock full screen with the code.</li><li>Control Center or the AirPlay icon.</li><li>Screen Mirroring — pick the TV.</li></ol>` : ""}
      <p class="pin">${(digits + "····").slice(0, 4)}</p>
      ${parentErr ? `<p class="err">${parentErr}</p>` : ""}
      <div class="pads">${["1","2","3","4","5","6","7","8","9","⌫","0","C"].map((k) => `<button class="pad" data-digit="${k}">${k === "C" ? "Close" : k}</button>`).join("")}</div>
      <button class="ghost" data-act="help">Help</button>
    </div></div>`;
  }
  if (state.locked && away) {
    return `<div class="wall"><div style="max-width:22rem">
      <p class="name" style="font-size:2rem">Still locked</p>
      <p class="lede">Jordan’s Grove is in parent lock.</p>
      <button class="moss-btn" data-act="refull">Back to full screen</button>
      <button class="ghost" data-act="want-unlock">Parent unlock</button>
    </div></div>`;
  }
  return "";
}

function render() {
  const app = document.getElementById("app");
  const main = state.current ? lesson() : hub();
  app.innerHTML = main + petHtml() + `<button class="parents" data-act="parents">${state.locked ? "Parents · locked" : "Parents"}</button>` + parentHtml();
  const write = document.getElementById("write");
  if (write) {
    write.focus();
    write.selectionStart = write.value.length;
  }
}

function openFriend(id) {
  state.current = id;
  hits = 0;
  i = 0;
  buf = "";
  typed = "";
  note = "";
  persist();
  say(FRIENDS[id].hello);
}

function pickCorrect() {
  mark(state.current);
  i += 1;
  typed = "";
  buf = "";
  note = "Yes.";
  render();
}

function onKey(k) {
  if (state.current !== "rex") return;
  const letter = i < LETTERS.length;
  const target = letter ? LETTERS[i] : WORDS[(i - LETTERS.length) % WORDS.length];
  if (letter) {
    if (k === target) {
      mark("rex");
      i += 1;
      note = "Yes.";
    } else note = "Try again.";
    render();
    return;
  }
  const next = buf + k;
  if (target.startsWith(next)) {
    buf = next;
    if (next === target) {
      mark("rex");
      i += 1;
      buf = "";
      note = "That’s the word.";
    }
  } else {
    buf = "";
    note = "Let’s start the word again.";
  }
  render();
}

async function goFull() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (req) {
    try { await req.call(el); } catch { /* ignore */ }
  }
  away = false;
}
async function leaveFull() {
  const d = document;
  const ex = d.exitFullscreen || d.webkitExitFullscreen;
  if (ex && (d.fullscreenElement || d.webkitFullscreenElement)) {
    try { await ex.call(d); } catch { /* ignore */ }
  }
}

function pressDigit(k) {
  if (k === "C") { parentOpen = false; digits = ""; parentErr = ""; render(); return; }
  if (k === "⌫") { digits = digits.slice(0, -1); render(); return; }
  digits = (digits + k).slice(0, 4);
  parentErr = "";
  if (digits.length < 4) { render(); return; }
  if (parentMode === "set") {
    state.pin = digits;
    persist();
    digits = "";
    parentMode = "lock";
    render();
    return;
  }
  if (digits !== state.pin) {
    parentErr = "That’s not the parent code.";
    digits = "";
    render();
    return;
  }
  if (parentMode === "lock") {
    state.locked = true;
    persist();
    parentOpen = false;
    digits = "";
    goFull();
    render();
    return;
  }
  state.locked = false;
  persist();
  parentOpen = false;
  digits = "";
  away = false;
  leaveFull();
  render();
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-open],[data-act],[data-key],[data-pick],[data-click],[data-digit]");
  if (!t) return;
  if (t.dataset.open) openFriend(t.dataset.open);
  if (t.dataset.key) onKey(t.dataset.key);
  if (t.dataset.digit) pressDigit(t.dataset.digit);
  if (t.dataset.pick) {
    const id = state.current;
    if (id === "lens" || id === "ptera") {
      if (t.dataset.pick === PICS[i % PICS.length].word) pickCorrect();
    } else if (id === "echo") {
      if (t.dataset.pick === SENTENCES[i % SENTENCES.length].answer) pickCorrect();
    } else if (id === "terra") {
      if (t.dataset.pick === FACTS[i % FACTS.length].answer) pickCorrect();
    }
  }
  if (t.dataset.click) {
    const step = COMP[i % COMP.length];
    if (t.dataset.click === step.id) pickCorrect();
  }
  const act = t.dataset.act;
  if (act === "home") { state.current = null; persist(); say("Hi Jordan. I’m Dot. Pick a friend."); }
  if (act === "reset" && !state.locked) {
    state.stars = Object.fromEntries(ORDER.map((id) => [id, 0]));
    persist();
    render();
  }
  if (act === "check") {
    const pic = PICS[i % PICS.length];
    const val = (document.getElementById("write")?.value || "").trim().toLowerCase();
    if (val === pic.word) pickCorrect();
    else { note = "Almost. Try the whole word."; render(); }
  }
  if (act === "parents") {
    parentOpen = true;
    digits = "";
    parentErr = "";
    parentMode = !state.pin ? "set" : state.locked ? "unlock" : "lock";
    render();
  }
  if (act === "help") { parentMode = "help"; render(); }
  if (act === "forgot") { parentMode = "forgot"; render(); }
  if (act === "parents-close") { parentOpen = false; render(); }
  if (act === "reset-lock") {
    state.locked = false;
    state.pin = "";
    persist();
    parentMode = "set";
    digits = "";
    away = false;
    leaveFull();
    render();
  }
  if (act === "refull") goFull().then(render);
  if (act === "want-unlock") { parentMode = "unlock"; parentOpen = true; digits = ""; render(); }
});

document.addEventListener("keydown", (e) => {
  if (state.locked && (e.key === "Escape" || ((e.metaKey || e.ctrlKey) && e.key === "w"))) e.preventDefault();
  if (state.current === "rex" && e.key.length === 1) onKey(e.key.toLowerCase());
  if (state.current === "quill" && e.key === "Enter") {
    const pic = PICS[i % PICS.length];
    const val = (document.getElementById("write")?.value || "").trim().toLowerCase();
    if (val === pic.word) pickCorrect();
    else { note = "Almost. Try the whole word."; render(); }
  }
  if (state.current === "bit") {
    const step = COMP[i % COMP.length];
    if ((step.id === "space" && e.key === " ") || (step.id === "enter" && e.key === "Enter")) {
      e.preventDefault();
      pickCorrect();
    }
  }
});

document.addEventListener("input", (e) => {
  if (e.target.id === "write") typed = e.target.value;
});

function onFs() {
  const fs = document.fullscreenElement || document.webkitFullscreenElement;
  away = state.locked && !fs;
  render();
}
document.addEventListener("fullscreenchange", onFs);
document.addEventListener("webkitfullscreenchange", onFs);

setInterval(() => {
  petTick += 1;
  if (state.petMood !== "idle" && petTick % 6 === 0) state.petMood = "idle";
  const img = document.querySelector(".pet img");
  if (img && state.petMood === "idle") img.src = petTick % 2 ? "grove/pet/idle-b.png" : "grove/pet/idle-a.png";
}, 480);

render();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
