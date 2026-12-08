// Everything about this course that is not lesson content.
const COURSE = {
  key: "fisika-quest-v1",          // localStorage name. Never change it after the learner starts.
  brand: "fisika quest",           // shown next to the mascot, lowercase like Duolingo
  exam: "2026-12-15T09:00",        // local date and time of the exam
  examLabel: "Ujian Senin 09.00",  // short label for the countdown panel and the trophy
  start: "2026-12-09",             // the date of DAYS[0]
  mascot: {
    name: "Volta",
    body: "#ff9600",               // main colour
    shade: "#d97f00",              // darker colour for arms and crest
    shape: "badge",                // "pi" for a pi-shaped mascot, "badge" for a round one
    symbol: "⚡",                   // shown on the badge
  },
  tips: ["Tulis yang diketahui dulu.", "Cek satuannya!", "Gambar diagram gayanya.", "Minum dulu sebentar.", "Salah itu bagian dari belajar."],
  praise: ["Mantap!", "Keren!", "Tepat sekali!", "Bagus!", "Gaskeun!"],
  // Symbol buttons under typed answers: [label, text inserted]. Empty array hides them.
  keys: [["x", "x"], ["^", "^"], ["(", "("], [")", ")"], ["/", "/"], ["√", "sqrt("], ["π", "pi"]],
};
if (typeof module !== "undefined") module.exports = { COURSE };
