// Course content. Math goes between $...$ in plain text (x^2, sqrt(x), pi).
// t = typed math answer (checked by value), m = multiple choice (first option is right; the app shuffles),
// w = typed word answer (any listed spelling counts). The v object lets verify.js prove math answers.
const t = (q, a, v, h) => ({ type: "type", q, a, v, h });
const m = (q, o, v, h) => ({ type: "pick", q, o, v, h });
const w = (q, a, h) => ({ type: "word", q, a, h });

const UNITS = [
  { id: "glb", day: 0, title: "Gerak lurus beraturan", cards: [
    "<p>Kecepatan tetap, jadi jarak = kecepatan × waktu.</p><p class='big'>$s = v * t$</p>",
  ], qs: [
    t("Mobil 20 m/s selama 5 s. Jaraknya (m)?", "100", null, "$s = 20 * 5$"),
    m("Satuan kecepatan dalam SI", ["m/s", "km", "m/s^2", "N"]),
    w("Besaran yang punya besar dan arah disebut besaran …", ["vektor", "besaran vektor"], "Lawannya besaran skalar."),
  ]},
  { id: "glbb", day: 1, title: "Gerak lurus berubah beraturan", cards: [
    "<p>Percepatan tetap:</p><p class='big'>$v = v_0 + a t$</p>",
  ], qs: [
    t("$v_0 = 2$, $a = 3$, $t = 4$. Berapa $v$?", "14", null, "$2 + 3 * 4$"),
    m("Benda jatuh bebas mengalami", ["percepatan tetap", "kecepatan tetap", "gaya nol", "massa berubah"]),
  ]},
];

// Days of the plan, from COURSE.start. The last day is the exam day (a trophy ends the path).
// Each block: [time, short text for the side panel, unit ids, optional checkbox task].
const DAYS = [
  { name: "Rabu (9 Des)", title: "Kinematika", color: "#46a302", shade: "#367f01", goal: "Gerak lurus", blocks: [
    ["19.00–21.00", "Unit Gerak lurus beraturan", ["glb"]],
  ]},
  { name: "Kamis (10 Des)", title: "Percepatan", color: "#9b4dd6", shade: "#7a38ab", goal: "GLBB", blocks: [
    ["08.00–10.00", "Unit GLBB", ["glbb"], "Kerjakan latihan kertas"],
  ], paper: "Buku halaman 12, nomor 1–3.", key: ["1. $14$ m/s", "2. $36$ m", "3. $4$ s"] },
  { name: "Senin (15 Des)", title: "Hari ujian", color: "#d63b3b", shade: "#ab2b2b", goal: "Jangan belajar hal baru", blocks: [
    ["06.30–07.30", "Ulang yang salah dan baca Rumus", [], "Ulangi yang salah"],
  ]},
];

if (typeof module !== "undefined") module.exports = { UNITS, DAYS };
