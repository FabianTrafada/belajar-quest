// Proves the answer keys in units.js numerically. Run: node assets/verify.js
const { parse, sameValue, sameAntiderivative } = require("./mathcheck.js");
global.COURSE = require("./course.js").COURSE;
const { UNITS } = require("./units.js");

const strip = (s) => s.replace(/\$/g, "").replace(/\+\s*C\b/g, "");
const close = (a, b) => Math.abs(a - b) <= 1e-4 * Math.max(1, Math.abs(b));
const POINTS = [0.37, 0.81, 1.31, 1.93, 2.62, 3.41, -0.63, -1.72];
const slope = (f, x) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;

function matches(f, g) {
  let n = 0;
  for (const x of POINTS) {
    const a = f(x), b = g(x);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (!close(a, b)) return false;
    n++;
  }
  return n >= 3;
}
function integral(f, a, b) {
  const n = 20000, h = (b - a) / n;
  // Nudge the ends so endpoints like sqrt(0) never fall outside the domain.
  let sum = f(a + 1e-12) + f(b - 1e-12);
  for (let i = 1; i < n; i++) sum += f(a + i * h) * (i % 2 ? 4 : 2);
  return (sum * h) / 3;
}
function scan(f, a, b) {
  let hi = [a, f(a)], lo = [a, f(a)];
  for (let i = 1; i <= 100000; i++) {
    const x = a + ((b - a) * i) / 100000, y = f(x);
    if (y > hi[1]) hi = [x, y];
    if (y < lo[1]) lo = [x, y];
  }
  return { hi, lo };
}

function holds(answer, v) {
  const a = parse(strip(answer));
  const num = () => a(0);
  if (v.d) return matches(a, (x) => slope(parse(v.d), x));
  if (v.d2) return matches(a, (x) => { const f = parse(v.d2); return (f(x + 1e-4) - 2 * f(x) + f(x - 1e-4)) / 1e-8; });
  if (v.i) return matches((x) => slope(a, x), parse(v.i));
  if (v.same) return matches(a, parse(v.same));
  if (v.at) return close(num(), slope(parse(v.at[0]), v.at[1]));
  if (v.val) return close(num(), parse(v.val[0])(v.val[1]));
  if (v.zero) return Math.abs(slope(parse(v.zero), num())) < 1e-4;
  if (v.root) return Math.abs(parse(v.root)(num())) < 1e-6;
  if (v.ivp) return matches((x) => slope(a, x), parse(v.ivp[0])) && close(a(v.ivp[1]), v.ivp[2]);
  if (v.int) {
    const f = parse(v.int[0]);
    const g = v.abs ? (x) => Math.abs(f(x)) : f;
    return close(num(), (v.k || 1) * integral(g, v.int[1], v.int[2]));
  }
  const key = v.max ? "max" : v.min ? "min" : v.argmax ? "argmax" : null;
  if (key) {
    const [expr, lo, hi] = v[key], s = scan(parse(expr), lo, hi);
    return close(num(), key === "max" ? s.hi[1] : key === "min" ? s.lo[1] : s.hi[0]);
  }
  throw new Error("unknown check " + JSON.stringify(v));
}

let failures = 0, proven = 0, total = 0;
const fail = (unit, n, why) => { failures++; console.log(`FAIL ${unit.id} #${n + 1}: ${why}`); };

for (const unit of UNITS) {
  unit.qs.forEach((q, n) => {
    total++;
    try {
      if (q.type === "word") {
        if (![].concat(q.a).length) fail(unit, n, "no accepted answers");
        return;
      }
      if (q.type === "pick") {
        if (new Set(q.o).size !== q.o.length) fail(unit, n, "duplicate options");
        if (!q.v) return;
        if (q.v.zeros || q.v.roots) {
          const [expr, list] = q.v.zeros || q.v.roots, f = parse(expr);
          if (!list.every((r) => Math.abs(q.v.zeros ? slope(f, r) : f(r)) < 1e-4)) fail(unit, n, "listed roots are wrong");
        } else {
          if (!holds(q.o[0], q.v)) fail(unit, n, "right option is not right");
          q.o.slice(1).forEach((o) => { if (holds(o, q.v)) fail(unit, n, "a wrong option is also right: " + o); });
        }
      } else {
        const check = q.v && q.v.i ? sameAntiderivative : sameValue;
        if (!check(q.a, q.a)) fail(unit, n, "the app cannot read its own answer " + q.a);
        if (!q.v) return;
        if (!holds(q.a, q.v)) fail(unit, n, "answer key is wrong: " + q.a);
      }
      proven++;
    } catch (error) {
      fail(unit, n, error.message);
    }
  });
}
console.log(`${UNITS.length} units, ${total} questions, ${proven} answer keys proven numerically, ${failures} failures`);
process.exit(failures ? 1 : 0);
