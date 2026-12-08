// Learning path: one question at a time, instant feedback, missed ones come back.
// Needs course.js (COURSE), mathcheck.js, units.js (UNITS, DAYS) and art.js (icon, mascot, sounds).

const KEY = COURSE.key; // never rename once the learner has started: progress lives under it
const EXAM = new Date(COURSE.exam);
const OFFSETS = [0, -42, -62, -42, 0, 42, 62, 42]; // the winding path
const ROW = 128, FIRST = 84, MID = 180; // path geometry inside the 360px trail
const root = document.getElementById("app");

const fresh = () => ({ xp: 0, done: {}, missed: {}, days: [], sound: true, checks: {} });
function load() {
  try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return fresh(); }
}
const store = load();
// Merge the saved copy (assets/progress.js): keep the best of both.
if (typeof PROGRESS_BACKUP !== "undefined") {
  const b = PROGRESS_BACKUP;
  if ((b.xp || 0) > store.xp) { store.missed = { ...b.missed, ...store.missed }; store.xp = b.xp; }
  for (const [id, score] of Object.entries(b.done || {})) {
    if (store.done[id] === undefined || store.done[id] < score) store.done[id] = score;
  }
  store.days = [...new Set([...(b.days || []), ...store.days])];
  store.checks = { ...(b.checks || {}), ...store.checks };
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* progress stays in memory */ }
}
const sound = (kind) => { if (store.sound) playSound(kind); };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let lastXp = store.xp; // to make the XP counter bounce when it grows
let watcher = null; // watches whether the current node is on screen
const TIPS = COURSE.tips;

function countUp(el, delay) {
  if (calm()) return;
  const target = Number(el.dataset.count);
  let start;
  el.textContent = "0";
  const tick = (now) => {
    start ??= now + delay;
    const progress = Math.max(0, Math.min(1, (now - start) / 600));
    el.textContent = Math.round(target * (1 - (1 - progress) ** 3));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Turn plain-text math such as x^(1/2) or sqrt(x) into readable HTML.
function math(source) {
  return source
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/_(-?(?:\d+|pi|[a-z]))/g, "<sub>$1</sub>")
    .replace(/\^(-?(?:\d+(?:\.\d+)?|pi|[a-z]))/g, "<sup>$1</sup>")
    .replace(/\^\(([^()]*)\)/g, "<sup>$1</sup>")
    .replace(/sqrt\((\w)\)/g, "√$1")
    .replace(/sqrt/g, "√")
    .replace(/pi/g, "π")
    .replace(/\*/g, "·")
    .replace(/-/g, "−")
    .replace(/'/g, "′");
}
const pretty = (text) => text.replace(/\$([^$]*)\$/g, (_, m) => `<span class="m">${math(m)}</span>`);

const $ = (selector, from = document) => from.querySelector(selector);
const on = (selector, handler, from = root) =>
  from.querySelectorAll(selector).forEach((el) => el.addEventListener("click", (event) => handler(el, event)));
const dayKey = (date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
const doneCount = (units) => units.filter((u) => store.done[u.id] !== undefined).length;

function streak() {
  const date = new Date();
  if (!store.days.includes(dayKey(date))) date.setDate(date.getDate() - 1);
  let count = 0;
  while (store.days.includes(dayKey(date))) { count++; date.setDate(date.getDate() - 1); }
  return count;
}
// Index into DAYS: 0 on COURSE.start, the last entry on and after the exam day.
const today = () => {
  const start = new Date(COURSE.start + "T00:00"), now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.min(DAYS.length - 1, Math.max(0, Math.round((now - start) / 864e5)));
};
function countdown() {
  const hours = Math.max(0, Math.floor((EXAM - Date.now()) / 36e5));
  return `${Math.floor(hours / 24)} hari ${hours % 24} jam`;
}

// ------------------------------------------------------------------- Dialogs
let closeDialog = null;
function dialog({ art = "", title, body = "", buttons, onCancel }) {
  if (closeDialog) closeDialog();
  const opener = document.activeElement;
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
    ${art}<h2 id="dialog-title">${title}</h2><div class="body">${body}</div>
    ${buttons.map((b, i) => `<button class="btn ${b.style || ""}" data-i="${i}">${b.label}</button>`).join("")}</div>`;
  const close = () => {
    overlay.remove();
    closeDialog = null;
    if (opener && opener.isConnected) opener.focus();
  };
  closeDialog = close;
  closeDialog.cancel = () => { close(); if (onCancel) onCancel(); };
  overlay.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const items = [...overlay.querySelectorAll("button, summary, textarea")];
    const edge = event.shiftKey ? items[0] : items[items.length - 1];
    if (document.activeElement === edge) {
      event.preventDefault();
      (event.shiftKey ? items[items.length - 1] : items[0]).focus();
    }
  });
  document.body.appendChild(overlay);
  on("[data-i]", (el) => {
    const button = buttons[el.dataset.i];
    if (!button.keepOpen) close();
    if (button.action) button.action(el, overlay);
  }, overlay);
  $("button", overlay).focus();
}

// ------------------------------------------------------------------- Shell
const NAV = [
  ["learn", "home", "Belajar"],
  ["review", "repeat", "Ulangi"],
  ["rumus", "book", "Rumus"],
  ["jadwal", "calendar", "Jadwal"],
  ["report", "report", "Laporan"],
];

function statsRow() {
  return `<div class="stats">
    <span class="stat" tabindex="0" data-tip="Streak: belajar tiap hari biar apinya terus nyala.">${icon("flame")}${streak()}<span class="sr-only">hari beruntun</span></span>
    <span class="stat" tabindex="0" data-xp data-tip="XP: +10 tiap benar, +5 kalau benar di percobaan kedua.">${icon("bolt")}${store.xp}<span class="sr-only">XP</span></span>
    <span class="stat" tabindex="0" data-tip="Mahkota: unit yang sudah kamu selesaikan.">${icon("crown")}${doneCount(UNITS)}/${UNITS.length}<span class="sr-only">unit selesai</span></span>
  </div>`;
}

function shell(view, content) {
  const missed = Object.keys(store.missed).length;
  const items = NAV.map(([id, art, label]) => `<button data-nav="${id}" ${id === view ? 'aria-current="page"' : ""}>
      ${icon(art, 30)}<span>${label}</span>${id === "review" && missed ? `<span class="badge">${missed}</span>` : ""}</button>`).join("");
  const day = DAYS[today()];
  const units = UNITS.filter((u) => u.day === today());
  const target = units.length ? `<div class="panel"><h3>Target hari ini</h3>
      <p>${doneCount(units)} dari ${units.length} unit</p>
      <div class="meter" aria-hidden="true"><i style="transform:scaleX(${doneCount(units) / units.length})"></i></div></div>` : "";

  root.innerHTML = `<div class="shell ${view === "jadwal" ? "wide" : ""}">
    <nav class="nav" aria-label="Menu utama">
      <div class="brand">${mascot("happy", 40)}<span>${COURSE.brand}</span></div>${items}
      <button class="sound" aria-pressed="${store.sound}">${icon(store.sound ? "sound" : "mute", 30)}<span>Suara ${store.sound ? "nyala" : "mati"}</span></button>
    </nav>
    <div>
      <div class="topbar">${statsRow()}<button class="icon-btn sound" aria-pressed="${store.sound}" aria-label="Suara">${icon(store.sound ? "sound" : "mute")}</button></div>
      <main>${content}</main>
    </div>
    <aside class="rail" aria-label="Ringkasan">${statsRow()}
      <div class="panel"><h3>${COURSE.examLabel}</h3><div class="countdown">${countdown()}</div></div>
      ${target}
      <div class="panel"><h3>${day.name}</h3><ul>${day.blocks.map(([time, what]) => `<li><b>${time}</b>${what}</li>`).join("")}</ul></div>
    </aside>
    <nav class="tabbar" aria-label="Menu bawah">${NAV.map(([id, art, label]) =>
      `<button data-nav="${id}" ${id === view ? 'aria-current="page"' : ""}>${icon(art, 26)}${label}</button>`).join("")}</nav>
  </div>`;

  if (watcher) watcher.disconnect();
  if (store.xp > lastXp) root.querySelectorAll("[data-xp]").forEach((el) => el.classList.add("bump"));
  lastXp = store.xp;
  on("[data-nav]", (el) => go(el.dataset.nav));
  on(".sound", () => { store.sound = !store.sound; save(); sound("tap"); go(view, true); });
}

function go(view, keepScroll) {
  if (view === "report") { report(); return; }
  const y = window.scrollY;
  ({ learn, review, rumus: () => rumus(), jadwal })[view]();
  window.scrollTo(0, keepScroll ? y : 0);
}

function report() {
  const weak = UNITS.filter((u) => store.done[u.id] !== undefined && store.done[u.id] < 70)
    .map((u) => `${u.title} (${store.done[u.id]}%)`);
  const text = `Laporan: ${doneCount(UNITS)}/${UNITS.length} unit, ${store.xp} XP, ${Object.keys(store.missed).length} soal belum beres. Lemah: ${weak.join(", ") || "-"}.`;
  dialog({
    art: mascot("happy", 90),
    title: "Kirim ini ke Claude",
    body: `<textarea rows="4" readonly aria-label="Laporan">${text}</textarea>`,
    buttons: [
      { label: "Salin", style: "blue", keepOpen: true, action: (button, overlay) => {
        const area = $("textarea", overlay);
        area.select();
        const copied = () => { button.textContent = "Tersalin"; };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(copied, () => {});
        if (document.execCommand("copy")) copied();
      } },
      { label: "Tutup" },
    ],
  });
}

// ------------------------------------------------------------------- Path
const current = () => UNITS.find((u) => store.done[u.id] === undefined);
const xAt = (i, direction) => MID + OFFSETS[i % OFFSETS.length] * direction;
const segment = (x1, y1, x2, y2, walked, active) =>
  `<path class="${walked ? "walked" : ""}${active ? " next" : ""}" d="M${x1} ${y1}C${x1} ${y1 + (y2 - y1) / 2} ${x2} ${y2 - (y2 - y1) / 2} ${x2} ${y2}"/>`;

function chapter(day, d) {
  const units = UNITS.filter((u) => u.day === d);
  const direction = d % 2 ? -1 : 1;
  const next = current();
  const last = d === DAYS.length - 1;
  const allDone = units.length && doneCount(units) === units.length;

  // Stops along the path: the units, then the paper task chest or the exam trophy.
  const stops = units.map((u) => ({ unit: u, walked: store.done[u.id] !== undefined }));
  if (day.paper) stops.push({ chest: true, walked: allDone });
  if (last) stops.push({ exam: true, walked: false });

  const points = stops.map((_, i) => [xAt(i, direction), FIRST + i * ROW]);
  const height = FIRST + (stops.length - 1) * ROW + (last ? 100 : 132);
  const paths = [];
  if (d > 0) paths.push(segment(MID, 0, points[0][0], points[0][1], doneCount(UNITS.filter((u) => u.day < d)) === UNITS.filter((u) => u.day < d).length, Boolean(next) && stops[0].unit === next));
  stops.forEach((stop, i) => {
    const [x, y] = points[i];
    if (i + 1 < stops.length) paths.push(segment(x, y + 33, points[i + 1][0], points[i + 1][1] + 33, stop.walked, Boolean(next) && stops[i + 1].unit === next));
    else if (!last) paths.push(segment(x, y + 66, MID, height, stop.walked));
  });

  const nodes = stops.map((stop, i) => {
    const [x, y] = points[i];
    const side = x > MID ? "left" : "right";
    const labelX = side === "left" ? x - 36 - 14 - 124 : x + 36 + 14;
    const label = (text) => `<span class="label ${side}" style="left:${labelX}px;top:${y + 16}px">${text}</span>`;
    if (stop.chest) {
      return `<button class="chest" data-chest="${d}" style="left:${x - 42}px;top:${y - 4}px" aria-label="Latihan kertas ${day.title}">${chestArt(allDone)}</button>${label("Latihan kertas")}`;
    }
    if (stop.exam) {
      return `<button class="node" data-exam style="left:${x - 36}px;top:${y}px" aria-label="Hari ujian">${icon("trophy", 36)}</button>${label("Hari ujian")}`;
    }
    const u = stop.unit;
    const state = stop.walked ? "walked" : u === next ? "current" : "ahead";
    const art = stop.walked ? "check" : u.id === "simulasi" ? "trophy" : "star";
    const bubble = u === next ? `<span class="bubble" style="left:${x}px;top:${y - 62}px">Mulai</span>` : "";
    const status = { walked: "selesai", current: "unit berikutnya", ahead: "belum dikerjakan" }[state];
    return `<button class="node ${state}" data-unit="${u.id}" data-x="${x}" data-y="${y}" aria-haspopup="dialog"
        style="left:${x - 36}px;top:${y}px" aria-label="Unit ${UNITS.indexOf(u) + 1}: ${u.title}, ${status}">${icon(art, 34)}</button>${bubble}${label(u.title)}`;
  }).join("");

  const buddy = stops.length >= 3
    ? `<button class="buddy" aria-label="Sapa Pipi" style="${direction === 1 ? "right:-84px" : "left:-84px"};top:${FIRST + ROW * 1.4}px">${mascot(allDone ? "cheer" : "happy", 110)}</button>` : "";

  return `<section class="chapter" style="--c:${day.color};--cd:${day.shade}">
    <header class="banner"><div><p>Bagian ${d + 1}, ${day.name.replace(/ \(.*\)/, "")}</p><h2>${day.title}</h2></div>
      ${units.length ? `<button class="btn" data-guide="${d}">${icon("guide", 24)}<span>Panduan</span></button>` : ""}</header>
    <div class="trail" style="height:${height}px"><svg width="360" height="${height}" aria-hidden="true">${paths.join("")}</svg>${nodes}${buddy}</div>
  </section>`;
}

function closePopover(refocus) {
  const popover = $(".popover");
  if (!popover) return;
  const owner = $(`[data-unit="${popover.dataset.for}"]`);
  popover.remove();
  if (refocus && owner) owner.focus();
}

function openPopover(node) {
  const unit = UNITS.find((u) => u.id === node.dataset.unit);
  const wasOpen = $(".popover") && $(".popover").dataset.for === unit.id;
  closePopover(false);
  if (wasOpen) return;
  const score = store.done[unit.id];
  const ahead = score === undefined && unit !== current();
  const popover = document.createElement("div");
  popover.className = "popover";
  popover.dataset.for = unit.id;
  popover.setAttribute("role", "dialog");
  popover.setAttribute("aria-label", unit.title);
  popover.style.top = `${Number(node.dataset.y) + 84}px`;
  popover.style.setProperty("--arrow", `${Number(node.dataset.x) - 30}px`);
  const note = score !== undefined ? `Skor terakhir ${score}%` : `Unit ${UNITS.indexOf(unit) + 1} dari ${UNITS.length}, ${unit.qs.length} soal`;
  const action = score !== undefined ? "Latihan lagi" : ahead ? "Lompat ke sini" : "Mulai";
  popover.innerHTML = `<h3>${unit.title}</h3><p>${note}</p><button class="btn">${action} +${unit.qs.length * 10} XP</button>`;
  node.parentElement.appendChild(popover);
  $("button", popover).addEventListener("click", () => startUnit(unit));
  $("button", popover).focus({ preventScroll: true });
  popover.scrollIntoView({ block: "nearest" });
}

function paperBody(day) {
  return `<p><b>Kerjakan di kertas:</b> ${day.paper}</p>
    <details><summary>Kunci jawaban (buka setelah selesai)</summary>${day.key.map((k) => `<p>${pretty(k)}</p>`).join("")}</details>`;
}

function learn() {
  const content = DAYS.map((day, d) => {
    const divider = d === 0 ? "" : `<div class="divider">${day.title}</div>`;
    return divider + chapter(day, d);
  }).join("");
  shell("learn", `<h1 class="sr-only">Jalur belajar</h1>${content}`);

  on("[data-unit]", (node, event) => { event.stopPropagation(); sound("tap"); openPopover(node); });
  on("[data-guide]", (el) => rumus(Number(el.dataset.guide)));
  on(".buddy", (buddy) => {
    feel($(".mascot", buddy), "pet");
    buddy.querySelectorAll(".say").forEach((old) => old.remove());
    buddy.classList.remove("jumping");
    buddy.getBoundingClientRect(); // restart the hop on repeated clicks
    buddy.classList.add("jumping");
    const say = document.createElement("span");
    say.className = "say";
    say.setAttribute("role", "status");
    say.textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
    buddy.appendChild(say);
    setTimeout(() => say.remove(), 2600);
  });

  // A floating arrow brings you back to the current node once it scrolls away.
  const target = $(".node.current");
  if (target) {
    const jump = document.createElement("button");
    jump.className = "jump";
    jump.hidden = true;
    jump.setAttribute("aria-label", "Kembali ke unit sekarang");
    root.appendChild(jump);
    watcher = new IntersectionObserver(([entry]) => {
      jump.hidden = entry.isIntersecting;
      jump.innerHTML = icon(entry.boundingClientRect.top < 0 ? "up" : "down", 30);
    });
    watcher.observe(target);
    jump.addEventListener("click", () => target.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }));
  }
  on("[data-chest]", (el) => dialog({
    art: chestArt(true), title: "Latihan kertas", body: paperBody(DAYS[el.dataset.chest]), buttons: [{ label: "Tutup", style: "green" }],
  }));
  on("[data-exam]", () => dialog({
    art: mascot("cheer", 100), title: COURSE.examLabel,
    body: `<p>Tinggal ${countdown()}.</p><p>Paginya jangan belajar hal baru. Ulangi yang salah, baca rumus, makan, berangkat.</p>`,
    buttons: [{ label: "Siap", style: "green" }],
  }));
}

function rumus(onlyDay) {
  const units = UNITS.filter((u) => u.id !== "simulasi" && (onlyDay === undefined || u.day === onlyDay));
  const title = onlyDay === undefined ? "Rumus" : `Panduan: ${DAYS[onlyDay].title}`;
  shell("rumus", `<div class="page"><h1>${title}</h1>${units.map((u) =>
    `<section><h2>${u.title}</h2>${u.cards.map((c) => `<div class="card">${pretty(c)}</div>`).join("")}</section>`).join("")}</div>`);
  window.scrollTo(0, 0);
}

// A block like "08.00–10.00" as minutes of the day, or null for "Malam ini".
function span(time) {
  const m = time.match(/(\d\d)\.(\d\d)–(\d\d)\.(\d\d)/);
  return m ? [m[1] * 60 + +m[2], m[3] * 60 + +m[4]] : null;
}
const slotName = (minutes) => (minutes < 600 ? "Pagi" : minutes < 780 ? "Siang" : minutes < 1080 ? "Sore" : "Malam");
const breakName = (gap) => (gap >= 180 ? "Bebas: mandi, makan, istirahat" : gap >= 60 ? "Makan siang" : `Istirahat ${gap} menit`);

// How many things in a block are finished: each unit, plus the extra task if any.
function progress(d, i) {
  const [, , ids = [], task] = DAYS[d].blocks[i];
  const done = ids.filter((id) => store.done[id] !== undefined).length + (task && store.checks[`${d}:${i}`] ? 1 : 0);
  return [done, ids.length + (task ? 1 : 0)];
}
const dayProgress = (d) => DAYS[d].blocks.reduce(([a, b], _, i) => {
  const [done, total] = progress(d, i);
  return [a + done, b + total];
}, [0, 0]);

function dayTable(day, d) {
  const now = new Date(), clock = now.getHours() * 60 + now.getMinutes();
  let previousEnd = null;
  const rows = day.blocks.map(([time, , ids = [], task], i) => {
    const hours = span(time);
    const [done, total] = progress(d, i);
    const current = d === today() && (hours
      ? clock >= hours[0] && clock < hours[1]
      : done < total && day.blocks.slice(0, i).every((_, j) => progress(d, j)[0] === progress(d, j)[1]));
    const gap = hours && previousEnd !== null ? hours[0] - previousEnd : 0;
    if (hours) previousEnd = hours[1];
    const when = hours
      ? `<span>${slotName(hours[0])}</span><b>${time.slice(0, 5)}</b><span>sampai ${time.slice(-5)}</span>`
      : `<b class="words">${time}</b>`;
    const chips = ids.map((id) => {
      const unit = UNITS.find((u) => u.id === id);
      const finished = store.done[id] !== undefined;
      return `<button class="chip ${finished ? "done" : ""}" data-start="${id}">${icon(finished ? "check" : "star", 18)}${unit.title}<span class="sr-only">, ${finished ? "selesai" : "belum"}</span></button>`;
    }).join("");
    const extra = task
      ? `<label class="task"><input type="checkbox" data-check="${d}:${i}" ${store.checks[`${d}:${i}`] ? "checked" : ""}><span>${task}</span></label>` : "";
    const status = done === total
      ? `<span class="tick">${icon("check", 22)}<span class="sr-only">selesai</span></span>`
      : `<span class="count">${done}/${total}</span>`;
    return `${gap > 0 ? `<tr class="break"><td colspan="3">${breakName(gap)}</td></tr>` : ""}
      <tr class="${current ? "now" : ""}"><th scope="row">${when}${current ? '<em class="flag">Sekarang</em>' : ""}</th>
      <td>${chips ? `<div class="chips">${chips}</div>` : ""}${extra}</td><td class="status">${status}</td></tr>`;
  }).join("");
  const [done, total] = dayProgress(d);
  return `<section class="dayplan" id="day-${d}" style="--c:${day.color};--cd:${day.shade}">
    <header><div><h2>${day.name}</h2><p>${day.title}${d === today() ? ", hari ini" : ""}</p></div><b>${done}/${total}</b></header>
    <table class="timetable"><caption class="sr-only">Jadwal ${day.name}</caption>
      <thead><tr><th scope="col">Jam</th><th scope="col">Yang dikerjakan</th><th scope="col">Selesai</th></tr></thead>
      <tbody>${rows}</tbody></table>
    ${day.paper ? `<details class="answers"><summary>Kunci jawaban latihan kertas</summary>${day.key.map((k) => `<p>${pretty(k)}</p>`).join("")}</details>` : ""}
  </section>`;
}

function jadwal() {
  const overview = DAYS.map((day, d) => {
    const [done, total] = dayProgress(d);
    return `<tr class="${d === today() ? "now" : ""}" style="--c:${day.color}">
      <th scope="row"><button data-day="${d}"><i class="dot"></i>${day.name.replace(/ \(.*\)/, "")}</button></th>
      <td>${day.title}</td>
      <td><div class="bar"><div class="meter" aria-hidden="true"><i style="transform:scaleX(${done / total})"></i></div><span>${done}/${total}</span></div></td></tr>`;
  }).join("");
  shell("jadwal", `<div class="page"><h1>Jadwal belajar</h1>
    <table class="timetable overview"><caption class="sr-only">Ringkasan per hari</caption>
      <thead><tr><th scope="col">Hari</th><th scope="col">Fokus</th><th scope="col">Progres</th></tr></thead>
      <tbody>${overview}</tbody></table>
    <p class="muted">Tiap blok: 25 menit belajar, 5 menit istirahat. Selalu corat-coret di kertas.</p>
    ${DAYS.map(dayTable).join("")}</div>`);

  on("[data-start]", (el) => startUnit(UNITS.find((u) => u.id === el.dataset.start)));
  on("[data-day]", (el) => $(`#day-${el.dataset.day}`).scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" }));
  root.querySelectorAll("[data-check]").forEach((box) => box.addEventListener("change", () => {
    if (box.checked) store.checks[box.dataset.check] = true;
    else delete store.checks[box.dataset.check];
    save();
    sound(box.checked ? "good" : "tap");
    const key = box.dataset.check;
    go("jadwal", true);
    $(`[data-check="${key}"]`).focus({ preventScroll: true });
  }));
}

function review() {
  const items = Object.keys(store.missed).map((key) => {
    const [id, i] = key.split(":");
    const unit = UNITS.find((u) => u.id === id);
    return unit && unit.qs[i] ? { q: unit.qs[i], key } : null;
  }).filter(Boolean);
  const body = items.length
    ? `${mascot("happy", 140)}<h1>${items.length} soal minta diulang</h1><p>Benar di percobaan pertama, soalnya hilang dari daftar.</p><button class="btn green" id="start-review">Mulai ulang</button>`
    : `${mascot("cheer", 140)}<h1>Belum ada yang perlu diulang</h1><p>Soal yang kamu jawab salah akan terkumpul di sini.</p><button class="btn green" data-nav="learn">Ke jalur belajar</button>`;
  shell("review", `<div class="empty">${body}</div>`);
  on("#start-review", () => play({ title: "Ulangi yang salah", cards: [], items: [...items].sort(() => Math.random() - 0.5) }));
}

// ------------------------------------------------------------------- Lesson
const startUnit = (unit) =>
  play({ title: unit.title, cards: unit.cards, items: unit.qs.map((q, i) => ({ q, key: `${unit.id}:${i}` })), unitId: unit.id });

const PRAISE = COURSE.praise;
const KEYS = COURSE.keys || [];

function play({ title, cards, items, unitId }) {
  const total = items.length;
  const queue = [...items];
  const failed = new Set();
  const started = Date.now();
  let card = 0, solved = 0, combo = 0, earned = 0, hearts = 5, shown = 0;
  if (watcher) watcher.disconnect();

  function setProgress() {
    shown = (card + solved) / (cards.length + total);
    const bar = $(".lesson .meter");
    bar.setAttribute("aria-valuenow", Math.round(shown * 100));
    const fill = $("i", bar);
    fill.getBoundingClientRect(); // commit the old width so the change animates
    fill.style.transform = `scaleX(${shown})`;
  }

  const quit = () => dialog({
    art: mascot("sad", 110), title: "Yakin mau keluar?", body: "<p>Progres unit ini akan hilang.</p>",
    buttons: [{ label: "Lanjut belajar", style: "blue" }, { label: "Keluar", style: "link", action: () => go("learn") }],
  });

  function frame(content, footer) {
    root.innerHTML = `<div class="lesson">
      <div class="lesson-top"><button class="icon-btn" id="quit" aria-label="Keluar dari unit">${icon("cross", 30)}</button>
        <div class="meter" role="progressbar" aria-valuenow="${Math.round(shown * 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="${title}"><i style="transform:scaleX(${shown})"></i></div>
        <span class="hearts">${icon("heart", 30)}${hearts}<span class="sr-only">nyawa</span></span></div>
      <div class="combo" aria-live="polite">${combo >= 3 ? `${combo} benar beruntun` : ""}</div>
      <div class="slide">${content}</div></div>
      <footer class="footer"><div class="footer-row">${footer}</div></footer>`;
    window.scrollTo(0, 0);
    on("#quit", quit);
    setProgress();
  }

  function showCard() {
    frame(`<h1>Materi ${card + 1} dari ${cards.length}</h1>
      <div class="ask">${mascot("happy", 100)}<div class="speech">${card === 0 ? `Kita belajar ${title.toLowerCase()}.` : "Satu lagi, pelan-pelan."}</div></div>
      <div class="card">${pretty(cards[card])}</div>`,
      '<button class="btn green main">Lanjut</button>');
    on(".main", () => { card++; step(); });
    $(".main").focus();
  }

  function showQuestion() {
    const { q, key } = queue[0];
    let chosen = null, answered = false;
    const pick = q.type === "pick";
    const options = pick ? [...q.o].sort(() => Math.random() - 0.5) : [];
    const body = pick
      ? `<div class="options">${options.map((o, i) => `<button class="option" data-option="${i}" aria-pressed="false"><kbd>${i + 1}</kbd><span>${pretty(o)}</span></button>`).join("")}</div>`
      : `<label class="sr-only" for="answer">Jawabanmu</label>
         <input id="answer" class="answer" autocomplete="off" autocapitalize="off" spellcheck="false">
         <div class="preview" aria-live="polite">${q.v && q.v.i ? '<span class="muted">+ C boleh ditulis atau tidak</span>' : ""}</div>
         <div class="keys" role="group" aria-label="Tombol simbol" ${KEYS.length ? "" : "hidden"}>${KEYS.map(([label, text]) => `<button type="button" class="key" data-insert="${text}">${label}</button>`).join("")}</div>`;

    frame(`<h1>${failed.has(key) ? "Coba lagi soal ini" : pick ? "Pilih jawaban yang benar" : "Tulis jawabanmu"}</h1>
      <div class="ask">${mascot("happy", 100)}<div class="speech">${pretty(q.q)}</div></div>${body}`,
      '<button class="btn" id="skip">Lewati</button><button class="btn green main" disabled>Cek</button>');

    const button = $(".main");
    const input = $("#answer");

    on("[data-option]", (el) => {
      if (answered) return;
      chosen = options[el.dataset.option];
      root.querySelectorAll("[data-option]").forEach((o) => o.setAttribute("aria-pressed", String(o === el)));
      button.disabled = false;
      sound("tap");
    });

    if (input) {
      const preview = () => {
        button.disabled = !input.value.trim();
        $(".preview").innerHTML = input.value ? `Terbaca: <span class="m">${math(input.value)}</span>` : "";
      };
      input.addEventListener("input", preview);
      input.focus({ preventScroll: true });
      on("[data-insert]", (el) => {
        if (answered) return;
        input.setRangeText(el.dataset.insert, input.selectionStart, input.selectionEnd, "end");
        input.focus();
        preview();
      });
    }

    function judge(right, note = "") {
      answered = true;
      queue.shift();
      const solution = pretty(pick ? q.o[0] : `$${q.a}$`);
      const hint = q.h ? ` ${pretty(q.h)}` : "";
      let head, detail;
      if (right) {
        const points = failed.has(key) ? 5 : 10;
        solved++; combo++; earned += points; store.xp += points;
        if (!failed.has(key)) delete store.missed[key];
        head = PRAISE[Math.floor(Math.random() * PRAISE.length)];
        detail = note ? `+${points} XP. ${note}` : `+${points} XP`;
      } else {
        combo = 0; hearts--;
        failed.add(key);
        store.missed[key] = true;
        queue.push({ q, key });
        head = "Jawaban yang benar:";
        detail = `${solution}${note ? `<br><b>${note}</b>` : ""}${hint ? `<br>Caranya: ${hint}` : ""}`;
        $(".hearts").innerHTML = `${icon("heart", 30)}${hearts}<span class="sr-only">nyawa</span>`;
      }
      save();
      sound(right ? "good" : "bad");
      const kind = right ? "good" : "bad";
      $(".footer").className = `footer ${kind}`;
      $(".footer-row").innerHTML = `<div class="verdict" role="alert"><span class="badge">${icon(right ? "check" : "cross", 40)}</span>
        <div><strong>${head}</strong><p>${detail}</p></div></div>
        <button class="btn ${right ? "green" : "red"} main">${right ? "Lanjut" : "Mengerti"}</button>`;
      $(".combo").textContent = combo >= 3 ? `${combo} benar beruntun` : "";
      if (input) input.readOnly = true;
      root.querySelectorAll("[data-option]").forEach((o) => {
        o.setAttribute("aria-disabled", "true");
        const value = options[o.dataset.option];
        if (value === q.o[0]) o.classList.add("is-right");
        else if (value === chosen) o.classList.add("is-wrong");
      });
      if (input) input.classList.add(right ? "is-right" : "is-wrong");
      $(".ask .mascot").outerHTML = mascot(right ? "cheer" : "sad", 100);
      $(".ask .mascot").classList.add("react");
      if (!right) $(".hearts").classList.add("lost");
      setProgress();
      const next = $(".main");
      next.addEventListener("click", () => (hearts <= 0 ? outOfHearts() : step()));
      next.focus({ preventScroll: true });
    }

    on("#skip", () => judge(false));
    button.addEventListener("click", () => {
      if (answered) return;
      if (pick) { judge(chosen === q.o[0]); return; }
      let result;
      try {
        result = q.type === "word" ? judgeWord(input.value, q) : judgeTyped(input.value, q);
      } catch {
        $(".preview").innerHTML = '<span class="warn">Belum kebaca. Cek kurung dan simbolnya.</span>';
        input.focus();
        return;
      }
      judge(result.right, result.note);
    });
  }

  function outOfHearts() {
    const refill = () => { hearts = 5; step(); };
    const reread = () => { hearts = 5; card = 0; step(); };
    const buttons = [{ label: "Isi nyawa, lanjut", style: "blue", action: refill }];
    if (cards.length) buttons.unshift({ label: "Baca materi lagi", style: "green", action: reread });
    dialog({ art: mascot("sad", 120), title: "Nyawa habis", body: "<p>Tenang, di sini gratis. Baca materinya sekali lagi biar nyambung.</p>", buttons, onCancel: refill });
  }

  function finish() {
    const accuracy = total ? Math.round(((total - failed.size) / total) * 100) : 100;
    if (unitId) store.done[unitId] = accuracy;
    const todayKey = dayKey(new Date());
    if (!store.days.includes(todayKey)) store.days.push(todayKey);
    save();
    const seconds = Math.round((Date.now() - started) / 1000);
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    root.innerHTML = `<main class="done-screen">${mascot("cheer", 170)}
      <h1>${unitId ? "Unit selesai!" : "Ulangan selesai!"}</h1>
      <p>${accuracy >= 70 ? "Lanjut ke unit berikutnya." : "Baca lagi materinya, lalu ulang unit ini sekali lagi."}</p>
      <div class="tiles">
        <div class="tile xp"><span>Total XP</span><b>${icon("bolt")}<em data-count="${earned}">${earned}</em></b></div>
        <div class="tile acc"><span>Akurasi</span><b><em data-count="${accuracy}">${accuracy}</em>%</b></div>
        <div class="tile time"><span>Waktu</span><b>${time}</b></div>
      </div></main>
      <footer class="footer"><div class="footer-row"><button class="btn green main">Lanjut</button></div></footer>`;
    window.scrollTo(0, 0);
    root.querySelectorAll("[data-count]").forEach((el, i) => countUp(el, 200 + i * 150));
    on(".main", () => {
      go("learn");
      const finished = unitId && $(`[data-unit="${unitId}"]`);
      if (finished) finished.classList.add("celebrate");
      const next = $(".node.current");
      if (next) next.scrollIntoView({ block: "center" });
    });
    $(".main").focus({ preventScroll: true });
    sound("finish");
    confetti();
  }

  function step() {
    if (card < cards.length) showCard();
    else if (queue.length) showQuestion();
    else finish();
  }
  step();
}

// ------------------------------------------------------------------- Petting Pipi
function feel(face, mood) {
  face.dataset.base ||= face.dataset.mood;
  if (face.dataset.mood !== mood) { setMood(face, mood); sound(mood); }
  clearTimeout(face.calmDown);
  face.calmDown = setTimeout(() => { setMood(face, face.dataset.base); face.stroked = 0; }, 1400);
}

function floatHeart(x, y) {
  if (calm()) return;
  const heart = document.createElement("span");
  heart.className = "love-heart";
  heart.innerHTML = icon("heart", 22);
  heart.style.left = `${x - 11}px`;
  heart.style.top = `${y - 20}px`;
  heart.addEventListener("animationend", () => heart.remove());
  document.body.appendChild(heart);
}

// Stroking = moving the pointer (or a finger) back and forth over any Pipi.
document.addEventListener("pointermove", (event) => {
  const face = event.target.closest(".mascot");
  if (!face) return;
  const { clientX: x, clientY: y } = event;
  const step = face.last ? Math.hypot(x - face.last.x, y - face.last.y) : 0;
  face.last = { x, y };
  if (step > 60) return; // the pointer left and came back, not a stroke
  const before = face.stroked || 0;
  face.stroked = before + step;
  if (face.stroked < 50) return;
  feel(face, face.stroked > 500 ? "love" : "pet");
  if (Math.floor(face.stroked / 90) > Math.floor(before / 90)) floatHeart(x, y);
});

// ------------------------------------------------------------------- Keyboard
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (closeDialog) closeDialog.cancel();
    else if ($(".popover")) closePopover(true);
    else if ($("#quit")) $("#quit").click();
    return;
  }
  const primary = $(".footer .main");
  if (!primary || closeDialog || event.repeat) return;
  const target = event.target;
  if (event.key === "Enter" && (!target.closest("button, summary") || target.matches("[data-option]"))) {
    event.preventDefault();
    primary.click();
  } else if (/^[1-4]$/.test(event.key) && !target.matches("input")) {
    const option = $(`[data-option="${event.key - 1}"]`);
    if (option) option.click();
  }
});
// On pointerdown, so that pressing a popover button and dragging off to cancel keeps it open.
document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".popover, [data-unit]")) closePopover(false);
});

learn();
