// Icons, the mascot "Pipi" (a pi sign with a face), sounds and confetti.

function icon(name, size = 26) {
  const shapes = {
    star: '<path fill="currentColor" d="M12 2.6l2.7 5.7 6.2.8-4.5 4.3 1.2 6.1L12 16.5l-5.6 3 1.2-6.1-4.5-4.3 6.2-.8z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    check: '<path fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.5l5 5L19.5 7"/>',
    cross: '<path fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/>',
    trophy: '<path fill="currentColor" d="M7 3h10v2h4v3a4 4 0 0 1-4.3 4A5 5 0 0 1 13 15v3h3v3H8v-3h3v-3a5 5 0 0 1-3.7-3A4 4 0 0 1 3 8V5h4zm-2 4v1a2 2 0 0 0 2 2V7zm14 0h-2v3a2 2 0 0 0 2-2z"/>',
    home: '<path fill="#ff9600" d="M12 3l9 7.5V21h-6v-6H9v6H3V10.5z" stroke="#ff9600" stroke-width="2" stroke-linejoin="round"/>',
    repeat: '<path fill="none" stroke="#1cb0f6" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M4 11a7 7 0 0 1 7-5h7m-3-3l3 3-3 3M20 13a7 7 0 0 1-7 5H6m3 3l-3-3 3-3"/>',
    book: '<path fill="#ce82ff" d="M3 5c3-1.5 6-1.5 8 .5V20c-2-1.5-5-1.5-8-.5zm18 0c-3-1.5-6-1.5-8 .5V20c2-1.5 5-1.5 8-.5z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3" fill="#ff4b4b"/><rect x="5.5" y="10.5" width="13" height="8" rx="1.5" fill="#fff"/><path stroke="#ff4b4b" stroke-width="2.6" stroke-linecap="round" d="M8 3v4M16 3v4"/>',
    report: '<rect x="4" y="3" width="16" height="18" rx="3" fill="#46a302"/><path stroke="#fff" stroke-width="2.2" stroke-linecap="round" d="M8 9h8M8 13h8M8 17h5"/>',
    sound: '<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"/>',
    mute: '<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M15.5 9.5l5 5m0-5l-5 5"/>',
    flame: '<path fill="#ff9600" d="M12 2c1 4 7 6 7 12a7 7 0 0 1-14 0c0-3 1.5-4.5 3-6 .2 2 1 3 2 3.5C9.5 8 10 4.500 12 2z"/><path fill="#ffc800" d="M12 12c1 2 3.500 3 3.500 5.500a3.500 3.500 0 0 1-7 0c0-2.500 2.500-3 3.500-5.500z"/>',
    bolt: '<path fill="#ffc800" d="M13.500 2L4 13.500h6L9 22l11-12.500h-7z" stroke="#ffc800" stroke-width="1.5" stroke-linejoin="round"/>',
    crown: '<path fill="#1cb0f6" d="M3 7l5 4 4-7 4 7 5-4-2 12H5z" stroke="#1cb0f6" stroke-width="1.5" stroke-linejoin="round"/>',
    heart: '<path fill="#ff4b4b" d="M12 21S3 15.500 3 9a4.800 4.800 0 0 1 9-2.400A4.800 4.800 0 0 1 21 9c0 6.500-9 12-9 12z"/>',
    up: '<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M12 20V5m-6 6l6-6 6 6"/>',
    down: '<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M12 4v15m-6-6l6 6 6-6"/>',
    guide: '<rect x="4" y="3" width="16" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M8 8h8M8 12h8M8 16h4"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${shapes[name]}</svg>`;
}

function mascot(mood = "happy", size = 110) {
  const mouth = {
    happy: '<path d="M50 60q10 10 20 0" fill="none" stroke="#12313f" stroke-width="4" stroke-linecap="round"/>',
    sad: '<path d="M50 66q10-9 20 0" fill="none" stroke="#12313f" stroke-width="4" stroke-linecap="round"/>',
    cheer: '<path d="M48 58h24q-2 15-12 15t-12-15z" fill="#12313f"/><path d="M53 69q7-6 14 0-3 4-7 4t-7-4z" fill="#ff7b7b"/>',
    pet: '<path d="M48 59q12 13 24 0" fill="none" stroke="#12313f" stroke-width="4" stroke-linecap="round"/>',
    love: '<path d="M48 59h24q-2 15-12 15t-12-15z" fill="#12313f"/><path d="M53 70q7-6 14 0-3 4-7 4t-7-4z" fill="#ff7b7b"/>',
  }[mood];
  const open = `<circle cx="46" cy="44" r="11" fill="#fff"/><circle cx="74" cy="44" r="11" fill="#fff"/>
    <circle cx="48" cy="46" r="6" fill="#12313f"/><circle cx="72" cy="46" r="6" fill="#12313f"/>
    <circle cx="50" cy="43" r="2" fill="#fff"/><circle cx="74" cy="43" r="2" fill="#fff"/>`;
  const heartAt = (x) => `<path transform="translate(${x} 44)" fill="#ff4b4b" stroke="#fff" stroke-width="2.5" d="M0 10C-5 7-12 2-12-4a6.5 6.500 0 0 1 12-3.500A6.500 6.500 0 0 1 12-4C12 2 5 7 0 10z"/>`;
  const eyes = mood === "pet"
    ? '<path d="M36 47q10-13 20 0M64 47q10-13 20 0" fill="none" stroke="#12313f" stroke-width="5" stroke-linecap="round"/>'
    : mood === "love" ? heartAt(46) + heartAt(74) : open;
  const blush = mood === "pet" || mood === "love"
    ? '<ellipse cx="34" cy="60" rx="8" ry="5" fill="#ff8fa3"/><ellipse cx="86" cy="60" rx="8" ry="5" fill="#ff8fa3"/>' : "";
  const arms = mood === "cheer" || mood === "love" ? "M26 50L8 30M94 50l18-20" : "M26 52L12 68M94 52l14 16";
  const brows = mood === "sad" ? '<path d="M37 30l14-5M83 30l-14-5" stroke="#12313f" stroke-width="4" stroke-linecap="round"/>' : "";
  // The mascot's look comes from COURSE.mascot (course.js): body colours plus a shape.
  // "pi": a pi sign (bar on top, two legs). "badge": round body, a badge on its head
  // showing COURSE.mascot.symbol, and two feet.
  const look = (typeof COURSE !== "undefined" && COURSE.mascot) || { body: "#1cb0f6", shade: "#1899d6", shape: "pi" };
  const pi = look.shape !== "badge";
  const legs = pi
    ? `<path d="M42 62v40M78 62v28q0 14 15 11" fill="none" stroke="${look.body}" stroke-width="20" stroke-linecap="round"/>`
    : `<path d="M46 78v20M74 78v20" stroke="${look.shade}" stroke-width="14" stroke-linecap="round"/>`;
  const crest = pi
    ? `<rect x="12" y="14" width="96" height="22" rx="11" fill="${look.shade}"/>`
    : `<circle cx="60" cy="18" r="16" fill="${look.shade}"/><text x="60" y="25" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="Nunito, system-ui, sans-serif">${look.symbol || "★"}</text>`;
  return `<svg class="mascot" data-mood="${mood}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <path d="${arms}" stroke="${look.shade}" stroke-width="10" stroke-linecap="round"/>
    ${legs}${crest}
    <rect x="24" y="22" width="72" height="58" rx="24" fill="${look.body}"/>
    ${blush}${eyes}${brows}${mouth}
  </svg>`;
}

// Swap the face of a mascot already on screen.
function setMood(face, mood) {
  const next = document.createElement("template");
  next.innerHTML = mascot(mood);
  face.innerHTML = next.content.firstElementChild.innerHTML;
  face.dataset.mood = mood;
}

function chestArt(open) {
  const lid = open
    ? '<path d="M10 30q0-24 32-24t32 24l-6 4q-4-16-26-16T16 34z" fill="#c77b1e"/><rect x="16" y="30" width="52" height="12" rx="4" fill="#ffc800"/>'
    : '<path d="M8 38q0-26 34-26t34 26z" fill="#c77b1e"/>';
  return `<svg width="84" height="76" viewBox="0 0 84 76" aria-hidden="true" focusable="false">
    ${lid}<rect x="8" y="38" width="68" height="32" rx="7" fill="#a85f12"/>
    <rect x="8" y="36" width="68" height="9" rx="3" fill="#ffc800"/>
    <rect x="35" y="36" width="14" height="19" rx="4" fill="#ffd84d"/><circle cx="42" cy="46" r="3" fill="#8a5a00"/>
  </svg>`;
}

let audioContext;
function playSound(kind) {
  const notes = { good: [660, 880], bad: [220, 165], finish: [523, 659, 784, 1047], tap: [440], pet: [784, 1047], love: [988, 1319, 1568] }[kind];
  try {
    audioContext = audioContext || new AudioContext();
    audioContext.resume();
    notes.forEach((frequency, i) => {
      const start = audioContext.currentTime + i * 0.11;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = kind === "bad" ? "square" : "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(kind === "bad" ? 0.05 : 0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.24);
    });
  } catch { /* no audio available */ }
}

function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#58cc02", "#1cb0f6", "#ffc800", "#ff4b4b", "#ce82ff", "#ff9600"];
  for (let i = 0; i < 80; i++) {
    const piece = document.createElement("i");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.4}s`;
    piece.style.setProperty("--time", `${1.4 + Math.random() * 1.2}s`);
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 220}px`);
    piece.style.setProperty("--spin", `${Math.random() * 900 - 450}deg`);
    piece.addEventListener("animationend", () => piece.remove());
    document.body.appendChild(piece);
  }
}
