// Typed-answer drill with instant feedback. Answers are compared by value,
// so "6x^2 - 8", "-8 + 6x²" and "2(3x^2 - 4)" all count as the same answer.
//
// Usage: drill(element, [{ ask, answer, hint, traps: [{ expr, msg }] }])

function parse(source) {
  const sup = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
  const text = source
    .slice(source.lastIndexOf("=") + 1)
    .toLowerCase()
    .replace(/(\d+)\s+(\d+)\/(\d+)/g, "($1+$2/$3)") // mixed number: 21 1/3
    .replace(/\|([^|]*)\|/g, "abs($1)")
    .replace(/√/g, "sqrt")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((c) => sup[c]).join(""))
    .replace(/−|–/g, "-")
    .replace(/[·×]/g, "*")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/π/g, "pi")
    .replace(/\s+/g, "");

  const tokens = text.match(/\d*\.?\d+|sin|cos|tan|cot|sec|csc|sqrt|abs|ln|pi|./g) || [];
  const funcs = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log,
    cot: (v) => 1 / Math.tan(v), sec: (v) => 1 / Math.cos(v), csc: (v) => 1 / Math.sin(v),
  };
  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];

  function expr() {
    let left = term();
    while (peek() === "+" || peek() === "-") {
      const op = next(), a = left, b = term();
      left = op === "+" ? (x) => a(x) + b(x) : (x) => a(x) - b(x);
    }
    return left;
  }
  function term() {
    let left = unary();
    for (;;) {
      const t = peek();
      const implicit = t !== undefined && /^(\d|\.|x|e|\(|sin|cos|tan|cot|sec|csc|sqrt|abs|ln|pi)/.test(t);
      if (t !== "*" && t !== "/" && !implicit) return left;
      if (!implicit) next();
      const a = left, b = unary();
      left = t === "/" ? (x) => a(x) / b(x) : (x) => a(x) * b(x);
    }
  }
  function unary() {
    if (peek() === "-") { next(); const a = unary(); return (x) => -a(x); }
    if (peek() === "+") { next(); return unary(); }
    return power();
  }
  function power() {
    const base = primary();
    if (peek() !== "^") return base;
    next();
    const exponent = unary();
    return (x) => Math.pow(base(x), exponent(x));
  }
  function primary() {
    const t = next();
    if (t === "x") return (x) => x;
    if (t === "e") return () => Math.E;
    if (t === "pi") return () => Math.PI;
    if (t === "(") {
      const inner = expr();
      if (next() !== ")") throw new Error("missing )");
      return inner;
    }
    if (funcs[t]) {
      let exponent = null;
      if (peek() === "^") { next(); exponent = primary(); } // sin^2 x
      let arg;
      if (peek() === "(") {
        arg = primary();
      } else {
        arg = unary(); // cos 3x means cos(3x)
        while (peek() !== undefined && /^(\d|\.|x|pi)/.test(peek())) {
          const a = arg, b = power();
          arg = (x) => a(x) * b(x);
        }
      }
      return exponent
        ? (x) => Math.pow(funcs[t](arg(x)), exponent(x))
        : (x) => funcs[t](arg(x));
    }
    const n = Number(t);
    if (t === undefined || Number.isNaN(n)) throw new Error("cannot read " + t);
    return () => n;
  }

  const result = expr();
  if (i !== tokens.length) throw new Error("unexpected " + peek());
  return result;
}

function sameValue(given, expected) {
  const a = parse(given), b = parse(expected);
  let compared = 0;
  for (const x of [-2.3, -1.1, 0.4, 1.7, 2.9, 4.1, 5.3]) {
    const want = b(x);
    if (!Number.isFinite(want)) continue;
    const got = a(x);
    if (!Number.isFinite(got) || Math.abs(got - want) > 1e-6 * Math.max(1, Math.abs(want))) return false;
    compared++;
  }
  return compared >= 3;
}

// Indefinite integrals: right if the two differ only by a constant ("+ C").
function sameAntiderivative(given, expected) {
  const strip = (s) => s.replace(/\+\s*c(?![a-z])/gi, "");
  const a = parse(strip(given)), b = parse(strip(expected));
  let offset = null, compared = 0;
  for (const x of [-2.3, -1.1, 0.4, 0.7, 1.3, 1.7, 2.9, 4.1, 5.3]) {
    const difference = a(x) - b(x);
    if (!Number.isFinite(difference)) continue;
    if (offset === null) offset = difference;
    else if (Math.abs(difference - offset) > 1e-6 * Math.max(1, Math.abs(b(x)))) return false;
    compared++;
  }
  return compared >= 3;
}

// Judges a typed answer and, when it is wrong, says why if we can tell.
// "3x^-1/2" literally means (3x^-1)/2; if bracketing the fraction makes it right, accept it.
function judgeTyped(given, q) {
  const v = q.v || {};
  const check = v.i ? sameAntiderivative : sameValue;
  if (check(given, q.a)) return { right: true, note: "" };
  const bracketed = given.replace(/\^\s*(-?\s*\d+\s*\/\s*\d+)/g, "^($1)");
  const changed = bracketed !== given;
  if (changed && check(bracketed, q.a)) return { right: true, note: "Lain kali kurung pangkat pecahannya: x^(1/2)." };
  const source = v.d || v.i;
  if (source && (sameValue(given, source) || (changed && sameValue(bracketed, source)))) {
    const verb = v.d ? "diturunkan" : "diintegralkan";
    return { right: false, note: `Itu masih fungsi soalnya, baru ganti bentuk. Belum ${verb}.` };
  }
  if (/e\^-?\d+x/.test(given.replace(/\s/g, ""))) return { right: false, note: "Pangkatnya pakai kurung: e^(3x)." };
  return { right: false, note: "" };
}

// Word answers: right if it matches any accepted spelling, ignoring case, accents,
// punctuation and extra spaces.
function judgeWord(given, q) {
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return { right: [].concat(q.a).some((a) => norm(a) === norm(given)), note: "" };
}

function drill(root, questions) {
  root.classList.add("drill");
  const list = document.createElement("ol");
  const score = document.createElement("p");
  score.className = "score";
  score.setAttribute("aria-live", "polite");
  const results = questions.map(() => ({ solved: false, tries: 0 }));

  function report() {
    const solved = results.filter((r) => r.solved).length;
    const first = results.filter((r) => r.solved && r.tries === 1).length;
    const shaky = results.map((r, n) => (r.tries > 1 || (r.tries && !r.solved) ? n + 1 : null)).filter(Boolean);
    score.textContent = `Selesai ${solved}/${questions.length}, sekali coba ${first}.` +
      (shaky.length ? ` Masih goyah: nomor ${shaky.join(", ")}.` : "") +
      (solved === questions.length ? " Kirim baris ini ke Claude." : "");
  }

  questions.forEach((q, n) => {
    const item = document.createElement("li");
    item.innerHTML = `<div>${q.ask}</div>
      <form><input type="text" autocomplete="off" spellcheck="false" aria-label="Jawaban ${n + 1}">
      <button>Cek</button> <button type="button" hidden>Lihat jawaban</button></form>
      <p class="feedback" aria-live="polite"></p>`;
    const [form, input, , reveal, feedback] = item.querySelectorAll("form, input, button, .feedback");
    const say = (text, kind) => { feedback.textContent = text; feedback.className = "feedback " + kind; };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!input.value.trim()) return;
      let correct;
      try {
        correct = sameValue(input.value, q.answer);
      } catch {
        say("Tulisannya belum kebaca. Pangkat ditulis seperti x^2.", "bad");
        return;
      }
      if (!results[n].solved) results[n].tries++;
      if (correct) {
        results[n].solved = true;
        say("Benar.", "good");
      } else {
        const trap = (q.traps || []).find((t) => sameValue(input.value, t.expr));
        say("Belum tepat. " + (trap ? trap.msg : q.hint), "bad");
        reveal.hidden = false;
      }
      report();
    });
    reveal.addEventListener("click", () => {
      if (!results[n].solved) results[n].tries = Math.max(results[n].tries, 2);
      say("Jawabannya: " + q.answer + ". Sekarang ketik sendiri.", "");
      report();
    });
    list.appendChild(item);
  });

  root.append(list, score);
  report();
}

if (typeof module !== "undefined") module.exports = { parse, sameValue, sameAntiderivative, judgeTyped, judgeWord };
