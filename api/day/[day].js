const { animasu, ok, fail, wrap } = require("../../lib/handler");
const DAYS = ["senin","selasa","rabu","kamis","jumat","sabtu","minggu","random"];
module.exports = wrap(async (req, res) => {
  const day = String(req.query.day || "").toLowerCase();
  if (!DAYS.includes(day)) return fail(res, 400, `Hari harus salah satu: ${DAYS.join(", ")}.`);
  const animes = await animasu.getAnimesByDay(day);
  // Hari tertentu bisa memang kosong di upstream (terbukti Selasa
  // 25 Des 2026: section-nya ada tapi 0 item) — itu 200 [], bukan error.
  // Kalau upstream terblokir total, /api/schedule yang membalas 502.
  ok(res, animes, 1800);
});
