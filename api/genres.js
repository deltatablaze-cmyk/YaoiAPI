const { animasu, ok, emptyUpstream, wrap, retryEmpty } = require("../lib/handler");
module.exports = wrap(async (req, res) => {
  const genres = await retryEmpty((noCache) => animasu.getGenres({ noCache }), (r) => !r.length);
  if (!genres.length) return emptyUpstream(res, "Daftar genre");
  ok(res, genres, 3600);
});
