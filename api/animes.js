const { animasu, ok, emptyUpstream, wrap, retryEmpty } = require("../lib/handler");
module.exports = wrap(async (req, res) => {
  const q = req.query || {};
  const params = {
    search: q.search || undefined,
    page: Math.max(1, parseInt(q.page, 10) || 1),
    sort: q.sort || "update",
    genre: q.genre || undefined,
    status: q.status || undefined,
    type: q.type || undefined,
    season: q.season || undefined,
    characterType: q.characterType || undefined,
  };
  const result = await retryEmpty((noCache) => animasu.getAnimes(params, { noCache }), (r) => !r.data.length);
  if (!result.data.length && !params.search) return emptyUpstream(res, "Daftar anime");
  ok(res, result);
});
