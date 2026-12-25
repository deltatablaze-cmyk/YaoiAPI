const { animasu, ok, emptyUpstream, wrap, retryEmpty } = require("../lib/handler");
module.exports = wrap(async (req, res) => {
  const schedule = await retryEmpty((noCache) => animasu.getScheduleAnimes({ noCache }), (r) => !Object.values(r).some((a) => a.length));
  const total = Object.values(schedule).reduce((n, arr) => n + arr.length, 0);
  if (!total) return emptyUpstream(res, "Jadwal anime");
  ok(res, schedule, 1800);
});
